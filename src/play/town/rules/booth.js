// THE LAST REEL, the rules: two projectors, tins that end, two marks in the corner of the picture. First mark: start the other motor. Second mark: throw the shutters. In between keep the picture sharp and straight, lace the next tin, mend what tears.
// left = real seconds until the running tin ends; whoever drives this gives it every step. When it jumps up, the next tin has begun in the real cinema
const cl = (v, a, b) => Math.max(a, Math.min(b, v)); export const MARK1 = 7.5, MARK2 = 1.3, RUN = 3, LONG = 10;
export class Booth {
  constructor(lv, R, src) { this.lv = lv; this.R = R; this.src = src || {}; this.t = 0; this.left = 99; this.cur = 0; this.proj = [{ laced: lv.rolls, on: true, run: 99 }, { laced: 0, on: false, run: 0 }]; this.f = .35; this.fr = -.25; this.vf = 0; this.vr = 0; this.kick = 3; this.arc = 1; this.flash = 0; this.white = 0; this.wait = false; this.changes = []; this.cut = null; this.tears = []; this.tearIn = lv.tear ? 9 + R() * 4 : 1e9; this.nTear = 0; this.sum = 0; this.time = 0; this.q = 1; this.mood = .8; this.tail = 0; }
  get next() { return this.proj[1 - this.cur]; }
  get done() { return this.changes.length >= this.lv.changes && this.tail > 6 && !this.cut; }
  // how good the picture is, 0..1
  sharp() { return cl(1 - (Math.abs(this.f) - .06) / .5, 0, 1); } straight() { return cl(1 - (Math.abs(this.fr) - .06) / .48, 0, 1); }
  step(dt, left) { this.t += dt; const { R, lv } = this; if (left == null) left = 99; if (this.cut) this.whistle += dt; else { if (left > this.left + 4) { if (this.wait) this.wait = false; else { this.white = 1e-3; } } this.left = left; }
    if (this.white) this.white += dt; const n = this.next; if (n.on) n.run += dt; if (this.changes.length >= lv.changes && !this.cut) this.tail += dt;
    this.vf += ((R() - .5) * 1.5 - this.vf * .8) * dt; this.vr += ((R() - .5) * 1.2 - this.vr * .8) * dt; this.f = cl(this.f + this.vf * dt * lv.drift * .9, -1.2, 1.2); this.fr = cl(this.fr + this.vr * dt * lv.drift * .7, -1, 1); if ((this.kick -= dt * lv.drift) < 0) { this.kick = 3.5 + R() * 3.5; if (R() < .6) this.f = cl(this.f + (R() < .5 ? -1 : 1) * (.3 + R() * .35), -1.2, 1.2); else this.fr = cl(this.fr + (R() < .5 ? -1 : 1) * (.25 + R() * .35), -1, 1); }
    if (lv.arc) this.arc = Math.max(.15, this.arc - dt * lv.arc * .05); this.flash = Math.max(0, this.flash - dt);
    if (!this.cut && !this.white && this.nTear < (lv.tear || 0) && (this.tearIn -= dt) < 0 && left > 11 && left < 60) { this.nTear++; this.tearIn = 22 + R() * 6; this.cut = { x: (R() < .5 ? -1 : 1) * (.45 + R() * .4), y: (R() - .5) * 1.1, held: 0, n: 0 }; this.whistle = 0; this.src.tear?.(); }
    this.q = this.cut || this.white ? 0 : this.sharp() * .6 + this.straight() * .25 + .15 * cl((this.arc - .3) / .4, 0, 1); if (this.flash) this.q *= .6; if (!this.cut) { this.sum += this.q * dt; this.time += dt; } this.mood += ((this.q > .75 ? 1 : this.q) - this.mood) * dt * (this.q < this.mood ? .3 : .16); this.src.picture?.(this.q); }
  focus(d) { this.f = cl(this.f + d, -1.2, 1.2); } frame(d) { this.fr = cl(this.fr + d, -1, 1); }
  // lacing: roller after roller
  thread(i) { const n = this.next; if (n.laced >= this.lv.rolls || i != n.laced || this.cut) return false; n.laced++; return true; }
  motor() { const n = this.next; if (n.on) { n.on = false; n.run = 0; return 'off'; } if (n.laced < this.lv.rolls) return 'empty'; n.on = true; n.run = 0; return null; }
  // both shutters at once. Returns {q, why} or a word when it cannot be done
  flip() { const n = this.next; if (this.cut) return 'cut'; if (this.wait) return 'wait'; if (n.laced < this.lv.rolls) return 'empty'; if (!n.on) return 'still'; const late = this.white, e = late ? 0 : this.left, a = late ? cl(1 - (late - .2) / 2.4, .05, 1) : e <= MARK2 + .15 ? 1 : cl(1 - (e - MARK2 - .15) / 2.4, .05, 1), b = n.run < RUN - .4 ? .55 : n.run > LONG ? .65 : 1, q = a * b; if (!late && e > 12) return 'early'; if (!late) this.wait = true; this.white = 0; this.changes.push(q); const old = this.proj[this.cur]; this.cur = 1 - this.cur; n.run = 99; old.on = false; old.run = 0; old.laced = 0; this.f = (this.R() < .5 ? -1 : 1) * (.25 + this.R() * .4); this.fr = (this.R() - .5) * .9; this.src.flip?.(q); return { q, why: late ? 'late' : a < .8 ? 'early' : b < 1 ? n.run < RUN ? 'slow' : 'long' : 'good' }; }
  // the carbons of the lamp: closer together. Too often makes it flare
  trim() { if (!this.lv.arc) return 0; const q = this.arc > .82 ? .4 : 1; if (q < 1) this.flash = 1.2; this.arc = 1; return q; }
  align(dx, dy) { const c = this.cut; if (!c) return; c.x = cl(c.x + dx, -1.2, 1.2); c.y = cl(c.y + dy, -1, 1); c.held = 0; }
  off() { const c = this.cut; return c ? Math.hypot(c.x, c.y) : 0; }
  // the thumb on the tape. Crooked film does not hold
  press(dt) { const c = this.cut; if (!c) return null; c.held += dt; if (c.held < 1.1) return null; const e = this.off(); if (e > .28) { c.held = 0; c.n++; c.x += (this.R() - .5) * .5; return 'again'; } const q = cl(1 - Math.max(0, this.whistle - 6) / 22, .1, 1) * cl(1 - Math.max(0, e - .08) * 1.6, .4, 1); this.tears.push(q); this.cut = null; this.fr = cl(this.fr + (this.R() - .5) * .5, -1, 1); this.src.mended?.(q); return { q }; }
  score() { const pic = this.time ? this.sum / this.time : 0, avg = (L, z) => L.length ? L.reduce((a, b) => a + b, 0) / Math.max(z, L.length) : 0, ch = avg(this.changes, this.lv.changes); const t = this.lv.tear ? avg(this.tears, this.nTear) : null; const s = t == null ? pic * .55 + ch * .45 : pic * .48 + ch * .37 + t * .15; return cl((s - .4) / .58, 0, 1); }
}
// what a good projectionist does next
export function advise(B, sk = 1, R = Math.random) { const e = (1 - sk), j = () => (R() - .5) * e; if (B.cut) { if (B.off() > .1 + e * .22) return { k: 'align', x: -B.cut.x + j() * .5, y: -B.cut.y + j() * .5 }; return { k: 'press' }; } const n = B.next, more = B.changes.length < B.lv.changes, lace = n.laced < B.lv.rolls, L = B.left + j() * 2.4;
  if (B.white) return lace ? { k: 'thread', i: n.laced } : !n.on ? { k: 'motor' } : { k: 'flip' }; if (more && !B.wait) { if (n.on && L < MARK2 * .85) return { k: 'flip' }; if (!lace && !n.on && L < MARK1) return { k: 'motor' }; if (n.on && L < 3) return null; if (lace && B.left < 14) return { k: 'thread', i: n.laced }; }
  if (Math.abs(B.f) > .16 + e * .3) return { k: 'focus', d: -B.f * (1 + j() * .7) + j() * .2 }; if (Math.abs(B.fr) > .14 + e * .3) return { k: 'frame', d: -B.fr * (1 + j() * .7) + j() * .2 }; if (B.lv.arc && B.arc < .55 - e * .2) return { k: 'arc' }; if (more && lace) return { k: 'thread', i: n.laced }; return null; }
