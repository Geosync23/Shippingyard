// RULES of the small games inside "One ordinary day". No page, no three.js: they run in node (tools/town/liferules.mjs).
const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
// ---- EVERYTHING HOT AT THE SAME MOMENT. Each pan needs its own time; few rings on the stove; off the heat things grow cold. Start the slow ones first, take each off in the green.
export class Stove {
  constructor(items, rings, R, calm = 1) { const T = [19, 13, 9, 6, 4.5], n = items.length; this.R = R; this.t = 0; this.rings = rings; this.over = null; this.done = false; this.max = 46; this.pans = items.map((id, i) => ({ id, i, need: (T[i % T.length] + R() * 2) * (.9 + .2 * R()), heat: 0, on: -1, off: null, off2: 0, hiss: 0, lost: 0, wait: 6 + R() * 7 })); this.calm = calm; for (let i = n - 1; i > 0; i--) { const j = Math.floor(R() * (i + 1)), a = this.pans[i], b = this.pans[j]; [a.need, b.need] = [b.need, a.need]; } }
  free() { const u = this.pans.filter(p => p.on >= 0).map(p => p.on); for (let i = 0; i < this.rings; i++) if (!u.includes(i)) return i; return -1; }
  put(p, ring = this.free()) { if (p.off != null || p.on >= 0 || ring < 0 || this.pans.some(q => q.on == ring)) return false; p.on = ring; return true; }
  // off the heat and onto the plate. In the green: 1, before: raw, after: burnt
  take(p) { if (p.on < 0) return null; p.on = -1; p.off = this.t; const v = p.heat; p.q = v < .8 ? cl(v / .8) ** 2 * .7 : v <= 1.02 ? 1 : cl(1 - (v - 1.02) * 2.6); p.word = v < .55 ? 'Raw' : v < .8 ? 'Almost' : v <= 1.02 ? 'Just right' : v < 1.2 ? 'Dark' : 'Coal'; if (this.pans.every(q => q.off != null)) this.done = true; return p.q; }
  // it boils over: tap in time, or part of it is on the stove
  hush(p) { if (p.hiss > 0) { p.hiss = 0; p.wait = 7 + this.R() * 8; return true; } return false; }
  step(dt) { if (this.done) return; this.t += dt; for (const p of this.pans) { if (p.on >= 0) { p.heat += dt / p.need; if (p.hiss > 0) { p.hiss += dt; if (p.hiss > 2.6) { p.hiss = 0; p.lost += .3; p.wait = 9; } } else if ((p.wait -= dt * this.calm) < 0 && p.heat > .2 && p.heat < .85) p.hiss = .01; if (p.heat > 1.6) { this.take(p); } } } if (this.t > this.max) { for (const p of this.pans) { if (p.on >= 0) this.take(p); else if (p.off == null) { p.off = this.t; p.q = 0; p.word = 'Forgotten'; } } this.done = true; } }
  // cold = how long the first plate had to wait for the last
  score() { const P = this.pans, end = Math.max(...P.map(p => p.off ?? this.t)); let s = 0; for (const p of P) { const cold = Math.max(0, end - p.off - 3.5) * .085; s += Math.max(0, (p.q || 0) - p.lost - Math.min(.5, cold)); } return cl(s / P.length); }
}
// ---- A TALK. Six turns. One looks and listens for what the other cares about, then tells the right thing; jokes need a warm room, the important sentence an open face.
export class Talk {
  // o: {likes: [k], open 0..1, sore: k | null, goal: 'warm' | 'say' | 'sorry', cards: [{k, t, tag}] (what one can tell), things: [names of new things here]}
  constructor(o, R) { this.o = o; this.R = R; this.open = cl(o.open ?? .25, .08, .45); this.turn = 0; this.max = o.turns || 6; this.used = new Set(); this.heard = 0; this.known = new Set(o.known || []); this.said = false; this.won = null; this.log = []; this.last = 0; }
  get left() { return this.max - this.turn; }
  opts() { const O = [], o = this.o, add = (k, t, x = {}) => O.push({ k, t, ...x }); if (this.heard < 2) add('listen', this.heard ? 'And then?' : 'How are you, really?'); const C = o.cards.filter(c => !this.used.has(c.t)); C.sort((a, b) => (this.known.has(b.tag) ? 1 : 0) - (this.known.has(a.tag) ? 1 : 0)); for (const c of C.slice(0, 2)) add('tell', c.t, { tag: c.tag, card: c }); if (!this.used.has('joke')) add('joke', 'Risk a joke'); if (o.things?.length && !this.used.has('thing')) add('thing', `Admire the ${o.things[0]}`); if (o.goal == 'say') add('say', 'Say the important sentence'); if (o.goal == 'sorry') add('sorry', 'Say sorry'); return O.slice(0, 5); }
  // -> {d (change), hint?: tag, end?}
  play(c) { if (this.won != null) return null; this.turn++; let d = 0, r = { k: c.k }; const o = this.o; switch (c.k) {
      case 'listen': this.heard++; d = this.heard == 1 ? .1 : .05; { const h = o.likes.find(t => !this.known.has(t)); if (h) { this.known.add(h); r.hint = h; } } break;
      case 'tell': this.used.add(c.t); if (c.tag && c.tag == o.sore) { d = -.2; r.sore = true; } else if (o.likes.includes(c.tag)) { d = .19; r.hit = true; } else d = c.tag == 'people' ? .04 : -.11; break;
      case 'joke': this.used.add('joke'); r.hit = this.open > .5; d = r.hit ? .17 : -.15; break;
      case 'thing': this.used.add('thing'); d = .1; r.hit = true; break;
      case 'say': { const p = this.open; r.end = true; if (p > .7) { d = .25; this.won = true; } else if (p > .52) { d = 0; this.won = false; r.soft = true; } else { d = -.2; this.won = false; } break; }
      case 'sorry': r.end = this.heard > 0; if (this.heard && this.open > .42) { d = .3; this.won = true; } else if (this.heard) { d = -.05; this.won = false; r.soft = true; } else { d = -.1; r.early = true; } break; }
    this.open = cl(this.open + d); r.d = d; this.last = d; if (this.turn >= this.max && this.won == null) { r.end = true; this.won = o.goal == 'warm' ? this.open > .62 : false; } return r; }
  get done() { return this.won != null || this.turn >= this.max; }
  score() { return cl(this.o.goal == 'warm' ? this.open : this.won ? .55 + .45 * this.open : this.open * .45); }
}
// ---- THE RIGHT PRESENT: out of six real things of the shops. wish > likes > nice > already there
export const giftScore = (id, o) => o.owns.includes(id) ? .15 : o.wish.includes(id) ? 1 : o.has.includes(id) ? .72 : .4;
// ---- the end of the day
export function dayScore({ goals, needs, kind, juggle, w }) { let a = 0, b = 0; goals.forEach((q, i) => { const k = w?.[i] ?? 1; a += q * k; b += k; }); const g = a / (b || 1); return cl(.64 * g * (.6 + .4 * g) + .16 * cl((needs - .42) / .33) + .12 * cl(kind / 3) + .08 * cl(juggle)); }
