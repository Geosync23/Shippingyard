// THE MORNING QUEUE, the rules: guests say once what they want. Coffee runs by itself and turns bitter, milk wants a steady hand, and the right cup has to reach the right face.
// Without the theme: remember who wanted what while two machines run at different speeds and one hand is busy.
import { DRINKS } from '../../../shared/town/drinks.js'; export { DRINKS };
const cl = (v, a, b) => Math.max(a, Math.min(b, v)); export const SHOT = 6, BITTER = 9.5;
export class Cafe {
  constructor(lv, R, src) { this.src = src || null; this.lv = lv; this.R = R; this.t = 0; this.guests = Array(lv.seats || 3).fill(null); this.cups = [0, 1, 2].slice(0, lv.cups || 3).map(i => ({ i, shots: 0, bad: 0, milk: 0, foam: 0, head: -1 })); this.heads = [{ cup: null, t: 0 }, { cup: null, t: 0 }]; this.jug = { fill: 0, foam: 0 }; this.left = lv.n; this.next = .5; this.done1 = []; this.gone = 0; this.asked = 0; this.wrong = 0; }
  step(dt) { this.t += dt; this.next -= dt; if (this.src) return this.live(dt); if (this.left && this.next <= 0) { const i = this.guests.indexOf(null); if (i >= 0) { const K = this.lv.menu; this.guests[i] = { i, n: this.lv.n - this.left, want: K[this.R() * K.length | 0], say: this.lv.say || 3, mood: 1, wait: 0, slow: .8 + this.R() * .5 }; this.left--; this.next = this.lv.every * (.7 + this.R() * .6); } }
    for (const g of this.guests) if (g) { g.say = Math.max(0, g.say - dt); g.wait += dt; g.mood = cl(g.mood - dt / (this.lv.patience || 42) * g.slow, 0, 1); if (g.mood <= 0) { this.guests[g.i] = null; this.gone++; this.done1.push({ s: 0, why: 'gone' }); } }
    for (const h of this.heads) if (h.cup) { h.t += dt; } }
  // with a real queue: src.next() -> somebody who waits {n, want, t, left}, src.mood(q) 0..1, src.serve(q, cup)
  live(dt) { this.guests.forEach((g, i) => { if (g) { g.say = Math.max(0, g.say - dt); g.mood = cl(this.src.mood(g.q) - g.cross, 0, 1); if (g.q.left) { this.guests[i] = null; this.gone++; this.done1.push({ s: 0, why: 'gone' }); } } else if (this.left) { const q = this.src.next(); if (q) { this.guests[i] = { i, n: q.n, q, want: q.want, say: this.lv.say || 3, mood: 1, cross: 0 }; this.left--; } } }); for (const h of this.heads) if (h.cup) h.t += dt; }
  // coffee: cup under a free head; stop it when it is right
  start(ci) { const c = this.cups[ci], h = this.heads.findIndex(h => !h.cup); if (h < 0 || c.head >= 0 || c.shots >= 2) return false; this.heads[h] = { cup: c, t: 0 }; c.head = h; return true; }
  stop(hi) { const h = this.heads[hi], c = h.cup; if (!c) return null; const q = h.t < SHOT * .8 ? h.t / SHOT : h.t <= BITTER ? 1 : cl(1 - (h.t - BITTER) / 5, 0, 1); c.shots++; c.bad += 1 - q; c.head = -1; this.heads[hi] = { cup: null, t: 0 }; return q; }
  // milk: q = how steady the hand was (0..1). A jug is enough for two
  steam(q) { this.jug = { fill: 1.6, foam: q }; }
  // pour amount m into a cup
  pour(ci, m) { const c = this.cups[ci], k = Math.min(m, this.jug.fill, 1.05 - c.milk); if (k <= 0) return 0; this.jug.fill -= k; c.foam = (c.foam * c.milk + this.jug.foam * k) / (c.milk + k); c.milk += k; return k; }
  tip(ci) { const c = this.cups[ci]; if (c.head >= 0) return false; Object.assign(c, { shots: 0, bad: 0, milk: 0, foam: 0 }); return true; }
  // how well a cup fits an order: 0 = wrong drink
  fits(c, want) { const D = DRINKS[want]; if (c.shots != D.shots || c.head >= 0) return 0; const e = Math.abs(c.milk - D.milk); if (e > .2 || !D.milk && c.milk > .05) return 0; return cl(1 - .5 * c.bad / D.shots - e * 1.6 - (D.milk ? .35 * (1 - c.foam) : 0), .1, 1); }
  give(ci, gi) { const g = this.guests[gi], c = this.cups[ci]; if (!g || !c.shots && !c.milk) return null; const q = this.fits(c, g.want); if (!q) { this.wrong++; g.cross += .25; g.mood = cl(g.mood - .28, .05, 1); return 0; } if (this.src) this.src.serve(g.q, { shots: c.shots, milk: c.milk, foam: c.foam, bad: c.bad / Math.max(1, c.shots), q }); this.guests[gi] = null; this.tip(ci); const s = q * .6 + g.mood * .4; this.done1.push({ s, q, mood: g.mood, want: g.want }); return s; }
  ask(gi) { const g = this.guests[gi]; if (!g || g.say > 0) return false; g.say = 1.8; g.cross += .1; g.mood = cl(g.mood - .1, .05, 1); this.asked++; return true; }
  get done() { return !this.left && this.guests.every(g => !g); }
  score() { return this.done1.reduce((a, d) => a + d.s, 0) / this.lv.n; } }
