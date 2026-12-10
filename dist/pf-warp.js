// Portfolio hero: the Warp Carousel showing real work made for clients.
// Video cards play only while they face the viewer; photo cards show the finished piece.
(() => {
  const el = document.querySelector('[data-warp]');
  if (!el || !window.WarpCarousel) return;

  const GOLD = '#f2cf63';
  const v = (n, title, tag, footer) => ({ title, tag, footer, compact: true, video: `media/work/${n}.mp4`, poster: `media/work/${n}.webp` });
  const cards0 = [
    v('clip-artwiney', 'Art and Wine night', 'Restaurant · Event invite', 'Invite reel with the ticket details'),
    { title: 'Cinnamon roll making', tag: 'Bakery · Instagram reel', footer: '5.8M views', footerColor: GOLD,
      image: 'media/reel-cinnamon-rolls.webp' },
    v('clip-pizzapour', 'See you at Pizza & Pour', 'Restaurant · Weekly promo', 'Wednesday promo reel'),
    v('v2-cases', 'The pastry case, up close', 'Bakery · Reel', 'Filmed and edited for a bakery café'),
    v('clip-chef', 'Meet the chef', 'Restaurant · Interview', 'Captioned chef interview'),
    { title: 'Room before and after', tag: 'Home organizing · Facebook', footer: '1.4M views', footerColor: GOLD,
      image: 'media/reel-room-before.webp' },
    v('clip-0917', 'Breakfast, served', 'Café · Menu reel', 'Breakfast menu reel'),
    v('v2-panettone', 'Panettone is back', 'Bakery · Holiday launch', 'Launch reel for a seasonal bake'),
    v('clip-1002', 'Jazz on a cozy patio', 'Restaurant · Date night', 'Fall date-night promo reel'),
    { title: 'Jazz night with James Ambrose', tag: 'Restaurant · Event poster', footer: 'Poster for a live music night',
      image: 'media/work/p2-jazz.webp' },
    v('clip-0901', 'You deserve pizza and wine', 'Restaurant · Midweek promo', 'Halfway-through-the-week reel'),
    v('v2-coffee', 'Weekend coffee and pastries', 'Café · Reel', 'Weekend promo reel for a café'),
    { title: 'Which pie is yours?', tag: 'Bakery · Pre-order story', footer: 'Story for holiday pie pre-orders',
      image: 'media/work/p2-pies.webp' },
    v('clip-0728', 'To support small businesses', 'Restaurant · Reel', 'Pizza and wine reel with on-screen text'),
    v('v2-happyhour', 'Happy hour, answered', 'Restaurant · Promo story', 'Happy hour promo for a restaurant'),
    v('v2-salad', 'A new winter salad', 'Restaurant · Menu reel', 'Menu launch reel for a new dish'),
    { title: 'Garage before and after', tag: 'Home organizing · Photo', footer: 'Before and after for a home service client',
      image: 'media/work/img-32.webp' }
  ];

  const cards = cards0.map(c => ({ ...c, compact: true }));

  WarpCarousel.mount(el, {
    cards,
    background: '#ffffff',
    glow: '#ffffff', // no coloured haze above and below the cards
    warp: .12, // soft lens blur at the edges; 1 is the full neon flare
    font: 'Geist, Inter, Arial, sans-serif',
    interval: 4.2,
    step: 1,
    maxTexture: 560, // seventeen cards stay light on memory
    ariaLabel: 'Work I created for my clients'
  });
})();
