// MODEL TOOLS for goods. Everything is modelled in CENTIMETRES, standing on y = 0, centred in x and z, front to +z. models.js turns it into metres.
import * as THREE from 'three';
import { Builder, m, PAT } from '../kit.js'; import { BRANDS } from './brands.js'; import { COL } from './catalog.js'; import * as A from './art.js';
export { m, PAT, COL, A, THREE };
const V3 = THREE.Vector3, CC = new THREE.Color(), HS = {};
export const shade = (c, l = 0, s = 0, h = 0) => { CC.set(COL[c] || c).getHSL(HS); CC.setHSL((HS.h + h + 1) % 1, Math.max(0, Math.min(1, HS.s * (1 + s))), Math.max(0, Math.min(1, HS.l + l))); return '#' + CC.getHexString(); };
export const M = { steel: m('#b9c1c7', { r: .28, m: .85 }), chrome: m('#dfe5e8', { r: .1, m: .95 }), dark: m('#33373d', { r: .55 }), black: m('#26282c', { r: .5 }), rubber: m('#2b2c2f', { r: .9 }), brass: m('#cfa348', { r: .28, m: .85 }), copper: m('#c8703f', { r: .28, m: .85 }), iron: m('#5a6066', { r: .5, m: .6 }), white: m('#f5f3ed', { r: .5 }), cream: m('#f1e6cf', { r: .55 }), oak: m('#c8995f', { r: .6 }), birch: m('#e4cea3', { r: .6 }), walnut: m('#794e32', { r: .5 }), card: m('#c39a68', { r: .9 }), paper: m('#f3eee0', { r: .9 }), glass: m('#dcecf0', { r: .05, g: 1, a: .22 }), glow: m('#ffe2a6', { r: .6, e: 1.1 }), leaf: m('#5aa04e', { r: .7 }), skin: m('#e7b48c', { r: .75 }), soil: m('#4a3427', { r: .95 }), red: m('#cf372e', { r: .45 }) };
const metal = { [COL.steel]: 1, [COL.brass]: 1, [COL.copper]: 1, [COL.silver]: 1 };
export const rnd = i => { const x = Math.sin(i * 127.1 + 11.7) * 43758.5; return x - Math.floor(x); };
const raw = (P, N, I) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setIndex(I); return g; };
// profile [[r, y], ..] turned round y, from the bottom centre outwards and up. Edges sharper than 35 degrees stay hard. p > 2 makes it square with round corners
function latheGeo(pr, o) {
  const seg = o.seg || 24, sx = o.sx || 1, sz = o.sz || 1, pw = o.p || 2, a0 = o.a0 || 0, a1 = o.a1 ?? Math.PI * 2, P = [], N = [], I = [], nrm = [];
  for (let i = 0; i < pr.length - 1; i++) { const dx = pr[i + 1][0] - pr[i][0], dy = pr[i + 1][1] - pr[i][1], l = Math.hypot(dx, dy) || 1; nrm.push([dy / l, -dx / l]); }
  const rad = t => pw == 2 ? 1 : Math.pow(Math.pow(Math.abs(Math.cos(t)), pw) + Math.pow(Math.abs(Math.sin(t)), pw), -1 / pw);
  for (let i = 0; i < pr.length - 1; i++) { const n = nrm[i], mix = q => { if (!q || q[0] * n[0] + q[1] * n[1] < .8) return n; const x = q[0] + n[0], y = q[1] + n[1], l = Math.hypot(x, y); return [x / l, y / l]; }, na = mix(nrm[i - 1]), nb = mix(nrm[i + 1]), b = P.length / 3;
    for (let j = 0; j <= seg; j++) { const t = a0 + (a1 - a0) * j / seg, k = rad(t), c = Math.cos(t), s = Math.sin(t); let nx = c, nz = s; if (pw != 2 || sx != sz) { const e = pw == 2 ? 1 : pw - 1; nx = Math.sign(c) * Math.pow(Math.abs(c * k), e) / sx; nz = Math.sign(s) * Math.pow(Math.abs(s * k), e) / sz; const l = Math.hypot(nx, nz) || 1; nx /= l; nz /= l; }
      for (const [q, w] of [[pr[i], na], [pr[i + 1], nb]]) { P.push(q[0] * k * c * sx, q[1], q[0] * k * s * sz); N.push(nx * w[0], w[1], nz * w[0]); } }
    for (let j = 0; j < seg; j++) { const a = b + j * 2; if (pr[i][0] > 1e-4) I.push(a, a + 1, a + 2); if (pr[i + 1][0] > 1e-4) I.push(a + 1, a + 3, a + 2); } }
  return raw(P, N, I); }
