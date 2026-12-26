// THE INSIDE OF MAGPIE PARCELS. Plain data, no three.js: the simulation moves parcels along these paths, the picture draws belts and rooms from them.
// World metres as in layout.js. Heights are world heights: the floor is F = 1.2, a belt's y is the surface the parcels lie on. South = trailers and sea containers, north = vans.
// ry: turning about y, the long axis of a thing is its local +x, heading (cos ry, -sin ry) in (x, z).
import { HUB } from './layout.js';
export const F = HUB.floor, MEZZ = F + 4.6; //      ground floor, mezzanine floor
const LOW = F + .9, HIGH = F + 3, LY = F + 4.2; //  working height, overhead belts, sorter
export const ZONE = { in: '#2fa7a0', loop: '#f2c230', out: '#3f7fd0', van: '#f08a2c', small: '#8f6bc4', stock: '#5aa35a', ex: '#d8483c', hold: '#c9a06a' }; // one colour per zone
// ---- paths: [[x, y, z], ...] with rounded corners, measured along their length
export class Path {
  constructor(p) { this.p = p; const s = this.s = [0]; for (let i = 1; i < p.length; i++) s.push(s[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1], p[i][2] - p[i - 1][2])); this.len = s[s.length - 1]; }
  // fills o: x, y, z, ry (heading), pitch (uphill positive), k (index of the piece; hand the same o back in for speed)
  at(s, o) { const S = this.s, P = this.p, n = S.length - 1; let i = o.k | 0; if (i < 1 || i > n) i = 1; while (i < n && S[i] < s) i++; while (i > 1 && S[i - 1] > s) i--; o.k = i; const a = P[i - 1], b = P[i], l = S[i] - S[i - 1] || 1e-6, t = (s - S[i - 1]) / l; o.x = a[0] + (b[0] - a[0]) * t; o.y = a[1] + (b[1] - a[1]) * t; o.z = a[2] + (b[2] - a[2]) * t;
    if (!this.h) { this.h = [0]; this.g = [0]; for (let j = 1; j <= n; j++) { const A = P[j - 1], B = P[j]; this.h[j] = Math.atan2(-(B[2] - A[2]), B[0] - A[0]); this.g[j] = Math.atan2(B[1] - A[1], Math.hypot(B[0] - A[0], B[2] - A[2])); } } o.ry = this.h[i]; o.pitch = this.g[i]; return o; }
  // the same as a table for what runs every tick: a row every 10 cm with x, y, z, ry, pitch, sin ry, cos ry
  table() { if (this.T) return this.T; const n = this.rows = Math.max(1, Math.ceil(this.len * 10)), T = this.T = new Float64Array((n + 2) * 7), o = {}; this.inv = n / this.len; for (let i = 0; i <= n + 1; i++) { const s = Math.min(i, n) / n * this.len; this.at(s, o); const k = i * 7; T[k] = o.x; T[k + 1] = o.y; T[k + 2] = o.z; this.at(Math.min(this.len, s + .05), o); T[k + 3] = o.ry; T[k + 4] = o.pitch; T[k + 5] = Math.sin(o.ry); T[k + 6] = Math.cos(o.ry); } return T; }
  near(x, z, y) { let best = 1e9, bs = 0; for (let i = 1; i < this.p.length; i++) { const a = this.p[i - 1], b = this.p[i], dx = b[0] - a[0], dz = b[2] - a[2], L = dx * dx + dz * dz || 1e-9, k = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[2]) * dz) / L)), d = Math.hypot(a[0] + dx * k - x, a[2] + dz * k - z, y == null ? 0 : a[1] + (b[1] - a[1]) * k - y); if (d < best) { best = d; bs = this.s[i - 1] + k * (this.s[i] - this.s[i - 1]); } } return bs; }
}
// corners in plan become curves of about radius r; height runs on evenly
export function round(pts, r = 1.2) { const out = [pts[0]]; for (let i = 1; i < pts.length - 1; i++) { const a = pts[i - 1], b = pts[i], c = pts[i + 1], l1 = Math.hypot(b[0] - a[0], b[2] - a[2]), l2 = Math.hypot(c[0] - b[0], c[2] - b[2]), u = [(b[0] - a[0]) / l1, (b[2] - a[2]) / l1], v = [(c[0] - b[0]) / l2, (c[2] - b[2]) / l2], dot = u[0] * v[0] + u[1] * v[1]; if (dot > .9999 || l1 < 1e-6 || l2 < 1e-6) { out.push(b); continue; }
    const ang = Math.acos(Math.max(-1, Math.min(1, dot))), t = Math.min(r * Math.tan(ang / 2), l1 * .5, l2 * .5), n = Math.max(3, Math.ceil(ang / .16)); const y1 = b[1] + (a[1] - b[1]) * t / l1, y2 = b[1] + (c[1] - b[1]) * t / l2; const A = [b[0] - u[0] * t, y1, b[2] - u[1] * t], B = [b[0] + v[0] * t, y2, b[2] + v[1] * t]; for (let k = 0; k <= n; k++) { const q = k / n, w = 1 - q; out.push([w * w * A[0] + 2 * w * q * b[0] + q * q * B[0], w * w * A[1] + 2 * w * q * b[1] + q * q * B[1], w * w * A[2] + 2 * w * q * b[2] + q * q * B[2]]); } }
  out.push(pts[pts.length - 1]); return out; }
