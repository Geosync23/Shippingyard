// EGGS LAST, the rules: things on a belt, bags of 4 x 5 cells. What stands on something presses on it; too much and it breaks. No page, no three.js: runs in node.
// Without the theme: falling blocks with weight. Every block says how much it can carry, only the first three of the row can be taken, and two can wait at the side.
export const W = 4, H = 5, MAXKG = 7, SIDE = 2;
const cl = (v, a, b) => Math.max(a, Math.min(b, v));
// how much a thing can carry on its back, in kilos
const F = { tin: 14, sardine: 14, carton: 2.2, jar: 6, bottle: 1.2, bag: 2.5, gable: 2, chocbar: 3, pralines: .8, egg: .25, tub: 1.2 };
export function block(it, v = 0) { const [w, h] = it.size, d = it.dept, soft = /bread|pastry/.test(d) ? .35 : /fruit|veg/.test(d) ? it.kg > .8 ? 4 : .9 : /flowers/.test(d) ? .05 : /snacks/.test(d) ? .2 : /dairy|chilled/.test(d) ? 1 : /cheese|deli|fish/.test(d) ? 1.4 : null; const bear = /egg/i.test(it.name) ? .2 : /tin|sardine/.test(it.m?.f || '') ? 14 : soft ?? F[it.m?.f] ?? 3; return { id: it.id, v, name: it.name, w: cl(Math.round(w / 6.5), 1, 3), h: cl(Math.round(h / 7), 1, 3), kg: Math.max(.05, it.kg), bear, weak: bear < .5 ? 2 : bear < 1.3 ? 1 : 0, loose: /fruit|veg/.test(d) && it.price < 3 }; }
export class Bag { constructor() { this.L = []; this.kg = 0; this.broken = 0; }
  top(c, w) { let t = 0; for (const q of this.L) if (q.c < c + w && c < q.c + q.b.w) t = Math.max(t, q.y + q.b.h); return t; }
  can(b, c) { return c >= 0 && c + b.w <= W && this.top(c, b.w) + b.h <= H; }
  // puts b into column c. Returns what broke: [{b, load}]
  put(b, c) { if (!this.can(b, c)) return null; const q = { b, c, y: this.top(c, b.w), broke: false }; this.L.push(q); this.kg += b.kg; const out = []; const load = this.loads(); for (const p of this.L) if (!p.broke && load.get(p) > p.b.bear) { p.broke = true; this.broken++; out.push(p); } return out; }
  // weight on each thing: every thing hands its own weight and its load down to what it stands on, in equal parts
  loads() { const m = new Map(this.L.map(q => [q, 0])); for (const q of [...this.L].sort((a, b) => b.y - a.y)) { const S = this.L.filter(p => p != q && Math.abs(p.y + p.b.h - q.y) < 1e-6 && p.c < q.c + q.b.w && q.c < p.c + p.b.w); for (const p of S) m.set(p, m.get(p) + (m.get(q) + q.b.kg) / S.length); } return m; }
  // what would happen: number of things broken
  test(b, c) { if (!this.can(b, c)) return -1; const q = { b, c, y: this.top(c, b.w), broke: false }; this.L.push(q); const load = this.loads(); let n = 0; for (const p of this.L) if (!p.broke && load.get(p) > p.b.bear) n++; this.L.pop(); return n; }
  get full() { return this.kg > MAXKG; } }
// one customer: the things in the order in which they lie on the belt
export class Serve { constructor(blocks, patience) { this.belt = [...blocks]; this.n = blocks.length; this.side = []; this.bags = [new Bag(), new Bag()]; this.extra = 0; this.t = 0; this.patience = patience ?? 14 + blocks.length * 3; this.broken = 0; this.torn = 0; this.packed = 0; }
  // from: {belt: 0..2} or {side: i}
  see(from) { return from.belt != null ? from.belt < 3 ? this.belt[from.belt] : null : this.side[from.side]; }
  pull(from) { return from.belt != null ? this.belt.splice(from.belt, 1)[0] : this.side.splice(from.side, 1)[0]; }
  toBag(from, k, c) { const b = this.see(from), B = this.bags[k]; if (!b || !B || !B.can(b, c)) return null; this.pull(from); const was = B.full, out = B.put(b, c); this.broken += out.length; this.packed++; if (B.full && !was) this.torn++; return { broke: out, over: B.full && !was }; }
  toSide(from) { if (from.side != null || this.side.length >= SIDE || !this.see(from)) return false; this.side.push(this.pull(from)); return true; }
  newBag() { if (this.bags.length >= 4) return false; this.bags.push(new Bag()); this.extra++; this.t += 2; return true; }
  // four bags, and nothing that can be reached fits into any of them, nor would it help to put one aside: the customer takes it in the hand
  get stuck() { if (this.bags.length < 4 || this.done || this.side.length < SIDE && this.belt.length > 3) return false; for (const b of [...this.belt.slice(0, 3), ...this.side]) for (const B of this.bags) for (let c = 0; c < W; c++) if (B.can(b, c)) return false; return true; }
  inHand() { const b = this.pull(this.side.length ? { side: 0 } : { belt: 0 }); this.packed += .5; this.hands = (this.hands || 0) + 1; return b; }
  get done() { return !this.belt.length && !this.side.length; }
  get mood() { return cl(1 - Math.max(0, this.t - this.patience * .45) / (this.patience * .9), 0, 1); }
  score() { return cl(1 - .26 * this.broken - .22 * this.torn - .1 * this.extra - .5 * (1 - this.mood) - (this.n - this.packed) / this.n, 0, 1); } }
// a careful player: heavy and strong first, low places first. skill 0..1: how often it looks properly
export function advise(S, skill = 1, R = Math.random) { const O = []; for (let i = 0; i < 3 && i < S.belt.length; i++) O.push({ belt: i }); S.side.forEach((_, i) => O.push({ side: i })); let best = null, bs = 1e9; for (const f of O) { const b = S.see(f); S.bags.forEach((B, k) => { for (let c = 0; c < W; c++) { const n = B.test(b, c); if (n < 0) continue; const y = B.top(c, b.w), over = B.kg + b.kg > MAXKG, s = n * 60 + (over ? 45 : 0) + y * 3 + b.weak * 9 - b.kg * 5 - Math.min(b.bear, 6) * .8 + (R() < skill ? 0 : R() * 60) + (f.side != null ? -2 : 0); if (s < bs) { bs = s; best = { from: f, bag: k, c, bad: n, over }; } } }); } if (!best || best.bad || best.over) { const i = [0, 1, 2].find(i => S.belt[i] && (S.belt[i].weak || !best)); if (i != null && S.side.length < SIDE && S.belt.length > 1 && R() < skill) return { from: { belt: i }, side: true }; if (S.bags.length < 4 && R() < skill) return { bagNew: true }; } return best || (S.bags.length < 4 ? { bagNew: true } : null); }
