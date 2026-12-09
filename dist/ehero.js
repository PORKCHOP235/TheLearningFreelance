/* Home hero: one entrance on load, once the fonts are in */
(() => {
  const hero = document.querySelector('.ehero');
  if (!hero) return;
  hero.classList.add('eh-ready');
  const start = () => requestAnimationFrame(() => requestAnimationFrame(() => hero.classList.add('is-in')));
  if (document.fonts && document.fonts.ready) {
    Promise.race([document.fonts.ready, new Promise(r => setTimeout(r, 900))]).then(start);
  } else start();
})();