// soft body: p 2 = ball, 4 = cushion, 8 = nearly a box (seen from above); q the same seen from the side. warp(x, y, z) bends it (unit coordinates)
function softGeo(o) {
  const seg = o.seg || 16, ring = o.ring || Math.max(6, seg * .6 | 0), p = o.p || 2, q = o.q || p, P = [], N = [], I = [], f = (c, e) => Math.sign(c) * Math.pow(Math.abs(c), 2 / e);
  for (let i = 0; i <= ring; i++) { const v = -Math.PI / 2 + Math.PI * i / ring, cv = Math.max(1e-6, Math.cos(v)), sv = Math.sin(v); for (let j = 0; j <= seg; j++) { const u = Math.PI * 2 * j / seg, cu = Math.cos(u), su = Math.sin(u); let X = f(cv, q) * f(cu, p), Y = f(sv, q), Z = f(cv, q) * f(su, p); if (o.warp) [X, Y, Z] = o.warp(X, Y, Z); P.push(X, Y, Z); const q1 = q / (q - 1), p1 = p / (p - 1); let nx = f(cv, q1) * f(cu, p1), ny = f(sv, q1), nz = f(cv, q1) * f(su, p1); const l = Math.hypot(nx, ny, nz) || 1; N.push(nx / l, ny / l, nz / l); } }
  for (let i = 0; i < ring; i++) for (let j = 0; j < seg; j++) { const a = i * (seg + 1) + j, b = a + seg + 1; if (i) I.push(a, b, a + 1); if (i < ring - 1) I.push(a + 1, b, b + 1); }
  const g = raw(P, N, I); if (o.warp) { g.computeVertexNormals(); const n = g.attributes.normal; for (let i = 0; i <= ring; i++) { const a = i * (seg + 1), b = a + seg, x = n.getX(a) + n.getX(b), y = n.getY(a) + n.getY(b), z = n.getZ(a) + n.getZ(b), l = Math.hypot(x, y, z) || 1; n.setXYZ(a, x / l, y / l, z / l); n.setXYZ(b, x / l, y / l, z / l); } } return g; }
