// Digital workstations for the Creative HQ: glowing role screens, ultrawide monitors,
// a content studio kit for Production. Screens are drawn on canvases (no files to load).
import * as THREE from 'three';

// What each person has on screen.
export const SCREEN_KIND = {
  jonel: 'board', ava: 'analytics', theo: 'trends', iris: 'trends', leo: 'doc', mia: 'script',
  marco: 'camera', dani: 'timeline', sky: 'brand', pip: 'editor', sol: 'calendar', max: 'audit', maria: 'kpi',
};

const hex = n => `#${n.toString(16).padStart(6, '0')}`;
function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }

/** Draw one role's app on a 512 x 220 canvas: a dark app frame with that role's work. */
export function drawRoleScreen(g, w, h, kind, toneNum) {
  const tone = hex(toneNum), ink = '#e8ecff', dim = '#5d6a99', panel = '#151f45', line = '#24305e';
  g.fillStyle = '#0c1330'; g.fillRect(0, 0, w, h);
  // window chrome and sidebar
  g.fillStyle = panel; g.fillRect(0, 0, w, 20);
  ['#ff6159', '#ffbd2e', '#28c941'].forEach((c, i) => { g.fillStyle = c; g.beginPath(); g.arc(12 + i * 13, 10, 4, 0, 7); g.fill(); });
  g.fillStyle = '#111a3c'; g.fillRect(0, 20, 54, h - 20);
  for (let i = 0; i < 5; i++) { g.fillStyle = i === 0 ? tone : '#2a3566'; rr(g, 12, 34 + i * 30, 30, 18, 5); g.fill(); }
  const X = 66, Y = 30, CW = w - X - 12, CH = h - Y - 10;
  const bar = (x, y, ww, hh, c, r = 4) => { g.fillStyle = c; rr(g, x, y, ww, hh, r); g.fill(); };
  const text = (x, y, ww, c = '#3b4a80') => bar(x, y, ww, 6, c, 3);
  const chart = (x, y, ww, hh, pts, c) => {
    g.strokeStyle = line; g.lineWidth = 1; for (let i = 1; i < 4; i++) { g.beginPath(); g.moveTo(x, y + hh * i / 4); g.lineTo(x + ww, y + hh * i / 4); g.stroke(); }
    g.strokeStyle = c; g.lineWidth = 3; g.beginPath();
    pts.forEach((p, i) => { const px = x + ww * i / (pts.length - 1), py = y + hh - hh * p; i ? g.lineTo(px, py) : g.moveTo(px, py); }); g.stroke();
    g.lineTo(x + ww, y + hh); g.lineTo(x, y + hh); g.closePath(); g.globalAlpha = 0.18; g.fillStyle = c; g.fill(); g.globalAlpha = 1;
  };
  switch (kind) {
    case 'board': {
      ['To do', 'Doing', 'Done'].forEach((_, c) => {
        const cx = X + c * (CW / 3); text(cx, Y, 50, dim);
        for (let i = 0; i < 4 - c; i++) { bar(cx, Y + 14 + i * 40, CW / 3 - 10, 32, panel, 6); bar(cx, Y + 14 + i * 40, 4, 32, c === 2 ? '#28c941' : tone, 2); text(cx + 10, Y + 24 + i * 40, 70, '#46558f'); }
      });
      break;
    }
    case 'analytics': case 'kpi': {
      for (let i = 0; i < 3; i++) { bar(X + i * (CW / 3), Y, CW / 3 - 8, 44, panel, 6); text(X + 8 + i * (CW / 3), Y + 8, 40, dim); bar(X + 8 + i * (CW / 3), Y + 22, 56, 13, i === 0 ? tone : ink, 3); }
      chart(X, Y + 56, CW * 0.62, CH - 60, [0.2, 0.28, 0.25, 0.4, 0.38, 0.55, 0.6, 0.72, 0.85], tone);
      for (let i = 0; i < 6; i++) bar(X + CW * 0.68 + i * 22, Y + CH - 6 - (20 + i * 12), 14, 20 + i * 12, i === 5 ? tone : '#33407a', 3);
      break;
    }
    case 'trends': {
      chart(X, Y, CW, CH * 0.55, [0.3, 0.35, 0.32, 0.5, 0.45, 0.7, 0.66, 0.9], tone);
      chart(X, Y, CW, CH * 0.55, [0.2, 0.22, 0.3, 0.28, 0.35, 0.33, 0.4, 0.42], '#7d93ff');
      for (let i = 0; i < 3; i++) { bar(X, Y + CH * 0.62 + i * 22, CW, 16, panel, 4); text(X + 8, Y + CH * 0.62 + 5 + i * 22, 140, '#46558f'); bar(X + CW - 40, Y + CH * 0.62 + 4 + i * 22, 30, 8, tone, 3); }
      break;
    }
    case 'doc': case 'script': {
      bar(X, Y, CW, CH, '#f4f6fb', 6);
      bar(X + 14, Y + 12, 160, 12, '#0b1437', 3);
      for (let i = 0; i < 9; i++) {
        const y = Y + 34 + i * 16; if (kind === 'script') bar(X + 14, y, 34, 7, tone, 3);
        bar(X + (kind === 'script' ? 56 : 14), y, (CW - 80) * (0.55 + ((i * 37) % 40) / 100), 7, i === 3 ? tone : '#c3cadf', 3);
      }
      break;
    }
    case 'camera': {
      const grd = g.createLinearGradient(X, Y, X + CW, Y + CH); grd.addColorStop(0, '#2b3a5c'); grd.addColorStop(1, '#6b4a3a');
      g.fillStyle = grd; g.fillRect(X, Y, CW, CH);
      g.strokeStyle = 'rgba(255,255,255,.35)'; g.lineWidth = 1;
      for (let i = 1; i < 3; i++) { g.beginPath(); g.moveTo(X + CW * i / 3, Y); g.lineTo(X + CW * i / 3, Y + CH); g.stroke(); g.beginPath(); g.moveTo(X, Y + CH * i / 3); g.lineTo(X + CW, Y + CH * i / 3); g.stroke(); }
      g.fillStyle = '#f4c98a'; g.beginPath(); g.arc(X + CW * 0.5, Y + CH * 0.55, 34, 0, 7); g.fill();
      g.fillStyle = '#ff3b30'; g.beginPath(); g.arc(X + 14, Y + 14, 6, 0, 7); g.fill(); text(X + 26, Y + 11, 30, '#ffffff');
      break;
    }
    case 'timeline': {
      bar(X + CW * 0.25, Y, CW * 0.5, CH * 0.45, '#2b3a5c', 4);
      const cols = [tone, '#7d93ff', '#28c941', '#ffbd2e'];
      for (let r = 0; r < 4; r++) { let x = X; let k = 0; while (x < X + CW - 20) { const ww = 30 + ((r * 31 + k * 17) % 50); bar(x, Y + CH * 0.52 + r * 18, Math.min(ww, X + CW - x), 13, cols[r], 3); x += ww + 6; k++; } }
      g.fillStyle = '#ff3b30'; g.fillRect(X + CW * 0.42, Y + CH * 0.5, 2, CH * 0.5);
      break;
    }
    case 'brand': {
      [tone, '#051650', '#1735e8', '#c9a227', '#f4f6fb'].forEach((c, i) => bar(X + i * 44, Y, 38, 38, c, 8));
      for (let i = 0; i < 6; i++) bar(X + (i % 3) * (CW / 3), Y + 50 + Math.floor(i / 3) * ((CH - 52) / 2), CW / 3 - 8, (CH - 60) / 2, i % 2 ? '#2b3a5c' : '#3a2f5c', 6);
      break;
    }
    case 'editor': {
      bar(X, Y, CW * 0.72, CH, '#1d2850', 4);
      const grd = g.createRadialGradient(X + CW * 0.36, Y + CH * 0.5, 10, X + CW * 0.36, Y + CH * 0.5, 90); grd.addColorStop(0, tone); grd.addColorStop(1, '#1d2850');
      g.fillStyle = grd; g.fillRect(X + 10, Y + 10, CW * 0.72 - 20, CH - 20);
      for (let i = 0; i < 5; i++) { text(X + CW * 0.76, Y + 6 + i * 26, 70, dim); bar(X + CW * 0.76, Y + 16 + i * 26, CW * 0.22, 5, i === 1 ? tone : '#33407a', 2); }
      break;
    }
    case 'calendar': {
      const cw = CW / 7, ch = (CH - 14) / 4;
      for (let d = 0; d < 7; d++) text(X + d * cw + 4, Y, 24, dim);
      for (let r = 0; r < 4; r++) for (let d = 0; d < 7; d++) {
        bar(X + d * cw, Y + 12 + r * ch, cw - 4, ch - 4, panel, 4);
        if ((r * 7 + d) % 3 === 0) bar(X + d * cw + 4, Y + 18 + r * ch, cw - 12, 8, (r + d) % 2 ? tone : '#7d93ff', 3);
      }
      break;
    }
    case 'audit': {
      for (let i = 0; i < 7; i++) {
        const y = Y + i * 25; bar(X, y, CW, 20, i % 2 ? '#111a3c' : panel, 3); text(X + 10, y + 7, 150, '#46558f');
        g.fillStyle = i === 2 || i === 5 ? '#ff6159' : '#28c941'; g.beginPath(); g.arc(X + CW - 16, y + 10, 5, 0, 7); g.fill();
      }
      break;
    }
    default: chart(X, Y, CW, CH, [0.2, 0.4, 0.35, 0.6, 0.8], tone);
  }
}

