// EVERY PARCEL ONE BY ONE: bodies as arrays, records as objects. Also the packer that decides where the next box of a wall goes.
import { hash } from '../rng.js'; import { PACKAGING, LOOK } from '../../goods/packaging.js'; import { ADDRESS, REGIONS, farAddress } from '../../shared/addressbook.js';
export const MAX = 12288;
// check digit: digits weighted 3, 1, 3, 1 .. mod 10
export const check = s => { let n = 0; for (let i = 0; i < s.length; i++) n += +s[i] * (i % 2 ? 1 : 3); return n % 10; };
const SHARE = PACKAGING.reduce((a, p) => { a.t += p.share; a.c.push(a.t); return a; }, { t: 0, c: [] });
export class Parcels {
  constructor(core, sim, frames) { this.core = core; this.sim = sim; this.frames = frames; this.MAX = MAX; this.n = 0; this.count = 0; this.free = []; this.P = new Array(MAX).fill(null); const f = (v = 0) => new Float32Array(MAX).fill(v);
    this.alive = new Uint8Array(MAX); this.x = f(); this.y = f(); this.z = f(); this.ry = f(); this.rz = f(); this.rx = f(); this.px = f(); this.py = f(); this.pz = f(); this.pry = f(); this.prz = f(); this.prx = f(); this.l = f(); this.w = f(); this.h = f(); this.look = new Uint8Array(MAX); this.seed = new Uint32Array(MAX); this.ver = new Uint32Array(MAX); this.version = 0; this.moving = new Uint8Array(MAX); this.frame = new Int16Array(MAX).fill(-1); this.hand = new Int16Array(MAX).fill(-1);
    // on a belt: line index, metres along it, sideways, turned against the belt, speed, height above the belt that is still settling, half length along the belt
    this.line = new Int16Array(MAX).fill(-1); this.s = f(); this.lat = f(); this.lane = new Int8Array(MAX); this.ang = f(); this.lv = f(); this.dy = f(); this.hl = f(); this.rem = f();
    this.serial = 48210000 + hash(core.seed, 3) % 900000; this.made = 0; this.gone = 0; this.byNo = new Map(); this.done = []; this.mv = []; }
  // o: {l, w, h, look, kg, kind, ...}
  make(o) { const i = this.free.length ? this.free.pop() : this.n < MAX ? this.n++ : -1; if (i < 0) return null; let d = String(this.serial += 1 + hash(this.serial) % 7); d += String(hash(this.serial, 9) % 10); d += check(d); const no = `P7 ${d.slice(0, 4)} ${d.slice(4, 8)} ${d.slice(8)}`;
    this.alive[i] = 1; this.count++; this.made++; this.l[i] = o.l; this.w[i] = o.w; this.h[i] = o.h; this.look[i] = o.look; this.seed[i] = hash(this.serial, 4); this.frame[i] = -1; this.hand[i] = -1; this.line[i] = -1; this.moving[i] = 0; this.rz[i] = this.rx[i] = this.prz[i] = this.prx[i] = 0; this.touch(i);
    const { l, w, h, look, ...r } = o; const p = { dims: [l, w, h, look], i, no, id: i, kind: 'parcel', kg: 1, service: 'S', zone: 0, to: null, from: null, route: -1, stop: 0, shelf: 0, dest: null, label: '', lines: null, text: '', state: '', place: '', scan: null, laps: 0, kids: null, parent: null, hist: [], flags: 0, ...r }; this.P[i] = p; this.byNo.set(no, p); return p; }
  // it leaves the arrays; the record stays findable for a while
  drop(p, keep) { const i = p.i; if (this.P[i] != p) return; this.alive[i] = 0; this.P[i] = null; this.count--; this.gone++; this.free.push(i); this.touch(i); p.i = -1; p.gone = true; this.core.emit('parcel.gone', p); if (keep) { this.done.push(p); if (this.done.length > 3000) for (const q of this.done.splice(0, 500)) this.byNo.delete(q.no); } else this.byNo.delete(p.no); }
  touch(i) { this.ver[i] = ++this.version; }
  find(no) { return this.byNo.get(no) || null; }
  note(p, code, text, who, place) { const e = { clock: this.core.clock, code, text, place: place || p.place }; if (who != null) { e.who = who; e.name = this.sim.people.P[who]?.name; } p.hist.push(e); if (p.hist.length > 40) p.hist.splice(1, 1); }
  scan(p, code, place, who, text) { p.scan = { code, place, clock: this.core.clock }; this.note(p, code, text || place, who, place); }
  // put it down for good: frame is an index in frames or -1
  set(i, x, y, z, ry = 0, frame = -1) { this.x[i] = this.px[i] = x; this.y[i] = this.py[i] = y; this.z[i] = this.pz[i] = z; this.ry[i] = this.pry[i] = ry; this.rz[i] = this.rx[i] = this.prz[i] = this.prx[i] = 0; this.frame[i] = frame; this.moving[i] = 0; this.hand[i] = -1; this.line[i] = -1; this.touch(i); }
  // world coordinates, whatever frame it is in
  toWorld(i) { const f = this.frame[i] < 0 ? null : this.frames[this.frame[i]]; if (f) { const c = Math.cos(f.ry), s = Math.sin(f.ry), x = this.x[i], z = this.z[i]; this.x[i] = this.px[i] = f.x + x * c + z * s; this.z[i] = this.pz[i] = f.z - x * s + z * c; this.y[i] = this.py[i] = (f.y || 0) + this.y[i]; this.ry[i] = this.pry[i] = this.ry[i] + f.ry; } this.frame[i] = -1; this.touch(i); }
  world(i, o) { const f = this.frame[i] < 0 ? null : this.frames[this.frame[i]]; if (!f) { o.x = this.x[i]; o.y = this.y[i]; o.z = this.z[i]; return o; } const c = Math.cos(f.ry), s = Math.sin(f.ry); o.x = f.x + this.x[i] * c + this.z[i] * s; o.z = f.z - this.x[i] * s + this.z[i] * c; o.y = (f.y || 0) + this.y[i]; return o; }
}
// ---- what a parcel is like. type: 'any' from anywhere, or a cargo (what a sea container brought)
export function shape(sim, R, cargo, o) { const g = sim.goods?.parcel ? sim.goods.parcel(R, cargo || null, o) : null; let l, w, h, look, kg, r = {};
  if (g) { [l, w, h] = g.size.map(v => v / 100); look = g.look; kg = g.kg; r = { lines: g.lines, text: g.text, value: g.value, marks: g.marks }; } else { let q = R.next() * SHARE.t, k = 0; while (SHARE.c[k] < q) k++; const p = PACKAGING[k], f = R.range(.85, 1.25); [l, w, h] = p.size.map(v => v * f); look = k; kg = Math.round(l * w * h * R.range(90, 260) * 10 + 2) / 10; r = { text: p.name, value: R.int(90) + 5 }; }
  if (l < w) [l, w] = [w, l]; l = Math.max(.12, l); w = Math.max(.08, w); h = Math.max(.02, h); const K = PACKAGING[look].kind, long = l > 1.05 || w > .8 || h > .8 || K == 'tube' && l > .7 || K == 'tyre' || kg > 32, small = !long && l < .42 && h < .16 && kg < 2.5;
  return { l, w, h, look, kg, kind: long ? 'long' : small ? 'small' : 'parcel', ...r }; }
