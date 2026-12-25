// HOW CRANES MOVE. Every crane has a goal (x, load position z, hoist y) and a list of obstacles; step() drives gantry, trolley, hoist and boom with real acceleration,
// lets trolley and hoist overlap where the way is free, lets the load swing a little and slows down before it lands.
import { STS, RTG, MHC, boxH } from '../../shared/cranegeo.js'; import { LID } from '../../shared/harbourplan.js'; import { MHC_RANGE } from '../../shared/termplan.js';
export const H = u => u.lidOf ? LID.H : boxH(u.type);
// hoist loaded, hoist empty, its acceleration; trolley; gantry (m/s, m/s2)
const SPEED = { sts: { hl: 1.75, he: 2.9, ha: 1.2, tv: 4.2, ta: .95, gv: 1.15, ga: .22, rope: STS.railY - 2 }, rtg: { hl: .95, he: 1.45, ha: .8, tv: 1.9, ta: .6, gv: 2.7, ga: .42, rope: RTG.girderY },
  mhc: { hl: 1.7, he: 2.6, ha: 1, sv: .2, sa: .055, rv: 1.6, ra: .5, gv: .7, ga: .15, rope: MHC.pivotY + 24 } };
const HALF = 1.3; // half width of a box plus a little air
export function makeCrane(o) { const c = { x: 0, z: 0, ry: 0, trolley: 0, hoist: 12, boom: 0, spread: 1, sway: 0, slew: 0, radius: 16, flip: 0, locked: 0, quiet: false, load: null, lid: false, op: null, state: 'idle', phase: 'wait', fault: null, moves: 0, cycle: 0, avg: 0, queue: [], next: [], tilt: 0,
    vx: 0, vt: 0, vh: 0, vs: 0, vr: 0, sv: 0, tx: 0, tz: 0, ty: 12, tb: 0, tspread: 1, ts: 0, tr: 16, obs: [], safe: 14, at: true, ox: 0, oz: 0, tox: 0, stop: false, id: undefined, kind: undefined, name: undefined, block: undefined, S: null, px: 0, pz: 0, ptrolley: 0, phoist: 0, pboom: 0, psway: 0, pslew: 0, pradius: 0, pspread: 0, yf: null, operator: null, turned: 0, turnTo: 0, n: undefined, lane: undefined, berths: undefined, sx: undefined, tks: undefined, w: undefined, shipObj: undefined, ship: undefined, bay: undefined, nx: undefined, there: undefined, last: undefined, push: undefined, coneZ: undefined, hang: undefined, want: undefined, dry: undefined, ...o }; /* every field from the start: cranes of one shape are quicker */
  c.S = SPEED[c.kind]; c.tx = c.x; c.tz = c.trolley; c.ty = c.hoist; c.ts = c.slew; c.tr = c.radius; c.tb = c.boom; snap(c); return c; }
