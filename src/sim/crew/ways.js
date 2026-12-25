// THE GROUND FOR WALKERS: what is solid, what is a walkway, what is a road; the stairs of the operations building; how somebody crosses among trucks.
import { BLOCKS, CARPARK, EMPTIES, HUB, BASIN2 } from '../../shared/layout.js';
import * as P from '../../shared/portplan.js';
const COST = { ground: 5, walk: 1, strip: 1, zebra: 2, road: 26, edge: 9, rail: 7 };
export function outdoors(sim) { const G = sim.nav.grid({ id: 'out', x0: -450, z0: -350.9, x1: 730, z1: 1.1, cell: 2, y: 0 }), road = G.road = new Uint8Array(G.w * G.h), C = G.cost; C.fill(COST.ground);
  // cells whose middle lies in the rectangle; thin rectangles count as `min` wide so that they never fall between two cells
  const fill = (x0, z0, x1, z1, f, min = 1.9) => { const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, hx = Math.max(Math.abs(x1 - x0), min) / 2, hz = Math.max(Math.abs(z1 - z0), min) / 2; for (let b = Math.max(0, Math.floor((cz - hz - G.z0) / 2)); b < G.h; b++) { const z = G.z0 + (b + .5) * 2; if (z > cz + hz) break; if (z < cz - hz) continue; for (let a = Math.max(0, Math.floor((cx - hx - G.x0) / 2)); a < G.w; a++) { const x = G.x0 + (a + .5) * 2; if (x > cx + hx) break; if (x >= cx - hx) f(b * G.w + a); } } };
  const set = c => i => { C[i] = c; }, solid = i => { C[i] = 0; };
  fill(-450, -298, 398, -246, set(COST.rail)); fill(-345, -3.4, 345, 0, set(COST.edge));
  const o = {}; for (const L of sim.traffic.lanes.values()) for (let s = 0; s <= L.len; s += 1) { L.at(s, o); fill(o.x - 1.5, o.z - 1.5, o.x + 1.5, o.z + 1.5, i => { C[i] = COST.road; road[i] = 1; }, 2.6); }
  for (const w of P.WALKS) fill(...w, set(COST.walk)); for (const [z0, z1] of P.QUAY_STRIPS) fill(-342, z0, 330, z1, i => { C[i] = road[i] ? C[i] : COST.strip; }); for (const z of P.ZEBRAS) fill(z.x0, z.z0, z.x1, z.z1, set(COST.zebra));
  // solid things: a little fatter than they are
  for (const b of BLOCKS) fill(b.x0 - .6, b.zs - 24.4, b.x1 + .6, b.zs - 6.2, solid); fill(EMPTIES.x0 - 4, EMPTIES.z0 - 3, EMPTIES.x1 - 2, EMPTIES.z1 + 3, solid); for (const s of P.SOLID) fill(s[0] - .3, s[1] - .3, s[2] + .3, s[3] + .3, solid);
  fill(HUB.x0 - .5, HUB.z0 - .5, HUB.x1 + .5, HUB.z1 + .5, solid); fill(-450, -.6, 730, 2, solid); fill(BASIN2.x0 - .8, BASIN2.z - .4, 730, 2, solid);
  for (const f of P.FENCE) if (f.gate != 'turnstile') { const q = f.gate ? i => { C[i] = 60; } : solid; fill(Math.min(f.a[0], f.b[0]), Math.min(f.a[1], f.b[1]), Math.max(f.a[0], f.b[0]), Math.max(f.a[1], f.b[1]), q, 2.02); }
  fill(P.TURNSTILE.x - 3, P.TURNSTILE.z - 1, P.TURNSTILE.x + 6, P.TURNSTILE.z + 1, set(1));
  for (const zn of [...new Set(CARPARK.map(b => b.zn))]) { const d = CARPARK.find(b => b.zn == zn).dir; fill(354.4, zn - d * 4.6, 394, zn, solid, 1); } // nobody squeezes through between parked cars
  // islands without a way in would make people lost: only what hangs together with the operations building stays open
  const start = G.idx(P.OPS_DOORS[0].out.x, P.OPS_DOORS[0].out.z), seen = new Uint8Array(C.length), Q = [start]; seen[start] = 1; while (Q.length) { const i = Q.pop(), a = i % G.w, b = (i / G.w) | 0; for (const [x, y] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const p = a + x, q = b + y, j = q * G.w + p; if (p < 0 || q < 0 || p >= G.w || q >= G.h || seen[j] || !C[j]) continue; seen[j] = 1; Q.push(j); } } G.islands = 0; for (let i = 0; i < C.length; i++) if (C[i] && !seen[i]) { C[i] = 0; G.islands++; }
  return G; }
export function indoors(sim) { P.opsGrids(sim.nav); const S = P.STAIRS, Y = P.FLOORY; for (const d of P.OPS_DOORS) sim.nav.door({ id: d.id, a: 'out', ax: d.out.x, az: d.out.z, b: 'ops0', bx: d.in.x, bz: d.in.z });
  for (let f = 0; f < 3; f++) sim.nav.door({ id: 'stairs' + f, a: 'ops' + f, ax: S[0].x, az: S[0].z, b: 'ops' + (f + 1), bx: S[5].x, bz: S[5].z, cost: 6, via: S.slice(1, 5).map(p => [p.x, p.z, Y[f] + p.k * (Y[f + 1] - Y[f])]) }); }