// tube along a curve with one radius or a list of radii, round ends (open = no ends)
function limbGeo(pts, r, o) {
  const cv = new THREE.CatmullRomCurve3(pts.map(p => new V3(...p)), !!o.closed, 'centripetal'), n = o.seg || Math.max(3, (pts.length - 1) * 4), rad = o.rad || 8, fr = cv.computeFrenetFrames(n, !!o.closed), P = [], N = [], I = [], fl = o.flat || 1;
  const R = t => { if (typeof r == 'number') return r; const k = t * (r.length - 1), i = Math.min(r.length - 2, k | 0); return r[i] + (r[i + 1] - r[i]) * (k - i); };
  const ring = (c, a, b, R0, k = 1, t = null) => { for (let j = 0; j <= rad; j++) { const w = j / rad * Math.PI * 2, x = Math.cos(w), y = Math.sin(w); P.push(c.x + (a.x * x + b.x * y * fl) * R0, c.y + (a.y * x + b.y * y * fl) * R0, c.z + (a.z * x + b.z * y * fl) * R0); const u = new V3().addScaledVector(a, x * k).addScaledVector(b, y / fl * k); if (t) u.add(t); u.normalize(); N.push(u.x, u.y, u.z); } };
  const end = (i, s) => { const c = cv.getPoint(i / n), t = fr.tangents[i].clone().multiplyScalar(s), R0 = R(i / n) * Math.min(1, fl), a = fr.normals[i], b = fr.binormals[i], A1 = () => ring(c.clone().addScaledVector(t, R0 * .6), a, b, 1e-4, 0, t), A2 = () => ring(c.clone().addScaledVector(t, R0 * .42), a, b, R(i / n) * .68, .7, t.clone().multiplyScalar(.7)); if (s < 0) { A1(); A2(); } else { A2(); A1(); } };
  const caps = !o.closed && !o.open; if (caps) end(0, -1); for (let i = 0; i <= n; i++) ring(cv.getPoint(i / n), fr.normals[i], fr.binormals[i], R(i / n)); if (caps) end(n, 1);
  const rows = P.length / 3 / (rad + 1); for (let i = 0; i < rows - 1; i++) for (let j = 0; j < rad; j++) { const a = i * (rad + 1) + j, b = a + rad + 1; I.push(a, a + 1, b, a + 1, b + 1, b); } return raw(P, N, I); }
