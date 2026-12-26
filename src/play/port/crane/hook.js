// THE HOOK: rules of the quay crane game, no picture. A trolley, a rope and a load that swings like a pendulum.
// Metres and seconds. z = along the boom (+ is out to sea), y = height of the spreader's underside, s = how far the load hangs out of plumb.
// Everything is steeper than in life (gravity doubled for the swing) so that a swing takes 3 to 6 seconds and can be read by eye.
const cl = (v, a, b) => v < a ? a : v > b ? b : v;
export const G = 30, TOP = 34; //                 for the swing; height where the ropes begin
export const V = { trolley: 6.6, acc: 2.9, brake: 3.6, up: 4.4, down: 4.4, hacc: 4.2, soft: 1.15, bang: 2 }; // fastest speeds; softer than `soft` = gentle touch, harder than `bang` = it is heard in the canteen
export class Hook {
  constructor(o = {}) { Object.assign(this, { z: -19, y: 20, s: 0, vz: 0, vy: 0, vs: 0, a: 0, u: 0, h: 0, zMin: -50, zMax: 36, yMax: 29, load: null, obs: [], goal: null, wind: 0, gust: 0, assist: 0, ev: [], rest: false, held: 0, edge: 0, hits: 0, t: 0, still: 0 }, o); }
  get Z() { return this.z + this.s; }
  get bottom() { return this.y - (this.load ? this.load.h : 0); }
  get half() { return this.load ? this.load.hw : 1.22; }
  get period() { return 2 * Math.PI * Math.sqrt(Math.max(4, TOP - this.y) / G); }
  // how the load would hang out if the trolley stopped now and nobody helped: the width of the swing
  get swing() { const L = Math.max(4, TOP - this.y); return Math.hypot(this.s - this.lean, this.vs * Math.sqrt(L / G)); }
  // wind makes it hang a little askew, light boxes most
  get push() { const h = this.load ? cl(this.load.wt / 32, 0, 1) : 0; return (this.wind + this.gust) * (this.load ? 1.5 - 1.15 * h : .35); }
  get lean() { return this.push * Math.max(4, TOP - this.y) / G; }
  emit(k, d) { this.ev.push({ k, ...d }); }
  step(dt) { while (dt > 1e-6) { const d = Math.min(dt, 1 / 90); this._step(d); dt -= d; } const e = this.ev; this.ev = []; return e; }
  _step(dt) { this.t += dt; const W = this.load ? this.load.wt : 0, heavy = cl(W / 32, 0, 1), L = Math.max(4, TOP - this.y), g = this.goal, over = g ? this.Z - g.z : 0;
    // trolley and hoist follow the thumbs; a heavy box makes both slower
    const vt = cl(this.u, -1, 1) * V.trolley * (1 - .14 * heavy), acc = (Math.abs(vt) < Math.abs(this.vz) || vt * this.vz < 0 ? V.brake : V.acc) * (1 - .22 * heavy); let dv = cl(vt - this.vz, -acc * dt, acc * dt); this.vz += dv; let z = this.z + this.vz * dt; if (z < this.zMin || z > this.zMax) { z = cl(z, this.zMin, this.zMax); dv -= this.vz; this.vz = 0; } this.z = z; this.a = dv / dt;
    let vy = cl(this.h, -1, 1); vy *= vy > 0 ? V.up * (1 - .42 * heavy) : V.down * (1 - .15 * heavy); const gap = this.bottom - this.floor(); if (this.assist && vy < 0 && gap < 2.6) vy = Math.max(vy, -(.75 + gap * 1.1)); this.vy += cl(vy - this.vy, -V.hacc * dt, V.hacc * dt); const y0 = this.y; let y = cl(this.y + this.vy * dt, .3, this.yMax); if (y >= this.yMax && this.vy > 0) this.vy = 0;
    // the pendulum: the trolley pulls, a shorter rope swings faster, wind leans on light boxes
    const push = this.push, rope = (TOP - y - L) / dt; if (!this.rest) { this.vs += (-G / L * this.s - 2 * rope / L * this.vs * .5 - this.a - .1 * this.vs + push) * dt; } else this.vs = 0;
    // flippers and cones: the last metre above the right place they pull the load in
    const mouth = g ? this.bottom - (g.mouth ?? g.top ?? 0) : 9; // in the hold the guides begin at the top of the shaft
    if (g && (mouth > .85 || Math.abs(over) > g.tol * 1.5 || g.aim == null)) g.aim = over; // how well it was aimed, before the guides help
    if (g && mouth < 1.1 && Math.abs(over) < g.tol * 1.25) { const k = cl(1 - mouth / 1.1, 0, 1) * (g.guide ?? 1); this.vs += (-over * 26 * k - (this.vs + this.vz) * 5 * k) * dt; }
    this.s += this.vs * dt; this.y = y; this.collide(y0, dt);
    this.still = Math.abs(this.vs + this.vz) < .5 && this.swing < .45 && Math.abs(this.vy) < .35 ? this.still + dt : 0; }
  // the highest thing right below the load
  floor() { const lo = this.Z - this.half + .06, hi = this.Z + this.half - .06, b = this.bottom + .12; let m = 0; for (const o of this.obs) if (o.b > lo && o.a < hi && o.top > m && o.top < b + .2) m = o.top; return m; }
  collide(y0, dt) { const h = this.load ? this.load.h : 0, hw = this.half, b0 = y0 - h; let touch = null;
    for (const o of this.obs) { const Z = this.Z, b = this.y - h; if (b >= o.top + .006 || Z + hw <= o.a || Z - hw >= o.b) continue;
      if (b0 >= o.top - .16) { if (!touch || o.top > touch.top) touch = o; continue; } // came from above
      const right = Z > (o.a + o.b) / 2, out = right ? o.b + hw - Z : o.a - hw - Z, v = this.vs + this.vz; if (Math.abs(out) > .05 && (right ? v < 0 : v > 0)) { const hit = Math.abs(v); this.s += out; this.vs = -this.vz - v * .3; if (hit > .35) { this.hits++; this.emit('bump', { v: hit, o }); } } else this.s += out; }
    if (!touch) { this.rest = false; this.held = 0; return; }
    const v = -this.vy, g = this.goal, off = g ? this.Z - g.z : 9, right = g && Math.abs(touch.top - g.top) < .3 && Math.abs(off) <= g.tol; this.y = touch.top + h; if (!this.rest) { this.rest = true; this.emit(right ? 'land' : 'edge', { v, off: right ? Math.abs(g.aim ?? off) > g.tol ? Math.sign(g.aim) * g.tol * .6 /* slid in sideways, low over its place: clean, not perfect */ : g.aim ?? off : off, drift: Math.abs(this.vs + this.vz), o: touch }); if (!right) this.edge++; } if (this.vy < 0) this.vy = 0;
    // lying down, the load no longer swings; the trolley can still drag the ropes a little
    this.vs = -this.vz * .2; this.s = right ? g.z - this.z + off * Math.exp(-9 * dt) : this.s; if (right) { this.held += dt; if (this.held > .32 && !g.done) { g.done = true; this.emit('lock', {}); } } }
}
// what one landing is worth. e: the 'land' event
export function grade(e, tol) { const c = Math.abs(e.off) / tol, soft = e.v; if (soft > V.bang) return { q: .2, name: 'Bang' }; if (c < .3 && soft < V.soft) return { q: 1, name: 'Dead centre' }; if (c < .7 && soft < V.soft * 1.25) return { q: .8, name: 'Clean' }; return { q: .5, name: 'Down' }; }
// AN AUTOMATIC DRIVER with human limits: sees everything `lag` seconds late, moves its thumbs only so fast, misjudges by `noise`. skill 0..1
export class Driver {
  constructor(hook, skill = .8, rng = Math.random) { this.k = hook; this.skill = skill; this.rng = rng; this.lag = .34 - .2 * skill; this.mem = []; this.off = 0; this.nt = 0; this.mean = 0; this.u = 0; this.h = 0; }
  step(dt) { const k = this.k, S = this.skill, g = k.goal; this.mem.push([k.t, k.z, k.s, k.vs, k.y, k.vz]); while (this.mem.length > 2 && this.mem[1][0] < k.t - this.lag) this.mem.shift(); const [, z, s, vs, y, vz] = this.mem[0]; if ((this.nt -= dt) < 0) { this.nt = .5 + this.rng() * .6; this.off = (this.rng() - .5) * (1.5 - 1.25 * S); }
    let u = 0, h = 0; if (g) { const hw = k.half + .35, H = k.load ? k.load.h : 0, gz = g.z + this.off, d = gz - z, dir = Math.sign(d); let need = 0; for (const o of k.obs) { const lo = Math.min(z + s, gz) - hw, hi = Math.max(z + s, gz) + hw; if (o.b > lo && o.a < hi && o.top > need) need = o.top; } need += H + (S > .6 ? .7 : 1.4); const cruise = Math.max(need, g.y + .5); void dir;
      const free = y > need - .5 || Math.abs(d) < 1.2, L = Math.max(4, TOP - y), w = Math.sqrt(G / L);
      // go there, but let the trolley follow the load: that is what catching the swing means
      this.mean += (k.lean * (.5 + .5 * S) - this.mean) * dt * 1.2; /* the driver looks at the flag */ const mn = this.mean, sp = s - mn + vs * this.lag * S; const far = Math.abs(d - mn), pull = Math.min(V.trolley, far > 5 ? Math.sqrt(1.9 * (far - 5)) + .42 * w * 5 : .42 * w * far) * Math.sign(d - mn); let v = pull + cl(sp * w * 1.05 * (.25 + .75 * S), -4, 4); if (!free) v = Math.abs(z + s - gz) < 1 ? v : cl(vs * .5, -1, 1); u = v / V.trolley; const at = z + s - gz, sw = Math.hypot(s - this.mean, vs / w), fine = Math.abs(at) < g.tol * (S > .5 ? .5 : 1) && sw < (S > .5 ? .34 : .9), hover = (g.hold || g.top + 1.25) + H;
      if (Math.abs(at) > 1.3 || sw > 1.8 || Math.abs(d) > 2.4) h = cl((cruise - y) * .9, -1, 1); // on the way
      else if (g.hold && !g.held || !fine && !this.sure) h = cl((hover - y) * .8, -1, 1); // above it: calm down first
      else { this.sure = true; const gap = y - g.y; h = -cl(S > .45 ? .13 + gap * .16 : .4 + gap * .2, 0, 1); if (Math.abs(at) > g.tol * 1.3) this.sure = false; } if (g != this.lastG) { this.lastG = g; this.sure = false; }
      if (k.rest && Math.abs(at) > g.tol && !g.done) { h = .7; this.sure = false; } }
    else h = y < 17 ? .8 : 0; // nothing to do yet: up and out of the way
    const r = 4 + 5 * S; this.u += cl(u - this.u, -r * dt, r * dt); this.h += cl(h - this.h, -r * dt, r * dt); k.u = this.u; k.h = this.h; } }
