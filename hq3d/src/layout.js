// Floor plan for the Creative HQ. Coordinates are authored in plan units (60 per metre)
// so they match the earlier CSS HQ, then converted to metres with toW().
export const PX = 60;                 // plan units per metre
export const CX = 940, CZ = 520;      // plan centre
export const toW = (x, y) => [(x - CX) / PX, (y - CZ) / PX];
export const FW = 1880, FD = 1040;    // building footprint
export const OW = 260, OD = 220;      // private office
export const RING = [[40, 260], [1520, 260], [1520, 780], [40, 780]];   // hallway loop
export const TOP = ['jonel', 'ava', 'theo', 'iris', 'leo', 'mia'];
export const BOTTOM = ['max', 'sol', 'pip', 'sky', 'dani', 'marco'];    // left to right
export const STEP_COLOR = { 0: 0x1735e8, 1: 0x1735e8, 2: 0x1735e8, 3: 0x1735e8, 4: 0x4f5bd5, 5: 0x4f5bd5, 6: 0x123499, 7: 0x123499, 8: 0xc9a227, 9: 0x2f5bff, 10: 0x2f5bff, 11: 0x051650, 99: 0x5f7a3a };

// Which Kenney Mini Character plays each person.
export const MODEL = {
  jonel: 'male-d', maria: 'female-d', ava: 'female-a', theo: 'male-a', iris: 'female-f', leo: 'male-g', mia: 'female-e',
  marco: 'worker', nova: 'robot', remy: 'male-c', dani: 'male-f', sky: 'female-b', pip: 'male-b', sol: 'female-c', max: 'male-e',
};
export const SIGN_ROLE = {
  jonel: 'Team lead', maria: 'CEO', ava: 'Business analysis', theo: 'Topic research', iris: 'Outlier research', leo: 'Copywriter',
  mia: 'Script writer', marco: 'Production', nova: 'AI visuals', remy: 'Old creatives', dani: 'Editor', sky: 'Brand review',
  pip: 'Final touches', sol: 'Schedule & publish', max: 'Content audit',
};
export const STEP_OF = { jonel: 0, ava: 1, theo: 2, iris: 3, leo: 4, mia: 5, marco: 6, nova: 6, remy: 6, dani: 7, sky: 8, pip: 9, sol: 10, max: 11, maria: 99 };
export const MODE_OF = { marco: 'shoot', nova: 'gen', remy: 'reuse' };

// Offices with seats and walking routes (plan units).
export function offices() {
  const list = [];
  TOP.forEach((id, i) => {
    const ox = i * OW, oy = 0, cx = ox + OW / 2;
    const seat = [cx, oy + 78], door = [cx, oy + OD], hall = [cx, RING[0][1]];
    list.push({ ids: [id], step: STEP_OF[id], ox, oy, w: OW, d: OD, row: 'top', cx, seat, deskY: oy + 114, door, hall,
      out: [seat, [ox + 34, seat[1]], [ox + 34, oy + 196], [cx, oy + 206], door, hall],
      vin: [hall, door, [cx + 40, oy + 168]] });
  });
  BOTTOM.forEach((id, i) => {
    const ox = i * OW, oy = FD - OD, cx = ox + OW / 2;
    const seat = [cx, oy + 96], door = [cx, oy], hall = [cx, RING[2][1]];
    const ids = id === 'marco' ? ['marco', 'nova', 'remy'] : [id];
    list.push({ ids, step: STEP_OF[id], ox, oy, w: OW, d: OD, row: 'bottom', cx, seat, deskY: oy + 132, door, hall,
      out: [seat, [cx, oy + 40], door, hall],
      vin: [hall, door, [cx - 54, oy + 70]] });
  });
  // Maria's executive suite, east of the right hallway.
  const SX = 1580, SY = 220, seat = [SX + 140, SY + 176];
  list.push({ ids: ['maria'], step: 99, ox: SX, oy: SY, w: 280, d: 600, row: 'suite', cx: SX + 140, seat, deskY: SY + 216,
    door: [SX, 520], hall: [RING[1][0], 520],
    out: [seat, [SX + 20, seat[1]], [SX + 20, 520], [SX, 520], [RING[1][0], 520]],
    vin: [[RING[1][0], 520], [SX, 520], [SX + 80, 520]] });
  return list;
}

export const KITCHEN = { x: 100, y: 312, w: 600, d: 416 };
export const LOUNGE = { x: 760, y: 312, w: 700, d: 416 };
export const SUITE = { x: 1580, y: 220, w: 280, d: 600 };
export const KIN = { top: [[40, 600], [118, 600]], bottom: [[380, 780], [380, 722]] };
export const KSPOTS = [[300, 610], [355, 615], [420, 612], [470, 640], [520, 700], [690, 620], [230, 560]];
export const CAT_SPOTS = [
  [[300, 260]], [[1100, 260]], [[1520, 520]], [[700, 780]], [[40, 420]],
  [[40, 600], [118, 600], [170, 476]],          // kitchen aquarium
  [[380, 780], [380, 690]],                     // kitchen floor
  [[850, 780], [850, 650], [835, 466]],         // lounge aquarium
  [[1350, 780], [1350, 640], [1400, 560]],      // lounge, by the sofa
];
export const PIG_LOOP = [[1615, 540], [1720, 536], [1800, 546], [1822, 650], [1815, 778], [1720, 786], [1615, 776], [1612, 650]];
