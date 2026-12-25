// EVERYTHING BUILT INSIDE THE PORT FENCE that does not drive: ground, quay, yard fittings, gate, customs, workshop, operations building, small life. Positions: src/shared/layout.js and portplan.js.
import * as THREE from 'three';
import { U } from '../../kit.js'; import { tile } from '../../tile.js'; import { Lamps } from './bits.js';
import * as ground from './ground.js'; import { quay } from './quay.js'; import { yard } from './yard.js'; import { gate } from './gate.js'; import { ops } from './ops.js';
export function create(E) {
  const group = new THREE.Group(), indoor = []; group.name = 'port'; E.has.port = E.has.roads = E.has.ops = true; U.uCut.value.set(0, 99, 0, 0);
  // ups: called every frame; picks: boxes [x0, y0, z0, x1, y1, z1] with a title and two sentences; near(meshes, x, z, d): drawn only when the camera is closer than d
  const V = { group, level: null, places: [], ups: [], picks: [], near: (L, x, z, d) => indoor.push({ L, x, z, d }) }; V.lamps = new Lamps(group, 260); ground.build(group, E.sim);
  for (const f of [quay, yard, gate]) f(V, E); const keep = new Set(indoor.flatMap(i => i.L)); for (const o of keep) o.removeFromParent(); tile(group, 90); for (const o of keep) group.add(o); ops(V, E);
  const cam = E.S.cam, near = (x, z) => Math.hypot(cam.position.x - x, cam.position.z - z, cam.position.y), ease = (o, k, to, dt) => { o[k] += (to - o[k]) * Math.min(1, dt * 4); if (Math.abs(o[k] - to) < .004) o[k] = to; };
  V.update = (dt, a) => { for (const i of indoor) { const on = near(i.x, i.z) < i.d; for (const o of i.L) o.visible = on; } const c = U.uCut.value, t = E.rig.t; ease(c, 'w', E.rig.dist < 95 && t.x > 295 && t.x < 338 && (t.z > -150 && t.z < -138 && t.x > 314 || t.z > -110 && t.z < -68) ? 1 : 0, dt); for (const u of V.ups) u(dt, a); };
  const B = new THREE.Box3(), hit = new THREE.Vector3(); V.pick = rc => { let r = V.pickRoom?.(rc) || null; for (const p of V.picks) { if (p.id == 'ops' && V.shown < 4) continue; const q = p.box; B.min.set(q[0], q[1], q[2]); B.max.set(q[3], q[4], q[5]); if (rc.ray.intersectBox(B, hit)) { const d = hit.distanceTo(rc.ray.origin); if (!r || d < r.d) r = { kind: 'building', id: p.id, title: p.title, text: p.text, d }; } } return r; };
  V.pos = s => { if (s.kind == 'room') { const r = V.rooms?.find(q => q.id == s.id); return r ? { x: 338 + (r.u[0] + r.u[1]) / 2, y: r.y, z: -52 + (r.w[0] + r.w[1]) / 2, w: 3 } : null; } const p = s.kind == 'building' && V.picks.find(q => q.id == s.id); if (!p) return null; const q = p.box; return { x: (q[0] + q[3]) / 2, y: q[4], z: (q[2] + q[5]) / 2, w: Math.min(20, (q[3] - q[0]) / 2) }; }; return V;
}
