// BELTS, SORTER, TRAYS. No physics engine: a belt is a path with parcels in a row, first one first. Belts stop as a whole when the front cannot leave; rollers, chutes and the
// singulator let every parcel close up by itself. Nothing jumps: whatever changes from one path to the next keeps its place and settles (lat, dy, ang).
import { LINES, LOOP, OUTS, SMALL, TUNNELS } from '../../shared/hubplan.js';
const O = {}, mod = (a, n) => ((a % n) + n) % n, PI = Math.PI, hyp = Math.hypot;
export class Belts {
  constructor(hub) { this.hub = hub; this.core = hub.core; const Q = this.Q = hub.parcels, n = LINES.length; this.v = new Float32Array(n); this.s = new Float32Array(n); this.n = new Uint8Array(n); this.fill = new Float32Array(n); this.state = new Uint8Array(n); this.k = new Int16Array(Q.MAX); this.still = new Uint8Array(Q.MAX);
    this.L = LINES.map((d, i) => ({ i, id: d.id, d, kind: d.kind, path: d.path, len: d.path.len, end: d.path.len, items: [], vmax: d.v, v: 0, jam: null, last: -9, stop: false, to: null, two: d.kind == 'sing' || d.id == 'CA' || d.id == 'CB' || d.id == 'CR', each: d.kind == 'sing' || d.kind == 'roller' || d.kind == 'chute' || d.kind == 'spiral' || d.dir == 'out', slide: d.kind == 'chute' || d.kind == 'spiral' }));
    this.by = {}; for (const l of this.L) this.by[l.id] = l; for (const l of this.L) if (l.d.to && l.d.to != 'loop') { l.to = this.by[l.d.to]; const e = l.path.at(l.len, {}), q = l.to.path.at(0, {}); l.at = hyp(e.x - q.x, e.z - q.z) < .1 ? 0 : l.to.path.near(e.x, e.z); }
    const depth = l => l.dep ??= l.to ? depth(l.to) + 1 : 0; this.order = [...this.L].sort((a, b) => depth(a) - depth(b));
    const ring = n => ({ s: 0, ps: 0, v: 0, on: true, car: new Int32Array(n).fill(-1), res: new Uint8Array(n), fire: new Float32Array(n).fill(-99), side: new Int8Array(n), k: new Int16Array(n) }); this.loop = ring(LOOP.n); this.trays = ring(SMALL.n);
    this.outs = OUTS.map((o, i) => ({ ...o, i, L: this.by[o.line], count: 0 })); this.outBy = {}; for (const o of this.outs) this.outBy[o.id] = o; this.out = new Int16Array(Q.MAX).fill(-1);
    this.tunnels = {}; for (const t of TUNNELS) this.tunnels[t.id] = { flash: -99, read: true, i: -1 }; this.flying = []; this.inducts = []; this.stats = { on: 0, laps: 0, induct: 0, out: 0, jams: 0, trays: 0 }; for (const l of this.L) if (l.kind == 'induct') { l.at = l.d.at; l.hold = l.len - 5.2; l.wait = 0; l.plan = new Map(); this.inducts.push(l); } }
  // ---- putting on and taking off
  // is there room for a parcel of half length hl round s on line l?
  room(l, s, hl, lane = 0, gap = .06) { const it = l.items, Q = this.Q; for (let k = it.length - 1; k >= 0; k--) { const j = it[k], d = Q.s[j] - s; if (d > hl + 1.1) break; if (Math.abs(d) < hl + Q.hl[j] + gap && (!l.two || !lane || !Q.lane[j] || lane == Q.lane[j])) return false; } return true; }
  // joins line l at s, wherever it is now: keeps its place in the world and settles onto the belt
  attach(i, l, s, lv = l.v) { const Q = this.Q, p = l.path; O.k = 0; p.at(s, O); this.k[i] = O.k; const dx = Q.x[i] - O.x, dz = Q.z[i] - O.z; Q.lat[i] = dx * Math.sin(O.ry) + dz * Math.cos(O.ry); Q.dy[i] = Q.y[i] - O.y; let a = Q.ry[i] - O.ry; a -= Math.round(a / (2 * PI)) * 2 * PI; Q.ang[i] = a; Q.s[i] = s; Q.lv[i] = lv; Q.line[i] = l.i; Q.hl[i] = Q.l[i] / 2; Q.moving[i] = 1; Q.hand[i] = -1; this.still[i] = 0; l.quiet = false; const it = l.items; let k = it.length; while (k && Q.s[it[k - 1]] < s) k--; it.splice(k, 0, i); }
  detach(i) { const Q = this.Q, l = this.L[Q.line[i]]; if (!l) return; const k = l.items.indexOf(i); if (k >= 0) l.items.splice(k, 1); l.plan?.delete(i); if (l.jam?.i == i) l.jam.i = -1; Q.line[i] = -1; }
  laneFor(i) { return this.Q.w[i] < .48 ? (this.Q.seed[i] >> 3 & 1 ? 1 : -1) : 0; }
  // a short flight along an arc: from the hand, off a tray, into a bag. to = {x, y, z, ry} or a function giving one
  fly(i, T, to, done, arc = .12) { const Q = this.Q; Q.moving[i] = 1; Q.hand[i] = -1; this.flying.push({ i, t: 0, T, to, done, arc, x: Q.x[i], y: Q.y[i], z: Q.z[i], ry: Q.ry[i], rz: Q.rz[i], rx: Q.rx[i] }); }
  // ---- one tick
  step(dt) { this.stepLoop(dt); for (const l of this.order) if (l.items.length) this.stepLine(l, dt); else this.idle(l, dt); this.stepTrays(dt); if (this.flying.length) this.stepFly(dt); }
  idle(l, dt) { if (l.slide) return; const run = l.jam || l.stop ? 0 : this.hub.running(l) ? l.vmax : 0; l.v += Math.max(-.1, Math.min(.2, run - l.v)); this.v[l.i] = l.v; this.s[l.i] += l.v * dt; this.n[l.i] = 0; this.state[l.i] = l.jam ? 2 : 0; }
  stepLine(l, dt) { const Q = this.Q, it = l.items, S = Q.s, H = Q.hl; let blocked = l.jam || l.stop ? 1 : 0;
    if (l.kind == 'induct') this.stepInduct(l, dt);
    else if (l.each) { // everybody for himself
      const chute = l.slide, sing = l.kind == 'sing', base = blocked ? 0 : l.vmax; l.v += Math.max(-.25, Math.min(.15, base - l.v));
      for (let k = 0; k < it.length; k++) { const i = it[k]; let v = Q.lv[i]; const s0 = S[i]; let max = 1e9; if (k) { const j = it[k - 1]; if (sing) { const u = Math.min(1, S[i] / (l.len * .55)); max = Math.max(s0, S[j] - (H[j] + H[i] + .05) * u * u * (3 - 2 * u)); } else max = S[j] - H[j] - H[i] - .02; }
        if (chute) { O.k = this.k[i]; l.path.at(s0, O); const down = O.pitch < -.12, a = down ? 1.5 + (-O.pitch - .3) * 6 : v > .5 ? -1.9 : .3; v = Math.max(.12, Math.min(down ? 2.3 : 9, v + a * dt)); if (!down && v < .55) v = Math.min(.55, v + .05); if (blocked) v = 0; } else v += Math.max(-.4, Math.min(.18, l.v - v));
        let s = s0 + v * dt; if (s > max) { s = Math.max(s0, max); if (!sing) { if (v > .5 && chute) Q.ang[i] += (Q.seed[i] % 7 - 3) * .02 * v; v = Math.min(v, (s - s0) / dt); } }
        if (!k) { if (l.to) { if (s >= l.end) { if (this.pass(i, l, s - l.end, Math.max(v, .2))) { k--; continue; } s = l.end; v = 0; } } else if (s > l.end - H[i]) { s = l.end - H[i]; v = 0; } }
        Q.lv[i] = v; S[i] = s; this.place(i, l, dt, sing ? s / l.len : 0); }
      this.n[l.i] = it.length; this.v[l.i] = l.v; this.s[l.i] += l.v * dt; this.state[l.i] = l.jam ? 2 : it.length && Q.lv[it[0]] < .03 ? 1 : 0;
    } else { const run = blocked ? 0 : l.vmax; l.v = Math.max(0, l.v + Math.max(-.3, Math.min(.2, run - l.v))); let d = l.v * dt; const i = it[0]; if (S[i] + d >= l.end && l.v > 0 && !this.pass(i, l, S[i] + d - l.end, l.v)) { d = Math.max(0, l.end - S[i]); l.v = 0; blocked = 1; }
      if (d > 0 || !l.quiet) for (let k = 0; k < it.length; k++) { const i = it[k]; S[i] += d; Q.lv[i] = l.v; this.place(i, l, dt, 0); } l.quiet = l.v == 0 && it.every(i => this.still[i] == 2); if (l.kind == 'tunnel') this.scan(l, d);
      this.n[l.i] = it.length; this.v[l.i] = l.v; this.s[l.i] += d; this.state[l.i] = l.jam ? 2 : blocked && it.length ? 1 : 0; } }
  // over the end of a belt: straight on or from the side
  pass(i, l, over, v) { const t = l.to, Q = this.Q; if (t == null || l.jam || t.stop || t.jam) return false; if (l.kind == 'sing' && this.core.t - l.last < .56) return false; const lane = t.two ? l.two ? Q.lane[i] : this.laneFor(i) : 0, s = l.at + (l.at ? 0 : Math.min(over, .3)), hl = Q.l[i] / 2, gap = l.at ? (t.id == 'CR' && l.id != 'PK' ? .35 : .1) : t.kind == 'gap' ? .16 : .04; if (!this.room(t, s, hl, lane, gap)) return false;
    if (l.at && this.upstream(t, s, hl, lane) && this.core.t - (l.tw ||= this.core.t) < 4) return false; l.tw = 0; l.items.splice(l.items.indexOf(i), 1); l.last = this.core.t; l.out = (l.out || 0) + 1; Q.lane[i] = lane; this.attach(i, t, s, v); this.hub.onto(i, t, l); if (!t.slide && t.kind != 'gap' && this.core.rng.next() < this.hub.jamChance * (Q.l[i] > .8 ? 5 : 1)) this.jam(t, i); this.place(i, t, .1, 0); return true; }
  // coming in from the side: the ones already on the belt have right of way
  upstream(t, s, hl, lane) { const Q = this.Q; if (t.v < .1) return false; for (const j of t.items) { const d = s - Q.s[j]; if (d > 0 && d < hl + Q.hl[j] + .22 && (!lane || !Q.lane[j] || lane == Q.lane[j])) return true; } return false; }
  jam(l, i) { if (l.jam) return; l.jam = { i, t: this.core.t, line: l }; if (i >= 0) { this.Q.ang[i] += .55; this.still[i] = 0; } l.quiet = false; this.stats.jams++; this.hub.jammed(l, i); }
  // from belt metres to the world
  place(i, l, dt, u) { const Q = this.Q, lv = Q.lv[i]; if (this.still[i]) { if (lv < .005) { if (this.still[i] < 2) { this.prev(i); this.still[i] = 2; } return; } this.still[i] = 0; }
    O.k = this.k[i]; l.path.at(Q.s[i], O); this.k[i] = O.k; const lt = l.two ? Q.lane[i] * .25 * (l.kind == 'sing' ? Math.max(0, 1 - Math.max(0, u - .35) * 2.6) : 1) : 0, go = .5 * dt + lv * dt * .4; let e = lt - Q.lat[i]; Q.lat[i] += Math.abs(e) < go ? e : Math.sign(e) * go;
    const dy = Q.dy[i]; if (dy) Q.dy[i] = dy > 0 ? Math.max(0, dy - .09 - dy * .25) : Math.min(0, dy + .1); const a0 = Math.round(Q.ang[i] / PI) * PI, want = a0 + (l.kind == 'sing' || l.kind == 'gap' || l.kind == 'tunnel' ? 0 : ((Q.seed[i] >> 5 & 15) - 7.5) * (l.two ? .025 : .008)); e = want - Q.ang[i]; if (l.jam?.i != i) Q.ang[i] += Math.max(-.12, Math.min(.12, e * .12)); else e = 0;
    this.prev(i); const sr = Math.sin(O.ry), cr = Math.cos(O.ry); Q.x[i] = O.x + sr * Q.lat[i]; Q.z[i] = O.z + cr * Q.lat[i]; Q.y[i] = O.y + Q.dy[i]; const ang = Q.ang[i]; this.turn(i, O.ry + ang); const rz = O.pitch * Math.cos(ang), rx = -O.pitch * Math.sin(ang); Q.rz[i] += (rz - Q.rz[i]) * .35; Q.rx[i] += (rx - Q.rx[i]) * .35;
    if (lv < .005 && Math.abs(lt - Q.lat[i]) < .01 && Q.dy[i] == 0 && Math.abs(e) < .02 && Math.abs(rz - Q.rz[i]) < .01) this.still[i] = 1; }
  prev(i) { const Q = this.Q; Q.px[i] = Q.x[i]; Q.py[i] = Q.y[i]; Q.pz[i] = Q.z[i]; Q.pry[i] = Q.ry[i]; Q.prz[i] = Q.rz[i]; Q.prx[i] = Q.rx[i]; }
  turn(i, ry) { const Q = this.Q; Q.ry[i] = ry; const d = ry - Q.pry[i]; if (d > PI || d < -PI) Q.pry[i] += Math.round(d / (2 * PI)) * 2 * PI; }
  // the reader: half way through the tunnel every parcel is measured, weighed and read
  scan(l, d) { const Q = this.Q, m = l.len / 2; for (const i of l.items) if (Q.s[i] >= m && Q.s[i] - d < m) { const t = this.tunnels[l.id]; t.flash = this.core.t; t.i = i; t.read = this.hub.read(i, l); } }
  // ---- the last metres before the sorter: each parcel gets a free carrier and arrives together with it
  stepInduct(l, dt) { const Q = this.Q, it = l.items, S = Q.s, A = this.loop, P = LOOP.pitch, t = this.core.t; l.v += (l.vmax - l.v) * .2; for (let k = 0; k < it.length; k++) { const i = it[k], pl = l.plan.get(i); let s = S[i], v = l.vmax;
      if (pl) { if (A.v < LOOP.v * .95) pl.t += dt * (1 - A.v / LOOP.v); const T = pl.t - t; if (T <= dt * .6) { this.onto(i, l, pl.c); k--; continue; } v = Math.min(3, (l.len - s) / T); s = Math.min(l.len, s + v * dt); }
      else { const first = !k || l.plan.has(it[k - 1]), lim = first ? l.hold : S[it[k - 1]] - Q.hl[it[k - 1]] - Q.hl[i] - .06; s = Math.min(Math.max(s, lim), s + v * dt); if (first && s >= l.hold - .25) l.wait = Math.min(99, l.wait + dt); if (first && s >= l.hold - .25 && A.v > LOOP.v * .95 && !l.stop && !this.hungry(l)) { const u = l.at - A.s - A.v * (l.len - s) / (Q.lv[i] > 1 ? 2.3 : 1.85); for (let q = 0; q < 2; q++) { const f = Math.floor(u / P) - q, c = mod(f, LOOP.n), ta = (l.at - A.s - f * P) / A.v; if (A.car[c] < 0 && !A.res[c] && ta < (l.len - s) / 1.1) { A.res[c] = 1; l.wait = 0; l.plan.set(i, { c, t: t + ta }); break; } } } }
      Q.lv[i] = (s - S[i]) / dt; S[i] = s; this.place(i, l, dt, 0); }
    this.n[l.i] = it.length; this.v[l.i] = l.v; this.s[l.i] += l.v * dt; this.state[l.i] = it.length && Q.lv[it[0]] < .05 ? 1 : 0; }
  // fair shares: whoever has waited much longer than l goes first, so a feeding line far down the loop is never starved
  hungry(l) { for (const m of this.inducts) if (m != l && m.items.length && m.wait > l.wait + 9) return true; return false; }
  onto(i, l, c) { const Q = this.Q, A = this.loop; this.detach(i); A.res[c] = 0; if (A.car[c] >= 0) throw new Error('carrier taken'); A.car[c] = i; Q.line[i] = -2; Q.lv[i] = c; Q.moving[i] = 1; Q.dy[i] = Q.lat[i] = 0; this.stats.induct++; this.hub.inducted(i, l); this.aim(i); }
  // sets how many metres it still rides to its way out
  aim(i) { const A = this.loop, o = this.outs[this.out[i]] || this.outBy.EX, here = mod(this.Q.lv[i] * LOOP.pitch + A.s, LOOP.path.len); this.Q.rem[i] = mod(o.trig - here, LOOP.path.len); }
  setOut(i, o) { this.out[i] = o; if (this.Q.line[i] == -2) this.aim(i); }
  stepLoop(dt) { const A = this.loop, Q = this.Q, len = LOOP.path.len; A.v = Math.max(0, A.v + Math.max(-.12, Math.min(.06, (A.on ? LOOP.v : 0) - A.v))); const d = A.v * dt; A.ps = A.s; A.s += d; if (A.s >= len * 1000) { A.s -= len * 1000; A.ps -= len * 1000; } let n = 0;
    for (let c = 0; c < LOOP.n; c++) { const i = A.car[c]; if (i < 0) continue; n++; Q.rem[i] -= d; if (Q.rem[i] <= 0 && d && this.throwOut(i, c)) continue; O.k = A.k[c]; LOOP.path.at(mod(c * LOOP.pitch + A.s, len), O); A.k[c] = O.k; this.prev(i); Q.x[i] = O.x; Q.z[i] = O.z; Q.y[i] = O.y; const a0 = Math.round(Q.ang[i] / PI) * PI; Q.ang[i] = a0 + (Q.ang[i] - a0) * .8; this.turn(i, O.ry + Q.ang[i]); Q.rz[i] *= .6; Q.rx[i] *= .6; } this.stats.on = n; }
  // the carrier's little belt fires: the parcel leaves on a diagonal, if the chute has room
  throwOut(i, c) { const A = this.loop, Q = this.Q, o = this.outs[this.out[i]] || this.outBy.EX, slip = this.hub.slip(i, o, c); if (slip) { this.setOut(i, slip.i); return false; } const l = o.L, last = l.items[l.items.length - 1], tail = last == null ? 99 : Q.s[last] - Q.hl[last]; if (l.stop || !this.hub.mayOut(i, o) || tail < Q.l[i] / 2 + .35 || last != null && Q.lv[last] < .2 && tail < 2.2) { Q.rem[i] += LOOP.path.len; this.stats.laps++; this.hub.lap(i, o); return false; }
    A.car[c] = -1; A.fire[c] = this.core.t; A.side[c] = o.side || 1; Q.P[i].carrier = c; this.attach(i, l, Math.max(0, -Q.rem[i]), A.v); this.place(i, l, .1, 0); o.count++; this.stats.out++; this.hub.sorted(i, o); return true; }
  // ---- small sort: tilting trays
  stepTrays(dt) { const A = this.trays, Q = this.Q, len = SMALL.path.len; A.v = Math.max(0, A.v + Math.max(-.08, Math.min(.05, (A.on ? SMALL.v : 0) - A.v))); const d = A.v * dt; A.ps = A.s; A.s += d; if (A.s >= len * 1000) { A.s -= len * 1000; A.ps -= len * 1000; } if (!d) return; let n = 0;
    for (let c = 0; c < SMALL.n; c++) { const i = A.car[c]; if (i < 0) continue; n++; Q.rem[i] -= d; if (Q.rem[i] <= 0) { const b = this.hub.bagFor(i); if (b) { A.car[c] = -1; A.fire[c] = this.core.t; A.side[c] = 1; Q.line[i] = -1; this.fly(i, .7, { x: b.x, y: b.y - .55 + Math.min(.4, b.fill * .5), z: b.z, ry: Q.ry[i] + .5 }, () => this.hub.intoBag(i, b), .05); continue; } Q.rem[i] += len; }
      O.k = A.k[c]; SMALL.path.at(mod(c * SMALL.pitch + A.s, len), O); A.k[c] = O.k; this.prev(i); Q.x[i] = O.x; Q.y[i] = O.y; Q.z[i] = O.z; this.turn(i, O.ry + PI / 2); } this.stats.trays = n; }
  // the free tray that comes past place `at` in T seconds, or -1
  tray(at, T) { const A = this.trays, c = mod(Math.round((at - A.s - A.v * T) / SMALL.pitch), SMALL.n); return A.v > .5 && A.car[c] < 0 && !A.res[c] ? c : -1; }
  trayPos(c, o) { o.k = 0; SMALL.path.at(mod(c * SMALL.pitch + this.trays.s, SMALL.path.len), o); o.ry += PI / 2; return o; }
  onTray(i, c) { const Q = this.Q; this.trays.car[c] = i; this.trays.res[c] = 0; Q.line[i] = -3; Q.rem[i] = mod(this.hub.bagTrig(i) - (c * SMALL.pitch + this.trays.s), SMALL.path.len); Q.rz[i] = Q.rx[i] = Q.prz[i] = Q.prx[i] = 0; }
  stepFly(dt) { const Q = this.Q, F = this.flying; for (let n = F.length - 1; n >= 0; n--) { const f = F[n], i = f.i; f.t += dt; const u = Math.min(1, f.t / f.T), e = u * u * (3 - 2 * u), T = typeof f.to == 'function' ? f.to() : f.to; this.prev(i); Q.x[i] = f.x + (T.x - f.x) * e; Q.z[i] = f.z + (T.z - f.z) * e; Q.y[i] = f.y + (T.y - f.y) * e + f.arc * 4 * u * (1 - u); let a = T.ry - f.ry; a -= Math.round(a / PI) * PI; Q.ry[i] = f.ry + a * e; Q.rz[i] = f.rz * (1 - e); Q.rx[i] = f.rx * (1 - e); if (u >= 1) { F[n] = F[F.length - 1]; F.pop(); f.done?.(); } } }
  // slower things, twice a second: how full the chutes are
  slow() { const Q = this.Q; for (const l of this.L) if (l.slide || l.kind == 'roller') { let f = 0; const it = l.items; for (let k = it.length - 1; k >= 0; k--) if (Q.lv[it[k]] < .08) { f = 1 - (Q.s[it[k]] - Q.hl[it[k]]) / l.end; break; } this.fill[l.i] = Math.max(0, Math.min(1, f)); } }
}
