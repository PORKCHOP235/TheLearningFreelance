// Portfolio gallery: a curved wall of Jonel's real work,
// in warm dusk light. Drag to spin, click a panel to open its case study. Self-hosted (CSP-safe).
import * as THREE from 'three';
import { CLIPS } from './clips.js';

// Each panel: the real proof image, its headline (word for word from the case studies) and where it leads.
const WORK = [
  { img: 'media/reel-cinnamon-rolls.webp', title: 'Cinnamon roll making', tag: 'Instagram reel', href: '#social-results', tall: true },
  { img: 'media/reel-room-before.webp', title: 'Room before and after', tag: 'Facebook reel', href: '#social-results', tall: true },
  { img: 'media/reel-closet-before.webp', title: 'Closet before and after', tag: 'Facebook reel', href: '#social-results', tall: true },
  { img: 'media/reel-bedroom-before.webp', title: 'Bedroom before and after', tag: 'Facebook reel', href: '#social-results', tall: true },
  { img: 'media/reel-vanilla-cake.webp', title: 'Vanilla bombe cake', tag: 'Instagram reel', href: '#social-results', tall: true },
];
// Client creative work. Brand names and logos are blurred in the files (tools/blur_work_images.py,
// tools/video_brands.py), so no caption names a client brand either.
const R_ = '#restaurant', H_ = '#home-services';
const POSTS = [
  { img: 'media/work/img-27.webp', title: 'Jazz night poster', tag: 'Restaurant · Events', href: R_ },
  { img: 'media/work/img-24.webp', title: 'New cocktails launch', tag: 'Restaurant · Menu', href: R_ },
  { img: 'media/work/img-22.webp', title: 'Pizza & Pour Wednesday', tag: 'Restaurant · Promo', href: R_ },
  { img: 'media/work/img-35.webp', title: 'Pastry flat lay', tag: 'Restaurant · Photography', href: R_ },
  { img: 'media/work/img-31.webp', title: 'World Cup watch party', tag: 'Restaurant · Events', href: R_ },
  { img: 'media/work/img-21.webp', title: 'How to book your event', tag: 'Restaurant · Events', href: R_ },
  { img: 'media/work/img-29.webp', title: 'Private events flyer', tag: 'Restaurant · Events', href: R_ },
  { img: 'media/work/img-30.webp', title: 'Welcome email', tag: 'Restaurant · Email', href: R_ },
  { img: 'media/work/img-25.webp', title: 'Happy hour specials', tag: 'Restaurant · Promo', href: R_ },
  { img: 'media/work/img-37.webp', title: 'Evening flatbread and cocktail', tag: 'Restaurant · Photography', href: R_ },
  { img: 'media/work/img-23.webp', title: 'Delivery launch post', tag: 'Restaurant · Promo', href: R_ },
  { img: 'media/work/img-28.webp', title: 'Ube cheesecake launch', tag: 'Restaurant · Social', href: R_ },
  { img: 'media/work/img-19.webp', title: 'Weekend café post', tag: 'Restaurant · Social', href: R_ },
  { img: 'media/work/img-36.webp', title: 'Vermouth and shrimp pairing', tag: 'Restaurant · Photography', href: R_ },
  { img: 'media/work/img-38.webp', title: 'Pizza & Pour specials', tag: 'Restaurant · Promo', href: R_ },
  { img: 'media/work/img-26.webp', title: 'Happy hour bites', tag: 'Restaurant · Photography', href: R_ },
  { img: 'media/work/img-20.webp', title: 'Labor Day post', tag: 'Home organizing · Social', href: H_ },
  { img: 'media/work/img-32.webp', title: 'Garage makeover', tag: 'Home organizing · Before & after', href: H_ },
  { img: 'media/work/img-33.webp', title: 'Garage makeover', tag: 'Home organizing · Before & after', href: H_ },
  { img: 'media/work/img-34.webp', title: 'Garage makeover', tag: 'Home organizing · Before & after', href: H_ },
];
const VIDEO = { src: 'media/tlf-intro.mp4?v=2', poster: 'media/tlf-intro-poster.jpg?v=3', title: 'How I work, in one minute', tag: 'Intro video', href: '#restaurant' };

const root = document.getElementById('pf3d');

function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
const loadImg = src => new Promise(res => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; });

