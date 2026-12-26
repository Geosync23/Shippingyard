// TOOLS FOR THE PLANS OF THE SHOPS. Plain data, no three.js. World coordinates in metres; heights are above the floor of the storey.
// A shelf stands at x, z (middle of its footprint) and faces ry: ry = 0 looks south (+z), PI north, PI/2 east (+x), -PI/2 west, as with people.
// Its slots are local: x along the front (-w/2 to w/2), z from the back edge (0) to the front (d), y above the floor; rx = tilt towards the customer; form 'row' | 'pile' | 'tray' | 'hang'.
import { DOORS, DOORS_C, HOUSE as BUILDING } from '../fronts.js'; import { groundPlan } from '../homes.js';
export const PI = Math.PI, S = 0, N = PI, E = PI / 2, W = -PI / 2;
export const r3 = v => Math.round(v * 1000) / 1000;
// local (x along the front, z forward from the middle of the footprint) to the world
export const out = (s, lx, lz) => ({ x: r3(s.x + lx * Math.cos(s.ry) + lz * Math.sin(s.ry)), z: r3(s.z - lx * Math.sin(s.ry) + lz * Math.cos(s.ry)) });
export const turn = a => a > PI ? a - 2 * PI : a <= -PI ? a + 2 * PI : a;
export class Plan {
  constructor(id, b, o = {}) { Object.assign(this, { id, b, rooms: [], walls: [], doors: [], things: [], shelves: [], tills: [], posts: [], stock: [], dock: null, ...o }); this.n = {}; for (const d of [...DOORS, ...DOORS_C]) if (d.b == b && ['shop', 'goods', 'dock', 'yard'].includes(d.to) && !(o.f1 && d.y > 1)) this.doors.push({ id: d.to + (this.n['door' + d.to] = (this.n['door' + d.to] || 0) + 1), to: d.to == 'shop' ? 'street' : 'yard', k: d.to, x: (d.x + d.ix) / 2, z: (d.z + d.iz) / 2, ry: d.ry, w: d.w, f: 0, out: [d.x, d.z], in: [d.ix, d.iz], front: d.id }); }
  key(k) { return k + (this.n[k] = (this.n[k] || 0) + 1); }
  room(id, kind, x0, z0, x1, z1, o) { this.rooms.push({ id, kind, x0, z0, x1, z1, f: 0, ...o }); return this; }
  wall(x0, z0, x1, z1, o) { this.walls.push({ x0, z0, x1, z1, f: 0, h: 3.4, d: .16, ...o }); return this; }
  door(id, x, z, ry, o) { this.doors.push({ id, x, z, ry, w: 1, f: 0, ...o }); return this; }
  // use: where a person stands (world), solid things block the way
  thing(k, x, z, ry, w, d, h, o) { const t = { id: this.key(k), k, x, z, ry, y: 0, w, d, h, f: 0, solid: true, ...o }; if (!t.use && t.solid && !t.y) t.use = [{ ...out(t, 0, d / 2 + .5), ry: turn(ry + PI) }]; this.things.push(t); return t; }
  // levels: heights of the boards; gaps: free height above each board; parts: how many places side by side on a board; depths: how deep each board is (they start at the back)
  shelf(k, dept, x, z, ry, w, d, h, levels, o = {}) { const s = { id: o.id || this.key(k), k, dept, x, y: 0, z, ry, w, d, h, f: 0, slots: [], ...o }, m = .02, n = o.parts || 2;
    levels.forEach((y, l) => { const gap = o.gaps ? o.gaps[l] : (levels[l + 1] ?? h) - y - .05, np = Array.isArray(n) ? n[l] : n, dd = Array.isArray(o.depths) ? o.depths[l] : d - .04, W1 = (w - m * 2) / np; for (let i = 0; i < np; i++) s.slots.push({ i: s.slots.length, x: r3(-w / 2 + m + W1 * (i + .5)), y, z: r3(o.step ? .03 + (levels.length - 1 - l) * o.step : .02), w: r3(W1 - .015), d: r3(dd), h: r3(gap), l, rx: o.rx || 0, form: o.form || 'row' }); }); this.shelves.push(s); return s; }
  // where somebody stands in front of a shelf
  front(s, off = .5, lx = 0) { return { ...out(s, lx, s.d / 2 + off), ry: turn(s.ry + PI) }; }
}
// one double gondola along z: bays on both sides, an end display at each end. west, east: departments bay by bay from the north, the last one for all that follow
export function gondola(P, x, z1, bays, west, east, north, south, no) {
  const bw = 1.2, d = .52, L = [.12, .5, .86, 1.2, 1.54], o = { gaps: [.35, .33, .31, .31, .3], parts: 2, depths: [.5, .46, .42, .38, .34] }, z0 = z1 - bw * bays;
  for (let i = 0; i < bays; i++) { const z = r3(z0 + bw * (i + .5)); P.shelf('gondola', west[Math.min(i, west.length - 1)], x - .27, z, W, bw, d, 1.86, L, { id: `g${no}w${i}`, aisle: no, ...o }); P.shelf('gondola', east[Math.min(i, east.length - 1)], x + .27, z, E, bw, d, 1.86, L, { id: `g${no}e${i}`, aisle: no + 1, ...o }); }
  const e = { gaps: [.42, .42, .5], parts: 1, depths: [.44, .4, .36] }; P.shelf('end', north, x, r3(z0 - .25), N, 1, .46, 1.6, [.12, .56, 1], { id: `e${no}n`, ...e }); P.shelf('end', south, x, r3(z1 + .25), S, 1, .46, 1.6, [.12, .56, 1], { id: `e${no}s`, ...e });
}
// upright fridge
export const COLD = { gaps: [.36, .33, .3, .28, .3], parts: 3, depths: [.65, .5, .46, .42, .38] }, CL = [.25, .65, 1.02, 1.36, 1.68];
// ---- small shops of Main Street, about 15 x 16 m with a strip for the stairs. Own frame: u from the west inner wall, v from the street wall inwards. dir: 'st' faces the street, 'in' faces the back, 'e', 'w'
export class Small extends Plan {
  constructor(id, b, o) { const B = BUILDING[b], g = groundPlan(b), R = g.shop[0], north = B.front == 's'; super(id, b, { x0: Math.min(...g.shop.map(r => r.x0)), z0: R.z0, x1: Math.max(...g.shop.map(r => r.x1)), z1: R.z1, f: 0, h: B.fl[0] - .2, strip: g.strip, small: true, ...o }); this.R = R; this.north = north; this.U = R.x1 - R.x0; this.V = R.z1 - R.z0; const s = g.strip; this.enter = this.exit = 'shop1'; this.solid = []; if (!s) return; const xi = s.x0 > R.x0 ? s.x0 : s.x1; this.wall(xi, s.z0, xi, s.z1, { h: this.h }); const ze = north ? s.z0 : s.z1; this.wall(s.x0, ze, s.x1, ze, { h: this.h }); this.solid = [s]; }
  X(u) { return r3(this.R.x0 + u); } Z(v) { return r3(this.north ? this.R.z1 - v : this.R.z0 + v); }
  dir(d) { return typeof d == 'number' ? d : d == 'e' ? E : d == 'w' ? W : (d == 'st') == this.north ? S : N; }
  sh(k, dept, u, v, d, w, dp, h, levels, o) { return this.shelf(k, dept, this.X(u), this.Z(v), this.dir(d), w, dp, h, levels, o); }
  th(k, u, v, d, w, dp, h, o) { const q = { ...o }; if (q.at) { q.use = q.at.map(([a, b, r, m]) => ({ x: this.X(a), z: this.Z(b), ry: this.dir(r), ...m })); delete q.at; } return this.thing(k, this.X(u), this.Z(v), this.dir(d), w, dp, h, q); }
  post(id, u, v, d) { this.posts.push({ id, x: this.X(u), z: this.Z(v), ry: this.dir(d) }); }
  // the back room: wall at v = a with a swing door at u = du, racks, table, lockers. mid: u from .. to of the racks along that wall
  back(a, du, u0, u1, o = {}) { const zw = this.Z(a), R = this.R, n = Math.max(1, Math.floor((u1 - u0) / 1.7)); this.room('hall', 'shop', R.x0 + .2, Math.min(this.Z(.3), zw), R.x1 - .2, Math.max(this.Z(.3), zw)).room('store', 'stock', this.x0 + .3, Math.min(zw, this.Z(this.V - .3)), this.x1 - .3, Math.max(zw, this.Z(this.V - .3))); if (!o.open) this.wall(R.x0 + .1, zw, R.x1 - .1, zw, { h: this.h }); this.door('swing', this.X(du), zw, this.dir('st'), { w: 1.2, swing: true, a: 'hall', b: 'store' });
    for (let i = 0; i < n; i++) for (let l = 0; l < 3; l++) { const u = u0 + 1.7 * (i + .5); this.stock.push({ id: `r${i}${l}`, k: 'rack', x: this.X(u), z: this.Z(a + .5), y: .15 + l * .8, w: 1.6, d: .7, h: .7, use: { x: this.X(u), z: this.Z(a + 1.45), ry: this.dir('in') + (this.dir('in') > 1 ? -PI : PI) }, cap: 8 }); }
    for (const q of this.stock) q.use.ry = this.dir('in') == N ? S : N; const [tu, tv] = o.table || [this.U / 2, this.V - 1.5]; this.th('restable', tu, tv, 'st', 1, .7, .75, { at: [[tu - .85, tv, 'e', { pose: 'sit', seat: .46 }], [tu + .85, tv, 'w', { pose: 'sit', seat: .46 }]] }); const [lu, lv, ld] = o.lockers || [tu + 2.6, this.V - .6, 'st']; this.th('lockers', lu, lv, ld, 1.4, .45, 1.9); if (o.cleaning) this.th('cleaning', ...o.cleaning, .7, .5, 1.8); this.drop = (o.drop || []).map(([u, v]) => [this.X(u), this.Z(v)]); return this; }
  // a counter with a till: the shopkeeper stands behind it. d = where it faces (the customer's side)
  desk(u, v, d, w = 2, o = {}) { const ry = this.dir(d), x = this.X(u), z = this.Z(v), q = { x, z, ry }, a = out(q, 0, .95), b = out(q, 0, -.8), t = { id: `t${this.tills.length + 1}`, k: 'desk', x, z, ry, w, d: .7, seat: { ...b, ry }, pay: { ...a, ry: turn(ry + PI) }, queue: [0, 1, 2].map(i => ({ ...out(q, .3 * (i ? 1 : 0), 1.6 + i * .6), ry: turn(ry + PI) })), ...o }; this.tills.push(t); return t; }
  // shelves along a wall, n bays of width w from (u, v) on, stepping by (du, dv)
  row(n, k, dept, u, v, du, dv, d, w, dp, h, levels, o = {}) { const D = Array.isArray(dept) ? dept : [dept]; for (let i = 0; i < n; i++) this.sh(k, D[Math.min(D.length - 1, Math.floor(i * D.length / n))], u + du * i, v + dv * i, d, w, dp, h, levels, o); }
}
// five boards of a wall shelf, a low double shelf, a display table
export const WALLS = { L: [.15, .55, .92, 1.28, 1.62], o: { gaps: [.38, .35, .34, .32, .34], parts: 2 } }, LOW = { L: [.12, .5, .88], o: { gaps: [.35, .35, .5], parts: 2 } }, TABLE = { L: [.75], o: { gaps: [.45], parts: 3 } };
