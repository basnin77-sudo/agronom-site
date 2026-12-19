(() => {
  'use strict';
  const select = selector => document.querySelector(selector);
  const toggle = select('.menu-toggle');
  const menu = select('#mobile-nav');
  if (toggle && menu) {
    menu.hidden = true;
    toggle.hidden = false;
    const closeMenu = () => {
      menu.hidden = true;
      toggle.setAttribute('aria-expanded', 'false');
      toggle.setAttribute('aria-label', 'Открыть меню');
    };
    toggle.addEventListener('click', () => {
      const open = toggle.getAttribute('aria-expanded') === 'true';
      menu.hidden = open;
      toggle.setAttribute('aria-expanded', String(!open));
      toggle.setAttribute('aria-label', open ? 'Открыть меню' : 'Закрыть меню');
    });
    menu.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
    document.addEventListener('keydown', event => {
      if (event.key === 'Escape' && !menu.hidden) { closeMenu(); toggle.focus(); }
    });
    window.matchMedia('(min-width: 851px)').addEventListener('change', event => { if (event.matches) closeMenu(); });
  }

  const tabs = Array.from(document.querySelectorAll('[role="tab"]'));
  const tablist = select('[role="tablist"]');
  if (tabs.length && tablist) {
    const activate = tab => {
      tabs.forEach(item => {
        const active = item === tab;
        item.setAttribute('aria-selected', String(active));
        item.tabIndex = active ? 0 : -1;
        const panel = document.getElementById(item.getAttribute('aria-controls'));
        if (panel) panel.hidden = !active;
      });
    };
    document.documentElement.classList.add('has-tabs');
    activate(tabs[0]);
    tabs.forEach(tab => tab.addEventListener('click', () => activate(tab)));
    tablist.addEventListener('keydown', event => {
      const index = tabs.indexOf(document.activeElement);
      if (index < 0) return;
      let next;
      if (event.key === 'ArrowDown' || event.key === 'ArrowRight') next = (index + 1) % tabs.length;
      if (event.key === 'ArrowUp' || event.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length;
      if (event.key === 'Home') next = 0;
      if (event.key === 'End') next = tabs.length - 1;
      if (next !== undefined) { event.preventDefault(); activate(tabs[next]); tabs[next].focus(); }
    });
  }

  const video = select('#basya-video');
  const play = select('#film-play');
  const status = select('#video-status');
  const films = select('.film-list');
  const header = select('.site-header');
  const mobileInstall = select('.mobile-install');
  if (video && play && status && films) {
    let current = films.querySelector('[aria-current]');
    const filmName = play.querySelector('.film-name');
    const frame = video.closest('.film-frame');
    play.hidden = false;

    function updatePlayback() {
      const playing = !video.paused && !video.ended && !video.error;
      films.classList.toggle('is-playing', playing);
      frame.classList.toggle('is-playing', playing);
      const action = playing ? 'Приостановить' : 'Смотреть';
      current.setAttribute('aria-label', `${action} «${filmName.textContent}», 30 секунд`);
      play.disabled = false;
      status.textContent = '';
    }

    async function startFilm() {
      const selected = current;
      play.disabled = true;
      status.textContent = 'Загружаем ролик…';
      if (video.error) video.load();
      try {
        await video.play();
      } catch (error) {
        // A quick change of film or a manual pause cancels the previous play request.
        if (current !== selected || error.name === 'AbortError' || video.error) return;
        updatePlayback();
        play.hidden = false;
        status.textContent = 'Нажмите кнопку воспроизведения на видео, чтобы запустить ролик.';
      }
    }

    play.addEventListener('click', () => {
      video.focus({ preventScroll: true });
      startFilm();
    });
    films.querySelectorAll('a').forEach(link => {
      link.addEventListener('click', event => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        if (link === current && !video.paused) {
          video.pause();
          return;
        }
        if (link !== current) {
          video.pause();
          current.removeAttribute('aria-current');
          current.removeAttribute('aria-label');
          current = link;
          current.setAttribute('aria-current', 'true');
          filmName.textContent = link.querySelector('.film-title').textContent;
          video.setAttribute('aria-label', `Рекламный ролик «${filmName.textContent}», 30 секунд`);
          video.poster = link.querySelector('img').src;
          video.src = link.href;
          video.querySelector('a').href = link.href;
          play.hidden = false;
        }
        const bounds = frame.getBoundingClientRect();
        if (bounds.top < header.offsetHeight || bounds.bottom > innerHeight - mobileInstall.offsetHeight) {
          frame.scrollIntoView({ block: 'start' });
        }
        startFilm();
      });
    });
    video.addEventListener('playing', () => {
      play.hidden = true;
      updatePlayback();
    });
    video.addEventListener('pause', updatePlayback);
    video.addEventListener('ended', () => {
      play.hidden = false;
      updatePlayback();
    });
    video.addEventListener('error', () => {
      updatePlayback();
      play.hidden = false;
      status.textContent = 'Не удалось загрузить ролик. Попробуйте ещё раз или выберите другой.';
    });
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(entries => {
        if (!entries[0].isIntersecting && !video.paused) video.pause();
      }, { threshold: 0 });
      observer.observe(video);
    }
  }

  const banner = select('#cookie-banner');
  const cookieSettings = select('#cookie-settings');
  const openCookies = () => { if (banner) { banner.hidden = false; document.body.classList.add('cookie-open'); } };
  const closeCookies = () => {
    try { localStorage.setItem('agronom-cookie-choice', 'essential'); } catch (_) {}
    if (banner) banner.hidden = true;
    document.body.classList.remove('cookie-open');
  };
  let choice = null;
  try { choice = localStorage.getItem('agronom-cookie-choice'); } catch (_) {}
  if (!choice) openCookies();
  select('#cookie-accept')?.addEventListener('click', closeCookies);
  cookieSettings?.addEventListener('click', () => { openCookies(); select('#cookie-accept')?.focus(); });
  const hero = select('.hero-scene');
  const download = select('#download');
  if (mobileInstall && hero && download && 'IntersectionObserver' in window) {
    let heroVisible = true;
    let downloadVisible = false;
    const update = () => { mobileInstall.hidden = heroVisible || downloadVisible; };
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.target === hero) heroVisible = entry.isIntersecting;
        if (entry.target === download) downloadVisible = entry.isIntersecting;
      });
      update();
    });
    observer.observe(hero);
    observer.observe(download);
  }
})();