// ---- THE BIG LOOP: cross-belt sorter, 4.2 m above the floor, running east along the south side, then west above the van side
const LX0 = 478, LX1 = 630, LN = -271, LS = -245, LR = 7;
export const LOOP = (() => { const p = [], arc = (cx, cz, a0) => { for (let i = 0; i <= 14; i++) { const a = a0 - i / 14 * Math.PI / 2; p.push([cx + Math.cos(a) * LR, LY, cz + Math.sin(a) * LR]); } };
  p.push([LX0 + LR, LY, LS]); arc(LX1 - LR, LS - LR, Math.PI / 2); arc(LX1 - LR, LN + LR, 0); arc(LX0 + LR, LN + LR, -Math.PI / 2); arc(LX0 + LR, LS - LR, Math.PI); p[p.length - 1] = [...p[0]];
  const path = new Path(p), n = Math.round(path.len / 1.2); return { path, y: LY, v: 2.2, n, pitch: path.len / n, w: 1.05, x0: LX0, x1: LX1, zN: LN, zS: LS, r: LR }; })();
// ---- LINES. kind: 'boom' (telescopic, from the trailer inwards or outwards), 'belt', 'roller' (parcels close up), 'sing' (singulator), 'gap' (faster and faster), 'tunnel', 'chute', 'spiral', 'induct'
// {id, kind, path, w (width), v (m/s), group, zone, to: line id or 'loop', at: place on the loop where it joins}
export const LINES = [], LINE = {};
const add = (id, kind, pts, o = {}) => { const l = { id, i: LINES.length, kind, w: .9, v: .8, zone: 'in', ...o, path: new Path(pts) }; LINES.push(l); return LINE[id] = l; };
// ---- DOCK DOORS, south: trailers. x is the centre, z the wall. use: what the door is for
const SX = i => HUB.doorsS.x0 + i * HUB.doorsS.pitch, NX = i => HUB.doorsN.x0 + i * HUB.doorsN.pitch, two = n => String(n).padStart(2, '0');
export const DOORS_S = Array.from({ length: HUB.doorsS.n }, (_, i) => { const use = i < 6 ? 'stock' : i < 10 ? 'direct' : i < 18 ? 'inbound' : i < 24 ? 'flex' : i < 34 ? 'linehaul' : 'waste'; return { id: 'S' + two(i + 1), i, side: 'S', x: SX(i), z: HUB.z1, w: 2.6, h: 2.9, use, boom: use == 'direct' || use == 'inbound' ? 'BI' + i : use == 'linehaul' ? 'BO' + i : null, line: use == 'linehaul' ? i - 24 : -1 }; });
export const DOORS_N = Array.from({ length: HUB.doorsN.n }, (_, i) => ({ id: 'N' + two(i + 1), i, side: 'N', x: NX(i), z: HUB.z0, w: 2.3, h: 2.5, use: 'van', pair: i >> 1 }));
export const DOCK = { tailS: HUB.z1 + .35, tailN: HUB.z0 - .3 }; // where the tail of a trailer / a van stands
// unloading: boom (nose in the trailer) -> climbs to the overhead collector. s = 0 is the nose fully run out
export const BOOM = { out: 11.5, rear: -207.6, w: .8, v: .75, closed: -200.9 }; // reach beyond `closed`, z of the rear end, z of the nose when run in
for (const d of DOORS_S) if (d.use == 'direct' || d.use == 'inbound') { const g = d.i < 12 ? 'A' : 'B';
  add('BI' + d.i, 'boom', [[d.x, LOW, BOOM.closed + BOOM.out], [d.x, LOW, BOOM.rear]], { w: BOOM.w, v: BOOM.v, group: g, dir: 'in', door: d.i, to: 'UP' + d.i });
  add('UP' + d.i, 'belt', [[d.x, LOW, BOOM.rear], [d.x, LOW + .05, BOOM.rear - .5], [d.x, HIGH + .1, -213.4]], { w: .85, v: .8, group: g, to: 'C' + g, door: d.i }); }
// one feeding line: collector, singulator, gappers, tunnel, climb, merge into the loop
export const TUNNELS = [];
const feed = (g, col, L, up, end) => { add('C' + g, 'belt', col, { w: 1.1, v: 1, group: g, to: 'S' + g });
  const P = d => [L.x + L.dir[0] * d, LOW, L.z + L.dir[1] * d]; add('S' + g, 'sing', [P(0), P(7)], { w: 1.1, v: 1, group: g, to: 'G' + g }); add('G' + g, 'gap', [P(7), P(9)], { w: .9, v: 1.5, group: g, to: 'H' + g }); add('H' + g, 'gap', [P(9), P(11)], { w: .9, v: 2, group: g, to: 'T' + g }); add('T' + g, 'tunnel', [P(11), P(15)], { w: .9, v: 2.2, group: g, to: 'I' + g }); TUNNELS.push({ id: 'T' + g, x: P(13)[0], z: P(13)[2], ry: Math.atan2(-L.dir[1], L.dir[0]), len: 1.8 });
  add('I' + g, 'belt', round([P(15), ...up], 1.4), { w: .9, v: 2, group: g, to: 'M' + g }); const last = up[up.length - 1], at = LOOP.path.near(end[0], end[1]), q = LOOP.path.at(at, {}); add('M' + g, 'induct', round([last, [last[0] + (q.x - last[0]) * .55, LY, q.z + (last[2] - q.z) * .16], [q.x, LY, q.z]], 5), { w: .8, v: 2, group: g, to: 'loop', at }); };