// where it goes: local (a route and a stop) or one of the ten long roads
export function address(p, R, local, line) { if (local) { const a = ADDRESS[R.int(ADDRESS.length)]; p.to = a; p.route = a.route; p.stop = a.order; p.zone = a.zone; const sec = 1 + Math.min(3, Math.floor(a.order / 11)) + (a.order % 2 ? 4 : 0); p.shelf = sec * 1000 + a.order * 10; p.dest = 'van:' + a.route; } else { const k = line ?? R.int(REGIONS.length), a = farAddress(k, R.int(1e6)); p.to = a; p.route = -1; p.line = k; p.zone = a.zone; p.dest = 'line:' + k; }
  p.service = p.kind == 'long' || p.kg > 20 ? 'H' : R.chance(.18) ? 'E' : 'S'; p.label = p.route >= 0 ? `H1 | C${String((p.route >> 1) + 1).padStart(2, '0')} | R${String(p.route + 1).padStart(2, '0')} - ${p.shelf}` : `${REGIONS[p.line].code} | D${String(p.line + 25)} | ${p.zone}`; return p; }
// ---- a heap in a cage: height map of 10 cm cells, every new parcel goes to the lowest place that carries it. L along x, W along z
export class Heap {
  constructor(L, W, H) { this.L = L; this.W = W; this.H = H; this.nx = Math.round(L * 10); this.nz = Math.round(W * 10); this.top = new Float32Array(this.nx * this.nz); this.vol = 0; }
  next(l, w, h) { const { nx, nz, top } = this; let best = null; for (const turn of [0, 1]) { const a = Math.ceil((turn ? w : l) * 10 - .3), b = Math.ceil((turn ? l : w) * 10 - .3); if (a > nx || b > nz) continue; for (let z = 0; z + b <= nz; z++) for (let x = 0; x + a <= nx; x++) { let t = 0, sum = 0; for (let j = z; j < z + b; j++) for (let i = x; i < x + a; i++) { const q = top[j * nx + i]; if (q > t) t = q; sum += q; } if (t + h > this.H) continue; const s = t + (t - sum / (a * b)) * 1.5 + turn * .02; if (!best || s < best.s - 1e-4) best = { s, x, z, a, b, t, turn }; } } if (!best) return null; const { x, z, a, b, t, turn } = best; for (let j = z; j < z + b; j++) for (let i = x; i < x + a; i++) top[j * nx + i] = t + h + .004; this.vol += l * w * h; return { x: (x + a / 2) / nx * this.L - this.L / 2, z: (z + b / 2) / nz * this.W - this.W / 2, y: t, turn }; }
}
// ---- walls of boxes, built from the nose to the door. L = loading length, W = width, H = how high; next(l, w, h) -> {d (metres from the nose), z, y, turn}
export class Packer {
  constructor(L, W, H, o = {}) { this.L = L; this.W = W; this.H = H; this.n = Math.round(W / .1); this.top = new Float32Array(this.n); this.d = 0; this.wall = 0; this.count = 0; this.vol = 0; this.o = o; }
  clone() { const p = new Packer(this.L, this.W, this.H, this.o); p.top.set(this.top); p.d = this.d; p.wall = this.wall; return p; }
  next(l, w, h, commit = true) { const c = this.W / this.n; let turn = 0; if (l > this.W - .02) { [l, w] = [w, l]; turn = 1; } let best = null; for (let pass = 0; pass < 2 && !best; pass++) { const k = Math.max(1, Math.ceil((l + .01) / c - .05)); for (let a = 0; a + k <= this.n; a++) { let t = 0, lo = 9; for (let j = a; j < a + k; j++) { const q = this.top[j]; if (q > t) t = q; if (q < lo) lo = q; } if (t + h > this.H) continue; const score = t + (t - lo) * 1.6 + (a == 0 || a + k == this.n ? -.03 : 0) + (this.wall && w > this.wall + .12 ? .3 : 0); if (!best || score < best.score - 1e-4) best = { score, a, k, t }; } if (!best) { if (!commit) return { d: this.d + this.wall + w / 2, z: 0, y: 0, turn, nw: 1 }; this.d += this.wall + .02; this.wall = 0; this.top.fill(0); } }
    if (!best) return null; const r = { d: this.d + w / 2, z: -this.W / 2 + (best.a + best.k / 2) * c, y: best.t, turn, w, wall: this.d }; if (this.d + w > this.L) return null; if (commit) { for (let j = best.a; j < best.a + best.k; j++) this.top[j] = best.t + h + .004; if (w > this.wall) this.wall = w; this.count++; this.vol += l * w * h; } return r; }
  get front() { return this.d + this.wall; } get full() { return this.d + this.wall > this.L - .5; }
}
