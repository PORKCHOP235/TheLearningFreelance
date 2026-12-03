// AI hub at dusk: floating holographic panels (drawn on canvases, additive glow) that bob and
// flicker gently around the building, in the style of a smart-building cutaway.
import * as THREE from 'three';

function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }

const TITLES = { ai: 'AI AGENTS ONLINE', analytics: 'LIVE ANALYTICS', security: 'SECURE WORKSPACE', automation: 'AUTOMATIONS', cloud: 'CLOUD SYNC', calendar: 'PUBLISH QUEUE' };

/** One holographic panel: cyan line art on a transparent canvas. */
export function holoTexture(kind) {
  const c = document.createElement('canvas'); c.width = 512; c.height = 360;
  const g = c.getContext('2d'), W = c.width, H = c.height, cy = '#8fd8ff', soft = 'rgba(120,200,255,.55)';
  g.clearRect(0, 0, W, H);
  rr(g, 8, 8, W - 16, H - 16, 26); g.fillStyle = 'rgba(70,150,255,.2)'; g.fill(); g.lineWidth = 3; g.strokeStyle = soft; g.stroke();
  // corner brackets
  g.strokeStyle = cy; g.lineWidth = 6;
  for (const [x, y, dx, dy] of [[8, 8, 1, 1], [W - 8, 8, -1, 1], [8, H - 8, 1, -1], [W - 8, H - 8, -1, -1]]) { g.beginPath(); g.moveTo(x + dx * 50, y); g.lineTo(x, y); g.lineTo(x, y + dy * 50); g.stroke(); }
  g.fillStyle = cy; g.font = '700 26px Arial, sans-serif'; g.fillText(TITLES[kind] || 'AI HUB', 40, 62);
  g.fillStyle = '#4ade80'; g.beginPath(); g.arc(W - 46, 52, 8, 0, 7); g.fill();
  g.strokeStyle = cy; g.lineWidth = 7; g.lineCap = 'round'; g.lineJoin = 'round';
  const X = 40, Y = 90, CW = W - 80, CH = H - 130;
  switch (kind) {
    case 'ai': {
      // a chip with circuit traces
      g.strokeRect(W / 2 - 70, Y + 30, 140, 140); g.strokeRect(W / 2 - 40, Y + 60, 80, 80);
      g.font = '800 44px Arial, sans-serif'; g.fillText('AI', W / 2 - 26, Y + 117);
      for (let i = 0; i < 4; i++) for (const s of [-1, 1]) { g.beginPath(); g.moveTo(W / 2 + s * 70, Y + 50 + i * 33); g.lineTo(W / 2 + s * 150, Y + 50 + i * 33); g.stroke(); g.beginPath(); g.arc(W / 2 + s * 158, Y + 50 + i * 33, 8, 0, 7); g.stroke(); }
      break;
    }
    case 'analytics': {
      for (let i = 0; i < 6; i++) { const hh = 30 + ((i * 47) % 110); g.strokeRect(X + 20 + i * 70, Y + CH - hh, 40, hh); }
      g.beginPath(); [0.2, 0.45, 0.35, 0.6, 0.55, 0.85].forEach((v, i) => { const x = X + 40 + i * 70, y = Y + CH - CH * v; i ? g.lineTo(x, y) : g.moveTo(x, y); }); g.stroke();
      break;
    }
    case 'security': {
      g.beginPath(); g.moveTo(W / 2, Y + 10); g.lineTo(W / 2 + 90, Y + 45); g.lineTo(W / 2 + 80, Y + 140); g.quadraticCurveTo(W / 2 + 40, Y + 200, W / 2, Y + 220);
      g.quadraticCurveTo(W / 2 - 40, Y + 200, W / 2 - 80, Y + 140); g.lineTo(W / 2 - 90, Y + 45); g.closePath(); g.stroke();
      g.beginPath(); g.moveTo(W / 2 - 40, Y + 115); g.lineTo(W / 2 - 8, Y + 148); g.lineTo(W / 2 + 48, Y + 85); g.stroke();
      break;
    }
    case 'automation': {
      const gear = (x, y, r) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.stroke(); g.beginPath(); g.arc(x, y, r * 0.4, 0, 7); g.stroke(); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; g.beginPath(); g.moveTo(x + Math.cos(a) * r, y + Math.sin(a) * r); g.lineTo(x + Math.cos(a) * (r + 18), y + Math.sin(a) * (r + 18)); g.stroke(); } };
      gear(W / 2 - 60, Y + 110, 60); gear(W / 2 + 90, Y + 70, 36);
      g.beginPath(); g.arc(W / 2 + 40, Y + 170, 50, Math.PI * 1.1, Math.PI * 1.9); g.stroke();
      break;
    }
    case 'cloud': {
      g.beginPath(); g.arc(W / 2 - 60, Y + 120, 50, Math.PI * 0.5, Math.PI * 1.5); g.arc(W / 2, Y + 70, 70, Math.PI, 0); g.arc(W / 2 + 70, Y + 120, 50, Math.PI * 1.5, Math.PI * 0.5); g.closePath(); g.stroke();
      for (let i = 1; i <= 3; i++) { g.beginPath(); g.arc(W / 2, Y + 210, i * 18, Math.PI * 1.2, Math.PI * 1.8); g.stroke(); }
      break;
    }
    case 'calendar': {
      g.strokeRect(X + 30, Y + 10, CW - 60, CH - 20); g.beginPath(); g.moveTo(X + 30, Y + 50); g.lineTo(X + CW - 30, Y + 50); g.stroke();
      for (let r = 0; r < 3; r++) for (let d = 0; d < 6; d++) { const x = X + 50 + d * 62, y = Y + 66 + r * 48; g.strokeRect(x, y, 44, 32); if ((r + d) % 3 === 0) { g.fillStyle = 'rgba(143,216,255,.45)'; g.fillRect(x + 4, y + 4, 36, 24); } }
      break;
    }
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

/** Add floating panels; returns the list to animate with updateHolos. */
export function buildHolos(scene, specs) {
  return specs.map(({ kind, x, y, z, rotY = 0, w = 2.0, h = 1.4 }, i) => {
    const mat = new THREE.MeshBasicMaterial({ map: holoTexture(kind), transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false });
    mat.userData.outlineParameters = { visible: false };
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
    mesh.position.set(x, y, z); mesh.rotation.y = rotY; mesh.renderOrder = 4; scene.add(mesh);
    return { mesh, baseY: y, phase: i * 1.37 };
  });
}

/** Gentle bob and a soft holographic flicker. t in ms. */
export function updateHolos(list, t) {
  for (const p of list) {
    const u = t / 1000 + p.phase;
    p.mesh.position.y = p.baseY + Math.sin(u * 0.9) * 0.08;
    p.mesh.material.opacity = 1.0 + Math.sin(u * 3.1) * 0.08 + (Math.sin(u * 17) > 0.97 ? -0.25 : 0);
  }
}
