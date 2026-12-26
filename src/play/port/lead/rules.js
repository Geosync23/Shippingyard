// THE SHIFT LEADER: things go wrong all over the port, and there are three people to send. Rules without picture or port. Who, in which order, and properly or just so that it holds.
const cl = (v, a, b) => v < a ? a : v > b ? b : v;
// need: which hand; work: seconds for the right person; cost: points lost every second it waits or is worked on; grows: the cost doubles in so many seconds; last: after so many seconds it is lost (loss points)
export const KIND = {
  crane: { need: 'metal', work: 26, cost: 1, name: 'Crane stands still' }, reefer: { need: 'power', work: 16, cost: .25, last: 80, loss: 40, name: 'Cold box gets warm' },
  truck: { need: 'words', work: 9, cost: .5, grows: 30, name: 'Truck blocks the lane' }, captain: { need: 'words', work: 7, cost: .2, last: 65, loss: 25, name: 'A captain wants to talk' },
  lamp: { need: 'power', work: 12, cost: .3, grows: 70, name: 'Yard crane without power' }, hook: { need: 'metal', work: 13, cost: .55, name: 'Twistlock is stuck' },
};
export const PEOPLE = [ { id: 'edda', name: 'Edda', what: 'Mechanic', skill: { metal: 1, power: .5, words: .4 } }, { id: 'timo', name: 'Timo', what: 'Electrician', skill: { metal: .5, power: 1, words: .55 } }, { id: 'runa', name: 'Runa', what: 'Foreman', skill: { metal: .3, power: .3, words: 1 } } ];
export const DRIVE = 13; // metres a second, in the little yellow car
export class Shift {
  // o: {time, gap: [first, last] seconds between troubles, kinds, place(kind) -> {x, z, ref} or null, rng}
  constructor(o) { Object.assign(this, { o, t: 0, next: 2, list: [], old: [], id: 1, lost: 0, cost: 0, floor: 0, ev: [], over: false, backs: 0, gone: 0 }); this.people = PEOPLE.map((p, i) => ({ ...p, x: o.home[0] + i * 9, z: o.home[1], to: null, state: 'free', k: 0, need: 0 })); }
  emit(k, d) { this.ev.push({ k, ...d }); }
  add(kind, ref) { const p = ref || this.o.place(kind); if (!p) return null; const K = KIND[kind], q = { id: this.id++, kind, K, x: p.x, z: p.z, ref: p.ref, name: p.name || '', age: 0, state: 'open', by: null, again: !!p.again }; this.list.push(q); this.emit('trouble', { q }); return q; }
  rate(q) { return q.K.cost * (q.K.grows ? 1 + q.age / q.K.grows : 1); }
  secs(p, q, quick) { return q.K.work / p.skill[q.K.need] * (quick ? .5 : 1); } way(p, q) { return Math.hypot(p.x - q.x, p.z - q.z) / DRIVE; }
  send(p, q, quick) { if (p.away > 0) return false; if (q.state != 'open' && q.by != p || q.state == 'done') return false; if (p.to) { p.to.state = 'open'; p.to.by = null; } p.to = q; p.quick = !!quick; p.state = 'way'; p.k = 0; q.by = p; q.state = 'sent'; this.emit('sent', { p, q }); return true; }
  home(p) { if (p.to) { p.to.state = 'open'; p.to.by = null; p.to = null; } p.state = 'free'; }
  step(dt) { this.t += dt; const { o } = this; if (this.t < o.time && (this.next -= dt) <= 0) { const u = this.t / o.time, g = o.gap[0] + (o.gap[1] - o.gap[0]) * u; this.next = g * (.6 + o.rng() * .8); let k; for (let i = 0; i < 6 && !(k && this.add(k)); i++) { k = o.kinds[o.rng() * o.kinds.length | 0]; if (this.list.filter(q => q.kind == k).length > 1) k = null; } if (k) this.floor += KIND[k].cost * (KIND[k].work + 12); }
    if (o.dentist && !this.sat && this.t > o.time * .4) { const p = this.people.filter(p => !p.to)[0]; if (p) { this.sat = p; p.away = 24; this.emit('away', { p, q: {} }); } }
    for (const p of this.people) { if (p.away > 0 && (p.away -= dt) <= 0) this.emit('back', { p, q: {} }); const q = p.to; if (!q) continue; if (p.state == 'way') { const d = Math.hypot(q.x - p.x, q.z - p.z), s = DRIVE * dt; if (d <= s) { p.x = q.x; p.z = q.z; p.state = 'work'; p.need = this.secs(p, q, p.quick); p.k = 0; q.state = 'work'; this.emit('there', { p, q }); } else { p.x += (q.x - p.x) / d * s; p.z += (q.z - p.z) / d * s; } } else if ((p.k += dt / p.need) >= 1) { this.finish(q, p); } }
    for (const q of [...this.list]) { q.age += dt; const c = this.rate(q) * dt; this.cost += c; if (q.K.last && q.age > q.K.last && q.state != 'work') { this.lost++; this.cost += q.K.loss; if (q.by) { q.by.to = null; q.by.state = 'free'; } this.drop(q, 'lost'); this.emit('lost', { q }); } }
    for (const b of this.back ||= []) if (!b.done && (b.t -= dt) <= 0) { b.done = true; if (this.t < o.time) { this.backs++; this.add(b.q.kind, { x: b.q.x, z: b.q.z, ref: b.q.ref, name: b.q.name, again: true }); } } if (this.t >= o.time && !this.list.length || this.t > o.time + 22) this.over = true; const e = this.ev; this.ev = []; return e; }
  drop(q, how) { q.state = 'done'; q.how = how; this.list.splice(this.list.indexOf(q), 1); this.old.push(q); }
  finish(q, p) { this.gone++; if (p.quick && !q.again && this.o.rng() < .7 || p.quick && q.again && this.o.rng() < .8) (this.back ||= []).push({ q, t: 14 + this.o.rng() * 26 }); p.to = null; p.state = 'free'; p.k = 0; this.drop(q, 'fixed'); this.emit('fixed', { q, p, quick: p.quick }); }
  score() { return cl(1 - (this.cost / Math.max(1, this.floor) / this.o.par - 1) * 1.3, 0, 1); }
}
// AUTOMATIC LEADERS. skill 0..1: how often one looks up, how well one compares
export class Leader { constructor(s, skill = .8, rng = Math.random) { this.s = s; this.skill = skill; this.rng = rng; this.w = 1; }
  think() { const { s, skill: S } = this, free = s.people.filter(p => !p.to && !(p.away > 0)), L = s.list.filter(q => q.state == 'open'); if (!free.length || !L.length) return null; if (this.rng() > .35 + S) { return { p: free[this.rng() * free.length | 0], q: L[this.rng() * L.length | 0], quick: this.rng() < .5 }; } let b = null; for (const q of L) for (const p of free) { const T = s.way(p, q) + s.secs(p, q), mate = s.people.find(m => m != p && m.skill[q.K.need] == 1), soon = mate?.to ? (mate.state == 'work' ? mate.need * (1 - mate.k) : s.way(mate, mate.to) + s.secs(mate, mate.to)) + s.way(mate, q) + s.secs(mate, q) : 1e9; if (S > .6 && p.skill[q.K.need] < 1 && soon < T * .8) continue; const late = q.K.last && q.age + s.way(p, q) > q.K.last ? -99 : 0, hurry = q.K.last ? q.K.loss / Math.max(6, q.K.last - q.age - s.way(p, q)) : 0, v = (s.rate(q) + hurry) / T * 10 + late; if (!b || v > b.v) b = { p, q, v, quick: S > .6 && L.length > free.length + 1 && s.rate(q) > .7 }; } return b; }
  step(dt) { if ((this.w -= dt) > 0) return null; this.w = 1.2 + (1 - this.skill) * 3.5 * this.rng(); return this.think(); } }
