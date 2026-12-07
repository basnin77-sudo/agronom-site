(() => {
  'use strict';
  const header = document.querySelector('.reader-header');
  const links = Array.from(document.querySelectorAll('.reading-nav nav a'));
  const sections = links.map(link => document.getElementById(link.hash.slice(1))).filter(Boolean);
  let pending = false;
  const update = () => {
    const available = document.documentElement.scrollHeight - innerHeight;
    header?.style.setProperty('--read-progress', `${available > 0 ? Math.min(scrollY / available * 100, 100) : 0}%`);
    let active = sections[0];
    sections.forEach(section => { if (section.getBoundingClientRect().top <= 160) active = section; });
    links.forEach(link => { if (active && link.hash === '#' + active.id) link.setAttribute('aria-current','true'); else link.removeAttribute('aria-current'); });
    pending = false;
  };
  addEventListener('scroll', () => { if (!pending) { pending = true; requestAnimationFrame(update); } }, {passive:true});
  addEventListener('resize', update, {passive:true});
  update();
})();
