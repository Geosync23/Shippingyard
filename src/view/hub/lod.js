// TWO VERSIONS IN ONE GO. A Dual is a Builder that also collects a plain version of everything: no bevels, few sides, nothing smaller than a hand. LodField shows, cell by cell, the fine one near the camera and the plain one far away.
import * as THREE from 'three';
import { Builder } from '../../kit.js';
export class Dual extends Builder {
  constructor(min = .1) { super(); this.lo = new Builder(); this.lo.stack = this.stack; this.min = min; this.own = 0; }
  // geometry that comes ready made (belts, extrusions) goes into both
  geo(mt, g, M) { super.geo(mt, g, M); if (!this.own) this.lo.geo(mt, g, M); return this; }
  both(near, far) { this.own++; near(); this.own--; far?.(); return this; }
  box(mt, x, y, z, w, h, d, o = {}) { const s = [w, h, d].sort((a, b) => b - a); return this.both(() => super.box(mt, x, y, z, w, h, d, o), s[0] > this.min && s[1] > this.min * .16 ? () => this.lo.box(mt, x, y, z, w, h, d, o.b ? { ...o, b: 0 } : o) : null); }
  cyl(mt, x, y, z, rt, rb, h, seg = 12, o) { const r = Math.max(rt, rb); return this.both(() => super.cyl(mt, x, y, z, rt, rb, h, seg, o), Math.max(r * 2, h) > this.min * 1.4 && r > .012 ? () => this.lo.cyl(mt, x, y, z, rt, rb, h, r > .4 ? Math.min(seg, 14) : r > .12 ? Math.min(seg, 8) : 4, o) : null); }
  sphere(mt, x, y, z, r, seg, o) { return this.both(() => super.sphere(mt, x, y, z, r, seg, o), r > this.min * .6 ? () => this.lo.sphere(mt, x, y, z, r, 6, o) : null); }
  torus(mt, x, y, z, R, r, o = {}) { return this.both(() => super.torus(mt, x, y, z, R, r, o), R > .5 ? () => this.lo.torus(mt, x, y, z, R, r, { ...o, seg: 14 }) : null); }
  tube(mt, pts, r, seg, rad, o) { return this.both(() => super.tube(mt, pts, r, seg, rad, o)); }
  bar(mt, a, b, w, h = w) { const L = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]); return this.both(() => super.bar(mt, a, b, w, h), L > this.min * 2.5 && Math.max(w, h) > .019 ? () => this.lo.bar(mt, a, b, w, h) : null); }
}
// fixed squares of the plan for both versions, so that nothing is shown twice or left out
export class LodField { constructor(x0, z0, size = 24) { this.x0 = x0; this.z0 = z0; this.s = size; this.L = []; }
  add(to, near, far, mat, o = {}) { this.cut(to, near, mat, 0, o); this.cut(to, far, mat, 1, o); }
  cut(to, g, mat, far, { dist = 28, cast = true, order = 0 }) { if (!g) return; const ix = g.index.array, p = g.attributes.position.array, n = ix.length / 3, id = new Uint16Array(n), cnt = new Map(), S = this.s; for (let t = 0, j = 0; t < n; t++, j += 3) { const a = ix[j] * 3, b = ix[j + 1] * 3, c = ix[j + 2] * 3, k = Math.max(0, Math.floor(((p[a] + p[b] + p[c]) / 3 - this.x0) / S)) * 64 + Math.max(0, Math.floor(((p[a + 2] + p[b + 2] + p[c + 2]) / 3 - this.z0) / S)); id[t] = k; cnt.set(k, (cnt.get(k) || 0) + 1); }
    const parts = new Map(); for (const [k, c] of cnt) parts.set(k, { I: new ix.constructor(c * 3), n: 0 }); for (let t = 0, j = 0; t < n; t++, j += 3) { const q = parts.get(id[t]); q.I[q.n++] = ix[j]; q.I[q.n++] = ix[j + 1]; q.I[q.n++] = ix[j + 2]; }
    for (const [k, q] of parts) { const h = new THREE.BufferGeometry(); for (const a in g.attributes) h.setAttribute(a, g.attributes[a]); h.setIndex(new THREE.BufferAttribute(q.I, 1)); let x0 = 1e9, y0 = 1e9, z0 = 1e9, x1 = -1e9, y1 = -1e9, z1 = -1e9; for (let i = 0; i < q.I.length; i++) { const j = q.I[i] * 3, x = p[j], y = p[j + 1], z = p[j + 2]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; if (z < z0) z0 = z; if (z > z1) z1 = z; } const box = new THREE.Box3(new THREE.Vector3(x0, y0, z0), new THREE.Vector3(x1, y1, z1)); h.boundingBox = box; h.boundingSphere = box.getBoundingSphere(new THREE.Sphere()); const c = new THREE.Mesh(h, mat); c.castShadow = cast; c.receiveShadow = true; c.renderOrder = order; c.matrixAutoUpdate = false; to.add(c); this.L.push({ c, far, dist, cast, x: this.x0 + ((k >> 6) + .5) * S, z: this.z0 + ((k & 63) + .5) * S }); } }
  update(p) { for (const q of this.L) { const d = Math.hypot(Math.max(0, Math.abs(p.x - q.x) - this.s / 2), p.y, Math.max(0, Math.abs(p.z - q.z) - this.s / 2)); q.c.visible = q.far ? d >= q.dist : d < q.dist; if (q.cast && q.far) q.c.castShadow = d < 320; } } }
