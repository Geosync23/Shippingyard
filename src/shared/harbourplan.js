// THE WATER SIDE: what ships, boats, quay and landscape share. Plain data, no three.js. Metres, axes as in layout.js.
import { SHIPS, CELL, hatchY } from './shipplans.js'; import { SEA, QUAY, CRUISE } from './layout.js'; import { MOLES, MOLE_TOP, MARINA as WM } from './worldplan.js';
// ---- quay furniture (drawn by portside). Bollards stand on the cope, a mooring eye lies over them at y = .45
export const BOLLARD = { z: -1.15, y: .45, pitch: 14, x0: -343 };
export const BOLLARDS = Array.from({ length: 49 }, (_, i) => BOLLARD.x0 + i * BOLLARD.pitch);
export const FENDER = { face: 1.3, pitch: 14, x0: -336 }; //   fenders stick out to z = 1.3 (a ship's side lies at 1.4), one between every two bollards
// ---- breakwater: two arms, their heads leave the gap free. Red light on the port (west) head, green on the starboard (east) head: IALA region A, seen when coming in
// shapes and the rocky islet with the lighthouse: worldplan.js. top = y of the walkway
export const BREAKWATER = { west: [...MOLES[0].pts].reverse(), east: MOLES[1].pts, w: 16, top: MOLE_TOP };
// ---- piers on the east side: [x0, z0, x1, z1, height of the deck above y = 0]. Drawn by world, boats lie at them
export const PIERS = [
  { id: 'A', x0: 382.6, x1: 387.4, z0: -22, z1: 58, y: -1.2 }, //  tugs, pilot boat
  { id: 'B', x0: 428, x1: 432, z0: -22, z1: 58, y: -1.2 }, //      patrol, supply launch, bunker barge
  { id: 'ferry', x0: 972.5, x1: 976.5, z0: -4, z1: 44, y: -1.2 }, // ferry
  { id: 'tank', x0: -530, x1: -524, z0: -10, z1: 62, y: -.4 }, // tanker jetty with a T head at its south end (x -560..-494, z 56..62). Tank farm behind it on land
];
export const TANKHEAD = { x0: -560, x1: -494, z0: 56, z1: 62 };
// ---- home berths: x, z = middle of the boat, ry = heading. N = bow to the land
const N = Math.PI / 2;
export const HOMES = {
  tug1: [376.8, 40, N], tug2: [393.2, 40, N], tug3: [376.8, 4, N], pilot: [408.4, -13.4, N], patrol: [417.4, -12.2, N], launch: [424.8, 34, N], bunker: [439.4, 28, N],
  fish1: [502, -18.4, Math.PI], fish2: [524, -18.4, Math.PI], fish3: [546, -18.4, Math.PI], fish4: [568, -18.4, Math.PI], fish5: [590, -18.4, Math.PI],
  ferry: [965.6, 22, N], tanker: [-527, 70.6, Math.PI], coaster: [-484, 6.9, Math.PI], cruise: [(CRUISE.x0 + CRUISE.x1) / 2, 16.2, 0],
};
export const MARINA = WM; //  world draws pontoons and lying yachts; the sailing ones come from its mouth
export const MARINA_MOUTH = [1165, 92];
// ---- buoys. kind: 'port' red can, 'star' green cone, 'north' 'east' 'south' 'west' cardinal, 'safe'. Light rhythm in src/view/sea/marks.js
export const BUOYS = [['port', -1554, 1870], ['star', -1446, 1988], ['port', -986, 1328], ['star', -874, 1442], ['port', -649, 993], ['star', -531, 1101], ['port', -405, 610], ['star', -20, 545], ['west', 395, 770], ['north', -1150, 2150], ['safe', -1930, 2450]].map(([kind, x, z], i) => ({ id: i, kind, x, z }));
// leading lights: in one line when the ship is in the middle of the fairway, coming in. Standing on land or on the breakwater (world draws the towers when it likes; the lamps are drawn with the buoys)
// depth and shores: worldplan.js, depth(x, z) and shore(x, z)
// ---- on board (ship's frame, y above the full-load waterline). Hatch covers: `lidPos` = middle of the underside
export const LID = { H: .85, L: 13.7 };
export const lidW = b => b.rows * CELL.W / b.covers - .12;
export function lidPos(p, bay, c, out = {}) { const b = p.bays[bay]; out.x = b.x; out.y = hatchY(p) - LID.H; out.z = (c - (b.covers - 1) / 2) * b.rows * CELL.W / b.covers; return out; }
export const RISE = { ocean: 2.6, panamax: 2.1, feeder: 1.4 }; // how far an empty ship comes up: ship.y = WATER + ship.rise
// lashing bridges stand in the gaps between two bays. floors: walkway heights; walkways along both sides of the main deck at z = +-side
export const DECKWAY = Object.fromEntries(Object.entries(SHIPS).map(([k, p]) => [k, { y: p.freeboard, side: p.beam / 2 - 1.1, low: p.freeboard + .5, bridges: k == 'ocean' ? [hatchY(p) + CELL.H, hatchY(p) + 2 * CELL.H] : k == 'panamax' ? [hatchY(p) + CELL.H] : [],
  xs: p.bays.flatMap((b, i) => i && p.bays[i - 1].x - b.x < CELL.L + 2 ? [(p.bays[i - 1].x + b.x) / 2] : []) }]));
// winches and fairleads: x along the ship, z side, where a mooring line leaves the hull. Lines in the order in which they are made fast (springs first). `to` = metres ahead (+) or astern along the quay where the eye goes
export const FORE = { ocean: 105, panamax: 86, feeder: 56 }, AFT = { ocean: -108, panamax: -87, feeder: -58 };
export function linePlan(k) { const f = FORE[k], a = AFT[k], L = [], big = k != 'feeder'; const add = (name, end, x, to) => L.push({ name, end, x, to });
  add('forward spring', 'fore', f - 9, -34); add('aft spring', 'aft', a + 9, 34); add('head line', 'fore', f + 5, 30); add('stern line', 'aft', a - 4, -26); if (big) { add('head line', 'fore', f + 3.4, 44); add('stern line', 'aft', a - 2.4, -40); } add('forward breast line', 'fore', f - 3, 5); add('aft breast line', 'aft', a + 3, -5); return L; }
export const GANGWAY = { footZ: -1.6, run: 13, w: 1 };
export { SEA, QUAY };
export const MOORINGS = [[1016, 164], [1052, 178], [1090, 162], [1126, 182], [1164, 170], [1200, 184]]; // swinging moorings of the sailing yachts, bow to the wind
export const DREDGE = [[-520, 470], [-430, 330]]; //  the dredger works up and down between these points
export const FORECASTLE = { ocean: 2.8, panamax: 2.6, feeder: 2.2 }; // the foredeck (mooring winches) lies so much higher than the main deck, from x = foreX(kind) forward
export const foreX = k => SHIPS[k].x0 + 2.2;
// small craft keep to the east side of the gap, outbound west of inbound. [x, z] from the inner harbour to the open sea and back
export const LANES = { out: [[300, 350], [60, 590], [-170, 660], [-283, 760], [-305, 850], [-285, 940], [-160, 1090], [220, 1520], [720, 2200], [1250, 2940]], in: [[1330, 2900], [800, 2140], [310, 1450], [-90, 1040], [-215, 920], [-248, 840], [-254, 760], [-140, 700], [80, 640], [330, 420]] };
