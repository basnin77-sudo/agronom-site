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
    window.matchMedia('(min-width: 801px)').addEventListener('change', event => { if (event.matches) closeMenu(); });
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
  if (video && play) {
    play.hidden = false;
    const resetPlay = () => { play.hidden = false; play.disabled = false; };
    play.addEventListener('click', async () => {
      play.disabled = true;
      if (status) status.textContent = 'Загружаем ролик…';
      try {
        await video.play();
        play.hidden = true;
        if (status) status.textContent = '';
        video.focus();
      } catch (_) {
        resetPlay();
        if (status) status.textContent = 'Не удалось запустить ролик. Попробуйте ещё раз или воспользуйтесь управлением видео.';
      }
    });
    video.addEventListener('playing', () => { play.hidden = true; play.disabled = false; if (status) status.textContent = ''; });
    video.addEventListener('ended', resetPlay);
    video.addEventListener('error', () => {
      resetPlay();
      if (status) status.textContent = 'Ролик сейчас недоступен. Возможности приложения описаны ниже.';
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
  const mobileInstall = select('.mobile-install');
  const hero = select('.hero');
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
