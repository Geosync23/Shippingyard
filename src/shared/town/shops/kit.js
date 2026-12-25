// TOOLS FOR THE PLANS OF THE SHOPS. Plain data, no three.js. World coordinates in metres; heights are above the floor of the storey.
// A shelf stands at x, z (middle of its footprint) and faces ry: ry = 0 looks south (+z), PI north, PI/2 east (+x), -PI/2 west, as with people.
// Its slots are local: x along the front (-w/2 to w/2), z from the back edge (0) to the front (d), y above the floor; rx = tilt towards the customer; form 'row' | 'pile' | 'tray' | 'hang'.
import { DOORS } from '../fronts.js';
export const PI = Math.PI, S = 0, N = PI, E = PI / 2, W = -PI / 2;
export const r3 = v => Math.round(v * 1000) / 1000;
// local (x along the front, z forward from the middle of the footprint) to the world
export const out = (s, lx, lz) => ({ x: r3(s.x + lx * Math.cos(s.ry) + lz * Math.sin(s.ry)), z: r3(s.z - lx * Math.sin(s.ry) + lz * Math.cos(s.ry)) });
export const turn = a => a > PI ? a - 2 * PI : a <= -PI ? a + 2 * PI : a;
export class Plan {
  constructor(id, b, o = {}) { Object.assign(this, { id, b, rooms: [], walls: [], doors: [], things: [], shelves: [], tills: [], posts: [], stock: [], dock: null, ...o }); this.n = {}; for (const d of DOORS) if (d.b == b && ['shop', 'goods', 'dock', 'yard'].includes(d.to) && !(o.f1 && d.y > 1)) this.doors.push({ id: d.to + (this.n['door' + d.to] = (this.n['door' + d.to] || 0) + 1), to: d.to == 'shop' ? 'street' : 'yard', k: d.to, x: (d.x + d.ix) / 2, z: (d.z + d.iz) / 2, ry: d.ry, w: d.w, f: 0, out: [d.x, d.z], in: [d.ix, d.iz], front: d.id }); }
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