function snap(c) { c.px = c.x; c.pz = c.z; c.ptrolley = c.trolley; c.phoist = c.hoist; c.pboom = c.boom; c.psway = c.sway; c.pslew = c.slew; c.pradius = c.radius; c.pspread = c.spread; }
const R = new Float64Array(2); // result of ax(): place, speed (a typed array: numbers in variables of a module are made anew at every change)
function ax(p, v, t, max, acc, dt) { const d = t - p, a = Math.abs(d); if (a < .012 && Math.abs(v) < .12) { R[0] = t; R[1] = 0; return; } const w = Math.min(max, Math.sqrt(1.7 * acc * a), a / dt) * Math.sign(d); let dv = w - v; const m = acc * dt * (Math.abs(w) < Math.abs(v) ? 1.6 : 1); if (dv > m) dv = m; else if (dv < -m) dv = -m; const n = v + dv, q = p + n * dt; if ((t - q) * d < 0 && Math.abs(n) < .5) { R[0] = t; R[1] = 0; } else { R[0] = q; R[1] = n; } }
const over = (c, a, b, hw) => { let m = .1; const lo = Math.min(a, b) - hw, hi = Math.max(a, b) + hw; for (const o of c.obs) if (o.b > lo && o.a < hi && o.top > m) m = o.top; return m; };
// nothing to do and nothing swinging: a crane at rest costs nothing until somebody gives it a goal
const rest = c => c.at && !c.load && !c.yf && c.vx === 0 && c.vh === 0 && c.hoist === c.ty && c.x === c.tx && c.boom === c.tb && c.spread === c.tspread && c.sway < .001 && c.sway > -.001 && c.sv < .001 && c.sv > -.001 && Math.abs(c.ox - c.tox) < .002 && Math.abs(c.oz) < .002 && (c.kind == 'mhc' ? c.slew === c.ts && c.radius === c.tr && c.vs === 0 && c.vr === 0 : c.trolley === c.tz && c.vt === 0);
export function step(c, dt) { if (rest(c)) { if (!c.quiet) { snap(c); c.quiet = true; } return; } c.quiet = false; snap(c); if (c.yf) c.ty = c.yf(); const S = c.S, stop = c.stop, u = c.load, bot = u ? H(u) : 0, hw = u?.lidOf ? u.w / 2 : HALF;
  if (c.boom != c.tb && !stop) { const d = Math.sign(c.tb - c.boom) * dt / 34; c.boom = Math.abs(c.tb - c.boom) < Math.abs(d) ? c.tb : c.boom + d; }
  if (c.spread != c.tspread) { const d = Math.sign(c.tspread - c.spread) * dt / 5; c.spread = Math.abs(c.tspread - c.spread) < Math.abs(d) ? c.tspread : c.spread + d; }
  // gantry: only with the load high up
  const far = Math.abs(c.tx - c.x) > .012; if (far || c.vx) { const go = !stop && (c.kind == 'mhc' ? c.hoist > 14 : c.hoist >= Math.min(c.safe, c.kind == 'sts' ? 27 : 16) - .6) && (c.kind != 'sts' || c.boom == c.tb); ax(c.x, c.vx, go ? c.tx : c.x + c.vx * Math.abs(c.vx) / (2 * S.ga), S.gv, S.ga, dt); c.x = R[0]; c.vx = go || Math.abs(R[1]) > .02 ? R[1] : 0; }
  if (c.kind == 'mhc') return mhc(c, dt, bot, far, stop);
  // trolley: as far as the hoist allows
  const z = c.trolley, dir = Math.sign(c.tz - z), left = Math.abs(c.tz - z), hv = u ? S.hl : S.he; let lim = c.tz; const halt = z + c.vt * Math.abs(c.vt) / (2 * S.ta);
  if (stop || far && c.hoist < c.safe - .6) lim = halt; else if (left > .12 && !far) for (const o of c.obs) { if (o.top + bot + .3 <= c.hoist) continue; const lo = Math.min(z, c.tz) - hw, hi = Math.max(z, c.tz) + hw; if (o.b <= lo || o.a >= hi) continue; const d = dir > 0 ? o.a - (z + hw) : z - hw - o.b, up = (o.top + bot + .4 - c.hoist) / hv * 1.1 + .7; if (d > 0 && d / Math.max(1, Math.abs(c.vt)) > up) continue; const e = z + dir * Math.max(0, d - .1); if (dir > 0 ? e < lim : e > lim) lim = e; }
  const v0 = c.vt; ax(z, c.vt, lim, S.tv, S.ta, dt); c.trolley = R[0]; c.vt = R[1];
  // the load swings behind the trolley, the driver catches it
  const L = Math.max(4, S.rope - c.hoist), w2 = 9.8 / L, low = left < .5 && c.hoist - c.ty < 2.5; c.sv += (-w2 * c.sway - (low ? 2.6 : .75) * Math.sqrt(w2) * c.sv - (c.vt - v0) / dt * .3) * dt; c.sway += c.sv * dt; if (low) c.sway *= .93; c.tilt = c.sway * .02;
  // hoist
  let ty; const near = Math.abs(c.tz - c.trolley) < .12 && !far; if (stop) ty = c.hoist + c.vh * Math.abs(c.vh) / (2 * S.ha); else if (far) ty = c.safe; else if (near && Math.abs(c.sway) < .16) ty = c.ty; else ty = Math.max(over(c, c.trolley, c.tz, hw) + bot + .55, c.ty);
  hoist(c, dt, ty, near, hv); c.at = !stop && near && !far && Math.abs(c.hoist - c.ty) < .03 && Math.abs(c.sway) < .1; settle(c, dt); }