// A website-style card: the proof image framed like a page, the headline and a tag under it.
function drawMedia(g, img, item, w, ih) {
  const iw = img.videoWidth || img.width, ihh = img.videoHeight || img.height;
  if (!iw) return;
  if (item.tall || iw < ihh * 1.05) {
    g.fillStyle = '#081a5c'; g.fillRect(0, 0, w, ih);
    const s = ih / ihh, dw = iw * s; g.drawImage(img, (w - dw) / 2, 0, dw, ih);
  } else {
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, w, ih);
    const s = Math.max(w / iw, ih / ihh); g.drawImage(img, (iw - w / s) / 2, 0, w / s, ih / s, 0, 0, w, ih);
  }
}
/** Redraw only the picture area of a card (used for playing clips). */
function paintMedia(tex, src, item) {
  const c = tex.image, g = c.getContext('2d'), w = c.width, ih = c.height - 112;
  g.save(); rr(g, 0, 0, w, c.height, 26); g.clip(); drawMedia(g, src, item, w, ih); g.restore();
  if (item.clip) { g.fillStyle = 'rgba(5,22,80,.75)'; g.beginPath(); g.arc(44, 44, 22, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(37, 32); g.lineTo(37, 56); g.lineTo(57, 44); g.closePath(); g.fill(); }
  tex.needsUpdate = true;
}
function cardCanvas(img, item, w = 680, h = 620) {
  const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
  rr(g, 0, 0, w, h, 26); g.fillStyle = '#0b1437'; g.fill(); g.save(); rr(g, 0, 0, w, h, 26); g.clip();
  const ih = h - 112;
  if (img) drawMedia(g, img, item, w, ih);
  g.restore();
  if (item.clip) { g.fillStyle = 'rgba(5,22,80,.75)'; g.beginPath(); g.arc(44, 44, 22, 0, 7); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.moveTo(37, 32); g.lineTo(37, 56); g.lineTo(57, 44); g.closePath(); g.fill(); }
  g.fillStyle = '#c9a227'; g.font = '600 24px Inter, Arial, sans-serif'; g.fillText(item.tag.toUpperCase(), 30, ih + 40);
  g.fillStyle = '#ffffff'; g.font = '800 38px Geist, Inter, Arial, sans-serif'; g.fillText(item.title, 30, ih + 88);
  g.fillStyle = '#1735e8'; g.beginPath(); g.arc(w - 46, ih + 64, 20, 0, 7); g.fill();
  g.strokeStyle = '#fff'; g.lineWidth = 4; g.beginPath(); g.moveTo(w - 54, ih + 72); g.lineTo(w - 38, ih + 56); g.moveTo(w - 50, ih + 56); g.lineTo(w - 38, ih + 56); g.lineTo(w - 38, ih + 68); g.stroke();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
}

async function start() {
  const canvas = root.querySelector('canvas');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace; renderer.toneMapping = THREE.ACESFilmicToneMapping; renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x051650, 16, 34);
  const camera = new THREE.PerspectiveCamera(46, 1.6, 0.1, 100);

  scene.add(new THREE.HemisphereLight(0xc9d6ff, 0x051650, 1.4));
  const key = new THREE.DirectionalLight(0xffe2c4, 2.4); key.position.set(3, 7, 6); key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024); Object.assign(key.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 1, far: 20 }); scene.add(key);
  const rim = new THREE.DirectionalLight(0x1735e8, 2.2); rim.position.set(-2, 4, -6); scene.add(rim);

  const world = new THREE.Group(); scene.add(world);
  // navy floor with a thin gold ring under the wall
  const ground = new THREE.Mesh(new THREE.CircleGeometry(16, 64), new THREE.MeshStandardMaterial({ color: 0x0a1d5c, roughness: 0.9 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  const ring = new THREE.Mesh(new THREE.RingGeometry(7.55, 7.62, 128), new THREE.MeshBasicMaterial({ color: 0xc9a227, toneMapped: false }));
  ring.rotation.x = -Math.PI / 2; ring.position.y = 0.01; scene.add(ring);

  // the wall of work: a full ring, three rows, spin it all the way round
  // Creative work only (no dashboards or figures): mix videos, posters and reels column by column
  const lists = [[...CLIPS], [...POSTS], ['intro', ...WORK]], items = [];
  for (let k = 0; lists.some(l => l.length); k++) { const l = lists[k % 3].length ? lists[k % 3] : lists.find(x => x.length); items.push(l.shift()); }
  const rows = [1.25, 3.4, 5.55], cols = Math.ceil(items.length / rows.length);
  const PW = 2.2, PH = 2.0, R = Math.max(7.6, (PW + 0.3) / (2 * Math.sin(Math.PI / cols)));
  ring.geometry.dispose(); ring.geometry = new THREE.RingGeometry(R + 0.15, R + 0.22, 160);
  const step = Math.PI * 2 / cols;
  const panels = [], clips = [];
  let visible = true;
  const imgs = await Promise.all(items.map(it => (it === 'intro' ? loadImg(VIDEO.poster) : loadImg(it.poster || it.img))));
  items.forEach((it, i) => {
    const col = Math.floor(i / rows.length), r = i % rows.length;
    const data = it === 'intro' ? { ...VIDEO, img: VIDEO.poster, clip: VIDEO.src } : (it.src ? { ...it, clip: it.src } : it);
    const card = cardCanvas(imgs[i], data);
    const a = (col - (col > cols / 2 ? cols : 0)) * step, y = rows[r];
    const mat = new THREE.MeshBasicMaterial({ map: card, transparent: true, toneMapped: false, fog: true });
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(PW, PH), mat);
    mesh.position.set(Math.sin(a) * R, y, -Math.cos(a) * R);
    mesh.lookAt(0, y, 0); if (r === 2) mesh.rotateX(-0.1);
    mesh.userData = { ...data, card, posterImg: imgs[i] };
    world.add(mesh); panels.push(mesh);
    const glow = new THREE.Mesh(new THREE.PlaneGeometry(PW + 0.14, PH + 0.14), new THREE.MeshBasicMaterial({ color: 0x3d6bff, transparent: true, opacity: 0.2, depthWrite: false, toneMapped: false }));
    glow.position.copy(mesh.position).multiplyScalar(1.004); glow.quaternion.copy(mesh.quaternion); world.add(glow); mesh.userData.glow = glow;
    if (data.clip) clips.push(mesh);
  });
  // Videos: a clip plays (muted) only while its card faces the viewer, four at a time at most.
  const MAX_PLAYING = 4, wp = new THREE.Vector3();
  function videoFor(mesh) {
    const u = mesh.userData;
    if (!u.video) {
      const v = document.createElement('video'); Object.assign(v, { src: u.clip, muted: true, loop: true, playsInline: true, preload: 'none' });
      v.setAttribute('muted', ''); v.setAttribute('playsinline', '');
      u.video = v;
    }
    return u.video;
  }
  function updateClips() {
    const front = clips.map(m => { m.getWorldPosition(wp); return { m, d: Math.abs(Math.atan2(wp.x, -wp.z)) }; })
      .filter(o => o.d < 0.62).sort((p, q) => p.d - q.d).slice(0, MAX_PLAYING).map(o => o.m);
    for (const m of clips) {
      const u = m.userData, on = visible && !calm && front.includes(m);
      if (on && !u.active) { u.active = true; videoFor(m).play().catch(() => {}); }
      else if (!on && u.active) { u.active = false; u.video.pause(); if (u.posterImg) paintMedia(u.card, u.posterImg, u); }
    }
  }

  // camera, drag to spin, hover and click
  let spin = 0, vel = 0, target = 0, dragging = false, lastX = 0, moved = 0;
  const ray = new THREE.Raycaster(), mouse = new THREE.Vector2(); let hover = null;
  const setMouse = e => { const r = canvas.getBoundingClientRect(); mouse.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1); };
  canvas.addEventListener('pointerdown', e => { dragging = true; moved = 0; lastX = e.clientX; canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener('pointermove', e => {
    if (dragging) { const dx = e.clientX - lastX; lastX = e.clientX; moved += Math.abs(dx); target += dx * 0.004; }
    setMouse(e); ray.setFromCamera(mouse, camera); const hit = ray.intersectObjects(panels, true)[0];
    const p = hit && panels.includes(hit.object) ? hit.object : null;
    if (p !== hover) { hover = p; }
    canvas.style.cursor = dragging ? 'grabbing' : p ? 'pointer' : 'grab';
  });
  canvas.addEventListener('pointerup', e => {
    dragging = false;
    if (moved > 6) return;
    setMouse(e); ray.setFromCamera(mouse, camera); const hit = ray.intersectObjects(panels, true)[0];
    if (!hit) return;
    const el = document.querySelector(hit.object.userData.href); if (el) el.scrollIntoView({ behavior: calm ? 'auto' : 'smooth' });
  });
  canvas.addEventListener('pointerleave', () => { hover = null; });

  function size() {
    const w = root.clientWidth, h = root.clientHeight; renderer.setSize(w, h, false); camera.aspect = w / h;
    const narrow = w / h < 1.1; camera.fov = narrow ? 62 : 50; camera.updateProjectionMatrix();
    camera.position.set(0, 3.4, narrow ? 4.0 : 5.4); camera.lookAt(0, narrow ? 3.3 : 2.55, -2);
  }
  new ResizeObserver(size).observe(root); size();

  new IntersectionObserver(([e]) => { visible = e.isIntersecting; updateClips(); }).observe(root);
  root.classList.add('pf3d-ready');
  const clock = new THREE.Clock(); let paintTick = -1;
  renderer.setAnimationLoop(() => {
    const dt = Math.min(clock.getDelta(), 0.1); if (!visible) return;
    const t = clock.elapsedTime;
    if (!dragging && !calm) target += 0.0006;
    if ((t * 4 | 0) !== updateClips.tick) { updateClips.tick = t * 4 | 0; updateClips(); }
    if ((t * 24 | 0) !== paintTick) { paintTick = t * 24 | 0; for (const m of clips) { const u = m.userData; if (u.active && u.video.readyState >= 2) paintMedia(u.card, u.video, u); } }
    spin += (target - spin) * 0.08; world.rotation.y = spin;
    for (const p of panels) {
      const on = p === hover, k = on ? 1.06 : 1;
      p.scale.lerp(new THREE.Vector3(k, k, 1), 0.15); p.userData.glow.scale.copy(p.scale);
      p.userData.glow.material.opacity += ((on ? 0.7 : 0.2) - p.userData.glow.material.opacity) * 0.15;
    }
    renderer.render(scene, camera);
  });
}

if (root) start().catch(err => { console.error(err); root.classList.add('pf3d-failed'); });
