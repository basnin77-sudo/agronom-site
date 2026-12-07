(() => {
  'use strict';
  const input = document.querySelector('input.q');
  if (!input) return;
  const items = Array.from(document.querySelectorAll('[data-s]'));
  const groups = Array.from(document.querySelectorAll('section[data-group]'));
  const result = document.getElementById('search-result');
  const empty = document.getElementById('search-empty');
  const normalize = value => value.toLocaleLowerCase('ru').replace(/ё/g, 'е').trim();
  const aliases = { 'клубника': 'земляник', 'клубнику': 'земляник', 'огурцы': 'огур', 'огурец': 'огур', 'томаты': 'томат', 'помидоры': 'томат' };
  const index = items.map(item => ({ item, text: normalize(item.dataset.s + ' ' + item.closest('[data-group]').querySelector('h2').textContent) }));
  const filter = () => {
    const words = normalize(input.value).split(/\s+/).filter(Boolean);
    const visible = new Set();
    index.forEach(({ item, text }) => {
      const match = words.every(word => text.includes(word) || (aliases[word] && text.includes(aliases[word])));
      item.hidden = !match;
      if (match) visible.add(item.getAttribute('href'));
    });
    groups.forEach(group => { group.hidden = !Array.from(group.querySelectorAll('[data-s]')).some(item => !item.hidden); });
    if (result) result.textContent = words.length ? 'Найдено материалов: ' + visible.size : 'Все материалы: ' + visible.size;
    if (empty) empty.hidden = visible.size > 0;
    try {
      const url = new URL(location.href);
      if (input.value.trim()) url.searchParams.set('q', input.value.trim()); else url.searchParams.delete('q');
      history.replaceState(null, '', url.pathname + url.search + url.hash);
    } catch (_) {}
  };
  try { input.value = new URLSearchParams(location.search).get('q') || ''; } catch (_) {}
  input.addEventListener('input', filter);
  document.getElementById('search-reset')?.addEventListener('click', () => { input.value = ''; filter(); input.focus(); });
  filter();
})();