/** An ultrawide monitor on a stand; the screen faces -Z (toward the person at the desk). */
export function buildMonitor(screenTex, frameMat, { w = 0.86, h = 0.36 } = {}) {
  const g = new THREE.Group();
  const add = (geo, mat, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = true; g.add(m); return m; };
  add(new THREE.BoxGeometry(0.26, 0.02, 0.18), frameMat, 0, 0.01, 0.04);
  add(new THREE.BoxGeometry(0.04, 0.22, 0.04), frameMat, 0, 0.12, 0.05);
  add(new THREE.BoxGeometry(w + 0.03, h + 0.03, 0.025), frameMat, 0, 0.24 + h / 2, 0.03);
  const screenMat = new THREE.MeshBasicMaterial({ map: screenTex, toneMapped: false });
  screenMat.userData.outlineParameters = { visible: false };
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(w, h), screenMat);
  screen.position.set(0, 0.24 + h / 2, 0.016); screen.rotation.y = Math.PI; g.add(screen);
  return g;
}

/** Content studio kit for Production: ring light, camera on a tripod, a softbox. */
export function buildStudioKit(steelMat) {
  const kit = { ring: new THREE.Group(), camera: new THREE.Group(), softbox: new THREE.Group() };
  const glow = new THREE.MeshBasicMaterial({ color: 0xfff6e8, toneMapped: false }); glow.userData.outlineParameters = { visible: false };
  const black = new THREE.MeshToonMaterial({ color: 0x15181f });
  const leg = (grp, h, ang, rotY) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, h, 6), steelMat); m.position.set(Math.sin(rotY) * 0.12, h / 2 - 0.02, Math.cos(rotY) * 0.12); m.rotation.set(Math.cos(rotY) * ang, 0, -Math.sin(rotY) * ang); grp.add(m); };
  // ring light: a glowing torus on a pole
  { const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.45, 8), steelMat); pole.position.y = 0.72; kit.ring.add(pole);
    for (let i = 0; i < 3; i++) leg(kit.ring, 0.5, 0.5, i * 2.1);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.24, 0.028, 10, 36), glow); ring.position.y = 1.5; kit.ring.add(ring); }
  // camera on a tripod
  { for (let i = 0; i < 3; i++) leg(kit.camera, 1.25, 0.28, i * 2.1);
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.1, 0.09), black); body.position.y = 1.25; kit.camera.add(body);
    const lens = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.09, 12), black); lens.rotation.x = Math.PI / 2; lens.position.set(0, 1.25, -0.08); kit.camera.add(lens);
    const rec = new THREE.Mesh(new THREE.SphereGeometry(0.01, 8, 8), new THREE.MeshBasicMaterial({ color: 0xff3b30 })); rec.position.set(0.06, 1.29, 0.046); kit.camera.add(rec); }
  // softbox on a stand
  { const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 1.3, 8), steelMat); pole.position.y = 0.65; kit.softbox.add(pole);
    for (let i = 0; i < 3; i++) leg(kit.softbox, 0.45, 0.5, i * 2.1);
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.55, 0.22), black); back.position.y = 1.42; kit.softbox.add(back);
    const face = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.5), glow); face.position.set(0, 1.42, -0.112); face.rotation.y = Math.PI; kit.softbox.add(face); }
  for (const grp of Object.values(kit)) grp.traverse(o => { if (o.isMesh) o.castShadow = true; });
  return kit;
}
