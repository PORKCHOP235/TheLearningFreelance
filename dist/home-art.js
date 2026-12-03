// Home page leak bucket: hovering a problem lights up its hole, selecting it patches the leak.
(() => {
  const art = document.querySelector('.leak-art');
  const cards = [...document.querySelectorAll('.leaks-band .leak[data-leak]')];
  if (!art || !cards.length) return;
  const holes = [...art.querySelectorAll('.la-hole')];
  const meter = art.querySelector('.leak-meter b');
  const hole = i => holes.find(h => h.dataset.leak === String(i));
  // Touch screens: the hint says tap, and a small counter above the cards stays in view
  const touch = matchMedia('(hover: none)').matches;
  const hint = art.querySelector('figcaption small');
  if (touch && hint) hint.textContent = 'Tap a problem below to patch it';
  const grid = document.querySelector('.leaks-band .leak-grid');
  let sticky = null;
  if (grid) {
    // The counter and the cards share one wrapper, so the counter stops pinning at the last card
    const stack = document.createElement('div'); stack.className = 'leak-stack';
    grid.before(stack);
    stack.insertAdjacentHTML('beforeend', '<div class="leak-sticky" aria-hidden="true"><span class="dots"><i></i><i></i><i></i><i></i></span><span><b>0</b> of 4 leaks patched</span></div>');
    stack.append(grid);
    sticky = stack.firstElementChild;
    // Sit just under the sticky header, whatever its height on this screen
    const header = document.querySelector('header.nav, .nav');
    const place = () => { if (header) sticky.style.top = `${Math.round(header.getBoundingClientRect().height) + 10}px`; };
    place(); addEventListener('resize', place);
  }

  // Coin video: when every leak is patched, the coins stack back up (reversed clip) and stay there.
  // Unpatch one and the losing loop picks up from the same frame.
  const fwd = art.querySelector('.lv-fwd'), back = art.querySelector('.lv-back');
  let wasAll = false;
  const money = all => {
    if (!fwd || !back || all === wasAll) return;
    wasAll = all;
    const D = fwd.duration || back.duration || 8.8;
    if (all) {
      back.currentTime = Math.max(0, D - fwd.currentTime);
      const show = () => { if (!wasAll) return; art.classList.add('is-back'); fwd.pause(); };
      const p = back.play();
      if (p && p.then) p.then(show, show); else show();
    } else {
      if (art.classList.contains('is-back')) fwd.currentTime = Math.min(D - 0.05, Math.max(0, D - back.currentTime));
      back.pause();
      art.classList.remove('is-back');
      const p = fwd.play();
      if (p && p.catch) p.catch(() => {});
    }
  };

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
      art.dataset.fixed = String(count);
      money(count === cards.length);
      if (sticky) {
        sticky.querySelector('b').textContent = String(count);
        sticky.querySelectorAll('.dots i').forEach((d, n) => d.classList.toggle('on', cards[n].classList.contains('is-fixed')));
        sticky.classList.toggle('done', count === cards.length);
      }
      art.querySelector('.leak-meter').lastChild.textContent = count === cards.length ? ' of 4 leaks patched. That is the plan.' : ' of 4 leaks patched';
    };
    card.addEventListener('click', toggle);
    card.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } });
  });
})();