feed('A', round([[520.4, HIGH, -214], [493, HIGH, -214], [493, HIGH, -221], [493, LOW, -230], [493, LOW, -236], [495.4, LOW, -236]], 1.6), { x: 495.4, z: -236, dir: [1, 0] }, [[511.2, LOW, -236], [527, LY, -236], [533, LY, -238.4]], [545, LS]);
feed('B', round([[548, HIGH, -214], [523, HIGH, -214], [523, HIGH, -217], [523, LOW, -225.4], [523, LOW, -229], [525.4, LOW, -229]], 1.6), { x: 525.4, z: -229, dir: [1, 0] }, [[541.2, LOW, -229], [556.4, LY, -229], [560, LY, -231.6], [564, LY, -238.4]], [573, LS]);
// what the vans bring back in the afternoon: 17 feeders between the docks climb to a belt under the sorter, then down the west side
export const RY = F + 2.7; const RZ = -272.7; export const PAIRX = k => (NX(2 * k) + NX(2 * k + 1)) / 2;
feed('R', round([[628, RY, RZ], [472, RY, RZ], [472, RY, -270.6], [472, LOW, -263], [472, LOW, -262]], 1.6), { x: 472, z: -262, dir: [0, 1] }, [[472, LOW, -240], [474.4, LOW, -240], [490, LY, -240], [495, LY, -241.4]], [506, LS]);
for (let k = 0; k < 17; k++) add('RF' + k, 'belt', [[PAIRX(k) + 4.4, LOW, -286.4], [PAIRX(k) + 4.4, LOW, -285], [PAIRX(k) + 4.4, RY + .1, RZ - .6]], { w: .7, v: .8, group: 'R', zone: 'van', to: 'CR' });
// packed orders: along the packing benches, joins R on its way down
add('PK', 'belt', round([[469, LOW, -240.6], [469, LOW, -262], [469, LOW + .5, -265.2], [471.4, LOW + .56, -265.2]], 1), { w: .7, v: .6, group: 'P', zone: 'stock', to: 'CR' });
// hand coding, rewrap: an overhead belt takes the parcels back to the feeding belt of the hold
add('RB', 'belt', round([[484.6, LOW, -247.8], [489, LOW, -247.8], [497.6, RY, -247.8], [530.4, RY, -247.8], [538.4, LOW, -250], [541, LOW, -250]], 1.4), { w: .8, v: .8, group: 'H', zone: 'ex', to: 'CH' });
// parcels that waited overnight go back on the sorter
add('CH', 'belt', [[541, LOW, -250], [553, LOW, -250]], { w: .9, v: .7, group: 'H', zone: 'hold', to: 'TH' }); add('TH', 'tunnel', [[553, LOW, -250], [559, LOW, -250]], { w: .9, v: 1.8, group: 'H', zone: 'hold', to: 'IH' }); TUNNELS.push({ id: 'TH', x: 556, z: -250, ry: 0, len: 1.4 });
add('IH', 'belt', [[559, LOW, -250], [574.6, LY, -250], [578, LY, -249.6]], { w: .9, v: 1.9, group: 'H', zone: 'hold', to: 'MH' });
{ const e = LOOP.path.near(590, LS), q = LOOP.path.at(e, {}); add('MH', 'induct', round([[578, LY, -249.6], [584.4, LY, -245.8], [q.x, LY, q.z]], 5), { w: .8, v: 2, group: 'H', zone: 'hold', to: 'loop', at: e }); }
// ---- WAYS OUT of the loop. trig: metres along the loop where the carrier fires; line: the first line after it
export const OUTS = []; const OUT = (id, name, x, z, pts, o) => { const trig = LOOP.path.near(x, z), q = LOOP.path.at(trig, {}); const l = add(id, 'chute', [[q.x, LY, q.z], ...round([[q.x + Math.cos(q.ry) * .5, LY, q.z - Math.sin(q.ry) * .5 + (o.side || 0) * .45], ...pts], 1.3)], { w: .95, v: 1.6, group: 'out', ...o }); OUTS.push({ id, name, trig, line: id, ...o }); return l; };
// vans: 17 chutes, one for two vans
for (let k = 0; k < 17; k++) { const x = PAIRX(k); OUT('V' + k, 'Vans ' + two(2 * k + 1) + ' and ' + two(2 * k + 2), x + 2.1, LN, [[x + .3, LY - .12, -273.1], [x, LY - .3, -274.4], [x, LOW + .1, -281], [x, LOW - .06, -285.4]], { use: 'van', zone: 'van', k, side: -1 }); }
// linehaul: short chute, overhead belt to the doors, spiral down, rollers, boom into the trailer
for (let k = 0; k < 10; k++) { const d = DOORS_S[24 + k], x = d.x, y1 = HIGH + .35; OUT('L' + k, 'Door ' + d.id, x - 2, LS, [[x - .3, LY - .14, -243.1], [x, LY - .3, -242], [x, y1, -239.4]], { use: 'linehaul', zone: 'out', k, side: 1, to: 'LB' + k, door: d.i });
  add('LB' + k, 'belt', [[x, y1, -239.4], [x, y1, -214.6]], { w: .9, v: .7, group: 'L', zone: 'out', to: 'LS' + k }); const sp = [], cx = x + 1.15, n = 26; for (let i = 0; i <= n; i++) { const a = Math.PI + i / n * Math.PI * 2; sp.push([cx + Math.cos(a) * 1.15, y1 + (LOW + .08 - y1) * i / n, -214.6 - Math.sin(a) * 1.15]); }
  add('LS' + k, 'spiral', sp, { w: .85, v: 1.3, group: 'L', zone: 'out', to: 'LR' + k, centre: [cx, -214.6], y0: LOW + .08, y1 }); add('LR' + k, 'roller', [[x, LOW + .08, -214.6], [x, LOW, BOOM.rear]], { w: .85, v: .7, group: 'L', zone: 'out', to: 'BO' + d.i });
  add('BO' + d.i, 'boom', [[x, LOW, BOOM.rear], [x, LOW, BOOM.closed + BOOM.out]], { w: BOOM.w, v: .6, group: 'L', zone: 'out', dir: 'out', door: d.i }); }
