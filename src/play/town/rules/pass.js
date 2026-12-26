// THE PASS, the rules: slips with plates for one table, a stove with a few flames, a board. Every dish wants something else, what belongs together has to leave together, and plates get cold.
// Without the theme: several clocks run at different speeds and nobody shows them as numbers. Start the slow one first, touch each one once in the middle, take it off in time.
export const KINDS = { turn: { name: 'turn it once', mid: .5 }, stir: { name: 'stir when it climbs', mid: 0 }, cold: { name: 'hold to put it together', mid: 0 } };
const cl = (v, a, b) => Math.max(a, Math.min(b, v));
// what a dish of the menu wants from the hands
export const kindOf = d => d.at == 'prep' ? 'cold' : d.at == 'range' ? 'stir' : 'turn'; export const cookTime = d => d.at == 'prep' ? 1.7 + d.time * .1 : 6 + d.time * .62;
// ripeness 1 = right. how good something is when it is taken off
export const done = h => h < .93 ? cl((h - .6) / .33, 0, 1) : h <= 1.1 ? 1 : cl(1 - (h - 1.1) / .26, 0, 1); export const BURNT = 1.42, WARM = 6, COLD = 18;
export class Pass {
  // src (the real kitchen): {start(q) -> false when there is none left, out(L, item list), spoil(q), missing(q)}
  constructor(lv, R, src) { this.lv = lv; this.R = R; this.src = src || null; this.pans = Array.from({ length: lv.pans }, (_, i) => ({ i, it: null })); this.board = null; this.slips = []; this.nS = 0; this.t = 0; this.sent = []; this.burnt = 0; this.over = 0; this.ring = null; this.back = 0; }
  // a slip: items [{q, d, name, back}]
  add(o) { const s = { id: ++this.nS, t: 0, mood: 1, table: o.table, who: o.who ?? -1, face: o.face, g: o.g, back: !!o.back, ring: !!o.ring, ringIn: -1, gone: false, items: o.items.map((x, i) => ({ ...x, i, kind: kindOf(x.d), T: cookTime(x.d), st: 'wait', h: 0, turned: 0, turnQ: 1, boil: 0, wild: .85 + this.R() * .3, cold: 0, pan: -1, q0: 0 })) }; for (const it of s.items) it.s = s; this.slips.push(s); return s; }
  step(dt) { this.t += dt; for (const p of this.pans) { const it = p.it; if (!it) continue; it.h += dt / it.T; if (it.kind == 'stir') { it.boil += dt / 4.6 * it.wild; if (it.boil > 1.25) { it.boil = .2; it.turnQ = Math.max(.3, it.turnQ - .3); this.over++; it.spilt = 1; } } if (it.h > BURNT && !it.black) { it.black = true; } }
    if (this.board && this.board.hold) { const it = this.board.it; it.h = Math.min(1, it.h + dt / it.T); if (it.h >= 1) { this.plate(it, 1); this.board = null; } }
    for (const s of this.slips) { s.t += dt; s.mood = cl(1 - Math.max(0, s.t - this.lv.wait) / this.lv.wait, 0, 1); for (const it of s.items) if (it.st == 'plate') it.cold += dt; } }
  free() { return this.pans.find(p => !p.it) || null; }
  // a dish of a slip goes onto the first free flame, a cold one onto the board
  start(it) { if (it.st != 'wait') return 'busy'; if (it.kind == 'cold') { if (this.board) return 'board'; if (this.src && this.src.start(it) === false) return 'none'; it.st = 'board'; it.h = 0; this.board = { it, hold: false }; return null; } const p = this.free(); if (!p) return 'full'; if (this.src && this.src.start(it) === false) return 'none'; p.it = it; it.pan = p.i; it.st = 'pan'; it.h = 0; it.turned = 0; it.turnQ = 1; it.boil = 0; it.black = false; return null; }
  // the one touch in the middle: turn or stir. Returns how well it was timed, null when it means nothing
  touch(i) { const it = this.pans[i]?.it; if (!it) return null; if (it.kind == 'turn') { if (it.turned) return null; it.turned = 1; const e = Math.abs(it.h - .5), q = e < .1 ? 1 : cl(1 - (e - .1) / .24, .2, 1); it.turnQ = q; return q; } const q = it.boil > .72 ? 1 : it.boil > .45 ? .9 : .75; it.boil = 0; if (q < 1) it.turnQ = Math.max(.4, it.turnQ - (1 - q) * .35); return q; }
  // off the flame, onto the pass
  lift(i) { const p = this.pans[i], it = p?.it; if (!it) return null; p.it = null; if (it.black) { this.burnt++; it.st = 'wait'; it.h = 0; this.src?.spoil(it); return { it, black: true, q: 0 }; } const q = done(it.h) * (it.kind == 'turn' && !it.turned ? .55 : it.turnQ); return this.plate(it, q); }
  plate(it, q) { it.st = 'plate'; it.q0 = q; it.cold = 0; it.pan = -1; const s = it.s; if (s.items.every(x => x.st == 'plate') && (!s.ring || s.ringIn >= 0)) return { it, q, slip: this.send(s) }; return { it, q }; }
  // the ring goes into the dessert of one of the two. at = who asks in fact gets it when it is wrong
  hide(it) { const s = it.s; if (it.st != 'plate' || !this.slips.some(x => x.ring && x.ringIn < 0)) return false; const R = this.slips.find(x => x.ring && x.ringIn < 0); R.ringIn = s === R ? it.i : 99; this.ring = { right: s === R && it.i == 1, slip: s, R }; const out = [R]; if (s !== R) out.push(s); for (const x of out) if (this.slips.includes(x) && x.items.every(y => y.st == 'plate')) this.send(x); return true; }
  final(it) { return it.q0 * (1 - .6 * cl((it.cold - WARM) / (COLD - WARM), 0, 1)); }
  send(s) { const L = s.items.map(it => ({ it, q: this.final(it) })), q = L.reduce((a, x) => a + x.q, 0) / L.length, r = { slip: s, q, mood: s.mood, n: L.length }; s.gone = true; this.slips.splice(this.slips.indexOf(s), 1); this.sent.push(r); this.src?.out(s, L); return r; }
  get plates() { return this.sent.reduce((a, r) => a + r.n, 0); }
  // every plate counts, late slips less, burnt ones hurt
  score() { const n = this.sent.reduce((a, r) => a + r.n, 0); if (!n) return 0; const q = this.sent.reduce((a, r) => a + r.n * (r.q * .78 + r.mood * .22), 0) / n; return cl(q * Math.min(1, n / this.lv.n) - this.burnt * .035 - this.over * .02 + (this.ring ? this.ring.right ? .04 : -.12 : 0), 0, 1); }
}
// what a good cook does next: {k: 'start'|'touch'|'lift'|'hold'|'ring', it|i} or null. eye = how far off the eye is
export function advise(P, eye = 0, R = Math.random) { const e = () => (R() - .5) * eye; let B = null, bs = 0; const say = (s, a) => { if (s > bs) { bs = s; B = a; } }; for (const p of P.pans) { const it = p.it; if (!it) continue; const h = it.h + e(); if (h > .97 || it.black) say(5 + it.h, { k: 'lift', i: p.i }); else if (it.kind == 'turn' && !it.turned && h > .47) say(4 + it.h, { k: 'touch', i: p.i }); else if (it.kind == 'stir' && it.boil + e() * .5 > .76) say(4.5, { k: 'touch', i: p.i }); }
  const Rg = P.slips.find(s => s.ring && s.ringIn < 0); if (Rg && Rg.items[1]?.st == 'plate') say(6, { k: 'ring', it: Rg.items[1] }); if (B) return B; if (P.board) return { k: 'hold' };
  // the slowest dish of a slip first; the others wait until they would be ready together
  const F = !!P.free(); for (const s of [...P.slips].sort((a, b) => b.t + (b.back ? 40 : 0) - a.t - (a.back ? 40 : 0))) { const run = s.items.filter(x => x.st == 'pan').map(x => (1 - x.h) * x.T), W = s.items.filter(x => x.st == 'wait').sort((a, b) => b.T - a.T); if (!W.length) continue; const left = run.length ? Math.max(...run) : 0; for (const it of W) { if (it.kind == 'cold') { if (!s.items.some(x => x.st == 'wait' && x.kind != 'cold') && left < 5) return { k: 'start', it }; continue; } if (F && (!left || it.T >= left - 3.5 || it === W[0] && !run.length)) return { k: 'start', it }; } }
  return null; }