const E1 = new THREE.Euler(), MM = new THREE.Matrix4(), TV = new V3(), QQ = new THREE.Quaternion(), ONE = new V3(1, 1, 1), chc = new Map();
function chamferBox(w, h, d, b) { b = Math.min(b, w * .49, h * .49, d * .49); const k = [w, h, d, b].map(v => v.toFixed(3)).join(); let g = chc.get(k); if (g) return g; const t = new Builder(); t.box(m('#fff'), 0, 0, 0, w, h, d, { b }); g = raw(t.o.p, t.o.n, t.o.i); if (chc.size < 400) chc.set(k, g); return g; }
// a smooth curve through the points of a profile, n steps between two of them
export const spl = (p, n) => { const q = [], g = i => p[Math.max(0, Math.min(p.length - 1, i))]; for (let i = 0; i < p.length - 1; i++) for (let j = 0; j < n; j++) { const t = j / n, a = g(i - 1), b = g(i), c = g(i + 1), d = g(i + 2), f = k => .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t); q.push([Math.max(0, f(0)), f(1)]); } q.push(p[p.length - 1]); return q; };
export class Kit {
  constructor(it, v, art, br, o = {}) { this.b = new Builder(); this.art = art; this.it = it; this.vi = v; this.o = o; this.c = it.v[v].c; [this.W, this.H, this.D] = it.size; this.p = it.m; this.br = br || BRANDS[it.brand]; this.px = o.px || 14; this.no = 0; this.q = o.detail || 1; }
  _o(o, d) { return this.q == 1 ? o : { ...o, seg: Math.max(5, Math.round((o.seg || d) * this.q)), rad: Math.max(4, Math.round((o.rad || 8) * this.q)), ring: o.ring && Math.max(4, Math.round(o.ring * this.q)), bs: 1 }; } // detail .5 for shelves full of things
  // material from colour i of the variant. Metal colours shine by themselves
  C(i, o) { const c = this.c[i % this.c.length]; return m(c, { ...(metal[c] ? { r: .3, m: .8 } : { r: .5 }), ...o }); }
  X(c, o) { return m(COL[c] || c, { r: .55, ...o }); }
  F(i, o) { return m(typeof i == 'number' ? this.c[i % this.c.length] : COL[i] || i, { r: .95, ...o }); } // cloth
  push(x = 0, y = 0, z = 0, ry = 0, s = 1, rx = 0, rz = 0) { this.b.push(x, y, z, ry, s, rx, rz); return this; } pop() { this.b.pop(); return this; }
  g(mt, geo, x, y, z, o = {}) { this.b.geo(mt, geo, this.b._at(x, y, z, o)); return this; }
  // box standing on y, b = edge
  B(mt, x, y, z, w, h, d, b = 0, o = {}) { return this.g(mt, b > .001 ? chamferBox(w, h, d, b) : new THREE.BoxGeometry(w, h, d), x, y + h / 2, z, o); }
  L(mt, pr, o = {}) { if (o.sm) pr = spl(pr, o.sm); return this.g(mt, latheGeo(pr, this._o(o, 24)), o.x || 0, o.y || 0, o.z || 0, o); }
  cyl(mt, x, y, z, r0, r1, h, seg = 20, o = {}) { const e = o.b ?? Math.min(r0, r1, h) * .12; return this.L(mt, e > 0 ? [[0, 0], [r0 - e, 0], [r0, e], [r1, h - e], [r1 - e, h], [0, h]] : [[0, 0], [r0, 0], [r1, h], [0, h]], { ...o, x, y, z, seg }); }
  S(mt, x, y, z, w, h, d, o = {}) { const g = softGeo(this._o(o, 16)), n = g.attributes.normal; if (!(w == h && h == d)) for (let i = 0; i < n.count; i++) { TV.set(n.getX(i) / w, n.getY(i) / h, n.getZ(i) / d).normalize(); n.setXYZ(i, TV.x, TV.y, TV.z); } const p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setXYZ(i, p.getX(i) * w / 2, p.getY(i) * h / 2, p.getZ(i) * d / 2); return this.g(mt, g, x, y, z, o); }
  ball(mt, x, y, z, r, seg = 14) { return this.S(mt, x, y, z, r * 2, r * 2, r * 2, { seg }); }
  T(mt, pts, r, o = {}) { this.b.geo(mt, limbGeo(pts, r, this._o(o, Math.max(3, (pts.length - 1) * 4)))); return this; }
  Y(mt, a, b, r, r1 = r, seg = 10) { const p = new V3(...a), q = new V3(...b), L = p.distanceTo(q), rot = new THREE.Quaternion().setFromUnitVectors(new V3(0, 1, 0), q.sub(p).normalize()), e = Math.min(r, r1) * .15; this.b.geo(mt, latheGeo([[0, 0], [r - e, 0], [r, e], [r1, L - e], [r1 - e, L], [0, L]], { seg }), new THREE.Matrix4().compose(p, rot, new V3(1, 1, 1))); return this; }
  R(mt, x, y, z, R, r, o = {}) { return this.g(mt, new THREE.TorusGeometry(R, r, o.rad || 7, o.seg || 28, o.arc || Math.PI * 2), x, y, z, o); }
  // outline in x, y with thickness along z (centred). b = bevel
  E(mt, pts, depth, o = {}) { const s = new THREE.Shape(pts.map(p => new THREE.Vector2(...p))); (o.holes || []).forEach(h => s.holes.push(new THREE.Path(h.map(p => new THREE.Vector2(...p))))); const b = Math.min(o.b || 0, depth * .49), dd = Math.max(.01, depth - b * 2), g = new THREE.ExtrudeGeometry(s, { depth: dd, bevelEnabled: b > 0, bevelSize: b, bevelOffset: -b, bevelThickness: b, bevelSegments: o.bs || 1 }); g.translate(0, 0, -dd / 2); return this.g(mt, g, o.x || 0, o.y || 0, o.z || 0, o); }
  surf(mt, f, nu, nv) { this.b.surf(mt, f, nu, nv); return this; }
  // lettering or a picture: a quad (or a strip bent round a cylinder of radius r) facing +z, centred at x, y, z. draw(ctx, W, H) or a product label
  lab(w, h, o = {}) { if (!this.art) return this; const px = o.px || this.px, k = Math.min(1, (this.o.big || 460) / Math.max(w, h) / px), B = o.brand || this.br, key = o.key ? 'k' + o.key : `${this.it.id}/${this.vi}/${o.id ?? this.no++}`, q = this.art.art(key, w * px * k, h * px * k, o.draw || ((x, a, b) => A.label(x, a, b, B, { name: o.name || this.it.name, bg: o.bg, ink: o.ink, acc: o.acc, pic: o.pic, sw: this.c[0] })));
    E1.set(o.rx || 0, o.ry || 0, o.rz || 0, 'YXZ'); MM.compose(TV.set(o.x || 0, o.y || 0, o.z || 0), QQ.setFromEuler(E1), ONE).premultiply(this.b.top); const Nm = new THREE.Matrix3().getNormalMatrix(MM), a = this.art, S = a.S, n = o.r ? Math.max(2, Math.ceil(w / o.r / .26)) : 1, b = a.p.length / 3;
    for (let i = 0; i <= n; i++) { const t = i / n, th = o.r ? (t - .5) * w / o.r : 0, X = o.r ? Math.sin(th) * o.r * (o.sx || 1) : (t - .5) * w, Z = o.r ? Math.cos(th) * o.r * (o.sz || 1) : 0; for (const v of [0, 1]) { const tp = o.taper ? 1 + (o.taper - 1) * v : 1; TV.set(X * tp, (v - .5) * h, Z * tp).applyMatrix4(MM); a.p.push(TV.x, TV.y, TV.z); TV.set(o.r ? Math.sin(th) : 0, 0, o.r ? Math.cos(th) : 1).applyMatrix3(Nm).normalize(); a.n.push(TV.x, TV.y, TV.z); a.u.push((q.x + .6 + t * (q.w - 1.2)) / S, 1 - (q.y + .6 + (1 - v) * (q.h - 1.2)) / S); } }
    for (let i = 0; i < n; i++) { const c = b + i * 2; a.i.push(c, c + 2, c + 1, c + 1, c + 2, c + 3); } return this; }
  top(w, h, y, o = {}) { return this.lab(w, h, { rx: -Math.PI / 2, y, ...o }); }
  cloth(mt, pts, d, o = {}) { return this.E(mt, pts, d, { b: d * .4, bs: 2, ...o }); } // a panel of cloth, puffed up a little
  eyes(x, y, z, r) { this.ball(M.black, -x, y, z, r, 8); return this.ball(M.black, x, y, z, r, 8); }
  // wheel standing upright, axle along z (ry turns it)
  wheel(mt, x, y, z, r, w, hub, o = {}) { this.push(x, y, z, o.ry || 0, 1, Math.PI / 2); this.L(mt, [[0, -w / 2], [r * .82, -w / 2], [r, -w * .3], [r, w * .3], [r * .82, w / 2], [0, w / 2]], { seg: o.seg || 18 }); if (hub) this.cyl(hub, 0, -w * .56, 0, r * .55, r * .55, w * 1.12, 14); return this.pop(); }
}
// rounded rectangle, corners in the order top right, top left, bottom left, bottom right
export const rr = (w, h, r, n = 4) => { const p = [], R = Array.isArray(r) ? r : [r, r, r, r]; [[w / 2, h / 2], [-w / 2, h / 2], [-w / 2, -h / 2], [w / 2, -h / 2]].forEach(([x, y], q) => { const c = R[q]; for (let i = 0; i <= n; i++) { const t = (q + i / n) * Math.PI / 2; p.push([x - Math.sign(x) * c + Math.cos(t) * c, y - Math.sign(y) * c + Math.sin(t) * c]); } }); return p; };
export const circ = (r, n = 24, x = 0, y = 0) => Array.from({ length: n }, (_, i) => [x + Math.cos(i / n * 6.28318) * r, y + Math.sin(i / n * 6.28318) * r]);
export const PI = Math.PI, HP = PI / 2;
