// Portfolio hero: the Warp Carousel with real results, in brand colours.
(() => {
  const el = document.querySelector('[data-warp]');
  if (!el || !window.WarpCarousel) return;

  // A 6 x 7 colour mesh: four corners blended, plus one lit spot.
  const hex = c => { const n = parseInt(c.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  const out = c => '#' + c.map(v => Math.round(Math.max(0, Math.min(255, v))).toString(16).padStart(2, '0')).join('');
  const mesh = (tl, tr, bl, br, spot, sx, sy, sr = 1.6) => {
    const [a, b, c, d, s] = [tl, tr, bl, br, spot].map(hex), cells = [];
    for (let j = 0; j < 7; j++) for (let i = 0; i < 6; i++) {
      const u = i / 5, v = j / 6;
      const base = a.map((_, k) => (a[k] * (1 - u) + b[k] * u) * (1 - v) + (c[k] * (1 - u) + d[k] * u) * v);
      const w = Math.exp(-((i - sx) ** 2 + (j - sy) ** 2) / (sr * sr));
      cells.push(out(base.map((x, k) => x * (1 - w) + s[k] * w)));
    }
    return cells;
  };

  const cards = [
    {
      title: 'Restaurant sales\nfrom marketing', value: '$1.32', unit: 'M', footer: 'Toast-attributed sales',
      detail: 'wave', accent: '#c9a227', numeral: ['#ffffff', '#ffe08a'], glow: '#1735e8',
      mesh: mesh('#051650', '#123499', '#0b2a8c', '#1735e8', '#5f7bff', 4.2, 5.2)
    },
    {
      title: 'Views on my\ntop 5 reels', value: '7.5', unit: 'M+', footer: 'Instagram and Facebook',
      detail: 'ring', accent: '#a9b8ff', numeral: ['#ffffff', '#c9d2ff'], glow: '#a9b8ff',
      mesh: mesh('#123499', '#051650', '#1735e8', '#0a1f6e', '#8fa2ff', 1.2, 1.4)
    },
    {
      title: 'Home service\nstartup sales', value: '$109.2', unit: 'K', footer: 'Website, SEO and sales',
      detail: 'slider', sliderPct: 100, labels: ['Feb 2025', 'May 2026'], accent: '#ffffff',
      numeral: ['#ffffff', '#ffffff'], glow: '#1735e8',
      mesh: mesh('#1735e8', '#2a4bff', '#0b2a8c', '#051650', '#7d93ff', 3.6, 1.0)
    },
    {
      title: 'Sales from email\nin 30 days', value: '$54', unit: 'K', footer: 'Toast email and SMS',
      detail: 'none', accent: '#c9a227', numeral: ['#fff7dc', '#ffffff'], glow: '#c9a227',
      mesh: mesh('#3a2a05', '#8a6d12', '#051650', '#123499', '#c9a227', 4.0, 0.6, 2)
    }
  ];

  WarpCarousel.mount(el, {
    cards,
    background: '#051650',
    warp: .12, // soft lens blur at the edges; 1 is the full neon flare
    font: 'Geist, Inter, Arial, sans-serif',
    interval: 3.6667,
    step: 1,
    ariaLabel: 'Results from my client work'
  });
})();
