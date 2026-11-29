// Home page leak bucket: hovering a problem lights up its hole, selecting it patches the leak.
(() => {
  const art = document.querySelector('.leak-art');
  const cards = [...document.querySelectorAll('.leaks-band .leak[data-leak]')];
  if (!art || !cards.length) return;
  const holes = [...art.querySelectorAll('.la-hole')];
  const meter = art.querySelector('.leak-meter b');
  const hole = i => holes.find(h => h.dataset.leak === String(i));

  cards.forEach(card => {
    const fix = card.querySelector('.leak-fix');
    if (fix && !fix.querySelector('.leak-done')) fix.insertAdjacentHTML('beforeend', '<span class="leak-done">Fixed</span>');
    const i = card.dataset.leak;
    const hot = on => hole(i)?.classList.toggle('is-hot', on && !card.classList.contains('is-fixed'));
    card.addEventListener('mouseenter', () => hot(true));
    card.addEventListener('mouseleave', () => hot(false));
    card.addEventListener('focus', () => hot(true));
    card.addEventListener('blur', () => hot(false));
    const toggle = () => {
      const fixed = !card.classList.contains('is-fixed');
      card.classList.toggle('is-fixed', fixed);
      card.setAttribute('aria-pressed', String(fixed));
      hole(i)?.classList.toggle('is-fixed', fixed);
      hole(i)?.classList.remove('is-hot');
      const count = cards.filter(c => c.classList.contains('is-fixed')).length;
      meter.textContent = String(count);
      art.classList.toggle('all-fixed', count === cards.length);
      art.querySelector('.leak-meter').lastChild.textContent = count === cards.length ? ' of 4 leaks patched. That is the plan.' : ' of 4 leaks patched';
    };
    card.addEventListener('click', toggle);
    card.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } });
  });
})();
