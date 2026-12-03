/* Recent work stack: one card at a time slides off to the left, the next steps forward.
   Auto-advances while on screen (paused on hover, focus, the pause button, or reduced motion).
   Only the front video plays. Swipe, arrow keys, or the buttons move it by hand. */
(function () {
  var root = document.querySelector('[data-work-stack]');
  if (!root) return;
  var stack = root.querySelector('.ws-stack');
  var cards = Array.prototype.slice.call(stack.querySelectorAll('.ws-card'));
  var n = cards.length;
  if (!n) return;
  var countEl = root.querySelector('.ws-count b');
  var titleEl = root.querySelector('.ws-title');
  var tagEl = root.querySelector('.ws-tag');
  var toggle = root.querySelector('[data-ws="toggle"]');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var DELAY = 3800, SLIDE = 620;
  var idx = 0, timer = null, busy = false, inView = false, hover = false, userPaused = reduce;

  function pos(k) {
    var rel = (k - idx + n) % n;
    return rel <= 2 ? String(rel) : 'hidden';
  }
  function layout(skip) {
    cards.forEach(function (c, k) {
      if (c === skip) return;
      c.dataset.pos = pos(k);
      c.setAttribute('aria-hidden', pos(k) === '0' ? 'false' : 'true');
    });
  }
  function snapTo(c, p) {
    c.classList.add('ws-snap');
    c.dataset.pos = p;
    void c.offsetWidth;
    c.classList.remove('ws-snap');
  }
  function media() {
    cards.forEach(function (c, k) {
      var v = c.querySelector('video');
      if (!v) return;
      if (k === idx && inView && !reduce) {
        v.preload = 'auto';
        var p = v.play();
        if (p && p.catch) p.catch(function () {});
      } else if (!v.paused) {
        v.pause();
      }
    });
  }
  function meta() {
    var c = cards[idx];
    countEl.textContent = (idx + 1 < 10 ? '0' : '') + (idx + 1);
    titleEl.textContent = c.getAttribute('data-title');
    tagEl.textContent = c.getAttribute('data-tag');
  }
  function go(dir) {
    if (busy) return;
    busy = true;
    if (dir > 0) {
      var leaving = cards[idx];
      leaving.dataset.pos = 'out';
      idx = (idx + 1) % n;
      layout(leaving);
      setTimeout(function () { snapTo(leaving, pos(cards.indexOf(leaving))); busy = false; }, SLIDE);
    } else {
      idx = (idx - 1 + n) % n;
      snapTo(cards[idx], 'out');
      layout();
      setTimeout(function () { busy = false; }, SLIDE);
    }
    meta();
    media();
    schedule();
  }
  function running() { return inView && !hover && !userPaused; }
  function schedule() {
    clearTimeout(timer);
    if (running()) timer = setTimeout(function () { go(1); }, DELAY);
  }
  function setPaused(p) {
    userPaused = p;
    if (toggle) {
      toggle.setAttribute('aria-pressed', p ? 'true' : 'false');
      toggle.setAttribute('aria-label', p ? 'Play slideshow' : 'Pause slideshow');
    }
    schedule();
  }

  root.addEventListener('click', function (e) {
    var b = e.target.closest('[data-ws]');
    if (!b) return;
    var a = b.getAttribute('data-ws');
    if (a === 'next') go(1);
    else if (a === 'prev') go(-1);
    else if (a === 'toggle') setPaused(!userPaused);
  });
  stack.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight') { e.preventDefault(); go(1); }
    else if (e.key === 'ArrowLeft') { e.preventDefault(); go(-1); }
  });
  var x0 = null, moved = false;
  stack.addEventListener('pointerdown', function (e) { x0 = e.clientX; moved = false; });
  stack.addEventListener('pointermove', function (e) { if (x0 !== null && Math.abs(e.clientX - x0) > 8) moved = true; });
  stack.addEventListener('pointerup', function (e) {
    if (x0 === null) return;
    var dx = e.clientX - x0;
    x0 = null;
    if (dx < -40) go(1);
    else if (dx > 40) go(-1);
    else if (!moved) go(1);
  });
  stack.addEventListener('pointercancel', function () { x0 = null; });
  root.addEventListener('mouseenter', function () { hover = true; schedule(); });
  root.addEventListener('mouseleave', function () { hover = false; schedule(); });
  root.addEventListener('focusin', function () { hover = true; schedule(); });
  root.addEventListener('focusout', function (e) { if (!root.contains(e.relatedTarget)) { hover = false; schedule(); } });

  var onScreen = !('IntersectionObserver' in window);
  function refresh() {
    inView = onScreen && !document.hidden;
    media();
    schedule();
  }
  if (!onScreen) {
    new IntersectionObserver(function (entries) {
      onScreen = entries[0].isIntersecting;
      refresh();
    }, { threshold: 0.35 }).observe(stack);
  }
  document.addEventListener('visibilitychange', refresh);
  inView = onScreen;

  layout();
  meta();
  setPaused(userPaused);
  media();
})();
