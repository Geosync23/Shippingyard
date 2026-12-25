// UP THE CRANE: stairs and ladders that move with the crane, the seat in the cabin, and how one operator takes over from the other.
import { slow } from './slow.js'; import { POSE } from '../people.js'; import { STS, RTG, RMG, MHC, seatAt } from '../../shared/cranegeo.js';
const GEO = { sts: STS, rtg: RTG, rmg: RMG, mhc: MHC }, TAU = Math.PI * 2;
const path = c => { const K = GEO[c.kind], rel = c.kind == 'rtg' || c.kind == 'mhc'; return K.climb.map(([dx, y, z]) => [dx, y, rel ? z : z - (c.z || 0)]); };
const still = c => c.px == null || Math.abs(c.x - c.px) < .004;
export class Climb { constructor(crew) { this.crew = crew; this.sim = crew.sim; this.P = this.sim.people; this.swaps = 0; this.forced = 0; this.up = new Map(); /* crane id -> who stands at the top and waits */ }
  foot(c) { const q = path(c)[0]; return { x: c.x + q[0], z: (c.z || 0) + q[2] }; }
  // walks the stairs as a passenger of the crane: d metres along the path
  *climb(s, c, up) { const { P } = this, p = s.p, A = P.A, i = p.i, L = path(c), S = [0]; for (let k = 1; k < L.length; k++) S.push(S[k - 1] + Math.hypot(L[k][0] - L[k - 1][0], L[k][1] - L[k - 1][1], L[k][2] - L[k - 1][2])); const len = S[S.length - 1]; let d = up ? 0 : len, h = A.ry[i], g = 1;
    const at = o => { let k = 1; while (k < S.length - 1 && S[k] < d) k++; const a = L[k - 1], b = L[k], t = (d - S[k - 1]) / (S[k] - S[k - 1] || 1), dx = b[0] - a[0], dz = b[2] - a[2]; o.x = c.x + a[0] + dx * t; o.y = a[1] + (b[1] - a[1]) * t; o.z = (c.z || 0) + a[2] + dz * t; g = Math.abs(b[1] - a[1]) > 1.6 * Math.hypot(dx, dz) ? 2 : Math.abs(b[1] - a[1]) > .5 ? 1 : 0; const want = Math.hypot(dx, dz) < .05 ? h : Math.atan2(dx * (up || g == 2 ? 1 : -1), dz * (up || g == 2 ? 1 : -1)); let e = want - h; e -= Math.round(e / TAU) * TAU; h += Math.max(-.25, Math.min(.25, e * .3)); o.ry = h; };
    P.sitAt(p, at, true); A.sit[i] = 0; for (; ;) { const v = g == 2 ? .75 : g ? .95 : 1.3; d += (up ? v : -v) * .1; P.A.pose[i] = g == 2 ? POSE.climb : POSE.walk; A.speed[i] = v; if (up ? d >= len : d <= 0) break; yield .1; } d = up ? len : 0; A.speed[i] = 0; A.pose[i] = 0; if (!up) { yield* slow(() => still(c)); P.off(p); } }
  seat(s, c) { const { P } = this, p = s.p; P.sitAt(p, o => seatAt(c, o), true); P.A.sit[p.i] = 56; P.pose(p, 'operate'); P.A.bare[p.i] |= 2; c.op = p.i; c.operator = p.i; s.post.holder = s; s.inCab = c; P.log(p, `In the seat of ${c.name || c.id}`); if (s.job != 'floater' && s.state == 'on') this.crew.took(s); }
  leave(s, c) { const p = s.p; if (c.op === p.i) c.op = c.operator = null; if (s.post.holder == s) s.post.holder = null; s.inCab = null; this.P.A.bare[p.i] &= ~2; }
  // to the foot of the crane; the crane may have moved on in the meantime
  *reach(s, c) { const { P } = this, A = P.A; for (let n = 0; n < 12; n++) { const f = this.foot(c); if (n == 0) yield* this.crew.bus.go(s, f.x, f.z); else yield* P.walk(s.p, f.x, f.z, { grid: 'out' }); const g = this.foot(c); if (Math.hypot(A.x[s.p.i] - g.x, A.z[s.p.i] - g.z) < 1.4 && still(c)) return; yield 1; } }
  // the one who comes: up the stairs, waits at the landing until the crane stops for the change, sits down
  *takeOver(s, c) { const { P } = this; P.say(s.p, `Walks to ${c.name || c.id}`); yield* this.reach(s, c); P.say(s.p, `Climbs up ${c.name || c.id}`); yield* this.climb(s, c, true); const old = s.post.holder; if (!old) { this.seat(s, c); return; }
    P.say(s.p, 'Waits at the cabin door'); s.swap = false; this.up.set(c.id, s); const t = this.sim.t; yield* slow(() => s.swap || !c.load && this.sim.t - t > 200 && Math.abs((c.trolley ?? 0) - this.rest(c)) < 2 || this.sim.t - t > 900); if (!s.swap) { this.forced++; yield* this.change(c, s); } this.up.delete(c.id); yield* slow(() => s.inCab == c); }
  rest(c) { const K = GEO[c.kind]; return c.kind == 'mhc' ? c.trolley ?? 0 : c.kind == 'rtg' ? c.z + K.rest : K.rest; }
  *change(c, s) { const old = s.post.holder; this.swaps++; if (old && old != s) { const w = `Hands over to ${s.p.name}`; this.P.say(old.p, w); this.leave(old, c); old.release = old.release || 'relief'; old.goDown = true; this.P.A.pose[old.p.i] = 0; this.P.A.sit[old.p.i] = 0; yield 1.6; } this.seat(s, c); this.P.say(s.p, `Takes over ${c.name || c.id}`); yield 2.2; }
  // asked by the terminal between two moves
  due(c) { return this.up.has(c.id); }
  *relieve(c) { const s = this.up.get(c.id); if (!s) return; this.up.delete(c.id); yield* this.change(c, s); s.swap = true; }
}
