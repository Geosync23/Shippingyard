// TWO BODIES ON THE WATER: rules of the tug game, no picture. A ship of many thousand tonnes slides, a tug with a round bow pushes her, a rope can hold her back.
// Metres, seconds, +x east, +z south; heading ry as everywhere (0 = bow east, PI = bow west). The quay is the line z = 0, water south of it.
export const cl = (v, a, b) => v < a ? a : v > b ? b : v, wrap = a => a - Math.round(a / 6.283185307) * 6.283185307;
export const KIND = { feeder: { push: .13, turn: .8 }, panamax: { push: .105, turn: .8 }, ocean: { push: .088, turn: .8 } }; // m/s2 of one tug at full power; share of the turning effect
const K0 = { winch: .03 };
export const SOFT = .2, HARD = .5, FEND = .9; //      touching the quay softer than SOFT is perfect, harder than HARD hurts; thickness of a pressed fender
export class Water {
  // o: {kind, len, beam, ship: {x, z, ry, vz}, to: {x, z, ry}, tug: {x, z, ry}, wind: [x, z] m/s2 on the ship, gust, others: [{x, z, len, beam}], helper: place of the second tug or null, rng}
  constructor(o) { const K = this.K = KIND[o.kind]; this.len = o.len; this.beam = o.beam; this.s = { vx: 0, vz: 0, w: 0, ...o.ship }; this.to = o.to; this.b = { vx: 0, vz: 0, w: 0, len: 28, beam: 10.4, ...o.tug }; this.wind = o.wind || [0, 0]; this.gust = o.gust || 0; this.others = o.others || []; this.auto = o.auto ?? true; this.par = o.par || 1e9; this.rng = o.rng || Math.random; this.pilot = o.pilot ?? .003; this.helper = o.helper == null ? null : { lx: o.helper, want: 0, p: 0 };
    this.g = this.gg = 0; this.gt = 2; this.ux = this.uz = 0; this.line = this.touch = null; this.t = this.moor = this.hit = this.quayHit = this.press = this.pull = this.cool = this.scr = 0; this.done = false; this.hitQuay = {}; this.ev = []; this.k2 = this.len * this.len / 11; }
  emit(k, d) { this.ev.push({ k, ...d }); }
  // the ship's own frame: along (bow +), across (starboard +)
  local(x, z) { const s = this.s, c = Math.cos(s.ry), q = Math.sin(s.ry), dx = x - s.x, dz = z - s.z; return [dx * c - dz * q, dx * q + dz * c]; }
  world(lx, lz) { const s = this.s, c = Math.cos(s.ry), q = Math.sin(s.ry); return [s.x + lx * c + lz * q, s.z - lx * q + lz * c]; }
  half(lx) { const u = (lx - this.len * .32) / (this.len * .18), a = (-this.len * .42 - lx) / (this.len * .08); return this.beam / 2 * (u > 0 ? Math.sqrt(Math.max(0, 1 - Math.min(1, u) ** 2)) : a > 0 ? 1 - .25 * Math.min(1, a) : 1); } // half width there: the bow narrows
  pushAt(x, z, fx, fz, dt) { const s = this.s; s.vx += fx * dt; s.vz += fz * dt; s.w += ((z - s.z) * fx - (x - s.x) * fz) / this.k2 * this.K.turn * dt; }
  // gap and speed towards the quay at bow and stern
  ends() { const s = this.s, L = this.len * .36, c = Math.cos(s.ry); return [L, -L].map(lx => ({ gap: this.world(lx, 0)[1] - this.beam / 2 * Math.abs(c) - FEND - .5, v: -(s.vz - lx * c * s.w) })); }
  get off() { return this.s.x - this.to.x; } get askew() { return wrap(this.s.ry - this.to.ry); }
  get side() { return Math.cos(this.s.ry) < 0 ? -1 : 1; } // which side of the ship looks away from the quay
  // take or let go of the line. Only with the nose at the hull
  rope() { if (this.line) { this.line = null; this.shy = true; this.emit('letgo'); return true; } const t = this.touch; if (!t || this.t - t.t > .6) return false; this.line = { lx: cl(t.lx, -this.len * .44, this.len * .4), side: t.side, L: 15 }; this.emit('fast'); return true; }
  // where she will lie in t seconds if nobody touches her any more: the shadow on the board
  later(t) { const s = this.s, k = (1 - Math.exp(-.06 * t)) / .06; return { x: s.x + s.vx * k, z: Math.max(this.beam / 2 + 1.4, s.z + s.vz * k), ry: s.ry + s.w * k }; }
  get canRope() { return !this.line && !!this.touch && this.t - this.touch.t < .6; }
  pulling() { const l = this.line, s = this.s; return !!l && (this.ux * Math.sin(s.ry) + this.uz * Math.cos(s.ry)) * l.side > .05; }
  step(dt) { while (dt > 1e-6) { const d = Math.min(dt, .02); this._step(d); dt -= d; } const e = this.ev; this.ev = []; return e; }
  _step(dt) { this.t += dt; const { s, b, K } = this; this.cool -= dt; this.scr -= dt; this.press0 = this.press; this.effort = (this.effort || 0) + ((this.press || -this.pull) - (this.effort || 0)) * dt * 4; this.press = this.pull = 0; if (this.done) this.ux = this.uz = 0;
    // the tug: two propellers under the stern that push any way they like. The thumb says where to go; she swings her bow there, or her stern when she hauls on the line
    const u = Math.min(1, Math.hypot(this.ux, this.uz)), back = this.pulling(), dir = u > .06 ? Math.atan2(-this.uz, this.ux) : b.ry, at = this.touch && this.t - this.touch.t < .3; let want = back ? wrap(dir + Math.PI) : dir; if (at && !back && Math.abs(wrap(this.touch.square - dir)) < 1) want = this.touch.square;
    b.w += (cl(wrap(want - b.ry) * 2.2, -.95, .95) * Math.min(1, u * 3) - b.w) * Math.min(1, dt * 2.6); b.ry = wrap(b.ry + b.w * dt); const go = back ? 1 : cl(Math.cos(wrap(dir - b.ry)) * .75 + .25, .12, 1); b.vx += (this.ux * 2.4 * go - b.vx * .39) * dt; b.vz += (this.uz * 2.4 * go - b.vz * .39) * dt;
    // the ship: water holds her sideways more than ahead; wind leans on her
    if ((this.gt -= dt) < 0) { this.gt = 3 + this.rng() * 5; this.gg = (this.rng() * 1.5 - .5) * this.gust; } this.g += (this.gg - this.g) * dt * .5; const W = (1 + this.g) * (this.t > this.par * 1.5 ? Math.max(.35, 1 - (this.t - this.par * 1.5) / 60) : 1), c = Math.cos(s.ry), q = Math.sin(s.ry), va = s.vx * c - s.vz * q, vs = s.vx * q + s.vz * c, da = -va * (.012 + .01 * Math.abs(va)), ds = -vs * (.022 + .03 * Math.abs(vs)); s.vx += (da * c + ds * q + this.wind[0] * W) * dt; s.vz += (-da * q + ds * c + this.wind[1] * W) * dt; s.w -= s.w * (.05 + 6 * Math.abs(s.w)) * dt;
    const P = this.pilot, aid = cl(-this.off * .0004 - s.vx * .02, -P, P); s.vx += aid * dt; // the pilot helps along the quay with the ship's own engine, a little
    if (this.helper) { const h = this.helper, n = this.side; h.p += cl(h.want - h.p, -.35 * dt, .35 * dt); const [hx, hz] = this.world(h.lx, n * this.beam / 2); this.pushAt(hx, hz, -n * q * K.push * h.p, -n * c * K.push * h.p, dt); }
    // who pushes for a moment is made fast by the deckhand; who has let go must first leave the hull
    if (at && !this.line) { if (this.auto && !this.shy && this.press0 > .15 && (this.lean = (this.lean || 0) + dt) > .7) this.rope(); } else { this.lean = 0; if (!at) this.shy = false; }
    const nx = b.x + Math.cos(b.ry) * 9.4, nz = b.z - Math.sin(b.ry) * 9.4; this.contact(nx, nz, 4.6, dt, true); this.contact(b.x - Math.cos(b.ry) * 8.5, b.z + Math.sin(b.ry) * 8.5, 5.2, dt, false);
    // the rope holds only when it is tight
    const l = this.line; if (l) { const [hx, hz] = this.world(l.lx, l.side * this.half(l.lx)), dx = nx - hx, dz = nz - hz, d = Math.hypot(dx, dz), over = d - l.L; if (over > 0) { const ux = dx / d, uz = dz / d, vr = (b.vx - s.vx) * ux + (b.vz - s.vz) * uz, F = cl(over * .9 + vr * 1.2, 0, 3), p = this.pull = cl(F / 2.4, 0, 1.1); b.vx -= ux * F * dt; b.vz -= uz * F * dt; this.pushAt(hx, hz, ux * K.push * p, uz * K.push * p, dt); } }
    s.x += s.vx * dt; s.z += s.vz * dt; s.ry = wrap(s.ry + s.w * dt); b.x += b.vx * dt; b.z += b.vz * dt; if (b.z < 8) { b.z = 8; if (b.vz < 0) b.vz = 0; } for (const o of this.others) this.beside(o, dt); this.quay(dt); }
  // the round nose (or stern) of the tug against the hull
  contact(x, z, r, dt, nose) { const { s, b, K } = this, [lx, lz] = this.local(x, z); if (Math.abs(lx) > this.len / 2 + r) return; const side = lz < 0 ? -1 : 1, h = this.half(lx), slope = lx > this.len * .32 ? (this.half(lx + 1) - this.half(lx - 1)) / 2 : 0, nl = Math.hypot(slope, 1), nX = -slope / nl, nZ = side / nl, pen = r - (Math.abs(lz) - h) / nl; if (pen <= 0 || pen > r * 3) return;
    const c = Math.cos(s.ry), q = Math.sin(s.ry), wx = nX * c + nZ * q, wz = -nX * q + nZ * c, px = x - wx * r, pz = z - wz * r, svx = s.vx + (pz - s.z) * s.w, svz = s.vz - (px - s.x) * s.w, vr = (b.vx - svx) * wx + (b.vz - svz) * wz; if (vr < -1.7 && this.cool <= 0) { this.hit++; this.emit('bump', { v: -vr }); this.cool = 1.2; }
    b.x += wx * pen; b.z += wz * pen; if (vr < 0) { b.vx -= wx * vr; b.vz -= wz * vr; } const T = -(this.ux * wx + this.uz * wz); if (T > .02) { const p = K.push * T * (nose ? 1 : .5); this.pushAt(px, pz, -wx * p, -wz * p, dt); this.press = Math.max(this.press, T); }
    if (nose) { const tx = -wz, tz = wx, m = this.line ? 1 : Math.max(0, T) * .5, f = cl(this.ux * tx + this.uz * tz, -m, m) * K.push; this.pushAt(px, pz, tx * f, tz * f, dt); } // made fast by the nose she can also drag along the hull; without a line only as far as the fender grips
   
    if (nose) { const tx = b.vx - svx, tz = b.vz - svz, nv = tx * wx + tz * wz, keep = Math.exp(-dt * (T > .3 ? 5 : 1)); b.vx = svx + nv * wx + (tx - nv * wx) * keep; b.vz = svz + nv * wz + (tz - nv * wz) * keep; this.touch = { t: this.t, lx, side, square: Math.atan2(wz, -wx) }; } }
  // a neighbour at the quay: two boxes, good enough for a metre
  beside(o, dt) { const { s } = this, c = Math.abs(Math.cos(s.ry)), q = Math.abs(Math.sin(s.ry)), dx = s.x - o.x, over = this.len / 2 * c + this.beam / 2 * q + o.len / 2 - Math.abs(dx); if (over <= 0 || over > 30 || this.len / 2 * q + this.beam / 2 + o.beam / 2 - Math.abs(s.z - o.z) <= 0) return; const d = Math.sign(dx) || 1; if (s.vx * d < -.05 && this.scr <= 0) { this.emit('scrape', { v: Math.abs(s.vx) }); this.hit += 2; this.scr = 4; } s.x += d * Math.min(over, (.5 + over) * dt); if (s.vx * d < 0) s.vx *= -.2; }
  quay(dt) { const { s } = this; for (const e of [1, -1]) { const [x, z] = this.world(e * this.len * .36, 0), pen = .5 + FEND - (z - this.beam / 2 * Math.abs(Math.cos(s.ry))); if (pen <= 0) continue; const vz = s.vz - (x - s.x) * s.w; if (vz < -.04 && !this.hitQuay[e]) { this.hitQuay[e] = true; this.quayHit = Math.max(this.quayHit, -vz); this.emit('quay', { v: -vz, bow: e > 0 }); } const F = pen * .7 - vz * .7; if (F > 0) this.pushAt(x, z, 0, F, dt); s.vx *= 1 - .25 * dt; }
    if (this.done) { s.vx += (-this.off * .05 - s.vx * .8) * dt; s.vz += ((this.to.z - s.z) * .3 - s.vz * .9) * dt; s.w += (-this.askew * .3 - s.w * .9) * dt; return; } // the lines are on: winches do the rest
    const E = this.ends(), lo = Math.min(E[0].gap, E[1].gap), hi = Math.max(E[0].gap, E[1].gap); // one end alongside: the people on the quay catch a line, and a winch helps the other end in
    if (lo < 2.2 && hi > 3.5) { this.pin = (this.pin || 0) + dt; if (this.pin > 9) { if (!this.winch) { this.winch = true; this.emit('winch'); } const e = E[0].gap > E[1].gap ? 0 : 1; if (E[e].v < .1 + Math.sqrt(hi) * .13) { const [x, z] = this.world((e ? -1 : 1) * this.len * .42, 0); this.pushAt(x, z, 0, -K0.winch, dt); } } } else this.pin = 0;
    if (Math.max(E[0].gap, E[1].gap) < 3.8 && Math.abs(this.off) < 9 && Math.hypot(s.vx, s.vz) < .28) { this.moor += dt; if (this.moor > 2.5) { this.done = true; this.quit = { off: this.off, t: this.t }; this.line = null; this.emit('fastquay', { off: this.off }); } } else this.moor = Math.max(0, this.moor - dt); }
}
// AN AUTOMATIC CAPTAIN: decides every so often where to push and how hard, drives there, holds back when she comes too fast
export const ideal = gap => Math.min(1.5, .1 + Math.sqrt(Math.max(0, gap - 1) * .042)); // speed towards the quay that is right at this distance
export class Captain {
  constructor(w, skill = .8, rng = Math.random) { Object.assign(this, { w, skill, rng, ux: 0, uz: 0, lx: 0, need: 0, x: 0, n: 0 }); }
  rope() { this.w.rope(); }
  step(dt) { const { w, skill: S } = this, s = w.s, b = w.b, E = w.ends(), side = w.side, gap = Math.min(E[0].gap, E[1].gap), vq = -s.vz, c = Math.cos(s.ry), l = w.line, at = w.touch && w.t - w.touch.t < .4;
    if ((this.n -= dt) < 0) { this.n = .5 + (1 - S) * 2.2; this.need = ideal(gap) * (1 + (this.rng() - .5) * (1 - S) * 1.4) - vq; const turn = (-w.askew * .045 - s.w) * (.08 + .06 * S), p = this.need < -.08 && l ? -1 : 1; this.lx = cl(turn * w.k2 / (w.K.push * w.K.turn * Math.max(.3, Math.min(1, Math.abs(this.need) * 6)) * p * c), -w.len * .3, w.len * .28) + (this.rng() - .5) * (1 - S) * 40; this.x = -w.off * .02 - s.vx; }
    const n = [Math.sin(s.ry) * side, c * side], along = [c, -Math.sin(s.ry)], room = w.len * (gap > 12 || Math.abs(E[0].gap - E[1].gap) > 8 ? .2 : .3); let tx, tz; if (!l && at && Math.abs(w.touch.lx - this.lx) < room) this.rope(); if (l && Math.abs(l.lx - this.lx) > room && this.need > -.12 && Math.max(E[0].gap, E[1].gap) > 4 && Math.abs(w.askew + s.w * 16) > (gap > 20 ? .035 : .018) && w.t - (this.t0 ?? 0) > 12) { this.t0 = w.t; this.rope(); }
    if (w.line) { const p = cl(this.need * 7, -1, 1), k = cl(this.x * 3, -.45, .45); tx = -n[0] * p + k; tz = -n[1] * p; }
    else { const [lx, lz] = w.local(b.x, b.z), out = Math.abs(lz) - w.beam / 2, far = Math.abs(lx - this.lx) > 12, dl = cl((this.lx - lx) * .1, -1, 1), dn = far ? cl((25 - out) * .14, -.8, 1) : at ? -.6 : -cl(out * .05 - .6, .16, .8); tx = along[0] * dl + n[0] * dn + s.vx * .16; tz = along[1] * dl + n[1] * dn + s.vz * .16; }
    const m = Math.hypot(tx, tz); if (m > 1) { tx /= m; tz /= m; } const r = Math.min(1, dt * (2 + 5 * S)); this.ux += (tx - this.ux) * r; this.uz += (tz - this.uz) * r; if (!this.quiet) { w.ux = this.ux; w.uz = this.uz; } }
}
// 0..1. par: seconds a good captain needs
export function score(w, par) { if (!w.done) return 0; const h = cl(1 - (w.quayHit - SOFT) / (HARD - SOFT), 0, 1), x = cl(1 - (Math.abs(w.quit.off) - 1.5) / 7, 0, 1), t = cl(1 - (w.quit.t / par - 1) * 1.2, 0, 1); if (w.quayHit > HARD) return .34; return cl(.16 + h * .34 + x * .14 + t * .36 - Math.min(.3, w.hit * .05), .34, 1); }
