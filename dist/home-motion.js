// Home page motion (GSAP). One system: text rises out of a mask, blocks rise and fade,
// groups arrive one after another. Everything plays once; nothing loops.
// Reduced-motion visitors get the static page.
(() => {
  if (!window.gsap || !window.ScrollTrigger) return;
  gsap.registerPlugin(ScrollTrigger, SplitText, DrawSVGPlugin);

  const EASE = 'power3.out';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const mm = gsap.matchMedia();
  const mmCleanup = [];

  mm.add('(prefers-reduced-motion: no-preference)', () => {
    // GSAP takes over from the old CSS / IntersectionObserver fade-ins
    document.documentElement.classList.add('gs');
    document.body.classList.remove('m-anim');

    // Smooth scrolling (Lenis), driven by GSAP's clock so ScrollTrigger stays in step
    let lenis = null;
    if (window.Lenis) {
      lenis = new Lenis({ lerp: .1, wheelMultiplier: 1, autoRaf: false });
      lenis.on('scroll', ScrollTrigger.update);
      const raf = time => lenis.raf(time * 1000);
      gsap.ticker.add(raf);
      gsap.ticker.lagSmoothing(0);
      // In-page links glide to their section and stop below the sticky header
      const onLink = e => {
        const a = e.target.closest('a[href^="#"]');
        if (!a || a.getAttribute('href') === '#main') return;
        const id = a.getAttribute('href').slice(1);
        const target = id ? document.getElementById(id) : 0;
        if (target === null) return;
        e.preventDefault();
        // Lenis already honours the page's scroll-padding-top (room for the sticky header)
        lenis.scrollTo(target, { duration: 1.2 });
        if (id) history.replaceState(null, '', '#' + id);
      };
      document.addEventListener('click', onLink);
      mmCleanup.push(() => { gsap.ticker.remove(raf); document.removeEventListener('click', onLink); lenis.destroy(); });
    }

    const rise = (targets, trigger, vars = {}) => gsap.from(targets, {
      y: 32, autoAlpha: 0, duration: .9, ease: EASE, stagger: .1,
      scrollTrigger: { trigger: trigger || targets, start: 'top 85%', toggleActions: 'play none none none' }, ...vars
    });

    // Headings: lines rise out of a mask, re-split on resize
    const splitHeading = (h, trigger) => SplitText.create(h, {
      type: 'lines', mask: 'lines', autoSplit: true,
      onSplit: self => gsap.from(self.lines, {
        yPercent: 110, duration: 1, ease: 'power4.out', stagger: .09,
        scrollTrigger: { trigger: trigger || h, start: 'top 88%', toggleActions: 'play none none none' }
      })
    });

    /* ---------- Header + hero (on load) ---------- */
    const hero = $('.photo-hero');
    const tl = gsap.timeline({ defaults: { ease: EASE } });
    tl.from('header.nav, .nav', { y: -24, autoAlpha: 0, duration: .7 });
    if (hero) tl.from(hero.querySelector('img'), { autoAlpha: 0, duration: 1.4, ease: 'power2.out' }, 0)
      .from(hero.querySelector('.eyebrow'), { y: 16, autoAlpha: 0, duration: .6 }, .2)
      .from($$('.hw > span', hero), { yPercent: 115, duration: 1.05, ease: 'power4.out', stagger: .12 }, .3)
      .from(hero.querySelector('.photo-hero-copy > p:not(.eyebrow)'), { y: 20, autoAlpha: 0, duration: .8 }, .75)
      .from(hero.querySelector('.actions'), { y: 16, autoAlpha: 0, duration: .7 }, .9)
      .from($$('.hero-stats > div', hero), { y: 24, autoAlpha: 0, duration: .8, stagger: .1 }, 1.05);

    /* ---------- Section headings, eyebrows, leads ---------- */
    document.fonts.ready.then(() => {
      $$('main section:not(.photo-hero):not(.ehero):not(.eh-note) h2').forEach(h => splitHeading(h));
      ScrollTrigger.refresh();
    });
    $$('main section:not(.photo-hero):not(.ehero) .eyebrow').forEach(e => rise(e, e, { y: 14, duration: .6 }));
    $$('.leaks-lead, .levers > .lead, .rm-head .lead, .leak-close, .contact-grid > div > p')
      .forEach(p => rise(p, p, { y: 20, delay: .15 }));

    /* ---------- Leaks ---------- */
    const lv = $('.leak-video');
    if (lv) gsap.from(lv, {
      clipPath: 'inset(12% 8% 12% 8% round 20px)', autoAlpha: 0, duration: 1.2, ease: 'power3.inOut',
      scrollTrigger: { trigger: lv, start: 'top 85%', toggleActions: 'play none none none' }
    });
    rise($$('.leaks-band .leak'), '.leaks-band .leak-grid', { y: 40, stagger: .12 });

    /* ---------- Services ---------- */
    rise($$('.lever'), '.lever-grid', { y: 48, stagger: .12 });
    rise('.levers .m-actions', null);

    /* ---------- How: line draws with the scroll, steps arrive in order ---------- */
    const steps = $('.rm-steps');
    if (steps) {
      const line = document.createElement('span');
      line.className = 'rm-line';
      line.setAttribute('aria-hidden', 'true');
      steps.prepend(line);
      gsap.fromTo(line, { '--p': 0 }, {
        '--p': 1, ease: 'none',
        scrollTrigger: { trigger: steps, start: 'top 75%', end: 'bottom 70%', scrub: .6 }
      });
      $$('.rm-step', steps).forEach((step, i) => {
        const st = { trigger: step, start: 'top 82%', toggleActions: 'play none none none' };
        gsap.timeline({ scrollTrigger: st, delay: innerWidth > 1100 ? i * .12 : 0 })
          .from($('.rm-num', step), { scale: .4, autoAlpha: 0, duration: .55, ease: 'back.out(2)' })
          .from($('.rm-label', step), { x: -12, autoAlpha: 0, duration: .5, ease: EASE }, .1)
          .from($$('h3, p', step), { y: 28, autoAlpha: 0, duration: .8, ease: EASE, stagger: .06 }, .15)
          .from($$('.rm-ico svg > *', step), { drawSVG: 0, duration: 1, ease: 'power2.inOut', stagger: .1 }, .2);
      });
      rise('.how .m-actions', null);
    }

    /* ---------- Results ---------- */
    rise($$('.proof .case'), '.proof .cases', { y: 48, stagger: .14 });
    $$('.proof .numbers strong').forEach(el => {
      const m = el.textContent.trim().match(/^(\$?)([\d.]+)(\D*)$/);
      if (!m) return;
      const [, pre, num, post] = m, dec = (num.split('.')[1] || '').length, o = { v: 0 };
      gsap.to(o, {
        v: +num, duration: 1.4, ease: 'power2.out',
        scrollTrigger: { trigger: el, start: 'top 90%', toggleActions: 'play none none none' },
        onUpdate: () => { el.textContent = pre + o.v.toFixed(dec) + post; },
        onComplete: () => { el.textContent = pre + num + post; }
      });
    });
    rise($$('.proof .reels-head, .proof .reel-group-head'), '.proof .reel-groups', { y: 20 });
    rise($$('.proof .reel'), '.proof .reel-groups', { y: 40, scale: .96, stagger: .08, delay: .15 });
    rise($$('.proof-work .ws-copy > *'), '.proof-work', { y: 24 });
    rise('.proof-work .ws-stage', '.proof-work', { y: 60, duration: 1.1, delay: .1 });
    rise($$('.proof-work .ws-panel > *'), '.proof-work .ws-panel', { y: 20, delay: .3 });

    /* ---------- About + video ---------- */
    rise($$('.about-video .iv-copy > p:not(.eyebrow)'), '.about-video', { y: 20, delay: .15 });
    const player = $('.about-video .iv-player');
    if (player) gsap.from(player, {
      clipPath: 'inset(10% 10% 10% 10% round 20px)', autoAlpha: 0, duration: 1.2, ease: 'power3.inOut',
      scrollTrigger: { trigger: player, start: 'top 85%', toggleActions: 'play none none none' }
    });

    /* ---------- Contact ---------- */
    rise('#inquiry', '#inquiry', { y: 48, duration: 1 });
    rise($$('#inquiry label'), '#inquiry', { y: 16, stagger: .05, delay: .25, duration: .6 });

    // Media and lazy images change the page height; keep trigger points honest
    addEventListener('load', () => ScrollTrigger.refresh());

    return () => {
      document.documentElement.classList.remove('gs');
      $$('.rm-line').forEach(l => l.remove());
      mmCleanup.splice(0).forEach(fn => fn());
    };
  });
})();
