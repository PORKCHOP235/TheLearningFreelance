// Client video clips for the portfolio wall. Rendered by tools/video_render.py with brand names
// and logos blurred or cut, muted and sized for the web. Captions never name a client brand.
const c = (id, title, tag = 'Restaurant · Reel', href = '#social-results') =>
  ({ src: `media/work/clip-${id}.mp4`, poster: `media/work/clip-${id}.webp`, title, tag, href });
export const CLIPS = [
  c('0811', 'Margherita from the oven'),
  c('1002', 'Jazz on a cozy patio'),
  c('0911', 'Latte art'),
  c('0917', 'Breakfast reel'),
  c('pizzapour', 'Pizza & Pour Wednesday'),
  c('0709a', 'Restaurant tour', 'Restaurant · Promo film', '#restaurant'),
  c('chef', 'Chef interview', 'Restaurant · Story'),
  c('artwine', 'Art & Wine night', 'Restaurant · Events', '#restaurant'),
  c('0921', 'Brunch on the patio'),
  c('0901', 'Midweek pizza and wine'),
  c('0728', 'Supporting small business'),
  c('0709b', 'Behind the scenes', 'Restaurant · Promo film', '#restaurant'),
  c('0427', 'Patio and dining room', 'Restaurant · Reel'),
  c('0914', 'Lunch by the window'),
  c('artwiney', 'Art & Wine invite', 'Restaurant · Events', '#restaurant'),
];
