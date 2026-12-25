// THE LAND ROUND THE PORT. Plain data and functions, no three.js: coast, heights, sea bed, places. The simulation, the water and the picture all read it.
// Same axes as layout.js. height(x, z) is the walkable ground (0 in the port, on its roads and on quays), depth(x, z) metres of water at normal tide (0 on land).
import { WATER, ROADS, JUNCTIONS, CRUISE, BASIN2, SEA } from './layout.js'; import { hash01 } from '../sim/rng.js';
const hyp = Math.hypot, cl = (v, a, b) => v < a ? a : v > b ? b : v; export const sm = (a, b, v) => { v = cl((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };
// ---- who draws which ground. Everything else is the world's
export const SITES = { port: { x0: -450, x1: 398, z0: -300, z1: 0 }, hub: { x0: 424, x1: 706, z0: -350, z1: -106 } };
// ---- coast from west to east, the land lies north of it. Kind of the stretch that starts at the point: rock, beach, marsh, wall (rubble slope with a kerb), quay (upright, 12 m deep in front)
const COAST0 = [[-2900, 700, 'rock'], [-2500, 560, 'rock'], [-2150, 640, 'rock'], [-1800, 560, 'rock'], [-1560, 650, 'rock'], [-1330, 610, 'rock'], [-1180, 660, 'rock'], [-1060, 590, 'rock'], [-1000, 470, 'rock'], [-960, 330, 'rock'], [-900, 220, 'beach'], [-850, 120, 'marsh'], [-790, 60, 'marsh'], [-700, 30, 'marsh'], [-630, 40, 'marsh'], [-585, 20, 'wall'], [-560, 0, 'quay'], [-450, 0, 'quay'],
  [345, 0, 'quay'], [345, BASIN2.z, 'quay'], [606, BASIN2.z, 'slip'], [628, BASIN2.z, 'quay'], [632, 0, 'quay'], [CRUISE.x1, 0, 'quay'], [CRUISE.x1, -14, 'quay'], [984, -14, 'rock'], [1012, 26, 'rock'], [1052, 58, 'rock'], [1094, 40, 'rock'], [1114, -14, 'beach'], [1140, -72, 'beach'], [1210, -118, 'beach'], [1310, -130, 'beach'], [1420, -102, 'beach'], [1500, -30, 'beach'], [1540, 70, 'rock'], [1520, 200, 'rock'], [1450, 330, 'rock'], [1370, 470, 'rock'], [1330, 620, 'rock'], [1390, 730, 'rock'], [1540, 760, 'rock'], [1760, 700, 'rock'], [2050, 780, 'rock'], [2400, 660, 'rock'], [2900, 760, 'rock']];
export const ISLET = { x: 520, z: 838, rx: 84, rz: 50, h: 15 }; // Linnet Rock: lighthouse, old fort, pines
const ring = (x, z, rx, rz, n, j, k) => Array.from({ length: n + 1 }, (_, i) => { const a = -(i % n) / n * 2 * Math.PI, r = 1 + (hash01(i % n, k) - .5) * j; return [x + Math.cos(a) * rx * r, z + Math.sin(a) * rz * r, 'rock']; }); // land on the left, like the coast
export const SKERRIES = [[700, 850, 16, 9], [742, 838, 9, 6], [835, 862, 20, 12], [880, 846, 8, 6], [1010, 835, 14, 10], [1120, 800, 18, 9], [-1290, 760, 15, 9], [-1010, 690, 9, 6]].map(([x, z, rx, rz], i) => ({ x, z, rx, rz, h: 1.6 + hash01(i, 5) * 2 }));
// a rocky stretch is broken up into small coves, a beach is rounded
function rough(P, jit) { const out = []; for (let i = 0; i < P.length - 1; i++) { const a = P[i], b = P[i + 1], L = hyp(b[0] - a[0], b[1] - a[1]), k = a[2]; if (k == 'quay' || k == 'slip' || k == 'wall') { out.push(a); continue; } const p0 = P[i - 1] || a, p3 = P[i + 2] || b, n = Math.max(1, Math.round(L / (k == 'rock' ? 24 : 18))), soft = q => q && q[2] != 'quay' && q[2] != 'slip' && q[2] != 'wall', A = soft(P[i - 1]) ? p0 : a, D = soft(b) ? p3 : b, J = k == 'rock' ? jit : k == 'marsh' ? 5 : 1.2, nx = -(b[1] - a[1]) / L, nz = (b[0] - a[0]) / L;
  for (let j = 0; j < n; j++) { const t = j / n, t2 = t * t, t3 = t2 * t, f = q => .5 * (2 * a[q] + (b[q] - A[q]) * t + (2 * A[q] - 5 * a[q] + 4 * b[q] - D[q]) * t2 + (3 * a[q] - A[q] - 3 * b[q] + D[q]) * t3), o = j ? (hash01(i, j, 3) - .5) * 2 * J : 0; out.push([f(0) + nx * o, f(1) + nz * o, k]); } } out.push(P[P.length - 1]); return out; }
export const COAST = rough(COAST0, 9);
const RINGS = [ring(ISLET.x, ISLET.z, ISLET.rx, ISLET.rz, 26, .22, 9), ...SKERRIES.map((s, i) => ring(s.x, s.z, s.rx, s.rz, 9, .4, 20 + i))];
export const SHORES = [COAST, ...RINGS]; // all water edges as polylines [x, z, kind]
const KINDS = ['rock', 'beach', 'marsh', 'wall', 'quay', 'slip'], SEG = [], CH = [];
for (const L of SHORES) for (let i = 0; i < L.length - 1; i += 6) { const c = { a: SEG.length, b: 0, x: 0, z: 0, r: 0 }, e = Math.min(L.length - 1, i + 6); for (let j = i; j < e; j++) SEG.push([L[j][0], L[j][1], L[j + 1][0], L[j + 1][1], KINDS.indexOf(L[j][2])]); c.b = SEG.length; for (let j = i; j <= e; j++) { c.x += L[j][0]; c.z += L[j][1]; } c.x /= e - i + 1; c.z /= e - i + 1; for (let j = i; j <= e; j++) c.r = Math.max(c.r, hyp(L[j][0] - c.x, L[j][1] - c.z)); CH.push(c); }
const D = new Float64Array(6);
const inPoly = (L, x, z) => { let c = false; for (let i = 0; i < L.length - 1; i++) { const a = L[i], b = L[i + 1]; if ((a[1] > z) != (b[1] > z) && x < (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
// north of the coast line? Counts the crossings of a ray to the south
const above = (x, z) => { let c = 0; const L = COAST; for (let i = 0; i < L.length - 1; i++) { const a = L[i], b = L[i + 1]; if ((a[0] > x) != (b[0] > x) && a[1] + (b[1] - a[1]) * (x - a[0]) / (b[0] - a[0]) > z) c++; } return c % 2 == 1; };
export const isLand = (x, z) => { if (above(x, z)) return true; for (let i = 0; i < RINGS.length; i++) { const s = i ? SKERRIES[i - 1] : ISLET; if (Math.abs(x - s.x) < s.rx * 1.4 && Math.abs(z - s.z) < s.rz * 1.4 && inPoly(RINGS[i], x, z)) return true; } return false; };
function dists(x, z) { D.fill(1e6); let best = 1e6; for (const c of CH) { const q = hyp(x - c.x, z - c.z) - c.r; if (q > best * 2.5 + 40) continue; for (let i = c.a; i < c.b; i++) { const s = SEG[i], dx = s[2] - s[0], dz = s[3] - s[1], k = cl(((x - s[0]) * dx + (z - s[1]) * dz) / (dx * dx + dz * dz || 1), 0, 1), d = hyp(s[0] + dx * k - x, s[1] + dz * k - z); if (d < D[s[4]]) { D[s[4]] = d; if (d < best) best = d; } } } return best; }
// {d: metres to the water's edge, land positive, kind}
export function shore(x, z) { const d = dists(x, z); let k = 0; for (let i = 1; i < 6; i++) if (D[i] < D[k]) k = i; return { d: isLand(x, z) ? d : -d, kind: KINDS[k] }; }
// rise of the shore above the water at distance d inland, and depth at distance d out, by kind
const RISE = [d => d < 5 ? d * .8 : 4 + (d - 5) * .25, d => Math.min(3.4, d * .075), d => d < 90 ? .25 + d * .014 : 1.5 + (d - 90) * .04, d => Math.min(3.2, d * 2), () => 3.2, d => Math.min(3.2, d * .12)];
const DEEP = [d => Math.min(13, d * .3 + 1.2 * sm(0, 6, d)), d => Math.min(12, d * .045), d => Math.min(11, d * .03), d => Math.min(12, d * .5), () => 12, d => Math.min(12, d * .2)];
for (let i = 0; i < 6; i++) { const f = RISE[i]; RISE[i] = d => { const s = sm(50, 150, d); return f(d) * (1 - s) + 4 * s; }; }
const mixK = (F, d) => { let a = 0, w = 0; for (let i = 0; i < 6; i++) { if (D[i] > 400) continue; const q = 1 / (D[i] * D[i] * D[i] + .05); a += F[i](D[i]) * q; w += q; } return w ? a / w : F[0](d); };
export function depth(x, z) { if (isLand(x, z)) return 0; const d = dists(x, z); let v = mixK(DEEP, d); v = Math.max(v, 11 * (1 - sm(150, 260, hyp(x - SEA.basin.x, z - SEA.basin.z)))); return d > 400 ? Math.min(26, 13 + (d - 400) * .02) : v; }
// ---- roads outside the fence as polylines [x, z] (the network of layout.js, public part)
export const PUBLIC = ROADS.filter(r => r.kind == 'public').map(r => ({ id: r.id, pts: [[JUNCTIONS[r.a].x, JUNCTIONS[r.a].z], ...(r.via || []), [JUNCTIONS[r.b].x, JUNCTIONS[r.b].z]], w: 4.7 }));
// where traffic comes and goes: tunnels, the dark begins at the face so that nobody sees anything appear. ry: direction one looks when leaving the tunnel (heading like a vehicle)
export const TUNNELS = [{ id: 'TOWN', x: 410, z: -606, ry: -Math.PI / 2, w: 13.5, h: 7, len: 48, name: 'Kiln Hill' }, { id: 'MWAY', x: 968, z: -467, ry: Math.PI + .138, w: 13.5, h: 7, len: 46, name: 'Larkfield' }, { id: 'COAST', x: 968, z: -62, ry: Math.PI, w: 13.5, h: 6.6, len: 46, name: 'St Brae' }, { id: 'RAIL', x: -876, z: -257.5, ry: 0, w: 17, h: 8, len: 60, name: 'West Down' }];
// ---- heights: hills times a mask that keeps the flat places flat. flat: [x0, z0, x1, z1, metres until the hills have their full height]
const HILLS = [ // x, z, radius x, radius z, height, turn
  [1150, -230, 210, 190, 88, .2], [1080, -40, 90, 100, 34, 0], [1240, -560, 330, 210, 150, .3], [1700, -300, 380, 420, 190, 0], [1600, 330, 240, 330, 95, .3], [2200, 200, 500, 600, 170, 0], [900, -830, 420, 210, 120, .1], [420, -790, 330, 130, 52, 0], [330, -1150, 520, 260, 150, 0], [-250, -1000, 420, 240, 95, .15], [-700, -760, 300, 210, 62, .3], [-1080, -330, 210, 330, 92, .1], [-1150, 330, 230, 270, 88, -.2], [-1650, 200, 420, 420, 150, 0], [-1500, -650, 480, 420, 165, 0], [-900, -1400, 700, 380, 210, 0], [700, -1650, 900, 380, 260, 0], [1800, -1200, 700, 520, 300, 0], [-2200, -800, 600, 800, 260, 0], [2500, -500, 420, 800, 240, 0], [-300, -2000, 1200, 380, 330, 0], [1200, -2100, 1000, 380, 380, 0]].map(h => [...h, Math.cos(h[5]), Math.sin(h[5])]);
export const FLATS = [[-470, -640, 402, 8, 130], [398, -360, 712, 8, 40], [398, -590, 712, -340, 60], [640, -84, 952, 8, 46], [-660, -330, -440, 60, 130], [1100, -190, 1470, -40, 110]];
const FLINES = PUBLIC.map(r => ({ p: r.pts, w: 11, f: 34 })).concat({ p: [[-450, -258], [-872, -258]], w: 15, f: 38 });
for (const l of FLINES) l.p = l.p.map(q => [...q]); // cut at the tunnel mouths, so that the hill rises right behind them
const endAt = (id, t) => { const l = FLINES[PUBLIC.findIndex(r => r.id == id)], p = l.p, b = p[p.length - 1], a = p[p.length - 2], k = 1 - (hyp(b[0] - t.x, b[1] - t.z)) / hyp(b[0] - a[0], b[1] - a[1]); b[0] = a[0] + (b[0] - a[0]) * k; b[1] = a[1] + (b[1] - a[1]) * k; l.cut = true; };
endAt('H4>TOWN', TUNNELS[0]); endAt('H4>MWAY', TUNNELS[1]); endAt('H0>COAST', TUNNELS[2]); FLINES[FLINES.length - 1].cut = true;
const vn2 = (x, z) => { const i = Math.floor(x), j = Math.floor(z); let u = x - i, v = z - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); const h = (a, b) => { let q = Math.imul(a, 0x2c1b3c6d) ^ Math.imul(b, 0x297a2d39); q = Math.imul(q ^ (q >>> 15), 0x45d9f3b); return ((q ^ (q >>> 14)) >>> 0) / 4294967296; }; return (h(i, j) * (1 - u) + h(i + 1, j) * u) * (1 - v) + (h(i, j + 1) * (1 - u) + h(i + 1, j + 1) * u) * v; };
export function hills(x, z) { let h = 0; for (const q of HILLS) { const dx = x - q[0], dz = z - q[1], a = (dx * q[6] - dz * q[7]) / q[2], b = (dx * q[7] + dz * q[6]) / q[3], r = a * a + b * b; if (r < 6) { const g = q[4] * Math.exp(-r * 1.15); h += g * g * g; } } return Math.cbrt(h) * (.84 + .32 * vn2(x / 130, z / 130)) + 5 * vn2(x / 46 + 9, z / 46) + 1.6 * vn2(x / 17, z / 17 + 5); }
export function flatness(x, z) { let k = 1; for (const f of FLATS) { const d = hyp(Math.max(f[0] - x, 0, x - f[2]), Math.max(f[1] - z, 0, z - f[3])); if (d < f[4]) k = Math.min(k, sm(2, f[4], d)); }
  for (const l of FLINES) for (let i = 0; i < l.p.length - 1; i++) { const a = l.p[i], b = l.p[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], L2 = dx * dx + dz * dz, t = ((x - a[0]) * dx + (z - a[1]) * dz) / L2, L = Math.sqrt(L2), over = l.cut && i == l.p.length - 2 ? Math.max(0, t - 1) * L : 0, d = hyp(a[0] + dx * cl(t, 0, 1) - x, a[1] + dz * cl(t, 0, 1) - z) + over * 2.2; if (d < l.w + l.f) k = Math.min(k, sm(l.w, l.w + l.f, d)); } return k; }
const near = (s, x, z) => { const a = hyp((x - s.x) / s.rx, (z - s.z) / s.rz); return s.h * (1 - sm(.35, 1.05, a)); };
export function height(x, z) { if (x > -450 && x < 398 && z > -300 && z < 0) return 0; if (x > 398 && x < 632 && z > -300 && z < BASIN2.z) return 0; if (!isLand(x, z)) return WATER - depth(x, z); const d = dists(x, z); if (Math.abs(x - ISLET.x) < 140 && Math.abs(z - ISLET.z) < 90) return WATER + Math.min(7, RISE[0](d)) + near(ISLET, x, z) * (.8 + .4 * vn2(x / 14, z / 14)); if (z > 640 && z < 900 && SKERRIES.some(s => hyp(x - s.x, z - s.z) < 40)) return WATER + Math.min(4, d * .7);
  const inl = sm(4, 120, Math.min(D[1], D[2] * .5, D[3], D[4], D[5]) + (D[0] < 60 ? 0 : 0)), rk = sm(0, 46, D[0]), k = Math.min(inl, Math.max(rk, .12)), base = WATER + mixK(RISE, d), f = flatness(x, z), b = Math.min(base, 0) + Math.max(0, Math.min(base, 9)) * f; return b + hills(x, z) * f * k; }
// ---- the breakwater: armour of concrete blocks with a walkway on top (y = DECK), pierhead lights at the gap. Fairway side by side with SEA.gap
export const MOLE_TOP = 2.6;
const g0 = SEA.gap.x - SEA.gap.w / 2, g1 = SEA.gap.x + SEA.gap.w / 2;
export const MOLES = [{ id: 'west', w: 5, base: 13, pts: [[-985, 500], [-900, 610], [-770, 690], [-600, 742], [g0, SEA.gap.z]] }, { id: 'east', w: 5, base: 13, pts: [[g1, SEA.gap.z], [-60, 792], [140, 822], [310, 834], [452, 836]] }];
export const LIGHTS = { west: { x: g0, z: SEA.gap.z, col: 'red' }, east: { x: g1, z: SEA.gap.z, col: 'green' }, tower: { x: 548, z: 846, h: 34 } }; // entering from the sea: red to port (west side), green to starboard
// ---- the old harbour, west to east. Quay walls at BASIN2.z, a mole with a kink shelters it, the way in is between its head and the cruise quay
export const OLD = { mole: { w: 7, pts: [[484, -22], [484, 72], [588, 72]] }, // walkway y 1
  tower: { x: 484, z: 66, r: 4, h: 33 }, //              harbour master and traffic control at the bend of the mole
  pilot: { x0: 398, x1: 424, z0: -46, z1: -34 }, //      pilot station and tug crews
  market: { x0: 496, x1: 556, z0: -50, z1: -36 }, //     fish market, open to the quay on the south
  fishing: { x0: 494, x1: 560, z: -22 }, //              fishing boats lie alongside here, bow west
  crane: { x: 470, z: -35 }, //                          the old steam crane, a monument
  yard: { shed: { x0: 606, x1: 628, z0: -51, z1: -38 }, slip: { x: 617, z0: -38, z1: 6, w: 8 } }, // small boatyard with its slipway
  prom: { z: -53, x0: 430, x1: 940 } }; //               promenade between the quay houses and Coast Road
export const CRUISE_HALL = { x0: 690, x1: 880, z0: -44, z1: -15, h: 13 };
export const FERRY = { x0: 946, x1: 984, z0: -44, z1: -16 }; // ferry landing: waiting room, ticket kiosk, bus stop
export const SILOS = { x0: -514, x1: -462, z0: -66, z1: -30 }, TANKS = { x0: -640, x1: -476, z0: -226, z1: -128 };
export const BEACH = { x0: 1210, x1: 1500, z: -118 };
export const MARINA = { x0: 1122, x1: 1218, z0: -30, z1: 62, piers: [1138, 1164, 1190] }; // floating piers running south, berths on both sides
// walks for people outside the fence: polylines on height 0 (promenade, quay of the old harbour, mole)
export const WALKS = { quay: [[402, -25], [480, -25], [563, -25], [602, -25]], mole: [[484, -25], [484, 60], [500, 72], [584, 72]], prom: [[424, -53.5], [560, -53.5], [636, -53.5], [780, -53.5], [936, -53.5]], houses: [[424, -70.5], [560, -70.5], [700, -70.5], [936, -70.5]] };
