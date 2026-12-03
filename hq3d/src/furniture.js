// Modern furniture for the AI hub, built from primitives so it batches into the static meshes.
// Local frame: metres, y up from the floor, a seat's back toward -z (the sitter faces +z).
// Each builder calls add(geometry, material, x, y, z, rx, ry, rz, sx, sy, sz) for every part.
import * as THREE from 'three';

const BOX = new THREE.BoxGeometry(1, 1, 1);
const CYL = new THREE.CylinderGeometry(1, 1, 1, 20);
const RING = new THREE.TorusGeometry(1, 0.08, 6, 24);

export function makeFurniture(toon, M) {
  const steel = M.steel, chrome = toon(0xc9ced8), white = toon(0xf3f2ef), quartz = toon(0xeceae6);
  const mesh = toon(0x24272f), felt = toon(0x30343e), keys = toon(0x4a4f5c);
  const glass = new THREE.MeshBasicMaterial({ color: 0xbfe2ff, transparent: true, opacity: 0.38, depthWrite: false });
  glass.userData.outlineParameters = { visible: false };
  const b = (add, mat, x, y, z, sx, sy, sz, rx = 0, ry = 0, rz = 0) => add(BOX, mat, x, y, z, rx, ry, rz, sx, sy, sz);
  const c = (add, mat, x, y, z, r, h, rx = 0, rz = 0) => add(CYL, mat, x, y, z, rx, 0, rz, r, h, r);

  return {
    /** Desk on a slim steel frame, LED strip under the back edge, a felt desk pad. */
    desk(add, top, { w = 1.6, d = 0.76, exec = false } = {}) {
      const topMat = toon(top);
      b(add, topMat, 0, 0.75, 0, w, 0.04, d);
      if (exec) {
        for (const s of [-1, 1]) b(add, steel, s * (w / 2 - 0.03), 0.365, 0, 0.05, 0.73, d);   // waterfall panels
        b(add, steel, 0, 0.45, -d / 2 + 0.05, w - 0.1, 0.5, 0.03);                             // modesty panel
      } else {
        for (const s of [-1, 1]) {
          for (const z of [-d / 2 + 0.06, d / 2 - 0.06]) b(add, steel, s * (w / 2 - 0.08), 0.365, z, 0.04, 0.73, 0.04);
          b(add, steel, s * (w / 2 - 0.08), 0.03, 0, 0.04, 0.04, d - 0.08);
        }
        b(add, steel, 0, 0.71, d / 2 - 0.06, w - 0.2, 0.04, 0.03);
      }
      b(add, M.neon, 0, 0.722, d / 2 - 0.02, w - 0.12, 0.012, 0.012);
      b(add, felt, 0, 0.772, -0.12, 0.8, 0.004, 0.32);
    },
    /** Mesh-back task chair: five-star base, casters, gas lift, cushioned seat, armrests. */
    officeChair(add, seat) {
      const seatMat = toon(seat);
      for (let i = 0; i < 5; i++) {
        const a = i * Math.PI * 2 / 5, x = Math.sin(a) * 0.15, z = Math.cos(a) * 0.15;
        b(add, steel, x, 0.07, z, 0.04, 0.03, 0.3, 0, a, 0);
        c(add, steel, Math.sin(a) * 0.29, 0.03, Math.cos(a) * 0.29, 0.03, 0.05, Math.PI / 2);
      }
      c(add, chrome, 0, 0.26, 0, 0.025, 0.36);
      b(add, steel, 0, 0.42, 0, 0.3, 0.03, 0.3);
      b(add, seatMat, 0, 0.465, 0.02, 0.5, 0.07, 0.48);
      b(add, mesh, 0, 0.83, -0.25, 0.46, 0.56, 0.04, -0.12);
      b(add, seatMat, 0, 0.66, -0.235, 0.4, 0.1, 0.05, -0.12);
      b(add, mesh, 0, 1.16, -0.3, 0.3, 0.12, 0.04, -0.12);
      for (const s of [-1, 1]) { b(add, steel, s * 0.27, 0.56, 0.02, 0.03, 0.2, 0.03); b(add, felt, s * 0.27, 0.665, 0.03, 0.06, 0.025, 0.26); }
    },
    /** Molded shell chair on slim oak legs. */
    shellChair(add, shell = 0xf3f2ef) {
      const m = toon(shell), oak = toon(0xc9a27a);
      for (const [x, z] of [[-0.19, -0.17], [0.19, -0.17], [-0.19, 0.17], [0.19, 0.17]]) b(add, oak, x, 0.22, z, 0.03, 0.44, 0.03, z > 0 ? 0.08 : -0.08, 0, x > 0 ? -0.08 : 0.08);
      b(add, m, 0, 0.465, 0, 0.46, 0.04, 0.44);
      b(add, m, 0, 0.7, -0.215, 0.46, 0.44, 0.04, -0.18);
      for (const s of [-1, 1]) b(add, m, s * 0.215, 0.56, -0.08, 0.04, 0.16, 0.3);
    },
    /** Round white table on a pedestal. */
    roundTable(add, r = 0.62) {
      c(add, white, 0, 0.70, 0, r, 0.04);
      c(add, steel, 0, 0.35, 0, 0.05, 0.66);
      c(add, steel, 0, 0.015, 0, 0.3, 0.03);
    },
    /** Glass-top coffee table on a black steel frame. */
    coffeeTable(add, w = 1.1, d = 0.6, h = 0.42) {
      b(add, glass, 0, h, 0, w, 0.02, d);
      for (const [x, z] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) b(add, steel, x * (w / 2 - 0.04), h / 2, z * (d / 2 - 0.04), 0.03, h, 0.03);
      for (const z of [-1, 1]) b(add, steel, 0, h - 0.025, z * (d / 2 - 0.04), w - 0.06, 0.03, 0.03);
      for (const x of [-1, 1]) b(add, steel, x * (w / 2 - 0.04), h - 0.025, 0, 0.03, 0.03, d - 0.06);
      b(add, steel, 0, 0.1, 0, w - 0.1, 0.015, d - 0.1);
    },
    /** Low modular sofa: plinth, seat and back cushions, arms. */
    sofa(add, color, len = 2.2) {
      const fab = toon(color), dark = toon(new THREE.Color(color).multiplyScalar(0.78).getHex());
      b(add, steel, 0, 0.06, 0, len - 0.1, 0.08, 0.78);
      b(add, dark, 0, 0.2, 0, len, 0.2, 0.86);
      const n = Math.max(2, Math.round(len / 0.9)), cw = (len - 0.36) / n;
      for (let i = 0; i < n; i++) {
        const x = -len / 2 + 0.18 + cw * (i + 0.5);
        b(add, fab, x, 0.36, 0.06, cw - 0.03, 0.13, 0.66);
        b(add, fab, x, 0.6, -0.33, cw - 0.03, 0.42, 0.18, -0.12);
      }
      for (const s of [-1, 1]) b(add, dark, s * (len / 2 - 0.09), 0.38, 0, 0.18, 0.36, 0.86);
    },
    /** Lounge armchair on slim legs. */
    armchair(add, color) {
      const fab = toon(color), dark = toon(new THREE.Color(color).multiplyScalar(0.78).getHex()), oak = toon(0x9b7350);
      for (const [x, z] of [[-0.32, -0.3], [0.32, -0.3], [-0.32, 0.3], [0.32, 0.3]]) b(add, oak, x, 0.08, z, 0.04, 0.16, 0.04);
      b(add, dark, 0, 0.24, 0, 0.78, 0.14, 0.74);
      b(add, fab, 0, 0.38, 0.05, 0.6, 0.12, 0.6);
      b(add, fab, 0, 0.62, -0.3, 0.74, 0.46, 0.16, -0.15);
      for (const s of [-1, 1]) b(add, dark, s * 0.35, 0.44, 0.02, 0.1, 0.28, 0.7);
    },
    /** Counter stool: round seat, chrome stem, foot ring. */
    barStool(add, seat) {
      c(add, toon(seat), 0, 0.66, 0, 0.19, 0.06);
      c(add, chrome, 0, 0.34, 0, 0.03, 0.62);
      add(RING, chrome, 0, 0.27, 0, Math.PI / 2, 0, 0, 0.17, 0.17, 0.17);
      c(add, steel, 0, 0.012, 0, 0.22, 0.025);
    },
    /** Kitchen island: quartz waterfall top, dark body, LED kick strip. */
    island(add, w, d) {
      b(add, quartz, 0, 0.84, 0, w, 0.04, d);
      for (const s of [-1, 1]) b(add, quartz, s * (w / 2 - 0.02), 0.42, 0, 0.04, 0.82, d);
      b(add, steel, 0, 0.42, 0, w - 0.12, 0.8, d - 0.16);
      for (const s of [-1, 1]) b(add, M.neon, 0, 0.03, s * (d / 2 - 0.07), w - 0.16, 0.012, 0.012);
    },
    /** Slim keyboard and mouse. */
    keyboard(add) {
      b(add, steel, 0, 0.008, 0, 0.42, 0.014, 0.13);
      b(add, keys, 0, 0.017, 0, 0.39, 0.004, 0.1);
      b(add, steel, 0.3, 0.012, 0, 0.06, 0.022, 0.1);
    },
    /** Arc floor lamp with a warm glowing shade. */
    floorLamp(add) {
      c(add, steel, 0, 0.015, 0, 0.16, 0.03);
      c(add, steel, 0, 0.88, 0, 0.014, 1.74);
      b(add, steel, 0.27, 1.74, 0, 0.56, 0.022, 0.022);
      c(add, steel, 0.55, 1.62, 0, 0.17, 0.14);
      c(add, M.lampGlow, 0.55, 1.545, 0, 0.15, 0.012);
    },
    /** Conference table: white top on two steel sled bases, LED strip along both sides. */
    confTable(add, len = 3.0, wid = 1.1) {
      b(add, white, 0, 0.74, 0, len, 0.05, wid);
      for (const s of [-1, 1]) {
        const x = s * (len / 2 - 0.45);
        b(add, steel, x, 0.36, 0, 0.06, 0.7, wid - 0.25);
        b(add, steel, x, 0.02, 0, 0.12, 0.04, wid - 0.15);
        b(add, steel, x, 0.7, 0, 0.12, 0.04, wid - 0.15);
      }
      for (const s of [-1, 1]) b(add, M.neon, 0, 0.71, s * (wid / 2 - 0.04), len - 0.2, 0.01, 0.01);
      b(add, steel, 0, 0.768, 0, 0.3, 0.012, 0.16);                                  // cable hub
    },
    /** Treadmill: deck, belt, uprights, console with a glowing screen; the runner faces +z. */
    treadmill(add) {
      const dark = toon(0x1c1f26);
      b(add, dark, 0, 0.1, 0, 0.82, 0.2, 1.9);
      b(add, felt, 0, 0.205, -0.05, 0.56, 0.02, 1.6);
      for (const s of [-1, 1]) {
        b(add, steel, s * 0.36, 0.7, 0.82, 0.06, 1.2, 0.06, 0.18);
        b(add, chrome, s * 0.36, 1.08, 0.55, 0.04, 0.04, 0.6);
      }
      b(add, dark, 0, 1.3, 0.9, 0.78, 0.32, 0.1, -0.45);
      b(add, M.neon, 0, 1.31, 0.86, 0.42, 0.16, 0.01, -0.45);
    },
    /** Squat rack with a loaded barbell. */
    squatRack(add) {
      const red = toon(0xc8372d), black = toon(0x181a1f);
      for (const x of [-0.55, 0.55]) for (const z of [-0.5, 0.5]) b(add, steel, x, 1.1, z, 0.07, 2.2, 0.07);
      for (const z of [-0.5, 0.5]) b(add, steel, 0, 2.18, z, 1.18, 0.07, 0.07);
      for (const x of [-0.55, 0.55]) { b(add, steel, x, 2.18, 0, 0.07, 0.07, 1.06); b(add, steel, x, 0.04, 0, 0.07, 0.07, 1.06); }
      add(CYL, chrome, 0, 1.42, -0.5, 0, 0, Math.PI / 2, 0.018, 2.1, 0.018);
      for (const s of [-1, 1]) { add(CYL, red, s * 0.8, 1.42, -0.5, 0, 0, Math.PI / 2, 0.23, 0.06, 0.23); add(CYL, black, s * 0.87, 1.42, -0.5, 0, 0, Math.PI / 2, 0.17, 0.05, 0.17); }
    },
    /** Weight bench. */
    bench(add) {
      b(add, felt, 0, 0.45, 0, 0.3, 0.08, 1.2);
      for (const z of [-0.5, 0.5]) { b(add, steel, 0, 0.21, z, 0.06, 0.4, 0.06); b(add, steel, 0, 0.02, z, 0.4, 0.04, 0.06); }
    },
    /** Two-tier dumbbell rack, dumbbells growing in size. */
    dumbbellRack(add) {
      const black = toon(0x181a1f);
      for (const x of [-0.8, 0.8]) b(add, steel, x, 0.4, 0, 0.05, 0.8, 0.4);
      for (const [y, z] of [[0.38, 0.08], [0.72, -0.08]]) {
        b(add, steel, 0, y, z, 1.65, 0.03, 0.24);
        for (let i = 0; i < 6; i++) {
          const x = -0.66 + i * 0.265, r = 0.045 + i * 0.006;
          add(CYL, chrome, x, y + 0.06, z, Math.PI / 2, 0, 0, 0.014, 0.24, 0.014);
          for (const s of [-1, 1]) add(CYL, black, x, y + 0.06, z + s * 0.1, Math.PI / 2, 0, 0, r, 0.06, r);
        }
      }
    },
    /** Spin bike, the rider faces +z. */
    bike(add) {
      const black = toon(0x181a1f);
      b(add, steel, 0, 0.03, 0, 0.5, 0.05, 1.0);
      b(add, steel, 0, 0.5, -0.15, 0.06, 0.95, 0.06, 0.35);
      b(add, steel, 0, 0.62, 0.32, 0.06, 1.05, 0.06, -0.25);
      add(CYL, chrome, 0, 0.42, 0.25, 0, 0, Math.PI / 2, 0.24, 0.06, 0.24);
      b(add, black, 0, 0.98, -0.32, 0.2, 0.06, 0.3);
      b(add, black, 0, 1.12, 0.48, 0.46, 0.04, 0.06);
      b(add, M.neon, 0, 1.16, 0.44, 0.18, 0.1, 0.01, -0.5);
    },
    /** Yoga mat. */
    mat(add, color) { b(add, toon(color), 0, 0.006, 0, 0.62, 0.012, 1.75); },
    /** Kettlebell. */
    kettlebell(add, color) {
      add(CYL, toon(color), 0, 0.1, 0, 0, 0, 0, 0.11, 0.18, 0.11);
      add(RING, steel, 0, 0.25, 0, 0, 0, 0, 0.07, 0.07, 0.07);
    },
    /** Pendant light: cord from the ceiling line and a glowing dome. */
    pendant(add, drop = 0.7) {
      c(add, steel, 0, 2.7 - drop / 2, 0, 0.006, drop);
      c(add, steel, 0, 2.7 - drop - 0.06, 0, 0.16, 0.12);
      c(add, M.lampGlow, 0, 2.7 - drop - 0.125, 0, 0.14, 0.012);
    },
  };
}
