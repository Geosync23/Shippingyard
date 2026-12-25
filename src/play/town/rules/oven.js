// BEFORE DAWN, the rules: dough rises on the board, loaves brown in an oven that is hotter at the back. Nobody has a clock for it: one sees it.
// Without the theme: a dozen things ripen at different speeds and look the part. Each wants to be moved at its moment, and every look inside makes all of them slower.
export const KINDS = [{ k: 'loaf', name: 'Country loaf', id: 'bread', bake: 26, rise: 22 }, { k: 'roll', name: 'Rolls', id: 'bun', bake: 15, rise: 15 }, { k: 'stick', name: 'White stick', id: 'baguette', bake: 19, rise: 18 }, { k: 'sweet', name: 'Sweet plait', id: 'bun', bake: 21, rise: 26 }];
const cl = (v, a, b) => Math.max(a, Math.min(b, v));
// how good something is at ripeness r: 1 is right, .92 to 1.09 still perfect
export const good = r => r < .92 ? cl((r - .5) / .42, 0, 1) : r <= 1.09 ? 1 : cl(1 - (r - 1.09) / .3, 0, 1);
export class Oven {
  constructor(lv, R) { this.lv = lv; this.R = R; this.cols = lv.cols || 3; this.rows = lv.rows || 2; this.cell = Array(this.cols * this.rows).fill(null); this.board = Array(lv.board || 4).fill(null); this.heat = 1; this.door = 0; this.t = 0; this.id = 0; this.left = lv.n; this.out = []; this.next = 0; this.spot = R() < .5 ? 0 : this.cols - 1; }
  // the back row is hotter, one corner most of all: it differs from morning to morning
  hot(i) { const r = i / this.cols | 0, c = i % this.cols; return (r == 0 ? 1.18 : .92) + (c == this.spot && r == 0 ? .24 : 0) - (c != this.spot && c != 1 && r == this.rows - 1 ? .1 : 0); }
  step(dt) { this.t += dt; this.heat += ((this.door ? .55 : 1) - this.heat) * dt * (this.door ? .5 : .16); for (const q of this.board) if (q) q.rise += dt / q.kind.rise * q.wild; this.cell.forEach((q, i) => { if (q) q.brown += dt / q.kind.bake * this.hot(i) * this.heat; }); this.next -= dt; if (this.left && this.next <= 0) { const i = this.board.indexOf(null); if (i >= 0) { const K = KINDS.slice(0, this.lv.kinds || 2); this.board[i] = { n: ++this.id, kind: K[this.R() * K.length | 0], rise: .12 + this.R() * .2, brown: 0, wild: .85 + this.R() * .35 }; this.left--; this.next = this.lv.every * (.7 + .6 * this.R()); } } }
  see(p) { return p.board != null ? this.board[p.board] : this.cell[p.cell]; }
  // board -> oven, oven -> oven (another place), oven -> rack. Returns null or why not
  move(a, b) { const q = this.see(a); if (!q) return 'empty'; if (b.rack) { if (a.cell == null) return 'raw'; this.cell[a.cell] = null; q.score = .35 * good(q.rise) + .65 * good(q.brown); this.out.push(q); return null; } if (b.cell == null) return 'where'; const o = this.cell[b.cell]; if (o && a.cell == null) return 'taken'; if (a.cell != null) this.cell[a.cell] = o; else this.board[a.board] = null; this.cell[b.cell] = q; return null; }
  get done() { return !this.left && this.out.length == this.lv.n; }
  score() { let s = 0; for (const q of this.out) s += q.score; return s / this.lv.n; } }
// next thing to do for somebody who sees well (err = how far off the eye is). null = wait
export function advise(O, err = 0, R = Math.random) { const e = () => (R() - .5) * err; let best = null, bs = 0; O.cell.forEach((q, i) => { if (q && q.brown + e() > .97) { const s = 2 + q.brown; if (s > bs) { bs = s; best = { a: { cell: i }, b: { rack: 1 } }; } } }); if (best) return best; const F = O.cell.map((q, i) => q ? null : i).filter(i => i != null); if (F.length) O.board.forEach((q, i) => { if (q && q.rise + e() > .95 && q.rise > bs) { bs = q.rise; const f = F.sort((x, y) => O.hot(y) - O.hot(x)); best = { a: { board: i }, b: { cell: q.kind.bake > 20 ? f[0] : f[f.length - 1] } }; } }); return best; }