// inside the ring
OUT('SM0', 'Small sort, north', 535, LN, [[532.6, LY - .14, -269.4], [531.6, LY - .4, -268], [531.6, LOW + .1, -261.6], [531.6, LOW, -259.6]], { use: 'small', zone: 'small', side: 1 });
OUT('SM1', 'Small sort, south', 529, LS, [[531, LY - .14, -246.6], [531.6, LY - .4, -248], [531.6, LOW + .1, -254.4], [531.6, LOW, -256.6]], { use: 'small', zone: 'small', side: -1 });
OUT('EX', 'Hand coding', 497, LN, [[494.6, LY - .14, -269.4], [493.6, LY - .4, -268], [493.6, LOW + .1, -261.4], [493.6, LOW, -257.6]], { use: 'exception', zone: 'ex', side: 1 });
OUT('RW', 'Rewrap and returns', 478, -262, [[480, LY - .14, -260], [481.4, LY - .4, -259], [487, LOW + .1, -259], [489.4, LOW, -259]], { use: 'rewrap', zone: 'ex', side: 0 });
OUT('HD0', 'Hold for morning', 567, LN, [[564.6, LY - .14, -269.4], [563.6, LY - .4, -268], [563.6, LOW + .1, -261.4], [563.6, LOW, -257]], { use: 'hold', zone: 'hold', side: 1 });
OUT('HD1', 'Hold for morning', 551, LN, [[548.6, LY - .14, -269.4], [547.6, LY - .4, -268], [547.6, LOW + .1, -261.4], [547.6, LOW, -257]], { use: 'hold', zone: 'hold', side: 1 });
OUT('CU', 'Customs', 611, LN, [[608.6, LY - .14, -269.4], [607.6, LY - .4, -268], [607.6, LOW + .1, -261.4], [607.6, LOW, -259]], { use: 'customs', zone: 'ex', side: 1 });
// ---- SMALL SORT: tilt trays, 52 bags hanging along both straights
export const SMALL = (() => { const cx = 513.5, cz = -258, h = 10, r = 3, y = F + 1.55, p = []; for (let i = 0; i <= 14; i++) { const a = -Math.PI / 2 + i / 14 * Math.PI; p.push([cx + h + Math.cos(a) * r, y, cz - Math.sin(a) * r]); } for (let i = 0; i <= 14; i++) { const a = Math.PI / 2 + i / 14 * Math.PI; p.push([cx - h + Math.cos(a) * r, y, cz - Math.sin(a) * r]); } p.push([...p[0]]); const path = new Path(p), n = Math.round(path.len / .6);
  const bags = []; for (let i = 0; i < 52; i++) { const north = i < 26, x = north ? cx + h - .4 - i * .768 : cx - h + .4 + (i - 26) * .768, z = north ? cz - r - .95 : cz + r + .95; bags.push({ i, x, z, y: F + 1.15, north, trig: path.near(x + (north ? .35 : -.35), north ? cz - r : cz + r) }); } // runs east along the south side, west along the north side
  return { path, y, v: .9, n, pitch: path.len / n, x0: cx - h - r, x1: cx + h + r, z0: cz - r, z1: cz + r, bags, feeders: [{ x: 529.7, z: -259.4, tray: [526.5, -258.8] }, { x: 529.7, z: -256.6, tray: [526.5, -257.2] }], table: { x0: 527.4, x1: 528.8, z0: -260, z1: -256 } }; })();
