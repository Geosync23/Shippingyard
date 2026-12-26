// THE TALLEST PILE, the rules: books on books. No page, no three.js: runs in node.
// Without the theme: drop at the right moment, and mind that not the last mistake counts but the sum of all of them: whatever lies above a book must have its middle above that book.
const cl = (v, a, b) => Math.max(a, Math.min(b, v));
export class Pile { constructor(lv, R) { this.lv = lv; this.R = R; this.L = []; this.t = 0; this.falls = 0; this.fell = 0; this.k = 0; this.dir = 1; this.next(); }
  // w, h in units of a big book: 1 wide. x: middle, the table is 0
  next() { const { R, lv } = this; this.b = { w: lv.small + R() * (1 - lv.small), h: .1 + R() * .11, n: this.k++, c: R(), x: 0 }; this.p = R() < .5 ? 0 : Math.PI; }
  get swing() { return Math.min(1, .62 + this.L.length * .02) * this.lv.wide; } get speed() { return this.lv.speed * (1 + this.L.length * .035); }
  at() { return Math.cos(this.p) * this.swing; } step(dt) { this.t += dt; this.p += dt * this.speed * (this.wind || 1); }
  height() { return this.L.reduce((a, b) => a + b.h, 0); }
  // how safe: 0 = about to fall .. 1. where: the lowest place that gives way
  check() { let m = 0, mx = 0, safe = 1, where = -1; for (let i = this.L.length - 1; i >= 0; i--) { const b = this.L[i], q = this.L[i - 1], a = b.w * b.h; mx += b.x * a; m += a; const c = mx / m, l = q ? Math.max(q.x - q.w / 2, b.x - b.w / 2) : b.x - b.w / 2, r = q ? Math.min(q.x + q.w / 2, b.x + b.w / 2) : b.x + b.w / 2, s = Math.min(c - l, r - c) / (b.w / 2); if (s < safe) safe = s; if (s < 0) where = i; } return { safe: cl(safe, 0, 1), where, lean: m ? mx / m : 0 }; }
  // -> {off, perfect, falls: [books], side}
  drop() { const b = this.b, q = this.L.at(-1); b.x = this.at(); const o = q ? b.x - q.x : b.x; b.off = Math.abs(o); if (q && b.off < .035) { b.x = q.x; b.off = 0; } this.L.push(b); const miss = q && Math.abs(o) > (q.w + b.w) / 2, c = this.check(); let out = []; if (miss) out = this.L.splice(-1); else if (c.where >= 0) out = this.L.splice(c.where); const side = Math.sign(out.length ? out.at(-1).x - (this.L.at(-1)?.x ?? 0) || 1 : 1); if (out.length) { this.falls++; this.fell += out.length; } if (!this.done) this.next(); return { off: b.off, perfect: b.off === 0, falls: out, side }; }
  get done() { return this.L.length >= this.lv.n || this.falls >= 4; }
  score() { if (!this.L.length) return 0; const a = this.L.reduce((s, b) => s + cl(1 - b.off / .3, 0, 1), 0) / this.L.length; return cl(this.L.length / this.lv.n * (.62 + .43 * a) - .13 * this.falls, 0, 1); } }
// drops when the middle is near enough. skill 0..1
export const aim = (P, skill, R, lag = 0) => { const q = P.L.at(-1), lean = P.check().lean, want = (q ? q.x * .55 + lean * .1 : 0) + (R() - .5) * (1 - skill) * .5, x = Math.cos(P.p + lag * P.speed) * P.swing; return Math.abs(x - want) < .02 + P.speed * .012 * P.swing; };
