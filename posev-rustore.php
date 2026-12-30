<?php
// One counter per Moscow week. There are no visitor IDs or calculator inputs.
declare(strict_types=1);
header('Cache-Control: no-store');
header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');
header('X-Robots-Tag: noindex, nofollow');

function fail(int $code): void {
    http_response_code($code);
    echo '{"error":"counter_unavailable"}';
    exit;
}

$method = $_SERVER['REQUEST_METHOD'] ?? '';
if (!in_array($method, ['POST', 'GET', 'HEAD'], true)) {
    header('Allow: GET, HEAD, POST');
    fail(405);
}
$write = $method === 'POST';
if ($write) {
    // A cross-origin form cannot set this header. No CORS preflight is allowed.
    if (($_SERVER['HTTP_X_POSEV_EVENT'] ?? '') !== 'rustore' ||
        ($_SERVER['HTTP_SEC_FETCH_SITE'] ?? 'same-origin') !== 'same-origin' ||
        (isset($_SERVER['HTTP_ORIGIN']) && $_SERVER['HTTP_ORIGIN'] !== 'https://agronom-ryadom.ru')) {
        fail(403);
    }
}

$dir = __DIR__ . '/.site-data';
if (!is_dir($dir) && !@mkdir($dir, 0700, true) && !is_dir($dir)) fail(503);
$file = $dir . '/posev-rustore.json';
$lock = @fopen($dir . '/posev-rustore.lock', 'c');
if (!$lock || !flock($lock, LOCK_EX)) fail(503);
$now = new DateTimeImmutable('now', new DateTimeZone('Europe/Moscow'));
$monday = $now->modify('monday this week');
$key = $monday->format('Y-m-d');
$init = !is_file($file);
if ($init) {
    $data = ['since' => $now->format(DATE_ATOM), 'weeks' => []];
} else {
    $data = json_decode((string)@file_get_contents($file), true);
    if (!isset($data['since'], $data['weeks']) || !is_array($data['weeks'])) fail(503);
}
if ($write || $init) {
    $data['weeks'][$key] = ($data['weeks'][$key] ?? 0) + (int)$write;
    $cutoff = $monday->modify('-12 weeks')->format('Y-m-d');
    foreach ($data['weeks'] as $date => $count) {
        if ($date < $cutoff) unset($data['weeks'][$date]);
    }
    $json = json_encode($data);
    $temp = $file . '.tmp';
    if ($json === false || @file_put_contents($temp, $json) !== strlen($json) || !@rename($temp, $file)) {
        @unlink($temp);
        fail(503);
    }
}
flock($lock, LOCK_UN);
fclose($lock);
if ($write) {
    http_response_code(204);
    exit;
}
// Return only the current and two preceding weeks, newest first.
$report = [];
for ($i = 0; $i < 3; $i++) {
    $start = $monday->modify("-$i weeks");
    $from = $start->format('Y-m-d');
    $to = $start->modify('+6 days')->format('Y-m-d');
    $report[] = [
        'from' => $from, 'through' => $to,
        'clicks' => $to < substr($data['since'], 0, 10) ? null : ($data['weeks'][$from] ?? 0),
        'full_week' => $i > 0 && $from . 'T00:00:00+03:00' >= $data['since']
    ];
}
echo json_encode(['event' => 'posev_rustore_click', 'timezone' => 'Europe/Moscow',
    'since' => $data['since'], 'weeks' => $report], JSON_UNESCAPED_SLASHES);
