// DOGS AND CHILDREN OF THE STREET: dogs that live in some of the homes and come to the door when it rings, dogs that visitors tie up outside a shop, children who walk beside a visitor. Owner: roads
// {id, name, col (0..4), size, home (id or null), o (person it goes with, or null), x, y, z, ry, px, py, pz, pry, pose: 'lie'|'sit'|'stand'|'walk'|'jump', t (since the pose began), b, f (house and floor it is in, else null)}
import { hash, hash01 } from '../rng.js'; import { HOMES, BUILDING, floorY } from '../../shared/townplan.js'; import { homePlan } from '../../shared/town/homes.js';
const NAMES = ['Biscuit', 'Captain', 'Pickle', 'Mrs Brown', 'Anchor', 'Dumpling', 'Otto', 'Waffle', 'Sergeant', 'Bean', 'Noodle', 'Professor', 'Fig', 'Marbles', 'Tuba'];
export class Dogs {
  constructor(sim, town) { this.sim = sim; this.town = town; this.list = []; this.kids = []; this.awake = new Set(); this.n = 0; }
  start() { for (const h of HOMES) if (hash01(h.i, 417) < .2) { const d = this.make({ home: h.id }); d.b = h.b; d.f = h.floor; } this.sim.core.add(() => this.step()); }
  make(o) { const k = hash(this.n, 33), d = { id: this.n++, name: NAMES[k % NAMES.length], col: (k >>> 5) % 5, size: .58 + (k >>> 9) % 42 / 100, home: null, o: null, x: 0, y: 0, z: 0, ry: 0, px: 0, py: 0, pz: 0, pry: 0, pose: 'lie', t: 0, b: null, f: 0, tied: null, way: null, ...o }; this.list.push(d); return d; }
  of(home) { return this.list.find(d => d.home == home) || null; }
  // its place at home: behind the door of the flat, a little aside. Worked out when it is needed for the first time
  basket(d) { return d.bed ||= (() => { const D = homePlan(d.home).door, dx = D.in.x - D.out.x, dz = D.in.z - D.out.z, l = Math.hypot(dx, dz) || 1; return { x: D.in.x + dx / l * .55, z: D.in.z + dz / l * .55, y: floorY(BUILDING[d.b], d.f), ry: Math.atan2(-dx, -dz), out: { x: D.out.x + dx / l * .25, z: D.out.z + dz / l * .25 } }; })(); }
  put(d, x, y, z, ry) { d.x = d.px = x; d.y = d.py = y; d.z = d.pz = z; d.ry = d.pry = ry; }
  set(d, pose) { if (d.pose != pose) { d.pose = pose; d.t = 0; } this.awake.add(d); }
  // the bell of its home has rung: it comes to the door; bed(d) sends it back
  come(d) { const q = this.basket(d); if (!d.home || d.o) return d; if (!d.x) this.put(d, q.x, q.y, q.z, q.ry); d.way = q.out; this.set(d, 'walk'); return d; }
  bed(d) { const q = this.basket(d); d.way = q; this.set(d, 'walk'); }
  // one that goes with somebody: beside them on the lead; tie() at a place outside a shop, untie() when they come out
  lead(p) { const A = this.sim.people.A, i = p.i, d = this.make({ o: p }); this.put(d, A.x[i] - .6, A.y[i], A.z[i] + .5, 0); this.set(d, 'walk'); return d; }
  tie(d, x, z, ry) { d.tied = { x, z, ry }; d.way = d.tied; this.set(d, 'walk'); } untie(d) { d.tied = d.way = null; this.set(d, 'walk'); }
  gone(d) { const i = this.list.indexOf(d); if (i >= 0) this.list.splice(i, 1); this.awake.delete(d); }
  // a child beside p. It takes the same doors: hide(k) while they are inside
  child(p) { const P = this.sim.people, A = P.A, k = P.make({ role: 'visitor', x: A.x[p.i] + .6, z: A.z[p.i], y: A.y[p.i], grid: 'town' }); if (!k) return null; A.acc[k.i] = A.acc[k.i] & ~(8192 | 128) | 1024; A.bare[k.i] = 1; k.mine = p.mine; P.say(k, 'Holds a hand'); const o = { p: k, o: p }; this.kids.push(o); return o; }
  noChild(o) { const i = this.kids.indexOf(o); if (i >= 0) this.kids.splice(i, 1); if (!o.p.gone) this.sim.people.drop(o.p); }
  step() { const P = this.sim.people, A = P.A;
    for (const d of this.awake) { d.px = d.x; d.py = d.y; d.pz = d.z; d.pry = d.ry; d.t += .1; let g = d.way, v = 1.7; if (!g && d.o && !d.tied) { if (d.o.gone) { this.gone(d); continue; } const i = d.o.i, r = A.ry[i], sd = d.home && Math.abs(A.z[i] + 510) < 11 && Math.abs(Math.sin(r)) > .5 ? ((A.z[i] + 510) * Math.sin(r) > 0 ? 1 : -1) : 1; /* on the side of the kerb, not through the flower boxes */ if (A.alive[i] != 1) { d.pose = 'stand'; continue; } g = { x: A.x[i] - Math.sin(r) * .35 + Math.cos(r) * .62 * sd, z: A.z[i] - Math.cos(r) * .35 - Math.sin(r) * .62 * sd }; d.y = A.y[i]; v = Math.max(1.5, A.speed[i] * 1.35); }
      if (g) { const dx = g.x - d.x, dz = g.z - d.z, l = Math.hypot(dx, dz), s = v * .1; if (l > s + .05) { d.x += dx / l * s; d.z += dz / l * s; let e = Math.atan2(dx, dz) - d.ry; e -= Math.round(e / 6.2832) * 6.2832; d.ry += e * .4; if (d.pose != 'walk') { d.pose = 'walk'; d.t = 0; } } else { if (d.way) { d.x = g.x; d.z = g.z; if (g.ry != null) d.ry = g.ry; const home = d.home && g == d.bed; d.way = null; d.pose = home ? 'lie' : d.tied ? 'sit' : 'stand'; d.t = 0; } else if (d.pose == 'walk') { d.pose = 'stand'; d.t = 0; } } }
      if (!d.way && !(d.o && !d.tied) && d.t > 3 && d.pose != 'jump') { d.px = d.x; d.pz = d.z; d.pry = d.ry; this.awake.delete(d); } }
    for (const o of this.kids) { const i = o.p.i, j = o.o.i; if (o.o.gone) { this.noChild(o); break; } A.alive[i] = A.alive[j]; if (A.alive[j] != 1) continue; const r = A.ry[j], X = A.x[j] - Math.cos(r) * .52 - Math.sin(r) * .12, Z = A.z[j] + Math.sin(r) * .52 - Math.cos(r) * .12, dx = X - A.x[i], dz = Z - A.z[i], l = Math.hypot(dx, dz); if (l > 6) { A.x[i] = A.px[i] = X; A.z[i] = A.pz[i] = Z; } const s = Math.min(l, Math.max(1.2, A.speed[j] * 1.3) * .1); if (l > .02) { A.x[i] += dx / l * s; A.z[i] += dz / l * s; } A.y[i] = A.y[j]; A.ry[i] = r; A.speed[i] = s * 10 > .3 ? s * 10 : 0; A.pose[i] = A.speed[i] ? 1 : 0; } }
  report() { return { dogs: this.list.length, out: this.list.filter(d => d.o).length, children: this.kids.length }; }
}
export const dogs = (sim, town) => new Dogs(sim, town);