/* The motion system follows one idea: a living greenhouse. */
(() => {
  'use strict';
  const scene = document.querySelector('.hero-scene');
  const bot = document.querySelector('.hero-bot');
  const canvas = document.querySelector('.pollen');
  const toggle = document.querySelector('#motion-control');
  const preference = matchMedia('(prefers-reduced-motion: reduce)');
  let manualOff = false;
  try { manualOff = localStorage.getItem('agronom-motion') === 'off'; } catch (_) {}
  let off = preference.matches || manualOff;
  const updateMotion = () => {
    off = preference.matches || manualOff;
    document.body.classList.toggle('no-motion', off);
    if (toggle) {
      toggle.setAttribute('aria-pressed', String(off));
      toggle.setAttribute('aria-label', off ? 'Включить анимацию' : 'Отключить анимацию');
      toggle.querySelector('span').textContent = off ? 'Включить движение' : 'Без анимации';
    }
    if (off && bot) {
      bot.style.removeProperty('--bot-x'); bot.style.removeProperty('--bot-y'); bot.style.removeProperty('--bot-r');
    }
    syncCanvas();
  };
  let inView = true;
  let frame = 0;
  let width = 0, height = 0, previousTime = 0;
  const ctx = canvas?.getContext('2d');
  const motes = Array.from({length: matchMedia('(max-width: 600px)').matches ? 12 : 25}, () => ({
    x: Math.random(), y: Math.random(), size: .5 + Math.random() * 1.6,
    speed: .006 + Math.random() * .012, phase: Math.random() * Math.PI * 2
  }));
  function resize() {
    if (!canvas || !scene || !ctx) return;
    width = scene.clientWidth; height = scene.clientHeight;
    const scale = Math.min(devicePixelRatio || 1, 1.5);
    canvas.width = width * scale; canvas.height = height * scale;
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
  }
  function draw(time) {
    if (!ctx || !width) return;
    const dt = Math.min((time - previousTime) / 1000, .05); previousTime = time;
    ctx.clearRect(0, 0, width, height);
    motes.forEach(mote => {
      mote.y -= dt * mote.speed;
      if (mote.y < -.02) { mote.y = 1.02; mote.x = Math.random(); }
      const x = mote.x * width + Math.sin(time / 5000 + mote.phase) * 18;
      const alpha = .12 + .2 * (Math.sin(time / 3500 + mote.phase) + 1) / 2;
      ctx.fillStyle = `rgba(218,237,157,${alpha})`;
      ctx.beginPath(); ctx.arc(x, mote.y * height, mote.size, 0, Math.PI * 2); ctx.fill();
    });
    frame = requestAnimationFrame(draw);
  }
  function syncCanvas() {
    cancelAnimationFrame(frame); frame = 0;
    if (ctx && !off && inView && !document.hidden) { previousTime = performance.now(); frame = requestAnimationFrame(draw); }
    else if (ctx) ctx.clearRect(0, 0, width, height);
  }
  if (scene && ctx) {
    resize();
    if ('ResizeObserver' in window) new ResizeObserver(resize).observe(scene);
    if ('IntersectionObserver' in window) new IntersectionObserver(entries => { inView = entries[0].isIntersecting; syncCanvas(); }).observe(scene);
    document.addEventListener('visibilitychange', syncCanvas);
  }
  toggle?.addEventListener('click', () => {
    manualOff = !manualOff;
    try { localStorage.setItem('agronom-motion', manualOff ? 'off' : 'on'); } catch (_) {}
    updateMotion();
  });
  preference.addEventListener('change', updateMotion);
  updateMotion();
  if (bot && scene && matchMedia('(pointer: fine)').matches) {
    scene.addEventListener('pointermove', event => {
      if (off) return;
      const rect = scene.getBoundingClientRect();
      const x = event.clientX / rect.width - .5;
      const y = (event.clientY - rect.top) / rect.height - .5;
      bot.style.setProperty('--bot-x', `${x * 9}px`);
      bot.style.setProperty('--bot-y', `${y * 7}px`);
      bot.style.setProperty('--bot-r', `${x * 1.6}deg`);
    }, {passive: true});
    scene.addEventListener('pointerleave', () => {
      bot.style.setProperty('--bot-x', '0px'); bot.style.setProperty('--bot-y', '0px'); bot.style.setProperty('--bot-r', '0deg');
    });
  }
  const images = document.querySelectorAll('.example-scene, .article-preview img, .garden-story');
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => entries.forEach(entry => {
      if (entry.isIntersecting) { entry.target.classList.add('is-seen'); observer.unobserve(entry.target); }
    }), {threshold: .12});
    images.forEach(image => { image.classList.add('image-awake'); observer.observe(image); });
  }
  let scrolling = false;
  const header = document.querySelector('.site-header');
  const progress = () => {
    const available = document.documentElement.scrollHeight - innerHeight;
    header?.style.setProperty('--read-progress', `${available > 0 ? Math.min(scrollY / available * 100, 100) : 0}%`);
    header?.classList.toggle('scrolled', scrollY > 50); scrolling = false;
  };
  addEventListener('scroll', () => { if (!scrolling) { scrolling = true; requestAnimationFrame(progress); } }, {passive: true});
  progress();
})();