// ---- STOCK: pallet racks for goods from sea containers. A place = row, col (0..19), level (0..3)
export const RACKS = { x0: 459, bay: 2.7, bays: 10, levels: 4, lift: 1.65, depth: 1.1, y: F, rows: [{ z: -216, face: -1 }, { z: -220.4, face: 1 }, { z: -221.6, face: -1 }, { z: -226, face: 1 }, { z: -227.2, face: -1 }, { z: -231.6, face: 1 }] }; // two pallets in a bay; face: side of the aisle (+1 south, -1 north)
export const rackPos = (row, col, level, o = {}) => { const R = RACKS, r = R.rows[row]; o.x = R.x0 + (col + .5) * R.bay / 2; o.z = r.z; o.y = F + (level ? level * R.lift + .12 : .02); o.aisle = r.z + r.face * 2.2; return o; };
export const PACK = Array.from({ length: 8 }, (_, i) => ({ i, x: 467.7, z: -243.4 - i * 2.2, ry: 0, stand: [466.6, -243.4 - i * 2.2], drop: [469, -243.4 - i * 2.2] })); // benches; the packer stands on the west side and faces east
// ---- HOLD: cages with parcels waiting for the morning
export const CAGE = { l: 1.2, w: .8, h: 1.7, floor: .2 };
export const HOLD = { spots: [], tip: [{ x: 542.6, z: -251.8 }, { x: 545, z: -251.8 }, { x: 547.4, z: -251.8 }, { x: 549.8, z: -251.8 }] }; // tip: here cages are emptied onto belt CH
for (const [x0, n] of [[536.6, 7], [550.6, 9], [566.6, 8]]) for (const z of [-268.2, -266.2, -262.6, -260.6]) for (let c = 0; c < n; c++) HOLD.spots.push({ i: HOLD.spots.length, x: x0 + c * 1.35, z, ry: 0 });
// ---- IRREGULARS: long, heavy and round goods, moved by cart
export const IRREG = { x0: 580, x1: 598, z0: -268, z1: -253, slots: Array.from({ length: 16 }, (_, i) => ({ i, x: 582 + (i % 8) * 2.05, z: i < 8 ? -265.4 : -257, ry: Math.PI / 2 })), carts: [[583, -261], [586, -261], [589, -261]] };
// ---- ROOMS. y = floor height. wall: 'solid' | 'glass' | 'mesh' | 'line' (painted on the floor only). doors: [x, z] gaps of 1.4 m in the wall
const X0 = HUB.x0 + .3, Z0 = HUB.z0 + .3;
export const ROOMS = [
  { id: 'entry', name: 'Staff entrance', x0: 461, z0: Z0, x1: 468, z1: -284, y: F, wall: 'glass', doors: [[464.5, Z0], [464.5, -284], [461, -286.6]] },
  { id: 'lockers', name: 'Lockers', x0: X0, z0: Z0, x1: 461, z1: -280, y: F, wall: 'solid', doors: [[461, -286.6], [461, -282]] },
  { id: 'dispatch', name: 'Driver dispatch', x0: 470, z0: Z0, x1: 477.4, z1: -283.4, y: F, wall: 'glass', doors: [[477.4, -287], [472, -283.4]] },
  { id: 'firstaid', name: 'First aid', x0: X0, z0: -280, x1: 460, z1: -274, y: F, wall: 'solid', doors: [[460, -277]] },
  { id: 'counter', name: 'Parcel counter', x0: X0, z0: -274, x1: 464, z1: -264, y: F, wall: 'glass', doors: [[X0, -269], [464, -266]] },
  { id: 'coding', name: 'Hand coding', x0: 490.6, z0: -257.4, x1: 499, z1: -248.6, y: F, wall: 'line', doors: [] },
  { id: 'rewrap', name: 'Rewrap and returns', x0: 481.4, z0: -266, x1: 490.4, z1: -248.6, y: F, wall: 'line', doors: [] },
  { id: 'small', name: 'Small sort', x0: 499.4, z0: -267, x1: 534, z1: -249, y: F, wall: 'line', doors: [] },
  { id: 'hold', name: 'Hold for morning', x0: 535.6, z0: -269.4, x1: 577.4, z1: -251, y: F, wall: 'line', doors: [] },
  { id: 'irreg', name: 'Long and heavy', x0: 580, z0: -268, x1: 599, z1: -253, y: F, wall: 'line', doors: [] },
  { id: 'customs', name: 'Customs cage', x0: 601, z0: -263, x1: 611, z1: -252, y: F, wall: 'mesh', h: 3, doors: [[604, -252]] },
  { id: 'shop', name: 'Workshop', x0: 613, z0: -267, x1: 626, z1: -250, y: F, wall: 'solid', h: 3, doors: [[613, -258], [620, -250]] },
  { id: 'danger', name: 'Dangerous goods', x0: 639, z0: -270, x1: HUB.x1 - .3, z1: -263, y: F, wall: 'mesh', h: 3, doors: [[639, -266]] },
  { id: 'charge', name: 'Truck charging', x0: 634, z0: -258, x1: HUB.x1 - .3, z1: -236, y: F, wall: 'line', doors: [] },
  { id: 'stock', name: 'Stock', x0: X0, z0: -233, x1: 488, z1: -214.6, y: F, wall: 'line', doors: [] },
  { id: 'pack', name: 'Packing', x0: X0, z0: -262, x1: 468, z1: -241, y: F, wall: 'line', doors: [] },
  // upstairs, west end. The control room looks along the whole hall, the sorter passes under its window
  { id: 'canteen', name: 'Canteen', x0: X0, z0: Z0, x1: 476, z1: -283, y: MEZZ, wall: 'glass', h: 3, doors: [[470, -283]] },
  { id: 'control', name: 'Control room', x0: 466, z0: -266, x1: 476, z1: -256, y: MEZZ, wall: 'glass', h: 3, doors: [[467.4, -266]] },
  { id: 'planning', name: 'Planning', x0: X0, z0: -266, x1: 463.4, z1: -256, y: MEZZ, wall: 'glass', h: 3, doors: [[463.4, -258]] },
  { id: 'office', name: 'Office', x0: X0, z0: -256, x1: 463.4, z1: -247, y: MEZZ, wall: 'glass', h: 3, doors: [[463.4, -251]] },
  { id: 'training', name: 'Training room', x0: 466, z0: -256, x1: 476, z1: -247, y: MEZZ, wall: 'glass', h: 3, doors: [[466, -251]] },
];
export const MEZZANINE = { x0: X0, z0: Z0, x1: 476.2, z1: -246, y: MEZZ, stairs: [{ a: [466, -282.4], b: [466, -274.4], w: 1.4 }, { a: [474.4, -282.4], b: [474.4, -274.4], w: 1.4 }] }; // stairs run up south: a = foot (ground floor), b = head (mezzanine); the floor above has an opening there
// ---- FURNITURE and workplaces. k = kind, w along local x, d across. solid: people walk round it
export const THINGS = []; const T = (k, x, z, w, d, o = {}) => THINGS.push({ k, x, z, w, d, ry: 0, y: F, solid: true, ...o });
for (const p of PACK) T('packbench', p.x, p.z, .9, 1.8, { i: p.i });
for (let i = 0; i < 3; i++) T('turnstile', 462.6 + i * 1.5, -285.6, .3, 1.2); T('desk', 467, -288, .8, 1.6, { use: 'guard' });
for (let i = 0; i < 6; i++) T('lockers', X0 + .4 + (i % 2) * 2.8, -288.4 + (i >> 1) * 2.6, .5, 2, {}); T('bench', X0 + 1.8, -285, .4, 5);
T('counter', 473.4, -286.2, 4.4, .7, { use: 'dispatch' }); T('counter', 459.6, -269.8, .7, 6.4, { use: 'customers' }); T('parcelshelf', 462.4, -273.3, 2.6, .6); T('cot', 456.6, -277, .9, 2);
for (let i = 0; i < 3; i++) T('codingdesk', 492.4 + i * 2.4, -251, 1.6, .8, { i }); T('table', 493.6, -256.4, 2.6, 1, { use: 'exceptions' });
for (let i = 0; i < 2; i++) T('rewrapbench', 485 + i * 3.2, -254.8, 2.2, .9, { i }); T('scale', 488.6, -262.4, .8, .8); T('shelf', 482.4, -252, .6, 4, { use: 'returns' }); T('shelf', 487, -249.4, 4, .6, { use: 'damaged' });
T('table', 528.1, -258, 1.4, 4, { use: 'small' }); T('bagstock', 500.6, -252.4, 1, 2.4);
T('customsbench', 607.6, -257.4, 2.6, 1); T('shelf', 602, -257.4, .6, 7, { use: 'customs' }); T('scale', 610, -255, .8, .8);
T('workbench', 616, -266.2, 4, .9); T('workbench', 622, -266.2, 4, .9); T('partsrack', 625.2, -258, .8, 8); T('lathe', 616, -252, 2.4, 1); T('motorstand', 619.6, -258.4, 1.6, 1.6);
T('spillkit', 640.6, -269, .8, .6); T('drum', 643, -264.4, .7, .7); T('drum', 643, -265.6, .7, .7); T('cabinet', 643.6, -268, .8, 2);
for (let i = 0; i < 5; i++) T('charger', 644, -256 + i * 4, .6, .8, { i }); T('compactor', 641, -204, 4, 2.4); T('baler', 641, -209, 2.6, 2); T('palletstack', 636.4, -204.4, 1.2, 1.2); T('palletstack', 636.4, -206.2, 1.2, 1.2); for (let i = 0; i < 3; i++) T('palletstack', 457.4, -203 - i * 2, 1.2, 1.2); T('wrapper', 460.6, -210.4, 1.6, 1.6);
// ---- EQUIPMENT that stands about between the belts (hubview). Placed where nobody's work or way was seen in 19 hours of the day; people and trucks walk and drive round it. A line that is in the way may be moved or deleted
T('meetboards', 497.4, -229.6, 4, 2.6); T('planter', 495.2, -225.3, 2.2, .6); T('qualitydesk', 504, -231.8, 2.4, 1, { i: 0 }); T('qualitydesk', 508, -231.8, 2.4, 1, { i: 1 }); T('scale', 506, -228.6, 1, 1); T('crib', 512.4, -228.8, 3.6, 5.4, { use: 'rollers' }); T('trike', 501, -226, .8, 1.9); T('trike', 502.6, -226, .8, 1.9, { i: 1 }); T('recycle', 507.4, -225.4, 2.4, .6);
for (let i = 0; i < 4; i++) for (const z of [-223.3, -225.3]) T('cagenest', 527.6 + i * 4.3, z, 3.6, .9, { i: i * 2 + (z < -224 ? 1 : 0) }); for (let i = 0; i < 4; i++) T('totestack', 527 + i * 1, -227.2, .7, .5, { i }); T('planter', 534, -227.2, 2.2, .6); T('jackpark', 538.6, -227.1, 2.6, 1.2); T('totestack', 541.6, -227.2, .7, .5, { i: 5 });
for (let r = 0; r < 4; r++) for (let c = 0; c < 6; c++) T('flatpallet', 557 + c * 1.75, [-238.4, -236.2, -230.6, -228.4][r], 1.2, .8, { i: r * 6 + c }); T('strapper', 571.6, -237.6, 1.8, 1); T('cushion', 571.8, -233.6, 1.8, 1.4); for (let i = 0; i < 6; i++) T('gaylord', 570.4 + (i % 3) * 1.6, -229.6 + (i > 2 ? 1.6 : 0), 1.2, 1.2, { i }); T('planter', 562, -225.2, 2.2, .6);
for (let k = 0; k < 9; k++) { const x = 580.7 + k * 4.6; k % 3 == 0 ? T('cagenest', x, -234.4, .9, 3.6, { i: k, ry: Math.PI / 2, alongZ: true }) : k % 3 == 1 ? T('loadbars', x, -235, 1, 2.4) : T('loadstand', x, -235.6, 1, 1.6); T('loaddesk', x, -225, .8, .6, { i: k }); if (k % 2) T('gaylord', x, -229.6, 1.2, 1.2, { i: k + 6 }); else T('jackpark', x, -230, 1.2, 2.6, { alongZ: true }); }
T('pickerlift', 626, -241, 2.4, 1.2); T('scissorlift', 626, -237.4, 2.5, 1.2); T('sweeper', 626, -234, 2, 1.1); T('batteryrack', 626, -229.4, 3.2, 1); T('fitcart', 629.4, -226.6, 1.2, .7);
T('handtrucks', 485.6, -271.8, 5, 1); T('fountain', 480.4, -275, .5, .5); T('recycle', 484, -274.7, 2.4, .6); T('planter', 488.4, -268.4, 2.2, .6); T('aid', 479.6, -270.4, .7, .5);
T('voidfill', 477, -245.6, 1.6, 1.4); for (let i = 0; i < 4; i++) T('flatpallet', 479.8 + i * 1.7, -245.8, 1.2, .8, { i: 30 + i }); T('sortplan', 480.4, -248.4, 2.4, .5);
T('beltrolls', 617.6, -274, 4.4, 1.4); T('longshelf', 624.6, -275, 3.6, .9); T('ladders', 629.4, -280, 2.4, .6); T('fitcart', 614.6, -271.2, 1.2, .7, { i: 1 }); T('scissorlift', 628.4, -271.4, 2.5, 1.2, { i: 1 });
for (let i = 0; i < 4; i++) T('palletstack', 480.4 + i * 1.7, -204, 1.2, 1.2, { i }); T('strapper', 482, -208, 1.8, 1, { i: 1 }); T('jackpark', 486.6, -207.6, 2.6, 1.2);
T('recycle', 571.6, -247.4, 2.4, .6); T('sortplan', 577, -247.4, 2.4, .5, { i: 1 }); T('planter', 596.6, -247.8, 2.2, .6); T('fountain', 593.4, -247.8, .5, .5); T('trike', 589.6, -247.4, 1.9, .8, { i: 2, ry: Math.PI / 2 }); for (let i = 0; i < 3; i++) T('sackcart', 507 + i * 6.5, -258, 1.6, .8, { i }); for (let i = 0; i < 4; i++) T('gaylord', 637 + (i % 2) * 1.6, -216 + (i >> 1) * 1.6, 1.2, 1.2, { i: 20 + i }); T('cagenest', 639.4, -226, 3.6, .9, { i: 12 }); T('cagenest', 639.4, -228, 3.6, .9, { i: 13 });
T('leads', 545, -235.4, 5.6, 3.6); T('restcorner', 607, -246, 6.4, 3.2); T('trainer', 558.6, -245.8, 5, 2.4); for (let i = 0; i < 3; i++) T('cagenest', 517.4 + i * 1.3, -229.6 - i * .2, .9, 3.6, { i: 14 + i, alongZ: true }); T('planter', 528, -245.6, 2.2, .6); T('recycle', 520, -245.7, 2.4, .6); T('beltrolls', 511.6, -245.6, 4.4, 1.4); T('jackpark', 536.8, -245.4, 2.6, 1.2); T('totestack', 541, -245.4, .7, .5, { i: 7 }); T('totestack', 542, -245.4, .7, .5, { i: 8 }); T('planter', 548, -245.6, 2.2, .6); T('planter', 621, -246, 2.2, .6); T('trike', 601, -246.4, 1.9, .8, { i: 4 });
// ---- HOMELY: what the people who work here have brought along, on ground where nobody walks (hubview, homely.js). A lounge behind the last van doors, a corner beside the small sort, the packers' window, a birthday under the big loop
{ const W = -Math.PI / 2, S = Math.PI; T('festoon', 640, -279, 8.6, 11.4, { solid: false }); T('pingpong', 640.2, -281.6, 2.74, 1.52); T('coffeecart', 644, -276.4, 1.6, .7, { ry: W }); T('palletsofa', 640.4, -273.3, 2.6, 1, { ry: S, i: 0 }); T('radiocrate', 637.6, -273.4, .8, .5, { ry: S }); T('cardbird', 636.4, -277.6, 1.2, 1.2, { ry: -W }); T('teamboard', 640, -286, 2, .5, { i: 0 }); T('hoop', 644, -284.4, .8, .8, { ry: W }); T('catbox', 643.6, -273, .7, .5, { ry: W }); T('tallplant', 636, -285.4, .6, .6);
  T('palletsofa', 501.4, -266.4, 2.4, .95, { i: 1 }); T('tallplant', 499.2, -266.4, .55, .55); T('bookswap', 497.5, -266.6, 1.2, .35); T('lunch', 504.4, -265.9, 1.7, 1.7, { i: 1 }); T('birthday', 523.8, -244.5, 1.8, .8); T('tallplant', 526.4, -244.4, .6, .6);
  T('lunch', 457.7, -247.3, 1.7, 1.7, { i: 2 }); T('radiocrate', 456.6, -244, .8, .5); T('tallplant', 456, -249.6, .6, .6); T('teamboard', 500.6, -275.7, 2, .5, { i: 1 }); T('lunch', 566.2, -275.6, 1.7, 1.7, { i: 0 }); T('tallplant', 584, -275.6, .6, .6); T('hoop', 520.4, -275.8, .8, .8); T('bookswap', 606.4, -275.8, 1.2, .35); T('tallplant', 608, -275.7, .6, .6); T('teamboard', 603.4, -249.2, 2, .5, { i: 2 }); }
