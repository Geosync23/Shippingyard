// PLACEHOLDER PICTURE: plain blocks for everything that has no proper model yet. Whoever builds the real thing switches its line off here (E.has.<name> = true).
import * as THREE from 'three';
import * as L from '../shared/layout.js'; import { BOX } from '../shared/shipplans.js'; import { LINES } from '../sim/boxes.js';
export function create(E) {
  const { sim } = E, g = new THREE.Group(), mat = (c, o) => new THREE.MeshStandardMaterial({ color: c, roughness: .8, ...o }), M = new THREE.Matrix4(), Q = new THREE.Quaternion(), P = new THREE.Vector3(), S = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
  const slab = (x0, z0, x1, z1, y, h, c) => { const m = new THREE.Mesh(new THREE.BoxGeometry(x1 - x0, h, z1 - z0), mat(c)); m.position.set((x0 + x1) / 2, y - h / 2, (z0 + z1) / 2); m.receiveShadow = m.castShadow = true; g.add(m); return m; };
  const land = new THREE.Group(), blocks = new THREE.Group(); g.add(land, blocks);
  if (!E.has.land) { slab(-1500, -1500, 1500, 0, 0, 6, '#8d9298'); if (!E.has.water) { const w = slab(-3000, -10, 3000, 3000, L.WATER, .5, '#2f7f95'); w.castShadow = false; } }
  if (!E.has.roads) for (const l of sim.traffic.lanes.values()) { const p = l.p, v = []; for (let i = 0; i < p.length - 1; i++) { const [a, b] = p[i], [c, d] = p[i + 1], n = Math.hypot(c - a, d - b) || 1, ox = -(d - b) / n * 1.7, oz = (c - a) / n * 1.7; v.push(a + ox, .03, b + oz, c + ox, .03, d + oz, a - ox, .03, b - oz, a - ox, .03, b - oz, c + ox, .03, d + oz, c - ox, .03, d - oz); } const q = new THREE.BufferGeometry(); q.setAttribute('position', new THREE.Float32BufferAttribute(v, 3)); q.computeVertexNormals(); const m = new THREE.Mesh(q, mat(l.junction ? '#5c6068' : '#494d55', { side: 2 })); m.receiveShadow = true; g.add(m); }
  if (!E.has.hub) slab(L.HUB.x0, L.HUB.z0, L.HUB.x1, L.HUB.z1, L.HUB.high, L.HUB.high, '#dfe6ea');
  if (!E.has.buildings) for (const [o, h, c] of [...(E.has.ops ? [] : [[L.OPS, 18, '#f0efe9']]), [L.CUSTOMS, 8, '#c9b37e'], [L.WORKSHOP, 11, '#7fa3b8']]) slab(o.x0, o.z0, o.x1, o.z1, h, h, c);
  let boxes, cars; if (!E.has.boxes) { boxes = new THREE.InstancedMesh(new THREE.BoxGeometry(BOX.L, BOX.H, BOX.W), mat('#fff'), 6144); boxes.frustumCulled = false; boxes.castShadow = boxes.receiveShadow = true; g.add(boxes); }
  if (!E.has.vehicles) { cars = new THREE.InstancedMesh(new THREE.BoxGeometry(1, 1, 1), mat('#fff'), 1200); cars.frustumCulled = false; cars.castShadow = true; g.add(cars); }
  const col = new THREE.Color();
  function update(dt, a) {
    if (boxes) { const B = sim.boxes; let n = 0; for (let i = 0; i < B.n; i++) { if (!B.alive[i]) continue; const k = B.moving[i] ? a : 1; let x = B.px[i] + (B.x[i] - B.px[i]) * k, y = B.py[i] + (B.y[i] - B.py[i]) * k, z = B.pz[i] + (B.z[i] - B.pz[i]) * k, r = B.ry[i]; const f = sim.ships[B.frame[i]]; if (B.frame[i] >= 0) { if (!f) continue; const c = Math.cos(f.ry), s = Math.sin(f.ry), X = x; x = f.x + X * c + z * s; z = f.z - X * s + z * c; y += f.y; r += f.ry; } M.compose(P.set(x, y + BOX.H / 2, z), Q.setFromAxisAngle(UP, r), S.set(1, 1, 1)); boxes.setMatrixAt(n, M); boxes.setColorAt(n++, col.set(LINES[B.U[i].line].color)); } boxes.count = n; boxes.instanceMatrix.needsUpdate = true; if (boxes.instanceColor) boxes.instanceColor.needsUpdate = true; }
    if (cars) { let n = 0; const put = (o, len, w, h, y, c) => { const x = o.px + (o.x - o.px) * a, z = o.pz + (o.z - o.pz) * a; M.compose(P.set(x - Math.cos(o.ry) * len / 2, y + h / 2, z + Math.sin(o.ry) * len / 2), Q.setFromAxisAngle(UP, o.ry), S.set(len, h, w)); cars.setMatrixAt(n, M); cars.setColorAt(n++, col.set(c)); }; for (const v of sim.traffic.list) { put(v, v.len, v.K.w, 2.8, .2, v.kind == 'truck' ? '#3f6fb0' : '#f2c230'); if (v.trailer) put(v.trailer, v.K.tl, 2.4, .35, 1, '#c8442c'); } cars.count = n; cars.instanceMatrix.needsUpdate = true; if (cars.instanceColor) cars.instanceColor.needsUpdate = true; }
  }
  return { group: g, update };
}
