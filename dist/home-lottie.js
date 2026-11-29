// Home page Lottie animations: load when near the screen, play only while visible.
// Reduced motion shows the finished frame and never plays.
(() => {
  const boxes = [...document.querySelectorAll('[data-lottie]')];
  if (!boxes.length || !window.lottie) return;
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const anims = new Map();

  const load = box => {
    const anim = window.lottie.loadAnimation({
      container: box, renderer: 'svg', loop: !still, autoplay: false,
      path: box.dataset.lottie, rendererSettings: { preserveAspectRatio: 'xMidYMid meet' }
    });
    anim.addEventListener('DOMLoaded', () => {
      if (still) anim.goToAndStop(Math.round(anim.totalFrames * 0.65), true);
      else if (box.dataset.visible === '1') anim.play();
    });
    anims.set(box, anim);
  };

  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      const box = e.target;
      box.dataset.visible = e.isIntersecting ? '1' : '0';
      if (e.isIntersecting && !anims.has(box)) load(box);
      const anim = anims.get(box);
      if (!anim || still) return;
      if (e.isIntersecting) anim.play(); else anim.pause();
    });
  }, { rootMargin: '120px 0px' });
  boxes.forEach(b => io.observe(b));

  document.addEventListener('visibilitychange', () => {
    if (still) return;
    anims.forEach((anim, box) => {
      if (document.hidden) anim.pause();
      else if (box.dataset.visible === '1') anim.play();
    });
  });
})();