const M = (k, x, z, w, d, o) => T(k, x, z, w, d, { y: MEZZ, ...o });
for (let i = 0; i < 4; i++) M('controldesk', 474.2, -264.6 + i * 2.4, .9, 1.9, { i }); M('screenwall', 466.4, -260, .2, 5); M('controldesk', 470.2, -261, .9, 3, { i: 4 });
for (let r = 0; r < 2; r++) for (let c = 0; c < 6; c++) M('table', 458.6 + c * 2.9, -288 + r * 2.4, 1.6, .8, { use: 'eat', i: r * 6 + c }); M('kitchen', 458, -283.8, 5, .8); M('vending', 463.4, -283.6, 1.8, .7); M('bookcase', 455.7, -273.4, .4, 2); M('floorlamp', 457, -278.4, .3, .3); M('rug', 459.2, -276, 3, 3.6, { solid: false }); M('football', 470.2, -278.4, 1.4, 1.4); M('sofa', 457, -276, .9, 3); M('sofa', 461.4, -276, .9, 3); M('table', 459.2, -276, 1, 1, { use: 'lounge' });
for (let i = 0; i < 4; i++) M('officedesk', 458 + (i & 1) * 3, -264 + (i >> 1) * 4, 1.6, .8, { i }); for (let i = 0; i < 4; i++) M('officedesk', 458 + (i & 1) * 3, -254 + (i >> 1) * 4, 1.6, .8, { i: 4 + i }); M('table', 471, -251.5, 4, 1.4, { use: 'meeting' });
// ---- WALKWAYS painted on the floor. kind 'walk' (green, on foot) | 'fork' (trucks)
export const AISLES = [{ kind: 'walk', x0: 456, z0: -289.4, x1: 644, z1: -287 }, { kind: 'fork', x0: 632, z0: -286, x1: 634, z1: -202 }, { kind: 'fork', x0: 456, z0: -213.6, x1: 634, z1: -211.8 }, { kind: 'fork', x0: 488.4, z0: -240, x1: 491.4, z1: -213.6 }, { kind: 'walk', x0: 551, z0: -243, x1: 552.6, z1: -213.6 }];
// ---- YARD. Park places for trailers (row A next to the apron, row B by the southern road) and for vans (they drive in from the north road and out to the south)
export const APRON = -176; // z of the lane along the docks (westbound)
export const PARK = Array.from({ length: 48 }, (_, i) => { const a = i < 24, x = a ? 514 + i * 5.6 : 490 + (i - 24) * 6.4; return { id: 'P' + two(i + 1), i, row: a ? 'A' : 'B', x, z: a ? -163.6 : -133, ry: a ? Math.PI / 2 : -Math.PI / 2 }; }); // x, z = coupling point of the parked trailer, ry = its heading (A noses north, B noses south)
export const VANPARK = Array.from({ length: 44 }, (_, i) => ({ id: 'V' + two(i + 1), i, x: 492 + i * 3.7, z: -315.6, ry: -Math.PI / 2, charger: true })); // x, z = front of the van
export const WASH = { x: 484, z0: -326, z1: -312, w: 4.4 }; // drive-through wash next to the van park
export const BUS = { x: 473, z: -304.4 }; // lay-by of the staff bus next to the staff entrance: its front stands at x - 6
export const STAFFDOOR = { x: 464.5, out: -291.6, in: -288.9 }, SHOPDOOR = { z: -269, out: 453.4, in: 456.6 }; // steps up from the ground
export const VISITORS = [[446, -300], [446, -296.4], [446, -292.8], [446, -289.2]]; // four customer parking places at the west front (front of the car, heading east)