// ---- among vehicles. Asked every tick by people.line for everybody who walks outdoors: 0 = go on, 1 = wait, 2 = go round p.block
export function street(sim) { const T = sim.traffic, G = sim.nav.grids.out, A = sim.people.A, road = G.road;
  const off = p => { if (p.blk) { const i = T.blockers.indexOf(p.blk); if (i >= 0) T.blockers.splice(i, 1); p.blk = null; } };
  sim.people.offRoad = off;
  // the nearest place off the road that can be reached in a straight line without walking into a vehicle
  sim.people.refuge = p => { const i = p.i, x = A.x[i], z = A.z[i], a = Math.floor((x - G.x0) / 2), b = Math.floor((z - G.z0) / 2), L = T.list.filter(v => Math.abs(v.x - x) < 34 && Math.abs(v.z - z) < 34), hit = (X, Z) => L.some(v => [v, v.trailer].some(q => { if (!q) return false; const c = Math.cos(q.ry), s = Math.sin(q.ry), f = (X - q.x) * c - (Z - q.z) * s, l = (X - q.x) * s + (Z - q.z) * c; return Math.abs(l) < v.K.w / 2 + .1 && f < (q == v ? 0 : 1.2) && f > -(q == v ? v.len : v.K.tl); })), start = hit(x, z); let best = null, bd = 1e9; for (let v = -9; v <= 9; v++) for (let u = -9; u <= 9; u++) { const j = (b + v) * G.w + a + u; if (!G.cost[j] || road[j]) continue; const X = G.x0 + (a + u + .5) * 2, Z = G.z0 + (b + v + .5) * 2, d = Math.hypot(X - x, Z - z); if (d >= bd) continue; let ok = true; for (let q = start ? 1.6 : .5; q < d && ok; q += .5) ok = !hit(x + (X - x) * q / d, z + (Z - z) * q / d); if (ok) { best = [X, Z]; bd = d; } } return best || [x, z]; };
  // who is near is looked up once a second; between that only those few are asked
  const look = p => { const N = p.nearV || (p.nearV = []), x = A.x[p.i], z = A.z[p.i]; N.length = 0; for (const v of T.list) { const dx = v.x - x, dz = v.z - z; if (dx < 58 && dx > -58 && dz < 58 && dz > -58 && v != p.veh) N.push(v); } p.nearT = sim.core.tick; };
  const FAR = .45, HARD = .1; // stays that far from a vehicle; whoever is nearer already may slide along it, but not into it
  return (p, ux, uz, tx, tz, wait) => { const i = p.i, tick = sim.core.tick, M = p.dodge ? .2 : FAR, x = A.x[i], z = A.z[i], nx = x + ux * 1.1, nz = z + uz * 1.1, a = G.idx(x, z), b = G.idx(nx, nz), on = a >= 0 && road[a] == 1, next = b >= 0 && road[b] == 1;
    // fourteen seconds on the road without getting on by three metres: this does not work
    if (on) { if (p.ankT == null || Math.abs(x - p.ankX) + Math.abs(z - p.ankZ) > 3) { p.ankX = x; p.ankZ = z; p.ankT = tick; } else if (tick - p.ankT > 140) return 3; } else p.ankT = null;
    if (!on && !next) { if (p.blk) off(p); if (!wait && (tick + i) % 3) return 0; } if (!p.nearV || tick - p.nearT > 10) look(p); let ask = false, brave = false; const N = p.nearV;
    for (let n = 0; n < N.length; n++) { const v = N[n]; if (v == p.mine || !v.alive) continue; const mv = v.v > .3, c0 = Math.cos(v.ry), s0 = Math.sin(v.ry), dx = x - v.x, dz = z - v.z; if (dx * dx + dz * dz > 420 && !(mv && (on || next))) continue; const w = v.K.w / 2;
      for (let part = 0; part < 2; part++) { const q = part ? v.trailer : v; if (!q) break; const c = part ? Math.cos(q.ry) : c0, s = part ? Math.sin(q.ry) : s0, X = nx - q.x, Z = nz - q.z, f = X * c - Z * s, l = X * s + Z * c, X0 = x - q.x, Z0 = z - q.z, fn = X0 * c - Z0 * s, ln = X0 * s + Z0 * c, f1 = part ? 1.2 : 0, f0 = part ? -(v.K.tl || 12) : -v.len, al = l < 0 ? -l : l, an = ln < 0 ? -ln : ln;
        if (f < f1 + M && f > f0 - M && al < w + M) { const inNow = fn < f1 + M && fn > f0 - M && an < w + M; if (inNow && (fn < f1 && fn > f0 && an < w || !(f < f1 + HARD && f > f0 - HARD && al < w + HARD))) continue; if (v.v < .1 && wait > .8 + (p.id % 7) * .15) { p.block = { v: q, f0: v.trailer && !part ? f0 - 10 : f0, f1: part ? f1 + 5 : f1, w }; return 2; } return 1; }
        if (!part && mv && (on || next)) { const reach = v.v * 2.6 + 2.5; if (f > -1 && f < reach && al < w + .7) { if (an < w + .55) continue; if (fn > v.v * v.v / 3.2 + 3 && wait > 4) { brave = true; continue; } ask = true; } } } }
    // nobody lets me over: after seven seconds I put a foot on the road, and the next one who can brakes
    if (ask) { if (wait > 7 && next && !on) { const k = p.blk || (p.blk = { x: 0, z: 0, r: .5, on: true, walk: true, p: i }, T.blockers.push(p.blk), p.blk); k.x = x + ux * 1.7; k.z = z + uz * 1.7; } return 1; }
    if (on || next) { const k = p.blk || (p.blk = { x: 0, z: 0, r: .5, on: true, walk: true, p: i }, T.blockers.push(p.blk), p.blk); const h = brave || on ? .9 : .2; k.x = x + ux * h; k.z = z + uz * h; }
    return 0; }; }