function hoist(c, dt, ty, near, hv) { const max = c.kind == 'sts' ? STS.hoistMax : c.kind == 'rtg' ? RTG.hoistMax : MHC.hoistMax; ty = Math.min(max, Math.max(.5, ty)); if (near && c.hoist > ty) hv = Math.min(hv, .45 + (c.hoist - ty) * .8); ax(c.hoist, c.vh, ty, hv, c.S.ha, dt); c.hoist = R[0]; c.vh = R[1]; }
function settle(c, dt) { const k = Math.min(1, dt * 1.2); c.ox += (c.tox - c.ox) * k; c.oz *= 1 - k; }
// mobile harbour crane: turns through the east, so its angle runs from about -PI/2 (sea) over 0 to +PI/2 (land)
function mhc(c, dt, bot, far, stop) { const S = c.S; if (!far && c.want) { const dx = c.want.x - c.x, dz = c.want.z - c.z; c.ts = Math.atan2(-dz, dx); if (c.want.z < c.z && c.ts < 0) c.ts += 2 * Math.PI; if (c.want.z > c.z && c.ts > 0) c.ts -= 2 * Math.PI; c.tr = Math.max(MHC.rMin, Math.min(MHC.rMax, Math.hypot(dx, dz))); }
  const ds = Math.abs(c.ts - c.slew), dr = Math.abs(c.tr - c.radius), near = !far && ds * c.radius < .15 && dr < .1, safe = Math.min(MHC.hoistMax, c.safe + bot), z = c.z - c.radius * Math.sin(c.slew), free = c.hoist > safe - .5 || near || z < -2 && (c.ts > 0 && c.slew > .6 || c.slew / S.sv > (safe - c.hoist) / S.hl + 1);
  const v0 = c.vs; ax(c.slew, c.vs, stop || !free || far ? c.slew + c.vs * Math.abs(c.vs) / (2 * S.sa) : c.ts, S.sv, S.sa, dt); c.slew = R[0]; c.vs = R[1]; ax(c.radius, c.vr, stop || !free || far ? c.radius : c.tr, S.rv, S.ra, dt); c.radius = R[0]; c.vr = R[1];
  const L = Math.max(4, S.rope - c.hoist), w2 = 9.8 / L; c.sv += (-w2 * c.sway - 1.1 * Math.sqrt(w2) * c.sv - (c.vs - v0) / dt * c.radius * .1) * dt; c.sway += c.sv * dt; if (near) c.sway *= .94; c.tilt = c.sway * .02;
  let ty; if (stop) ty = c.hoist; else if (far) ty = Math.max(16, safe); else if (near && Math.abs(c.sway) < .16) ty = c.ty; else if (z < -3 && c.ts > 0 && c.slew > .5) ty = Math.max(c.ty, 5 + bot); else ty = safe; hoist(c, dt, ty, near, bot ? S.hl : S.he);
  c.trolley = c.z - Math.sin(c.slew) * c.radius; c.at = !stop && near && Math.abs(c.hoist - c.ty) < .03 && Math.abs(c.sway) < .1; settle(c, dt); }
// the place of the hanging load
export function hang(c, o) { if (c.kind == 'mhc') { const r = c.radius + c.sway; o.x = c.x + Math.cos(c.slew) * r + c.ox; o.z = c.z - Math.sin(c.slew) * r + c.oz; } else { o.x = c.x + c.ox; o.z = c.trolley + c.sway + c.oz; } o.y = c.hoist; return o; }
// ---- goals for the tasks. y = height of the spreader's underside at the end (a function where the ship moves)
export function* to(c, x, z, y, obs, safe) { if (obs) c.obs = obs; if (safe != null) c.safe = safe; if (c.kind == 'mhc') { c.want = { x, z }; const far = Math.hypot(x - c.x, z - c.z) > MHC.rMax - .3; if (far) { const h = Math.sqrt(Math.max(0, (MHC.rMax - .5) ** 2 - (z - c.z) ** 2)); c.tx = Math.max(MHC_RANGE[0], Math.min(MHC_RANGE[1], x > c.x ? x - h : x + h)); } } else { c.tx = x; c.tz = z; } c.yf = typeof y == 'function' ? y : null; c.ty = c.yf ? y() : y; c.at = false; yield () => c.at; c.yf = null; }
// straight up or down from where it is
export function* lift(c, dy) { c.ty = c.hoist + dy; c.obs = []; if (c.kind != 'mhc') c.tz = c.trolley; c.at = false; yield () => c.at; }
