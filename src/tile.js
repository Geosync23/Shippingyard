// BIG THINGS IN PIECES. The buildings are merged and the trees instanced over hundreds of metres, so a single corner in sight (or in the shadow map) used to draw all of it.
// tile(root) cuts every large standing object into cells that can be left out one by one. Same triangles, same material, same picture. The object itself stays and holds the first cell, so references to it (visible, renderOrder) go on working.
import * as THREE from 'three';
// cells follow density: a square is cut in four while it holds more than `most` triangles and is wider than `size`
function cells(items, x, z, w, size, most, out = [], depth = 0) {
  const x0 = Infinity, L = items; if (!depth) { let a = x0, b = x0, c = -x0, d = -x0; for (const i of L) { a = Math.min(a, x(i)); b = Math.min(b, z(i)); c = Math.max(c, x(i)); d = Math.max(d, z(i)); } return cells(L, x, z, w, size, most, out, { a, b, s: Math.max(c - a, d - b) + .01 }); }
  const { a, b, s } = depth; if (s <= size || L.length * w <= most) { out.push(L); return out; } const h = s / 2, q = [[], [], [], []]; for (const i of L) q[(x(i) >= a + h ? 1 : 0) + (z(i) >= b + h ? 2 : 0)].push(i); q.forEach((k, j) => k.length && cells(k, x, z, w, size, most, out, { a: a + (j & 1) * h, b: b + (j >> 1) * h, s: h })); return out;
}
const V = new THREE.Vector3(), M = new THREE.Matrix4(), C = new THREE.Color();
const share = (o, k) => { k.castShadow = o.castShadow; k.receiveShadow = o.receiveShadow; k.renderOrder = o.renderOrder; k.customDepthMaterial = o.customDepthMaterial; k.customDistanceMaterial = o.customDistanceMaterial; k.matrixAutoUpdate = false; o.add(k); };
function cutMesh(o, size, pad, most) {
  const g = o.geometry, ix = g.index?.array, p = g.attributes.position; if (!ix) return; const n = ix.length / 3; if (!n) return; const X = new Float32Array(n), Z = new Float32Array(n), get = p.isInterleavedBufferAttribute || p.normalized ? (i, k) => k ? p.getZ(i) : p.getX(i) : (A => (i, k) => A[i * 3 + k * 2])(p.array); let x0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9;
  for (let t = 0, j = 0; t < n; t++, j += 3) { const x = X[t] = (get(ix[j], 0) + get(ix[j + 1], 0) + get(ix[j + 2], 0)) / 3, z = Z[t] = (get(ix[j], 1) + get(ix[j + 1], 1) + get(ix[j + 2], 1)) / 3; if (x < x0) x0 = x; if (x > x1) x1 = x; if (z < z0) z0 = z; if (z > z1) z1 = z; }
  // same squares as cells(), on plain number lists
  const L = [], cut = (T, a, b, s) => { if (s <= size || T.length <= most) { L.push(T); return; } const h = s / 2, c = [0, 0, 0, 0], q = new Uint8Array(T.length); for (let i = 0; i < T.length; i++) c[q[i] = (X[T[i]] >= a + h ? 1 : 0) + (Z[T[i]] >= b + h ? 2 : 0)]++; const S = c.map(k => new Uint32Array(k)), at = [0, 0, 0, 0]; for (let i = 0; i < T.length; i++) S[q[i]][at[q[i]]++] = T[i]; S.forEach((k, j) => k.length && cut(k, a + (j & 1) * h, b + (j >> 1) * h, h)); };
  cut(Uint32Array.from({ length: n }, (_, i) => i), x0, z0, Math.max(x1 - x0, z1 - z0) + .01); if (L.length < 2) return; const big = p.count > 65535, mn = new THREE.Vector3(), mx = new THREE.Vector3(), box = new THREE.Box3();
  L.forEach((t, k) => { const q = new THREE.BufferGeometry(), I = big ? new Uint32Array(t.length * 3) : new Uint16Array(t.length * 3); for (const a in g.attributes) q.setAttribute(a, g.attributes[a]); let ax = 1e9, ay = 1e9, az = 1e9, bx = -1e9, by = -1e9, bz = -1e9; for (let i = 0, j = 0; i < t.length; i++) for (let c = t[i] * 3, e = c + 3; c < e; c++) { const v = I[j++] = ix[c], x = p.getX(v), y = p.getY(v), z = p.getZ(v); if (x < ax) ax = x; if (x > bx) bx = x; if (y < ay) ay = y; if (y > by) by = y; if (z < az) az = z; if (z > bz) bz = z; }
    q.setIndex(new THREE.BufferAttribute(I, 1)); box.set(mn.set(ax, ay, az), mx.set(bx, by, bz)); q.boundingSphere = box.getBoundingSphere(new THREE.Sphere()); q.boundingSphere.radius += pad; if (!k) o.geometry = q; else share(o, new THREE.Mesh(q, o.material)); });
}
function cutField(o, size, most) {
  const m = o.instanceMatrix.array.slice(), c = o.instanceColor?.array.slice(), L = cells(Array.from({ length: o.count }, (_, i) => i), i => m[i * 16 + 12], i => m[i * 16 + 14], o.geometry.index.count / 3, size, most); if (L.length < 2) return;
  L.forEach((t, n) => { const im = n ? new THREE.InstancedMesh(o.geometry, o.material, t.length) : o; if (n) share(o, im); t.forEach((i, j) => { im.setMatrixAt(j, M.fromArray(m, i * 16)); if (c) im.setColorAt(j, C.fromArray(c, i * 3)); }); im.count = t.length; im.computeBoundingSphere(); });
}
// Neighbours that share a material but overlap (the districts, the tree fields) are first put together, so that a cell is one piece and not one per neighbour. Only for things that never move and are never hidden by themselves.
export function gather(root, from) {
  const sets = new Map(), at = o => { o.updateWorldMatrix(true, false); return o.matrixWorld.elements.every((v, i) => v == (i % 5 ? 0 : 1)); };
  for (const o of from) if (o.isMesh && o.geometry.index && at(o)) { const k = [o.material.uuid, o.castShadow, o.receiveShadow, o.renderOrder, o.isInstancedMesh ? o.geometry.uuid + !!o.instanceColor : Object.entries(o.geometry.attributes).map(([n, a]) => n + a.itemSize + a.normalized + a.array.constructor.name).join()].join(); (sets.get(k) || sets.set(k, []).get(k)).push(o); }
  for (const L of sets.values()) { if (L.length < 2) continue; const a = L[0]; let r;
    if (a.isInstancedMesh) { r = new THREE.InstancedMesh(a.geometry, a.material, L.reduce((n, o) => n + o.count, 0)); let j = 0; for (const o of L) for (let i = 0; i < o.count; i++, j++) { o.getMatrixAt(i, M); r.setMatrixAt(j, M); if (o.instanceColor) { o.getColorAt(i, C); r.setColorAt(j, C); } } r.computeBoundingSphere(); }
    else { let nv = 0, ni = 0; const maps = L.map(o => { const ix = o.geometry.index.array, m = new Int32Array(o.geometry.attributes.position.count).fill(-1); for (const i of ix) if (m[i] < 0) m[i] = nv++; ni += ix.length; return m; }); const g = new THREE.BufferGeometry(), I = new Uint32Array(ni);
      for (const k in a.geometry.attributes) { const q = a.geometry.attributes[k], n = q.itemSize, out = new q.array.constructor(nv * n); L.forEach((o, z) => { const src = o.geometry.attributes[k].array, m = maps[z]; for (let i = 0; i < m.length; i++) if (m[i] >= 0) for (let c = 0; c < n; c++) out[m[i] * n + c] = src[i * n + c]; }); g.setAttribute(k, new THREE.BufferAttribute(out, n, q.normalized)); }
      let j = 0; L.forEach((o, z) => { for (const i of o.geometry.index.array) I[j++] = maps[z][i]; }); g.setIndex(new THREE.BufferAttribute(I, 1)); g.computeBoundingSphere(); r = new THREE.Mesh(g, a.material); }
    r.castShadow = a.castShadow; r.receiveShadow = a.receiveShadow; r.renderOrder = a.renderOrder; root.add(r); for (const o of L) o.removeFromParent(); }
}
export function tile(root, size, { pad = 2, most = 9000 } = {}) {
  const L = []; root.traverse(o => { if (o.isMesh && o.frustumCulled && !Array.isArray(o.material) && o.geometry.index) L.push(o); });
  for (const o of L) if (o.isInstancedMesh) { if (o.boundingSphere) cutField(o, size, most); } else cutMesh(o, size, pad, most);
}
