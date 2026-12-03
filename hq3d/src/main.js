// VBM Creative HQ: a stroked-toon Three.js diorama for the Resources page.
// Look: stroked-toon (diorama skill preset). Models: Kenney CC0 packs + authored architecture.
// Everyone works at their desk, walks the work to the next office, takes a coffee break and
// returns. Click anyone to talk to them. All files are self-hosted (CSP: script-src 'self').
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { clone as skeletonClone } from 'three/addons/utils/SkeletonUtils.js';
import { createStrokedToon } from './stroked-toon.js';
import { createDioramaOrbit } from './orbit.js';
import { LOOKS, PEOPLE_FILES, buildPerson, makeSitClip } from './people.js';
import { SCREEN_KIND, drawRoleScreen, buildMonitor, buildStudioKit } from './digital.js';
import { buildHolos, updateHolos } from './hub.js';
import { makeFurniture } from './furniture.js';
import { AGENTS, RUNS } from './data.js';
import * as L from './layout.js';

const root = document.getElementById('ai-team');
if (root) start().catch(err => { console.error(err); const l = root.querySelector('.hq-loading'); if (l) l.textContent = 'The 3D office could not load on this device.'; });

async function start() {
  const panel = root.querySelector('.hq-panel');
  const sceneEl = root.querySelector('.hq-scene');
  const canvas = root.querySelector('#hq-canvas');
  const labels = root.querySelector('.hq-labels');
  const loading = root.querySelector('.hq-loading');
  const items = [...root.querySelectorAll('.hq-steps li')];
  const log = root.querySelector('.hq-log');
  const client = root.querySelector('.hq-client');
  const pauseBtn = root.querySelector('.hq-pause');
  const voiceBtn = root.querySelector('.hq-voice');
  const card = root.querySelector('.hq-card');
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const coarse = matchMedia('(pointer: coarse)').matches;
  const W = (x, y) => L.toW(x, y);

  /* ---------- Renderer, toon look, lights ---------- */
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  const look = createStrokedToon(renderer, { maxDpr: coarse ? 1.5 : 2, thickness: 0.0026 });
  renderer.shadowMap.enabled = true;
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(26, 1.6, 0.5, 400);
  scene.add(new THREE.HemisphereLight(0x9fb2f0, 0x2a2f4a, 1.35));
  const key = new THREE.DirectionalLight(0xffe0c2, 2.1);
  key.position.set(-18, 27, 15);
  key.castShadow = true;
  key.shadow.mapSize.set(coarse ? 1024 : 2048, coarse ? 1024 : 2048);
  Object.assign(key.shadow.camera, { left: -27, right: 27, top: 20, bottom: -20, near: 5, far: 100 });
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = 0.02;
  scene.add(key);
  const fill = new THREE.DirectionalLight(0x5c7cff, 1.0);
  fill.position.set(16, 12, -10);
  scene.add(fill);

  /* ---------- Materials ---------- */
  const RECOLOR = {
    wood: 0xc8946a, woodDark: 0x7a5638, carpet: 0x1f2f7a, carpetDarker: 0x0b1f6b, carpetBlue: 0x2f4cc7,
    plant: 0x3f9a55, metal: 0xc9d4dc, metalDark: 0x3e4a52, metalMedium: 0x5b6b74, metalLight: 0xeef2f6,
    glass: 0xbfd9e8, lamp: 0xfff1b8, carpetWhite: 0xf6f7fb, fur: 0xa5754c, _defaultMat: 0xffffff,
  };
  const matCache = new Map();
  function toon(color, opts = {}) {
    const k = `${color}|${JSON.stringify(opts)}`;
    if (!matCache.has(k)) {
      const { outline = true, ...rest } = opts;
      matCache.set(k, look.toon(color, { outline, ...rest }));
    }
    return matCache.get(k);
  }
  const M = {
    wall: toon(0xf4f2ee), wallEdge: toon(0xe3e7f0), navy: toon(0x0b1f6b), navyDeep: toon(0x051650), electric: toon(0x1735e8),
    gold: toon(0xc9a227), alu: toon(0xd3d9e4), slab: toon(0xffffff), olive: toon(0x5f7a3a), oliveDeep: toon(0x4a6230), cream: toon(0xf5f0e1),
    glass: new THREE.MeshBasicMaterial({ color: 0xa9d6ff, transparent: true, opacity: 0.2, depthWrite: false }),
    water: new THREE.MeshBasicMaterial({ color: 0x5fb9e6, transparent: true, opacity: 0.38, depthWrite: false }),
    sand: toon(0xd9c39a, { outline: false }), weed: toon(0x2f9e5c, { outline: false }), rock: toon(0x7d8899),
    lilac: toon(0xa9b8ff, { outline: false }), runner: toon(0x0b1f6b, { outline: false }),
  };
  M.steel = toon(0x23262e); M.concrete = toon(0x39415f); M.concreteDark = toon(0x8e8a84); M.fascia = toon(0x2f56d6);
  // Neon light lines (core + soft additive halo)
  const neonMat = (c, o) => { const m = new THREE.MeshBasicMaterial({ color: c, toneMapped: false, transparent: o < 1, opacity: o, depthWrite: o >= 1, blending: o < 1 ? THREE.AdditiveBlending : THREE.NormalBlending }); m.userData.outlineParameters = { visible: false }; return m; };
  M.neon = neonMat(0x8fd0ff, 1); M.neonHalo = neonMat(0x3d8bff, 0.28); M.pink = neonMat(0xff9ae6, 1); M.pinkHalo = neonMat(0xff4fc8, 0.28);
  M.frost = new THREE.MeshBasicMaterial({ color: 0xf4f6fa, transparent: true, opacity: 0.55, depthWrite: false });
  for (const m of [M.glass, M.water, M.frost]) m.userData.outlineParameters = { visible: false };
  const dept = c => toon(c, { outline: false });
  // Colour and realism pass: every office has its own paint, rug and chair colour; woods vary.
  const OFFICE_TONE = { jonel: 0x2f5bff, ava: 0xd0663f, theo: 0x2a9d8f, iris: 0xe0a526, leo: 0xe76f51, mia: 0x7fae7a,
    max: 0x8a5a9e, sol: 0x4a9fd8, pip: 0xf0a07a, sky: 0xd0607f, dani: 0x3e8a63, marco: 0xe2892f, maria: 0x5f7a3a };
  const WOODS = [0xc8946a, 0x8a5a3b, 0xdcc3a0, 0xa8714a];
  const GREENS = [0x3f9a55, 0x2f7d4a, 0x57a85c];
  const tint = (c, k) => new THREE.Color(c).lerp(new THREE.Color(0xffffff), k).getHex();
  const shade = (c, k) => new THREE.Color(c).multiplyScalar(k).getHex();
  M.lampGlow = look.toon(0xffe2b0, { emissive: 0xffa94d, emissiveIntensity: 0.4 });
  let plantN = 0;

  /* ---------- Static batching: everything that never moves becomes one mesh per material ---------- */
  const buckets = new Map();
  function addGeom(geom, material, matrix) {
    let g = geom.index ? geom.toNonIndexed() : geom.clone();
    for (const name of Object.keys(g.attributes)) if (name !== 'position' && name !== 'normal') g.deleteAttribute(name);
    if (matrix) g.applyMatrix4(matrix);
    if (!buckets.has(material)) buckets.set(material, []);
    buckets.get(material).push(g);
  }
  const tmpM = new THREE.Matrix4();
  function box(w, h, d, x, y, z, material, rotY = 0) {
    tmpM.compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), rotY), new THREE.Vector3(1, 1, 1));
    addGeom(new THREE.BoxGeometry(w, h, d), material, tmpM);
  }
  function flush() {
    for (const [material, list] of buckets) {
      const mesh = new THREE.Mesh(mergeGeometries(list, false), material);
      mesh.castShadow = material !== M.glass && material !== M.water;
      mesh.receiveShadow = true;
      mesh.matrixAutoUpdate = false;
      scene.add(mesh);
    }
    buckets.clear();
  }

  /* ---------- Loading ---------- */
  const loader = new GLTFLoader();
  const loadGLB = url => new Promise((res, rej) => loader.load(url, res, undefined, rej));
  const FURN = ['desk', 'chairDesk', 'chair', 'computerScreen', 'computerKeyboard', 'laptop', 'bookcaseOpen', 'bookcaseClosedWide',
    'pottedPlant', 'plantSmall1', 'plantSmall2', 'plantSmall3', 'lampRoundFloor', 'lampSquareFloor', 'rugRectangle', 'kitchenCabinet',
    'kitchenCabinetUpper', 'kitchenSink', 'kitchenFridgeLarge', 'kitchenCoffeeMachine', 'kitchenMicrowave', 'kitchenBar', 'kitchenBarEnd',
    'stoolBar', 'tableRound', 'loungeSofaLong', 'loungeChair', 'loungeSofa', 'tableCoffee', 'speaker', 'coatRackStanding', 'trashcan',
    'sideTable', 'books', 'radio', 'cardboardBoxClosed'];
  const FOOD = ['mug', 'cup-coffee', 'donut-sprinkles', 'croissant', 'apple', 'banana', 'pie', 'plate', 'cake'];
  let done = 0; const total = FURN.length + FOOD.length + Object.keys(L.MODEL).filter(id => !LOOKS[id]).length + PEOPLE_FILES.length + 2 + 3;
  const tick = () => { done++; if (loading) loading.textContent = `Loading the HQ… ${Math.round(done / total * 100)}%`; };
  const furn = {}, food = {}, chars = {}, pets = {}, packs = {}, anims = {};
  await Promise.all([
    ...FURN.map(n => loadGLB(`hq/models/furniture/${n}.glb`).then(g => { furn[n] = g.scene; tick(); })),
    ...FOOD.map(n => loadGLB(`hq/models/food/${n}.glb`).then(g => { food[n] = g.scene; tick(); })),
    ...Object.entries(L.MODEL).filter(([id]) => !LOOKS[id]).map(([id, m]) => loadGLB(`hq/models/chars/character-${m}.glb`).then(g => { chars[id] = g; tick(); })),
    // Realistic people: Quaternius modular characters (CC0), packed by tools/pack_people.py
    ...PEOPLE_FILES.map(f => loadGLB(`hq/models/people/${f}.glb`).then(g => { packs[f] = g; tick(); })),
    ...['anims_m', 'anims_w'].map(f => loadGLB(`hq/models/people/${f}.glb`).then(g => { anims[f] = g.animations; tick(); })),
    ...['cat', 'pig', 'fish'].map(n => loadGLB(`hq/models/pets/animal-${n}.glb`).then(g => { pets[n] = g; tick(); })),
  ]);

  // Kenney furniture pivots on a corner at half scale: centre it, scale to metres, recolour to brand.
  const FURN_SCALE = 2;
  const prepared = new Map();
  function prep(src) {
    if (prepared.has(src)) return prepared.get(src);
    src.updateMatrixWorld(true);
    const b = new THREE.Box3().setFromObject(src), c = b.getCenter(new THREE.Vector3());
    const parts = [];
    src.traverse(o => { if (o.isMesh) parts.push({ geom: o.geometry, name: o.material.name, map: o.material.map, color: o.material.color, matrix: o.matrixWorld.clone() }); });
    const p = { parts, offset: new THREE.Vector3(-c.x, -b.min.y, -c.z), size: b.getSize(new THREE.Vector3()) };
    prepared.set(src, p);
    return p;
  }
  // Place a static model: plan x/y, rotation in degrees, height y in metres.
  function place(src, x, y, { rot = 0, h = 0, scale = FURN_SCALE, recolor = {} } = {}) {
    const p = prep(src);
    const isPlant = src === furn.pottedPlant || src === furn.plantSmall1 || src === furn.plantSmall2 || src === furn.plantSmall3;
    const auto = isPlant ? { wood: 0xc46a43, woodDark: 0x8e4a2c, plant: GREENS[plantN++ % GREENS.length] } : {};
    const [wx, wz] = W(x, y);
    const m = new THREE.Matrix4().compose(new THREE.Vector3(wx, h, wz), new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), rot * Math.PI / 180), new THREE.Vector3(scale, scale, scale))
      .multiply(new THREE.Matrix4().makeTranslation(p.offset.x, p.offset.y, p.offset.z));
    for (const part of p.parts) {
      const mm = m.clone().multiply(part.matrix);
      if (part.map) {
        // Textured (food kit): keep as its own mesh so the colour atlas survives.
        const mesh = new THREE.Mesh(part.geom, texToon(part.map));
        mesh.applyMatrix4(mm); mesh.castShadow = true; scene.add(mesh);
        continue;
      }
      const name = part.name;
      const color = recolor[name] ?? auto[name] ?? RECOLOR[name] ?? part.color.getHex();
      addGeom(part.geom, name === 'glass' ? M.glass : name === 'lamp' ? M.lampGlow : toon(color), mm);
    }
    return p.size.clone().multiplyScalar(scale);
  }
  // Modern furniture, built in code and batched like everything else that never moves
  const F = makeFurniture(toon, M);
  const _Y = new THREE.Vector3(0, 1, 0), _one = new THREE.Vector3(1, 1, 1);
  function modern(build, x, y, rot = 0, h = 0, ...args) {
    const [wx, wz] = W(x, y);
    const base = new THREE.Matrix4().compose(new THREE.Vector3(wx, h, wz), new THREE.Quaternion().setFromAxisAngle(_Y, rot * Math.PI / 180), _one);
    build((geom, mat, px, py, pz, rx = 0, ry = 0, rz = 0, sx = 1, sy = 1, sz = 1) => {
      const m = new THREE.Matrix4().compose(new THREE.Vector3(px, py, pz), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz)), new THREE.Vector3(sx, sy, sz));
      addGeom(geom, mat, base.clone().multiply(m));
    }, ...args);
  }
  const texCache = new Map();
  function texToon(map) {
    if (!texCache.has(map)) { map.colorSpace = THREE.SRGBColorSpace; const m = look.toon(0xffffff, { map, stroke: 0.002 }); texCache.set(map, m); }
    return texCache.get(map);
  }

  /* ---------- Canvas textures (signs, art, rugs, screen) ---------- */
  const imgLoad = src => new Promise(res => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; });
  const [logoWhite, logoNavy] = await Promise.all([imgLoad('vbm-mark-white.png'), imgLoad('vbm-mark.png')]);
  function canvasTex(w, h, draw) {
    const c = document.createElement('canvas'); c.width = w; c.height = h;
    draw(c.getContext('2d'), w, h);
    const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4;
    t.userData.canvas = c; t.userData.draw = draw;
    return t;
  }
  const hex = n => `#${n.toString(16).padStart(6, '0')}`;
  function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
  function signTexture(name, role, color) {
    return canvasTex(512, 168, (g, w, h) => {
      rr(g, 4, 4, w - 8, h - 8, 22); const grd = g.createLinearGradient(0, 0, 0, h); grd.addColorStop(0, '#111936'); grd.addColorStop(1, '#070b1c');
      g.fillStyle = grd; g.fill(); g.lineWidth = 3; g.strokeStyle = '#2a3566'; g.stroke();
      g.shadowColor = hex(color); g.shadowBlur = 18; g.fillStyle = hex(color); g.fillRect(36, h - 20, w - 72, 6); g.shadowBlur = 0;
      g.fillStyle = '#4ade80'; g.beginPath(); g.arc(48, 40, 7, 0, 7); g.fill();
      g.shadowColor = 'rgba(169,184,255,.6)'; g.shadowBlur = 10; g.fillStyle = '#fff'; g.font = '700 62px Geist, Arial, sans-serif'; g.textAlign = 'center'; g.fillText(name, w / 2, 92); g.shadowBlur = 0;
      g.fillStyle = '#a9b8ff'; g.font = '600 26px Inter, Arial, sans-serif'; g.fillText(role.toUpperCase(), w / 2, 132);
    });
  }
  function sprite(tex, sx, sy, x, y, z) {
    const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, depthWrite: false }));
    s.scale.set(sx, sy, 1); s.position.set(x, y, z); s.renderOrder = 5; scene.add(s); return s;
  }
  function plane(tex, w, h, x, y, z, rotY = 0, rotX = 0, opts = {}) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: !!opts.transparent, opacity: opts.opacity ?? 1, depthWrite: !opts.transparent, polygonOffset: true, polygonOffsetFactor: -2 }));
    m.material.userData.outlineParameters = { visible: false };
    m.position.set(x, y, z); m.rotation.set(rotX, rotY, 0); scene.add(m); return m;
  }
  const texLoader = new THREE.TextureLoader();
  function floorTex(url, repX, repY) {
    const t = texLoader.load(url); t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repX, repY); t.anisotropy = 8; return t;
  }
  function floorPlane(x, y, w, d, material, lift) {
    const [wx, wz] = W(x + w / 2, y + d / 2);
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w / L.PX, d / L.PX), material);
    m.rotation.x = -Math.PI / 2; m.position.set(wx, lift, wz); m.receiveShadow = true; scene.add(m); return m;
  }
  const floorMat = (t, color = 0xffffff) => { const m = look.toon(color, { map: t, outline: false }); return m; };

  /* ---------- Building ---------- */
  const FWm = L.FW / L.PX, FDm = L.FD / L.PX;
  {
    const PW = FWm + 18, PD = FDm + 15, G = -0.26;
    box(PW, 0.7, PD, 0, -0.68, 0, toon(0x2c2420));                                   // soil edge of the plot
    box(PW, 0.08, PD, 0, -0.30, 0, toon(0x3b6a4b, { outline: false }));              // lawn
    box(FWm + 4.4, 0.06, FDm + 4.4, 0, -0.25, 0, toon(0x434b6c, { outline: false })); // sidewalk
    const hedge = toon(0x24563a);
    // Modern concrete planters with low greenery in place of plain hedges
    const planter = (w, d, x, z) => { box(w, 0.45, d, x, G + 0.225, z, M.concrete); box(w - 0.14, 0.2, d - 0.14, x, G + 0.5, z, hedge); };
    planter(FWm + 3, 0.7, 0, -(FDm / 2 + 2.75));
    for (const sx of [-1, 1]) planter(0.7, FDm + 3, sx * (FWm / 2 + 2.75), 0);
    for (const sx of [-1, 1]) planter(FWm / 2 - 2, 0.6, sx * (FWm / 4 + 2), FDm / 2 + 2.75);
    const trunk = toon(0x3e2c20), leaves = [0x2f6b47, 0x24563a, 0x3b7a50].map(c => toon(c));
    const ico = new THREE.IcosahedronGeometry(1, 1), cyl = new THREE.CylinderGeometry(0.1, 0.14, 1, 7);
    const put = (geom, mat, x, y, z, sx, sy, sz) => { tmpM.compose(new THREE.Vector3(x, y, z), new THREE.Quaternion(), new THREE.Vector3(sx, sy, sz)); addGeom(geom, mat, tmpM); };
    let ti = 0;
    const tree = (x, z, s = 1) => {
      const h = 1.5 * s; put(cyl, trunk, x, G + h / 2, z, s, h, s);
      put(ico, leaves[ti % 3], x, G + h + 0.7 * s, z, 1.1 * s, 1.0 * s, 1.1 * s);
      put(ico, leaves[(ti + 1) % 3], x + 0.45 * s, G + h + 1.35 * s, z - 0.2 * s, 0.7 * s, 0.65 * s, 0.7 * s); ti++;
    };
    for (let x = -21; x <= 21; x += 6) tree(x + (Math.abs(x) % 4 ? 0.8 : 0), -(FDm / 2 + 5.4), x % 12 ? 1.05 : 0.9);
    for (const sx of [-1, 1]) for (const z of [-5, 0.5, 6]) tree(sx * (FWm / 2 + 5.8), z, z === 0.5 ? 1.1 : 0.95);
    for (const sx of [-1, 1]) tree(sx * (FWm / 2 + 5.2), FDm / 2 + 5, 0.85);
  }
  box(FWm + 0.8, 0.3, FDm + 0.8, 0, -0.15, 0, M.concrete);
  box(FWm + 0.6, 0.08, FDm + 0.6, 0, -0.3, 0, M.steel);
  floorPlane(0, 0, L.FW, L.FD, floorMat(floorTex('hq/floor-stone.svg', FWm / 2, FDm / 2), 0xcfccc6), 0.002);
  // Navy hallway runners
  const runner = (x, y, w, d) => { floorPlane(x, y, w, d, M.runner, 0.006); };
  runner(24, 244, 1512, 32); runner(24, 764, 1512, 32); runner(24, 260, 32, 520); runner(1504, 260, 32, 520); runner(1520, 504, 70, 32);

  const WALL_H = 2.7, T = 0.1;
  const exterior = { n: [], s: [], e: [], w: [] };
  // Exterior walls with a window band; the camera-side walls hide automatically.
  function extWall(side, x1, y1, x2, y2) {
    const group = new THREE.Group(); scene.add(group); exterior[side].push(group);
    const [ax, az] = W(x1, y1), [bx, bz] = W(x2, y2);
    const len = Math.hypot(bx - ax, bz - az), cx = (ax + bx) / 2, cz = (az + bz) / 2, rot = Math.atan2(-(bz - az), bx - ax);
    const add = (h, y, mat, d = 0.22, dLen = len) => { const m = new THREE.Mesh(new THREE.BoxGeometry(dLen, h, d), mat); m.position.set(cx, y, cz); m.rotation.y = rot; m.castShadow = m.receiveShadow = mat !== M.glass; group.add(m); };
    add(0.1, 0.05, M.steel, 0.26);                   // base sill
    add(2.8, 1.5, M.glass, 0.04);                    // floor-to-ceiling glass
    add(0.1, 2.95, M.steel, 0.22);                   // head transom
    add(0.3, 3.15, M.fascia, 0.8, len + 0.6);        // thin white roof edge, overhanging
    add(0.04, 3.0, M.steel, 0.82, len + 0.62);       // shadow line under the roof edge
    const n = Math.round(len / 1.6);
    for (let i = 0; i <= n; i++) {
      const t = i / n, m = new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.9, 0.18), M.steel);
      m.position.set(ax + (bx - ax) * t, 1.45, az + (bz - az) * t); m.rotation.y = rot; m.castShadow = true; group.add(m);
    }
    for (const [px, pz] of [[ax, az], [bx, bz]]) { const c = new THREE.Mesh(new THREE.BoxGeometry(0.3, 3.3, 0.3), M.steel); c.position.set(px, 1.65, pz); c.castShadow = true; group.add(c); }
  }
  extWall('n', -12, -12, L.FW + 12, -12); extWall('s', -12, L.FD + 12, L.FW + 12, L.FD + 12);
  extWall('w', -12, -12, -12, L.FD + 12); extWall('e', L.FW + 12, -12, L.FW + 12, L.FD + 12);
  {
    // Glowing outlines like a smart-building cutaway: roof edge, corners, base; a pink cove inside
    const hx = (L.FW / 2 + 12) / L.PX, hz = (L.FD / 2 + 12) / L.PX, o = 0.42;
    const line = (w, h, d, x, y, z, core = M.neon, halo = M.neonHalo) => { box(w, h, d, x, y, z, core); box(w + 0.12, h + 0.12, d + 0.12, x, y, z, halo); };
    for (const y of [3.31, 2.99]) {
      line(2 * (hx + o), 0.035, 0.035, 0, y, -(hz + o)); line(2 * (hx + o), 0.035, 0.035, 0, y, hz + o);
      line(0.035, 0.035, 2 * (hz + o), -(hx + o), y, 0); line(0.035, 0.035, 2 * (hz + o), hx + o, y, 0);
    }
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) line(0.035, 3.0, 0.035, sx * (hx + 0.17), 1.5, sz * (hz + 0.17));
    const px = FWm / 2 + 0.4, pz = FDm / 2 + 0.4;
    line(2 * px, 0.03, 0.03, 0, 0.0, -pz); line(2 * px, 0.03, 0.03, 0, 0.0, pz); line(0.03, 0.03, 2 * pz, -px, 0.0, 0); line(0.03, 0.03, 2 * pz, px, 0.0, 0);
    line(2 * hx - 0.6, 0.03, 0.03, 0, 2.86, -hz + 0.16, M.pink, M.pinkHalo);
  }
  // Brand sign on the east wall, facing into the building.
  const brandSign = canvasTex(1024, 300, (g, w, h) => {
    g.fillStyle = '#ffffff'; rr(g, 0, 0, w, h, 30); g.fill();
    if (logoNavy) g.drawImage(logoNavy, 50, 70, 300, 155);
    g.fillStyle = '#051650'; g.font = '800 76px Geist, Arial, sans-serif'; g.fillText('Virtual Business', 390, 140);
    g.fillStyle = '#1735e8'; g.font = '700 52px Geist, Arial, sans-serif'; g.fillText('MANAGEMENT · Creative HQ', 390, 210);
  });
  const eastSign = plane(brandSign, 4.2, 1.23, FWm / 2 + 0.06, 1.65, -4.7, -Math.PI / 2);
  exterior.e.push(eastSign);

  // Interior partitions: solid lower panel with glass above; hall fronts are glass with a door gap.
  function seg(x1, y1, x2, y2, kind, color) {
    const [ax, az] = W(x1, y1), [bx, bz] = W(x2, y2);
    const len = Math.hypot(bx - ax, bz - az); if (len < 0.05) return;
    const cx = (ax + bx) / 2, cz = (az + bz) / 2, rot = Math.atan2(-(bz - az), bx - ax);
    if (kind === 'solid') {
      box(len, 1.1, 0.05, cx, 0.55, cz, M.frost, rot); box(len, WALL_H - 1.1, 0.03, cx, 1.1 + (WALL_H - 1.1) / 2, cz, M.glass, rot);
      box(len, 0.05, 0.06, cx, WALL_H, cz, M.steel, rot); box(len, 0.03, 0.06, cx, 1.1, cz, M.steel, rot); box(len, 0.05, 0.06, cx, 0.025, cz, M.steel, rot);
    } else if (kind === 'glass') {
      box(len, WALL_H, 0.03, cx, WALL_H / 2, cz, M.glass, rot); box(len, 0.05, 0.05, cx, WALL_H, cz, M.steel, rot); box(len, 0.018, 0.018, cx, WALL_H - 0.045, cz, M.neon, rot);
      box(len, 0.05, 0.05, cx, 0.025, cz, M.steel, rot);
      box(len, 0.16, 0.036, cx, 1.12, cz, M.frost, rot); box(len, 0.025, 0.038, cx, 1.22, cz, dept(color), rot);
    } else if (kind === 'wall') {
      box(len, 2.4, T, cx, 1.2, cz, M.wall, rot); box(len, 0.05, T + 0.02, cx, 2.4, cz, M.steel, rot);
    }
  }
  function post(x, y, h = WALL_H) { const [wx, wz] = W(x, y); box(0.06, h, 0.06, wx, h / 2, wz, M.steel); }

  const holos = buildHolos(scene, [
    { kind: 'analytics', x: -10.5, y: 4.6, z: -FDm / 2 - 0.6, w: 2.6, h: 1.8 },
    { kind: 'automation', x: -4.2, y: 5.0, z: -FDm / 2 - 0.6, w: 2.4, h: 1.68 },
    { kind: 'ai', x: 2.0, y: 5.3, z: -FDm / 2 - 0.6, w: 3.0, h: 2.1 },
    { kind: 'cloud', x: 8.2, y: 5.0, z: -FDm / 2 - 0.6, w: 2.4, h: 1.68 },
    { kind: 'security', x: FWm / 2 + 1.6, y: 3.9, z: -3.0, rotY: -0.9, w: 2.2, h: 1.54 },
    { kind: 'calendar', x: FWm / 2 + 1.6, y: 3.9, z: 2.6, rotY: -0.9, w: 2.2, h: 1.54 },
  ]);
  /* ---------- Offices ---------- */
  const OFFICES = L.offices();
  const officeGlow = new Map();
  const DESK_PROPS = { jonel: 'mug', ava: 'books', theo: 'laptop', iris: 'plantSmall2', leo: 'mug', mia: 'books', marco: 'radio', dani: 'laptop', sky: 'plantSmall3', pip: 'cardboardBoxClosed', sol: 'mug', max: 'books', maria: 'plantSmall1' };
  for (const [oi, o] of OFFICES.entries()) {
    const color = L.STEP_COLOR[o.step];
    const tone = OFFICE_TONE[o.ids[0]] ?? color, wood = WOODS[oi % WOODS.length], paint = toon(tone, { outline: false });
    const suite = o.row === 'suite';
    const top = o.row === 'top';
    // Floor
    const oak = floorTex(suite ? 'hq/floor-herringbone.svg' : 'hq/floor-oak.svg', (o.w / L.PX) / (suite ? 1 : 2), (o.d / L.PX) / (suite ? 1 : 1));
    floorPlane(o.ox + 3, o.oy + 3, o.w - 6, o.d - 6, floorMat(oak), 0.01);
    // Glow patch for the active office
    const glow = floorPlane(o.ox + 20, o.oy + 20, o.w - 40, o.d - 40, new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0, depthWrite: false }), 0.016);
    glow.material.userData.outlineParameters = { visible: false };
    officeGlow.set(o.step, glow);
    // Walls
    if (suite) {
      seg(o.ox, o.oy, o.ox, 490, 'glass', color); seg(o.ox, 550, o.ox, o.oy + o.d, 'glass', color);
      seg(o.ox, o.oy, o.ox + o.w, o.oy, 'solid', color); seg(o.ox, o.oy + o.d, o.ox + o.w, o.oy + o.d, 'glass', color);
      seg(o.ox + o.w, o.oy, o.ox + o.w, o.oy + o.d, 'solid', color);
      post(o.ox, 490); post(o.ox, 550);
    } else {
      seg(o.ox, o.oy, o.ox, o.oy + o.d, 'solid', color);
      if (o.ox + o.w >= 1560) seg(o.ox + o.w, o.oy, o.ox + o.w, o.oy + o.d, 'solid', color);
      const fy = top ? o.oy + o.d : o.oy;
      seg(o.ox, fy, o.cx - 32, fy, 'glass', color); seg(o.cx + 32, fy, o.ox + o.w, fy, 'glass', color);
      post(o.cx - 32, fy); post(o.cx + 32, fy);
    }
    if (!suite) {
      const [px, pz] = W(o.ox + 4.5, o.oy + o.d / 2); box(0.03, 1.0, (o.d - 12) / L.PX, px, 0.5, pz, paint);
      if (top) { const [wx2, wz2] = W(o.cx, -5); box((o.w - 8) / L.PX, 0.95, 0.04, wx2, 0.475, wz2, paint); }
    }
    // Rug, desk, chair, screen
    const deskY = o.deskY;
    place(furn.rugRectangle, o.cx, (o.seat[1] + deskY) / 2 + 6, { scale: 1.25, recolor: suite ? { carpet: 0x6b8a45, carpetDarker: 0x4a6230 } : { carpet: tint(tone, 0.28), carpetDarker: shade(tone, 0.8) } });
    modern(F.desk, o.cx, deskY, 0, 0, suite ? 0x5a3e2b : wood, suite ? { w: 2.0, d: 0.9, exec: true } : {});
    modern(F.officeChair, o.seat[0], o.seat[1] - 8, 0, 0, suite ? 0x5f7a3a : tone);
    {
      const kind = SCREEN_KIND[o.ids[0]] || 'analytics';
      const tex = canvasTex(512, 220, (g, w, h) => drawRoleScreen(g, w, h, kind, tone));
      const mon = buildMonitor(tex, M.steel);
      const [mx, mz] = W(o.cx - 40, deskY + 6); mon.position.set(mx, 0.77, mz); mon.rotation.y = 20 * Math.PI / 180; scene.add(mon);
      // A team display facing into the room (and the overview camera): wall-mounted on the back wall
      // of the top row, on a rolling stand by the glass front of the bottom row
      if (!suite) {
        const dm = new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }); dm.userData.outlineParameters = { visible: false };
        const disp = new THREE.Mesh(new THREE.PlaneGeometry(1.1, 0.6), dm);
        if (top) {
          const [dx, dz] = W(o.ox + 142, o.oy + 2);
          box(1.16, 0.66, 0.04, dx, 1.62, dz + 0.16, M.steel);
          disp.position.set(dx, 1.62, dz + 0.185); scene.add(disp);
        } else {
          const [dx, dz] = W(o.cx + 62, o.oy + 26);
          box(0.5, 0.04, 0.3, dx, 0.02, dz, M.steel); box(0.05, 1.12, 0.05, dx - 0.2, 0.58, dz, M.steel); box(0.05, 1.12, 0.05, dx + 0.2, 0.58, dz, M.steel);
          box(1.16, 0.66, 0.05, dx, 1.42, dz, M.steel);
          disp.position.set(dx, 1.42, dz + 0.028); scene.add(disp);
        }
      }
    }
    modern(F.keyboard, o.cx - 22, deskY - 8, 10, 0.77);
    const prop = DESK_PROPS[o.ids[0]];
    if (prop === 'mug') place(food.mug, o.cx + 34, deskY - 4, { h: 0.78, scale: 0.35 });
    else if (prop) place(furn[prop], o.cx + 34, deskY, { h: 0.77, rot: 200 });
    // Furnishing along the walls
    if (top) {
      { const bs = place(furn.bookcaseOpen, o.ox + o.w - 44, o.oy + 12, { rot: 0, recolor: { wood: shade(wood, 0.85) } }); place(furn.books, o.ox + o.w - 44, o.oy + 12, { h: bs.y, recolor: { carpetDarker: tone, carpetWhite: 0xf4efe4, plant: 0xe0a526, metal: 0x2f5bff } }); }
      place(furn.pottedPlant, o.ox + 22, o.oy + 22);
      modern(F.floorLamp, o.ox + o.w - 20, o.oy + o.d - 30, 200);
      place(furn.trashcan, o.cx + 66, deskY + 8, { scale: 1.6 });
      // Framed art on the window wall
      const art = canvasTex(256, 160, (g, w, h) => {
        g.fillStyle = '#3a2a1e'; g.fillRect(0, 0, w, h); g.fillStyle = '#f4efe4'; g.fillRect(10, 10, w - 20, h - 20);
        g.fillStyle = hex(tone); g.fillRect(30, 30, w * 0.42, h - 60);
        g.fillStyle = '#e0a526'; g.beginPath(); g.arc(w * 0.68, h * 0.42, 30, 0, 7); g.fill();
        g.fillStyle = '#051650'; g.fillRect(w * 0.52, h * 0.66, w * 0.34, 10);
      });
      const [ax, az] = W(o.ox + 70, o.oy + 2); plane(art, 1.2, 0.75, ax, 1.55, az + 0.17);
    } else if (suite) {
      place(furn.bookcaseClosedWide, o.ox + o.w - 60, o.oy + 14, { rot: 0 });
      modern(F.shellChair, o.cx - 30, deskY + 52, 180); modern(F.shellChair, o.cx + 30, deskY + 52, 180);
      modern(F.coffeeTable, o.cx, o.oy + 420, 0, 0, 1.1, 0.6);
      modern(F.sofa, o.cx, o.oy + 500, 180, 0, 0x6b8a45, 1.9);
      modern(F.floorLamp, o.ox + 22, o.oy + 40, 30);
      place(furn.pottedPlant, o.ox + o.w - 26, o.oy + 40, { scale: 2.4 }); place(furn.pottedPlant, o.ox + 30, o.oy + o.d - 30, { scale: 2.4 });
      place(furn.pottedPlant, o.ox + o.w - 26, o.oy + o.d - 30);
      // Truffle's bed
      const [bx, bz] = W(o.ox + 230, o.oy + 330);
      const bed = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.46, 0.16, 28), M.olive); bed.position.set(bx, 0.08, bz); bed.castShadow = true; scene.add(bed);
      const cushion = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.06, 28), M.cream); cushion.position.set(bx, 0.17, bz); scene.add(cushion);
      const art = canvasTex(256, 160, (g, w, h) => { g.fillStyle = '#f5f0e1'; g.fillRect(0, 0, w, h); const grd = g.createLinearGradient(0, 0, w, h); grd.addColorStop(0, '#7d9b52'); grd.addColorStop(1, '#3f5226'); g.fillStyle = grd; g.fillRect(14, 14, w - 28, h - 28); });
      const [ax, az] = W(o.ox + 70, o.oy + 2); plane(art, 1.3, 0.8, ax, 1.6, az + 0.12);
    } else {
      { const bs = place(furn.bookcaseOpen, o.ox + o.w - 14, o.oy + 110, { rot: -90, recolor: { wood: shade(wood, 0.85) } }); place(furn.books, o.ox + o.w - 14, o.oy + 110, { h: bs.y, rot: -90, recolor: { carpetDarker: tone, carpetWhite: 0xf4efe4, plant: 0xe0a526, metal: 0x2f5bff } }); }
      place(furn.pottedPlant, o.ox + 22, o.oy + 30);
      modern(F.floorLamp, o.ox + 22, o.oy + o.d - 22, -20);
      place(furn.trashcan, o.cx + 66, deskY - 12, { scale: 1.6 });
      if (o.ids.includes('marco')) {
        place(furn.cardboardBoxClosed, o.ox + 210, o.oy + 196);
        const kit = buildStudioKit(M.steel);
        const at = (grp, x, y, rotDeg) => { const [kx, kz] = W(x, y); grp.position.set(kx, 0, kz); grp.rotation.y = rotDeg * Math.PI / 180; scene.add(grp); };
        at(kit.ring, o.ox + 70, o.oy + 60, 200); at(kit.camera, o.ox + 196, o.oy + 70, 150); at(kit.softbox, o.ox + 36, o.oy + 168, 230);
      }
    }
    // Door sign above the door, facing the hallway
    const [dx, dz] = W(o.door[0], o.door[1]);
    const names = o.ids.map(id => AGENTS[id].name);
    o.signs = o.ids.map((id, i) => sprite(signTexture(AGENTS[id].name, L.SIGN_ROLE[id], color), 1.15, 0.38, suite ? dx - 0.25 : dx, 2.9, suite ? dz : dz + (top ? 0.12 : -0.12)));
    o.signs.forEach((s, i) => { s.visible = i === 0; });
    void names;
  }

  /* ---------- Kitchen ---------- */
  const K = L.KITCHEN;
  floorPlane(K.x, K.y, K.w, K.d, floorMat(floorTex('hq/floor-marble.svg', K.w / L.PX / 2, K.d / L.PX / 2)), 0.01);
  seg(K.x + 10, K.y + 6, K.x + 520, K.y + 6, 'wall', 0x0b1f6b);
  const kSign = canvasTex(1024, 220, (g, w, h) => {
    rr(g, 0, 0, w, h, 26); g.fillStyle = '#051650'; g.fill();
    if (logoWhite) g.drawImage(logoWhite, 40, 52, 220, 114);
    g.fillStyle = '#fff'; g.font = '800 84px Geist, Arial, sans-serif'; g.fillText('VBM Kitchen', 300, 118);
    g.fillStyle = '#a9b8ff'; g.font = '600 40px Inter, Arial, sans-serif'; g.fillText('Coffee · Snacks · Ideas', 304, 178);
  });
  { const [sx, sz] = W(K.x + 265, K.y + 6); plane(kSign, 3.4, 0.73, sx, 1.85, sz + 0.07); }
  const KCAB = { wood: 0x7d9c86, woodDark: 0x5f7d68, metal: 0xdcd9d2 };
  for (let i = 0; i < 9; i++) {
    const x = K.x + 40 + i * 52, y = K.y + 22;
    if (i === 4) place(furn.kitchenSink, x, y, { rot: 0, recolor: KCAB }); else place(furn.kitchenCabinet, x, y, { rot: 0, recolor: KCAB });
    if (i % 2 === 0) place(furn.kitchenCabinetUpper, x + 26, y - 6, { rot: 0, h: 1.35, recolor: KCAB });
  }
  place(furn.kitchenCoffeeMachine, K.x + 92, K.y + 24, { rot: 0, h: 0.9 });
  place(furn.kitchenMicrowave, K.x + 300, K.y + 24, { rot: 0, h: 0.9 });
  place(food.cake, K.x + 400, K.y + 26, { h: 0.92, scale: 0.55 });
  place(furn.kitchenFridgeLarge, K.x + 565, K.y + 30, { rot: 0 });
  const KBAR = { wood: 0xa8714a, woodDark: 0x6f4e34, metal: 0xdcd9d2 };
  modern(F.island, K.x + 284, K.y + 213, 0, 0, 260 / L.PX, 52 / L.PX); for (const dx of [-80, 0, 80]) modern(F.pendant, K.x + 284 + dx, K.y + 213, 0, 0, 0.75);
  place(food.pie, K.x + 260, K.y + 212, { h: 0.86, scale: 0.6 }); place(food.croissant, K.x + 340, K.y + 216, { h: 0.86, scale: 0.5 });
  place(food['donut-sprinkles'], K.x + 300, K.y + 222, { h: 0.86, scale: 0.45 }); place(food.banana, K.x + 380, K.y + 212, { h: 0.86, scale: 0.5 });
  for (let i = 0; i < 4; i++) modern(F.barStool, K.x + 200 + i * 60, K.y + 272, 180, 0, 0xe0a526);
  modern(F.roundTable, K.x + 505, K.y + 345, 0); modern(F.pendant, K.x + 505, K.y + 345, 0, 0, 0.9);
  for (const [dx, dy, r] of [[0, -52, 0], [0, 52, 180], [-52, 0, 90], [52, 0, -90]]) modern(F.shellChair, K.x + 505 + dx, K.y + 345 + dy, r);
  place(food['cup-coffee'], K.x + 490, K.y + 340, { h: 0.72, scale: 0.35 }); place(food.apple, K.x + 520, K.y + 350, { h: 0.72, scale: 0.4 });
  place(furn.pottedPlant, K.x + 30, K.y + 400, { scale: 2.4 }); place(furn.pottedPlant, K.x + 580, K.y + 120);

  /* ---------- Aquariums (authored) ---------- */
  const fishes = [];
  function aquarium(x, y, w, d) {
    const [cx, cz] = W(x + w / 2, y + d / 2), wm = w / L.PX, dm = d / L.PX;
    box(wm, 0.8, dm, cx, 0.4, cz, M.navy); box(wm + 0.04, 0.04, dm + 0.04, cx, 0.82, cz, M.gold);
    const logo = canvasTex(256, 132, (g) => { if (logoWhite) g.drawImage(logoWhite, 28, 6, 200, 104); });
    plane(logo, 0.42, 0.22, cx, 0.45, cz + dm / 2 + 0.01, 0, 0, { transparent: true });
    box(wm, 0.9, dm, cx, 1.29, cz, M.glass); box(wm - 0.06, 0.78, dm - 0.06, cx, 1.24, cz, M.water);
    box(wm - 0.06, 0.08, dm - 0.06, cx, 0.88, cz, M.sand); box(0.24, 0.14, 0.18, cx + wm * 0.18, 0.96, cz, M.rock);
    for (const t of [-0.38, -0.3, 0.36]) { box(0.05, 0.36 + (t > 0 ? 0.1 : 0), 0.05, cx + wm * t, 1.08, cz, M.weed); }
    box(wm + 0.04, 0.05, dm + 0.04, cx, 1.76, cz, M.navy);
    for (let i = 0; i < 5; i++) {
      const f = cloneAnimated(pets.fish, 0.13);
      f.root.position.set(cx, 1.05 + i * 0.1, cz);
      fishes.push({ ...f, cx, cz, span: wm * 0.36, speed: 0.25 + i * 0.07, phase: i * 1.7, y: 1.05 + (i % 3) * 0.16 });
      play(f, 'walk');
    }
  }

  /* ---------- Lounge ---------- */
  const LG = L.LOUNGE;
  floorPlane(LG.x, LG.y, LG.w, LG.d, floorMat(floorTex('hq/floor-herringbone.svg', LG.w / L.PX, LG.d / L.PX)), 0.01);
  const rugTex = canvasTex(1024, 540, (g, w, h) => {
    rr(g, 0, 0, w, h, 60); g.fillStyle = '#0b1f6b'; g.fill(); g.lineWidth = 18; g.strokeStyle = '#123499'; rr(g, 12, 12, w - 24, h - 24, 50); g.stroke();
    g.lineWidth = 6; g.strokeStyle = '#a9b8ff'; rr(g, 34, 34, w - 68, h - 68, 40); g.stroke();
    if (logoWhite) { g.globalAlpha = 0.5; g.drawImage(logoWhite, w / 2 - 150, h / 2 - 78, 300, 156); g.globalAlpha = 1; }
  });
  { const [rx, rz] = W(LG.x + 350, LG.y + 255); plane(rugTex, 8.6, 4.5, rx, 0.014, rz, 0, -Math.PI / 2, { transparent: true }); }
  const screenTex = canvasTex(1280, 520, drawScreen.bind(null, 'Pie reel'));
  function drawScreen(piece, g, w, h) {
    // Data wall: the HQ's live board, dark glass with the brand title and four tiles
    g.fillStyle = '#070b1c'; g.fillRect(0, 0, w, h);
    const tile = (x, y, ww, hh) => { rr(g, x, y, ww, hh, 18); g.fillStyle = '#111a3c'; g.fill(); g.lineWidth = 2; g.strokeStyle = '#24305e'; g.stroke(); };
    if (logoWhite) g.drawImage(logoWhite, 50, 46, 120, 62);
    g.fillStyle = '#fff'; g.font = '800 64px Geist, Arial, sans-serif'; g.fillText('Creative HQ', 188, 100);
    g.fillStyle = '#a9b8ff'; g.font = '600 26px Inter, Arial, sans-serif'; g.fillText('Social Media AI Team · Virtual Business Management', 52, 150);
    tile(50, 186, 560, 140);
    g.fillStyle = '#7d8bc4'; g.font = '600 24px Inter, Arial, sans-serif'; g.fillText('NOW MAKING', 76, 226);
    g.fillStyle = '#fff'; g.font = '800 46px Geist, Arial, sans-serif'; g.fillText(piece, 76, 286);
    g.fillStyle = '#4ade80'; g.beginPath(); g.arc(584, 216, 9, 0, 7); g.fill();
    const facts = [['PIPELINE', '11 steps'], ['TEAM', '15 people'], ['CLIENT', 'Bakery café']];
    facts.forEach(([k, v], i) => { const x = 50 + i * 190; tile(x, 346, 176, 128); g.fillStyle = '#7d8bc4'; g.font = '600 20px Inter, Arial, sans-serif'; g.fillText(k, x + 20, 384); g.fillStyle = '#fff'; g.font = '800 32px Geist, Arial, sans-serif'; g.fillText(v, x + 20, 436); });
    // live chart panel
    tile(650, 46, 580, 428);
    g.fillStyle = '#7d8bc4'; g.font = '600 22px Inter, Arial, sans-serif'; g.fillText('CONTENT PROGRESS THIS WEEK', 680, 90);
    const cx = 680, cy = 120, cw = 520, ch = 300;
    g.strokeStyle = '#24305e'; g.lineWidth = 2; for (let i = 0; i <= 4; i++) { g.beginPath(); g.moveTo(cx, cy + ch * i / 4); g.lineTo(cx + cw, cy + ch * i / 4); g.stroke(); }
    const pts = [0.12, 0.2, 0.18, 0.34, 0.42, 0.4, 0.58, 0.66, 0.78, 0.9];
    g.beginPath(); pts.forEach((v, i) => { const x = cx + cw * i / (pts.length - 1), y = cy + ch - ch * v; i ? g.lineTo(x, y) : g.moveTo(x, y); });
    g.shadowColor = '#2f5bff'; g.shadowBlur = 14; g.strokeStyle = '#4f7bff'; g.lineWidth = 6; g.stroke(); g.shadowBlur = 0;
    g.lineTo(cx + cw, cy + ch); g.lineTo(cx, cy + ch); g.closePath(); g.globalAlpha = 0.18; g.fillStyle = '#2f5bff'; g.fill(); g.globalAlpha = 1;
  }
  const setNowMaking = piece => { const c = screenTex.userData.canvas; drawScreen(piece, c.getContext('2d'), c.width, c.height); screenTex.needsUpdate = true; };
  {
    const [sx, sz] = W(LG.x + 350, LG.y + 22);
    box(4.5, 2.0, 0.16, sx, 1.45, sz, M.navyDeep); box(0.12, 0.5, 0.12, sx - 1.6, 0.25, sz, M.navy); box(0.12, 0.5, 0.12, sx + 1.6, 0.25, sz, M.navy);
    box(4.0, 0.12, 0.5, sx, 0.5, sz + 0.05, M.navy);
    plane(screenTex, 4.3, 1.75, sx, 1.45, sz + 0.085);
    place(furn.speaker, LG.x + 100, LG.y + 30, { rot: 0 }); place(furn.speaker, LG.x + 600, LG.y + 30, { rot: 0 });
  }
  const SOFA = { carpet: 0xb5623b, wood: 0x6f4e34 };
  modern(F.sofa, LG.x + 260, LG.y + 330, 180, 0, 0xb5623b, 2.6); modern(F.sofa, LG.x + 440, LG.y + 330, 180, 0, 0xb5623b, 2.6);
  modern(F.armchair, LG.x + 140, LG.y + 210, 90, 0, 0xe0a526); modern(F.armchair, LG.x + 560, LG.y + 210, -90, 0, 0xe0a526);
  modern(F.coffeeTable, LG.x + 350, LG.y + 230, 0, 0, 1.7, 0.9, 0.48);
  place(furn.plantSmall1, LG.x + 330, LG.y + 226, { h: 0.5 }); place(furn.books, LG.x + 372, LG.y + 236, { h: 0.5 });
  for (const [x, y] of [[LG.x + 30, LG.y + 30], [LG.x + 670, LG.y + 30], [LG.x + 30, LG.y + 390], [LG.x + 670, LG.y + 390]]) place(furn.pottedPlant, x, y, { scale: 2.4 });
  // Terrace planters by Maria's suite and hall corners
  for (const [x, y] of [[60, 300], [1500, 300], [60, 740], [1500, 740]]) place(furn.pottedPlant, x, y, { scale: 2.3 });

  /* ---------- Meeting room (north-east corner) ---------- */
  {
    floorPlane(1572, 8, 296, 204, toon(0x262d4f, { outline: false }), 0.012);
    modern(F.confTable, 1712, 112, 0, 0, 3.0, 1.1);
    for (const x of [1652, 1712, 1772]) { modern(F.officeChair, x, 64, 0, 0, 0x2b2f36); modern(F.officeChair, x, 160, 180, 0, 0x2b2f36); }
    modern(F.officeChair, 1604, 112, 90, 0, 0x2b2f36);
    // LED linear light over the table
    { const [lx, lz] = W(1712, 112); box(2.6, 0.03, 0.08, lx, 2.25, lz, M.neon); box(2.7, 0.08, 0.16, lx, 2.25, lz, M.neonHalo); for (const dx of [-1.1, 1.1]) box(0.006, 0.44, 0.006, lx + dx, 2.48, lz, M.steel); }
    // video-call screen on a stand at the east end, facing the table
    const call = canvasTex(640, 360, (g, w, h) => {
      g.fillStyle = '#0a0f26'; g.fillRect(0, 0, w, h);
      g.fillStyle = '#e8ecff'; g.font = '700 22px Inter, Arial, sans-serif'; g.fillText('Weekly growth review · Bakery café', 24, 36);
      g.fillStyle = '#ff3b30'; g.beginPath(); g.arc(w - 36, 30, 7, 0, 7); g.fill();
      const tones = ['#2f5bff', '#d0663f', '#2a9d8f', '#e0a526', '#7fae7a', '#d0607f'];
      for (let i = 0; i < 6; i++) {
        const x = 24 + (i % 3) * 200, y = 56 + Math.floor(i / 3) * 146;
        rr(g, x, y, 188, 134, 12); g.fillStyle = '#1b2448'; g.fill();
        g.fillStyle = tones[i]; g.beginPath(); g.arc(x + 94, y + 56, 26, 0, 7); g.fill();
        g.beginPath(); g.ellipse(x + 94, y + 126, 46, 30, 0, Math.PI, 0); g.fill();
        g.fillStyle = 'rgba(255,255,255,.75)'; rr(g, x + 8, y + 108, 70, 18, 6); g.fill();
      }
    });
    const [sx, sz] = W(1850, 112);
    box(0.5, 0.04, 0.4, sx, 0.02, sz, M.steel); box(0.06, 1.0, 0.06, sx, 0.52, sz, M.steel); box(0.06, 1.0, 1.7, sx, 1.4, sz, M.steel);
    const cm = new THREE.MeshBasicMaterial({ map: call, toneMapped: false }); cm.userData.outlineParameters = { visible: false };
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.9), cm); scr.position.set(sx - 0.035, 1.4, sz); scr.rotation.y = -Math.PI / 2; scene.add(scr);
    place(furn.pottedPlant, 1590, 28, { scale: 2.2 });
    sprite(signTexture('Meeting room', 'Reviews and client calls', 0x1735e8), 1.4, 0.4, ...W(1720, 214).flatMap((v, i) => i ? [2.9, v] : [v]));
  }

  /* ---------- Gym (south-east corner) ---------- */
  {
    floorPlane(1572, 828, 296, 204, toon(0x5a6274, { outline: false }), 0.012);
    { const [gx, gz] = W(1720, 1030); box(4.6, 0.02, 0.02, gx, 0.03, gz, M.pink); }
    for (const y of [862, 930]) modern(F.treadmill, 1800, y, 90);
    modern(F.bike, 1806, 996, 90);
    modern(F.squatRack, 1628, 880, 90);
    modern(F.bench, 1690, 960, 0);
    modern(F.dumbbellRack, 1700, 1018, 0);
    modern(F.mat, 1610, 990, 0, 0, 0x2a9d8f); modern(F.mat, 1652, 990, 0, 0, 0xd0607f);
    modern(F.kettlebell, 1660, 910, 0, 0, 0xc8372d); modern(F.kettlebell, 1676, 910, 0, 0, 0x1735e8);
    // mirror wall along the west side
    { const [mx, mz] = W(1565, 930); box(0.03, 1.8, 2.9, mx, 1.05, mz, toon(0xcfe3f2, { outline: false })); box(0.04, 0.03, 2.95, mx, 1.96, mz, M.neon); }
    sprite(signTexture('Gym', 'Open to the team', 0xd0607f), 1.15, 0.38, ...W(1720, 826).flatMap((v, i) => i ? [2.9, v] : [v]));
  }

  /* ---------- Animated actors ---------- */
  const mixers = [];
  function cloneAnimated(gltf, height, tint) {
    const src = gltf.scene;
    const obj = skeletonClone(src);
    obj.traverse(o => {
      if (!o.isMesh && !o.isSkinnedMesh) return;
      o.castShadow = true; o.frustumCulled = false;
      const map = o.material.map; if (map) map.colorSpace = THREE.SRGBColorSpace;
      o.material = look.toon(tint ?? 0xffffff, { map, stroke: 0.0022 });
    });
    const b = new THREE.Box3().setFromObject(obj), s = height / Math.max(0.001, b.getSize(new THREE.Vector3()).y);
    const holder = new THREE.Group(); obj.scale.setScalar(s); obj.position.y = -b.min.y * s; holder.add(obj); scene.add(holder);
    const mixer = new THREE.AnimationMixer(obj); mixers.push(mixer);
    const actions = {}; for (const clip of gltf.animations) actions[clip.name] = mixer.clipAction(clip);
    return { root: holder, model: obj, mixer, actions, anim: null };
  }
  function play(a, name, fade = 0.25) {
    if (a.anim === name || !a.actions[name]) return;
    const next = a.actions[name]; next.reset().setEffectiveWeight(1).fadeIn(fade).play();
    if (a.anim && a.actions[a.anim]) a.actions[a.anim].fadeOut(fade);
    a.anim = name;
  }

  aquarium(K.x + 10, K.y + 92, 120, 40);
  aquarium(LG.x + 10, LG.y + 82, 130, 40);
  flush();

  /* ---------- People ---------- */
  const SIT_Y = 0.42, CHAR_H = 1.38, HUMAN_H = 1.72, SEAT_H = 0.5;
  // One realistic person: parts from the modular packs, recoloured toon materials, its own seated clip.
  function makeHuman(id) {
    const spec = LOOKS[id];
    const model = buildPerson(packs, spec);
    model.traverse(o => {
      if (!o.isSkinnedMesh) return;
      o.castShadow = true; o.frustumCulled = false;
      const c = spec.colors[o.material.name];
      o.material = toon(c != null ? c : o.material.color.getHex(), { stroke: 0.0016 });
    });
    const b = new THREE.Box3().setFromObject(model), s = HUMAN_H / Math.max(0.001, b.getSize(new THREE.Vector3()).y);
    const holder = new THREE.Group(); model.scale.setScalar(s); model.position.y = -b.min.y * s; holder.add(model); scene.add(holder);
    holder.updateMatrixWorld(true);
    let hips = null; model.traverse(o => { if (o.isBone && o.name === 'Hips') hips = o; });
    const hipsY = hips ? hips.getWorldPosition(new THREE.Vector3()).y : 0.9;
    const clips = anims[spec.w ? 'anims_w' : 'anims_m'];
    const clip = n => clips.find(c => c.name === n);
    const { clip: sitClip } = makeSitClip(clip('Idle_Neutral'), model);
    const mixer = new THREE.AnimationMixer(model); mixers.push(mixer);
    const wave = mixer.clipAction(clip('Wave'));
    const actions = { idle: mixer.clipAction(clip('Idle_Neutral')), walk: mixer.clipAction(clip('Walk')), sit: mixer.clipAction(sitClip), 'emote-yes': wave, 'gesture-positive': wave };
    return { root: holder, model, mixer, actions, anim: null, sitY: SEAT_H - hipsY };
  }
  const people = new Map();
  for (const o of OFFICES) for (const id of o.ids) {
    const a = LOOKS[id] ? makeHuman(id) : cloneAnimated(chars[id], CHAR_H);
    Object.assign(a, { id, office: o, x: o.seat[0], y: o.seat[1] - 2, path: [], res: null, at: 'seat', out: o.out, vin: o.vin, yaw: 0 });
    a.root.position.set(...xz(a.x, a.y, a.sitY ?? SIT_Y));
    a.root.rotation.y = 0;
    play(a, 'sit', 0);
    a.lbl = label(AGENTS[id].name);
    people.set(id, a);
  }
  function xz(x, y, h = 0) { const [wx, wz] = W(x, y); return [wx, h, wz]; }

  /* ---------- Pets ---------- */
  const catTints = [0xffb36b, 0x4a4a55, 0xfff4e2];
  const catNames = ['Mochi', 'Pixel', 'Latte'];
  const cats = [7, 5, 0].map((spot, i) => {
    const c = cloneAnimated(pets.cat, 0.42, catTints[i]);
    const [x, y] = L.CAT_SPOTS[spot].at(-1);
    Object.assign(c, { name: catNames[i], x, y, spot, path: [], rest: 3000 + i * 2500 });
    c.root.position.set(...xz(x, y)); play(c, 'idle', 0); c.lbl = label(catNames[i], true);
    return c;
  });
  const pig = cloneAnimated(pets.pig, 0.42, 0xffc4d6);
  Object.assign(pig, { name: 'Truffle', x: 1800, y: 546, i: 2, path: [], rest: 4000 });
  pig.root.position.set(...xz(pig.x, pig.y)); play(pig, 'idle', 0); pig.lbl = label('Truffle', true);

  /* ---------- Labels (DOM overlay: speech bubbles and status pills) ---------- */
  function label(name, pet = false) {
    const el = document.createElement('div'); el.className = pet ? 'lbl lbl-pet' : 'lbl';
    el.innerHTML = '<span class="tag-bubble" hidden></span>' + (pet ? '' : '<span class="tag-pill"><i class="dot"></i><b></b><small class="tag-st">At desk</small></span>');
    if (!pet) el.querySelector('b').textContent = name;
    labels.appendChild(el);
    return { el, bubble: el.querySelector('.tag-bubble'), st: el.querySelector('.tag-st') };
  }
  const v3 = new THREE.Vector3();
  function placeLabel(obj, lbl, h) {
    v3.set(obj.root.position.x, obj.root.position.y + h, obj.root.position.z).project(camera);
    const vis = v3.z < 1 && Math.abs(v3.x) < 1.2 && Math.abs(v3.y) < 1.2 && obj.root.visible;
    lbl.el.style.display = vis ? '' : 'none';
    if (vis) lbl.el.style.transform = `translate(${(v3.x * 0.5 + 0.5) * sw}px, ${(-v3.y * 0.5 + 0.5) * sh}px)`;
  }

  /* ---------- Clock, walking, routes ---------- */
  let mode = 'shoot', run = 0, visible = false, paused = false, voices = false, selected = null, typing = 0, holder = null;
  const lastSaid = {};
  const running = () => visible && !paused && !selected;
  const timers = new Set();
  const wait = ms => new Promise(res => timers.add({ left: ms, res }));
  const SPEED = 0.095;  // plan units per ms (about 1.6 m/s)
  const rev = a => a.slice().reverse();
  const SIDES = L.RING.map((c, i) => [c, L.RING[(i + 1) % 4]]);
  const PER = SIDES.reduce((s, [a, b]) => s + Math.hypot(b[0] - a[0], b[1] - a[1]), 0);
  function sOf([x, y]) {
    let s = 0, best = null;
    for (const [a, b] of SIDES) {
      const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
      const t = Math.max(0, Math.min(1, ((x - a[0]) * (b[0] - a[0]) + (y - a[1]) * (b[1] - a[1])) / (len * len)));
      const d = Math.hypot(a[0] + t * (b[0] - a[0]) - x, a[1] + t * (b[1] - a[1]) - y);
      if (!best || d < best.d) best = { d, s: s + t * len };
      s += len;
    }
    return best.s;
  }
  const cornerS = L.RING.map(sOf);
  function ring(p, q) {
    const s1 = sOf(p), s2 = sOf(q), cw = (s2 - s1 + PER) % PER, ccw = PER - cw, out = [];
    const list = cornerS.map((s, i) => [cw <= ccw ? (s - s1 + PER) % PER : (s1 - s + PER) % PER, L.RING[i]]).filter(([d]) => d > 0 && d < Math.min(cw, ccw)).sort((a, b) => a[0] - b[0]);
    list.forEach(([, c]) => out.push(c)); out.push(q); return out;
  }
  const hallOf = w => (w.at === 'seat' ? w.out[w.out.length - 1] : w.at.hall);
  const exitOf = w => (w.at === 'seat' ? w.out.slice(1) : w.at.exit);
  function stepMover(m, dt, speed, onArrive) {
    let move = speed * dt;
    while (move > 0 && m.path.length) {
      const [tx, ty] = m.path[0], dx = tx - m.x, dy = ty - m.y, d = Math.hypot(dx, dy);
      if (d > 0.5) m.targetYaw = Math.atan2(dx, dy);
      if (d <= move) { m.x = tx; m.y = ty; m.path.shift(); move -= d; } else { m.x += dx / d * move; m.y += dy / d * move; move = 0; }
    }
    const [wx, wz] = W(m.x, m.y); m.root.position.x = wx; m.root.position.z = wz;
    if (m.targetYaw !== undefined) m.root.rotation.y += angleDiff(m.targetYaw, m.root.rotation.y) * Math.min(1, dt / 120);
    if (!m.path.length && onArrive) onArrive();
  }
  const angleDiff = (a, b) => { let d = a - b; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; return d; };
  function walk(id, path, status) {
    const a = people.get(id);
    a.root.position.y = 0; play(a, 'walk'); setStatus(id, status); a.walking = true;
    a.path = path.slice();
    return new Promise(res => { a.res = res; });
  }
  function arrive(a) { a.walking = false; play(a, 'idle'); const r = a.res; a.res = null; r && r(); }
  function sit(id) { const a = people.get(id); a.at = 'seat'; a.x = a.office.seat[0]; a.y = a.office.seat[1] - 2; a.root.position.set(...xz(a.x, a.y, a.sitY ?? SIT_Y)); a.targetYaw = 0; a.root.rotation.y = 0; play(a, 'sit'); setStatus(id, 'At desk'); }
  function faceTowards(a, x, y) { a.targetYaw = Math.atan2(x - a.x, y - a.y); }
  function toVisit(id, targetId) {
    const w = people.get(id), t = people.get(targetId);
    const path = [...exitOf(w), ...ring(hallOf(w), t.vin[0]), ...t.vin.slice(1)];
    w.at = { hall: t.vin[0], exit: rev(t.vin).slice(1) };
    return walk(id, path, `Walking to ${AGENTS[targetId].name}`).then(() => faceTowards(w, t.office.seat[0], t.office.seat[1]));
  }
  const kTaken = new Set();
  async function breakTime(id) {
    const w = people.get(id);
    const spot = L.KSPOTS.find(s => !kTaken.has(s.join())) || L.KSPOTS[0]; kTaken.add(spot.join());
    const kin = w.out[w.out.length - 1][1] < 500 && w.office.row !== 'suite' ? L.KIN.top : L.KIN.bottom;
    await walk(id, [...exitOf(w), ...ring(hallOf(w), kin[0]), kin[1], spot], 'Coffee break');
    w.at = { hall: kin[0], exit: [kin[1], kin[0]] };
    faceTowards(w, 380, 525); setStatus(id, 'Coffee break ☕');
    await wait(5000 + Math.random() * 3000);
    kTaken.delete(spot.join());
    await goHome(id);
  }
  async function goHome(id) {
    const w = people.get(id);
    await walk(id, [...exitOf(w), ...ring(hallOf(w), w.out[w.out.length - 1]), ...rev(w.out).slice(1)], 'Back to desk');
    sit(id);
  }
  const homeWait = {};

  /* ---------- Talking ---------- */
  function setStatus(id, text) { const a = people.get(id); if (a) a.lbl.st.textContent = text; }
  function say(id, text, { log: addToLog = true, status } = {}) {
    const ag = AGENTS[id], a = people.get(ag && ag.at || id);
    if (!ag || !a) return;
    if (addToLog) lastSaid[id] = text;
    for (const p of people.values()) { p.lbl.bubble.hidden = true; p.lbl.el.classList.remove('has-bubble'); }
    a.lbl.el.classList.add('has-bubble');
    if (status) setStatus(a.id, status);
    const b = a.lbl.bubble; b.hidden = false; b.textContent = '';
    const label2 = document.createElement('b'); label2.textContent = `${ag.name} · ${ag.role}`;
    const span = document.createElement('span'); b.append(label2, span);
    clearInterval(typing);
    if (calm) span.textContent = text;
    else { let i = 0; typing = setInterval(() => { span.textContent = text.slice(0, ++i); if (i >= text.length) clearInterval(typing); }, 22); }
    if (!a.walking && a.at !== 'seat') { play(a, 'emote-yes', 0.15); setTimeout(() => { if (!a.walking && a.at !== 'seat') play(a, 'idle'); }, 1400); }
    speak(text, id);
    if (addToLog) {
      const li = document.createElement('li'); const bb = document.createElement('b'); bb.textContent = `${ag.name} · ${ag.role}`;
      li.append(bb, document.createTextNode(text)); log.prepend(li); while (log.children.length > 6) log.lastElementChild.remove();
    }
  }
  const ids = Object.keys(AGENTS);
  function speak(text, id) {
    if (!voices || !('speechSynthesis' in window)) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text), list = speechSynthesis.getVoices().filter(v => v.lang.startsWith('en')), i = ids.indexOf(id);
    if (list.length) u.voice = list[i % list.length]; u.rate = 1.04; u.pitch = 0.85 + (i % 5) * 0.08; speechSynthesis.speak(u);
  }

  /* ---------- The run ---------- */
  const HANDOFF = {
    1: 'here’s the audience brief.', 2: 'the topic is locked in.', 3: 'these are the outliers to copy.', 4: 'hooks and captions are ready.',
    5: 'script and shot list for you.', 6: 'the footage is in.', 7: 'the edit’s done, ready for review.', 8: 'approved! Ready for final touches.',
    9: 'all sized and tagged.', 10: 'it’s live. Over to you for tracking.', 11: 'the report’s ready for next month’s plan.',
  };
  const linesFor = r => RUNS[r].lines.flatMap(l => (l === 'PROD' ? RUNS[r].prod[mode] : [l]));
  const actor = id => AGENTS[id].at || id;
  function setState(step) {
    for (const [s, g] of officeGlow) g.material.opacity = s === step ? 0.16 : 0;
    items.forEach((li, i) => { li.classList.toggle('is-active', i + 1 === step); li.classList.toggle('is-done', i + 1 < step); });
    for (const p of people.values()) p.lbl.el.classList.toggle('is-working', L.STEP_OF[p.id] === step);
  }
  async function loop() {
    let prev = null;
    for (;;) {
      const lines = linesFor(run);
      for (const [step, id, status, text] of lines) {
        const who = actor(id);
        if (homeWait[who]) await homeWait[who];
        if (prev && prev.step !== step && prev.who !== who) {
          await toVisit(prev.who, who);
          say(prev.who, `${AGENTS[who].name}, ${HANDOFF[prev.step]}`);
          await wait(2200);
          holder = who;
          const gone = prev.who; homeWait[gone] = breakTime(gone).then(() => { delete homeWait[gone]; });
        }
        if (!holder) holder = who;
        setState(step); say(id, text, { status });
        await wait(Math.max(2800, text.length * 26 + 1600) + (voices ? 1400 : 0));
        prev = { step, who };
      }
      const first = actor(linesFor((run + 1) % RUNS.length)[0][1]);
      if (prev.who !== first) {
        await toVisit(prev.who, first); say(prev.who, `${AGENTS[first].name}, ${HANDOFF[11]}`); await wait(2200);
        const gone = prev.who; homeWait[gone] = breakTime(gone).then(() => { delete homeWait[gone]; });
      }
      holder = first; prev = null;
      run = (run + 1) % RUNS.length;
      client.textContent = `Client: ${RUNS[run].client}`; setNowMaking(RUNS[run].piece);
      await wait(1200);
    }
  }
  async function mariaRounds() {
    const talks = [
      () => [`Jonel, how is the ${RUNS[run].client.toLowerCase()} campaign going?`, `On track, Maria. The ${RUNS[run].piece.toLowerCase()} goes out this week.`],
      () => ['Great work this week. Let’s keep the quality high.', 'Thanks, Maria. I’ll tell the team.'],
      () => ['Can I see the content report before Friday?', 'Max is finishing it. You’ll have it Thursday.'],
    ];
    let n = 0; await wait(14000);
    for (;;) {
      await toVisit('maria', 'jonel');
      const [q, a] = talks[n++ % talks.length]();
      say('maria', q); await wait(3200); say('jonel', a); await wait(3200);
      await goHome('maria'); await wait(42000 + Math.random() * 15000);
    }
  }

  /* ---------- Cats and Truffle ---------- */
  function catStep(c, dt) {
    if (c.path.length) { stepMover(c, dt, 0.055, () => { const nap = Math.random() < 0.35; play(c, nap ? 'static' : 'idle'); c.nap = nap; c.rest = nap ? 9000 + Math.random() * 6000 : 3500 + Math.random() * 5000; }); return; }
    c.rest -= dt; if (c.rest > 0) return;
    const taken = new Set(cats.map(k => k.spot)), opts = L.CAT_SPOTS.map((_, i) => i).filter(i => !taken.has(i));
    const to = opts[Math.floor(Math.random() * opts.length)], from = L.CAT_SPOTS[c.spot], dest = L.CAT_SPOTS[to];
    c.path = [...rev(from).slice(1), ...ring(from[0], dest[0]), ...dest.slice(1)]; c.spot = to; play(c, 'walk');
  }
  function pigStep(dt) {
    if (pig.path.length) { stepMover(pig, dt, 0.04, () => { const nap = pig.i === 2 && Math.random() < 0.6; play(pig, nap ? 'static' : 'idle'); pig.rest = nap ? 9000 + Math.random() * 6000 : 2500 + Math.random() * 4000; }); return; }
    pig.rest -= dt; if (pig.rest > 0) return;
    const steps = (Math.random() < 0.5 ? 1 : -1) * (1 + Math.floor(Math.random() * 3)), Ln = L.PIG_LOOP.length;
    for (let k = 1; k <= Math.abs(steps); k++) pig.path.push(L.PIG_LOOP[(pig.i + Math.sign(steps) * k + Ln * 4) % Ln]);
    pig.i = (pig.i + steps + Ln * 4) % Ln; play(pig, 'walk');
  }
  const PET_LINES = { cat: ['Meow!', 'Purrr…', 'Mrrp?', 'Is it fish time?'], pig: ['Oink!', 'Snort snort.', 'Oink? Snacks?', 'Squee!'] };
  function petTalk(p, kind) {
    const lines = PET_LINES[kind]; p.lbl.bubble.textContent = `${p.name}: ${lines[Math.floor(Math.random() * lines.length)]}`; p.lbl.bubble.hidden = false;
    clearTimeout(p._t); p._t = setTimeout(() => { p.lbl.bubble.hidden = true; }, 2200);
    play(p, 'gesture-positive', 0.15); setTimeout(() => play(p, p.path.length ? 'walk' : 'idle'), 1500);
  }

  /* ---------- Camera ---------- */
  let sw = 1, sh = 1, small = false;
  const HERO = { az: -16 * Math.PI / 180, el: 40 * Math.PI / 180 };
  const target = new THREE.Vector3(0.6, 0, 0.6);
  function fitDistance(aspect) {
    const pts = []; for (const x of [-FWm / 2 - 0.5, FWm / 2 + 0.5]) for (const z of [-FDm / 2 - 0.5, FDm / 2 + 0.5]) for (const y of [0, 2.9]) pts.push(new THREE.Vector3(x, y, z));
    const dir = new THREE.Vector3(Math.sin(HERO.az) * Math.cos(HERO.el), Math.sin(HERO.el), Math.cos(HERO.az) * Math.cos(HERO.el));
    const tan = Math.tan(camera.fov * Math.PI / 360);
    let lo = 5, hi = 300;
    for (let i = 0; i < 40; i++) {
      const d = (lo + hi) / 2, pos = target.clone().addScaledVector(dir, d), cam = camera.clone(); cam.position.copy(pos); cam.lookAt(target); cam.updateMatrixWorld();
      const inv = cam.matrixWorldInverse; let ok = true;
      for (const p of pts) { const q = p.clone().applyMatrix4(inv); const depth = -q.z; if (depth <= 0 || Math.abs(q.x) / (depth * tan * aspect) > 0.95 || Math.abs(q.y) / (depth * tan) > 0.92) { ok = false; break; } }
      if (ok) hi = d; else lo = d;
    }
    return { dir, d: hi };
  }
  function resize() {
    sw = sceneEl.clientWidth; small = sw < 760;
    sh = small ? 480 : Math.round(Math.min(760, Math.max(420, sw * 0.6)));
    sceneEl.style.height = `${sh}px`;
    renderer.setSize(sw, sh, false); camera.aspect = sw / sh; camera.updateProjectionMatrix();
  }
  resize();
  const { dir, d: heroD } = fitDistance(camera.aspect);
  const startD = small ? Math.min(heroD * 0.42, 15) : heroD;
  if (small) { const ava = people.get('ava'); target.set(ava.root.position.x, 0, ava.root.position.z); }
  camera.position.copy(target).addScaledVector(dir, startD); camera.lookAt(target);
  let lastUserCam = 0, follow = small, focusGoal = null;
  const orbit = createDioramaOrbit(camera, canvas, {
    target, minDistance: 4, maxDistance: heroD * 1.6, minPolarAngle: 0.15, maxPolarAngle: 1.35,
    onSelect: e => pick(e), onChange: () => {},
  });
  canvas.style.touchAction = 'pan-y';
  orbit.controls.addEventListener('start', () => { lastUserCam = performance.now(); focusGoal = null; });
  const followBtn = root.querySelector('[data-cam="follow"]');
  const setFollow = on => { follow = on; followBtn && followBtn.setAttribute('aria-pressed', String(on)); };
  setFollow(follow);
  function moveTargetTo(p, dist) {
    focusGoal = { p: p.clone(), dist };
  }
  function cameraTick(dt) {
    const c = orbit.controls;
    if (!focusGoal && follow && !selected && performance.now() - lastUserCam > 5000) {
      const walker = [...people.values()].find(p => p.walking && p.root.visible);
      const a = walker || (holder && people.get(holder));
      if (a) focusGoal = { p: a.root.position.clone(), dist: null, soft: true };
    }
    if (focusGoal) {
      const k = Math.min(1, dt / (focusGoal.soft ? 600 : 260));
      const delta = focusGoal.p.clone().sub(c.target).multiplyScalar(k);
      c.target.add(delta); camera.position.add(delta);
      if (focusGoal.dist) { const off = camera.position.clone().sub(c.target); off.setLength(off.length() + (focusGoal.dist - off.length()) * k); camera.position.copy(c.target).add(off); }
      if (delta.length() < 0.002 && (!focusGoal.dist || Math.abs(camera.position.distanceTo(c.target) - focusGoal.dist) < 0.02)) focusGoal = null;
      else if (focusGoal.soft) focusGoal = null;
      c.update();
    }
    // Door signs fade out when the camera gets close, so they never cover the people.
    for (const o of OFFICES) for (const sg of o.signs) sg.material.opacity = Math.min(1, Math.max(0, (camera.position.distanceTo(sg.position) - 6) / 4));
    // Hide exterior walls that stand between the camera and the room.
    const off = camera.position.clone().sub(c.target); const len = Math.hypot(off.x, off.z) || 1;
    const show = { n: off.z / len > -0.2, s: off.z / len < 0.2, e: off.x / len < 0.2, w: off.x / len > -0.2 };
    for (const k of ['n', 's', 'e', 'w']) for (const g of exterior[k]) g.visible = show[k];
  }
  root.querySelector('.hq-cam-ui').addEventListener('click', e => {
    const b = e.target.closest('[data-cam]'); if (!b) return;
    const a = b.dataset.cam, c = orbit.controls, off = camera.position.clone().sub(c.target);
    if (a === 'follow') { setFollow(!follow); lastUserCam = 0; return; }
    lastUserCam = performance.now(); focusGoal = null;
    if (a === 'in') off.multiplyScalar(0.78);
    if (a === 'out') off.multiplyScalar(1.28);
    if (a === 'left' || a === 'right') off.applyAxisAngle(new THREE.Vector3(0, 1, 0), (a === 'left' ? -1 : 1) * Math.PI / 4);
    if (a === 'tilt') { const r = off.length(), phi = Math.acos(off.y / r), next = phi < 0.6 ? 0.95 : phi < 1.0 ? 1.25 : 0.45, th = Math.atan2(off.x, off.z); off.set(r * Math.sin(next) * Math.sin(th), r * Math.cos(next), r * Math.sin(next) * Math.cos(th)); }
    if (a === 'reset') { c.target.copy(target); camera.position.copy(target).addScaledVector(dir, startD); c.update(); lastUserCam = 0; return; }
    off.clampLength(c.minDistance, c.maxDistance); camera.position.copy(c.target).add(off); c.update();
  });
  canvas.addEventListener('wheel', e => { if (!e.ctrlKey && !e.metaKey) { e.stopImmediatePropagation(); } }, { capture: true, passive: true });
  orbit.controls.enableZoom = true;

  /* ---------- Picking and the agent card ---------- */
  function pick(e) {
    const r = canvas.getBoundingClientRect(), mx = e.clientX - r.left, my = e.clientY - r.top;
    let best = null;
    const test = (obj, h, kind) => {
      if (!obj.root.visible) return;
      v3.set(obj.root.position.x, obj.root.position.y + h, obj.root.position.z).project(camera);
      const px = (v3.x * 0.5 + 0.5) * sw, py = (-v3.y * 0.5 + 0.5) * sh, d = Math.hypot(px - mx, py - my);
      const reach = Math.max(28, 900 / camera.position.distanceTo(obj.root.position));
      if (v3.z < 1 && d < reach && (!best || d < best.d)) best = { d, obj, kind };
    };
    for (const p of people.values()) test(p, p.sitY != null ? (p.at === 'seat' && !p.walking ? 0.95 - p.sitY : 1.0) : 0.7, 'person');
    for (const c of cats) test(c, 0.2, 'cat');
    test(pig, 0.2, 'pig');
    if (!best) return;
    if (best.kind === 'person') select(best.obj.id); else petTalk(best.obj, best.kind);
  }
  const face = card.querySelector('.hq-card-face'), chat = card.querySelector('.hq-card-chat');
  function select(id) {
    const ag = AGENTS[id], a = people.get(id); if (!ag || !a) return;
    if (ag.mode && ag.mode !== mode) setMode(ag.mode);
    selected = id;
    const img = document.createElement('img'); img.src = LOOKS[id] ? `hq/models/people/avatars/${id}.png` : `hq/models/chars/previews/character-${L.MODEL[id]}.png`; img.alt = ''; img.className = 'hq-card-img';
    face.replaceChildren(img);
    card.querySelector('.hq-card-step').textContent = ag.label || (ag.step ? `Step ${String(ag.step).padStart(2, '0')}` : 'Team lead');
    card.querySelector('#hq-card-name').textContent = ag.name;
    card.querySelector('.hq-card-role').textContent = ag.role;
    card.querySelector('.hq-card-about').textContent = ag.about;
    card.querySelector('.hq-card-skills').replaceChildren(...(ag.skills.length ? ag.skills : ['No skills needed, just your OK']).map(k => {
      const li = document.createElement('li'); li.textContent = ag.skills.length ? `/${k.split(':').pop()}` : k; if (ag.skills.length) li.title = k; return li;
    }));
    chat.replaceChildren(); card.hidden = false;
    for (const p of people.values()) p.lbl.el.classList.toggle('is-selected', p.id === id);
    moveTargetTo(a.root.position, 9);
    reply(ag.hi, id);
    if (innerWidth <= 760) setTimeout(() => card.scrollIntoView({ block: 'nearest', behavior: 'smooth' }), 350);
  }
  function reply(text, id, question) {
    if (question) { const q = document.createElement('p'); q.className = 'q'; q.textContent = question; chat.append(q); }
    const p = document.createElement('p'); p.className = 'a'; p.textContent = text; chat.append(p);
    while (chat.children.length > 6) chat.firstElementChild.remove();
    say(id, text, { log: false }); card.scrollTop = card.scrollHeight;
  }
  card.querySelector('.hq-card-asks').addEventListener('click', e => {
    const b = e.target.closest('[data-ask]'); if (!b || !selected) return;
    const ag = AGENTS[selected], ask = b.dataset.ask, n = (ag.tipN = ((ag.tipN ?? -1) + 1) % ag.tips.length);
    const text = ask === 'tip' ? ag.tips[n] : ask === 'skills' ? ag.how : ask === 'hi' ? ag.hi
      : lastSaid[selected] ? `Last thing I did: ${lastSaid[selected]}` : `${ag.about} I’m waiting for the work to reach my office.`;
    reply(text, selected, b.textContent);
  });
  function closeCard() {
    if (!selected) return;
    for (const p of people.values()) p.lbl.el.classList.remove('is-selected');
    selected = null; card.hidden = true; if ('speechSynthesis' in window) speechSynthesis.cancel();
  }
  card.querySelector('.hq-card-x').addEventListener('click', closeCard);
  root.addEventListener('keydown', e => { if (e.key === 'Escape') closeCard(); });
  root.querySelectorAll('.st-btn').forEach(b => b.addEventListener('click', () => {
    const n = Number(b.dataset.step);
    const first = Object.keys(AGENTS).find(k => AGENTS[k].step === n && (!AGENTS[k].mode || AGENTS[k].mode === mode) && !AGENTS[k].at);
    if (first) select(first);
  }));

  /* ---------- Production mode ---------- */
  const modeBtns = [...root.querySelectorAll('[data-mode]')];
  const PROD = { shoot: ['Human', 'Shoot on site with a photo and video crew'], gen: ['AI', 'Generate images and video with AI'], reuse: ['AI', 'Reuse and re-cut your best old creatives'] };
  const prodOffice = OFFICES.find(o => o.ids.includes('marco'));
  function setMode(m) {
    mode = m; panel.dataset.mode = m;
    modeBtns.forEach(b => b.setAttribute('aria-checked', String(b.dataset.mode === m)));
    for (const id of ['marco', 'nova', 'remy']) people.get(id).root.visible = L.MODE_OF[id] === m;
    prodOffice.signs.forEach((s, i) => { s.visible = L.MODE_OF[prodOffice.ids[i]] === m; });
    const li = items[5], o = li.querySelector('.st-o'); o.textContent = PROD[m][0]; o.className = `st-o st-${PROD[m][0].toLowerCase()}`;
    li.querySelector('small').textContent = PROD[m][1];
  }
  modeBtns.forEach(b => b.addEventListener('click', () => setMode(b.dataset.mode)));
  setMode('shoot');
  pauseBtn.addEventListener('click', () => {
    paused = !paused; pauseBtn.setAttribute('aria-pressed', String(paused)); pauseBtn.textContent = paused ? 'Play' : 'Pause';
    panel.classList.toggle('hq-paused', paused); if (paused && 'speechSynthesis' in window) speechSynthesis.cancel();
  });
  if (!('speechSynthesis' in window)) voiceBtn.hidden = true;
  voiceBtn.addEventListener('click', () => {
    voices = !voices; voiceBtn.setAttribute('aria-pressed', String(voices)); voiceBtn.textContent = voices ? 'Voices on' : 'Turn on voices';
    if (!voices) speechSynthesis.cancel();
  });

  /* ---------- Render loop ---------- */
  addEventListener('resize', () => { resize(); });
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: 0.12 }).observe(root);
  let last = performance.now(), clock = 0;
  if (loading) loading.hidden = true;
  sceneEl.classList.add('is-ready');
  setState(0);
  function simulate(dt) {
        clock += dt;
        for (const tm of [...timers]) { tm.left -= dt; if (tm.left <= 0) { timers.delete(tm); tm.res(); } }
        for (const a of people.values()) if (a.path.length || a.res) stepMover(a, dt, SPEED, () => arrive(a)); else if (a.targetYaw !== undefined) a.root.rotation.y += angleDiff(a.targetYaw, a.root.rotation.y) * Math.min(1, dt / 120);
        for (const c of cats) catStep(c, dt);
        pigStep(dt);
        for (const f of fishes) {
          const u = clock / 1000 * f.speed + f.phase, x = Math.sin(u) * f.span;
          f.root.position.set(f.cx + x, f.y + Math.sin(u * 2.3) * 0.04, f.cz + Math.sin(u * 0.7) * 0.08);
          f.root.rotation.y = Math.cos(u) > 0 ? Math.PI / 2 : -Math.PI / 2;
        }
        for (const m of mixers) m.update(dt / 1000);
        updateHolos(holos, clock);
  }
  function frame(t) {
    // Cap the step so a slow or throttled device stays in sync without big jumps.
    const dt = Math.min(200, t - last); last = t;
    if (visible) {
      if (running()) simulate(dt);
      else if (selected) people.get(selected)?.mixer.update(dt / 1000);
      cameraTick(dt);
      look.render(scene, camera);
      for (const p of people.values()) placeLabel(p, p.lbl, p.sitY != null ? (p.at === 'seat' && !p.walking ? 1.42 - p.sitY : 2.0) : (p.at === 'seat' && !p.walking ? 1.18 : 1.5));
      for (const c of cats) placeLabel(c, c.lbl, 0.55);
      placeLabel(pig, pig.lbl, 0.55);
    }
    requestAnimationFrame(frame);
  }
  if (calm) { visible = true; look.render(scene, camera); const [st, id, status, text] = linesFor(0)[0]; setState(st); say(id, text, { status }); requestAnimationFrame(frame); paused = true; pauseBtn.hidden = true; return; }
  requestAnimationFrame(frame);
  loop();
  mariaRounds();
  window.__hq = { scene, camera, renderer, people, cats, pig, orbit, select, freezeCam: () => (lastUserCam = performance.now()),
    // QA hook: advance the simulation in fixed steps (used by automated checks).
    advance(ms) { for (let t = 0; t < ms; t += 50) simulate(50); } };
}
