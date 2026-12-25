// HOW THINGS MOVE ON THE WATER. A `Track` is a line of poses with a speed limit at every point; a vessel runs along it with inertia.
export const wrap = a => a - Math.round(a / 6.283185307) * 6.283185307, lerp = (a, b, t) => a + (b - a) * t, cl = (v, a, b) => v < a ? a : v > b ? b : v, smooth = t => t * t * (3 - 2 * t);
// Catmull-Rom through [[x, z], ..], a point about every `step` metres. Centripetal: no loops where a short leg follows a long one
export function spline(pts, step = 3) { const out = [], n = pts.length; const P = i => i < 0 ? [2 * pts[0][0] - pts[1][0], 2 * pts[0][1] - pts[1][1]] : i >= n ? [2 * pts[n - 1][0] - pts[n - 2][0], 2 * pts[n - 1][1] - pts[n - 2][1]] : pts[i];
  for (let i = 0; i < n - 1; i++) { const a = P(i - 1), b = P(i), c = P(i + 1), d = P(i + 2), L = Math.hypot(c[0] - b[0], c[1] - b[1]), k = Math.max(2, Math.ceil(L / step)), da = Math.sqrt(Math.hypot(b[0] - a[0], b[1] - a[1])) || 1, db = Math.sqrt(L) || 1, dc = Math.sqrt(Math.hypot(d[0] - c[0], d[1] - c[1])) || 1;
    const T = (q0, q1, q2, q3) => { const m1 = (q1 - q0) / da - (q2 - q0) / (da + db) + (q2 - q1) / db, m2 = (q2 - q1) / db - (q3 - q1) / (db + dc) + (q3 - q2) / dc; return [q1, q2, m1 * db, m2 * db]; }, X = T(a[0], b[0], c[0], d[0]), Z = T(a[1], b[1], c[1], d[1]), H = (q, t) => { const u = t * t, v = u * t; return (2 * v - 3 * u + 1) * q[0] + (v - 2 * u + t) * q[2] + (3 * u - 2 * v) * q[1] + (v - u) * q[3]; };
    for (let j = 0; j < k; j++) out.push([H(X, j / k), H(Z, j / k)]); } out.push(pts[n - 1].slice()); return out; }
// headings along a line; `lead` metres ahead: a long ship turns about a point well forward, her stern swings out
export function headings(L, lead = 0, step = 3) { const k = Math.round(lead / step), n = L.length, h = new Array(n); let last = 0; for (let i = 0; i < n; i++) { const j = Math.min(n - 2, i + k), a = L[j], b = L[j + 1], r = Math.atan2(-(b[1] - a[1]), b[0] - a[0]); h[i] = i ? last + wrap(r - last) : r; last = h[i]; } return h; }
// poses [[x, z, ry, vmax], ..] smoothed: no kink in place, heading or speed. Both ends stay where they are
export function relax(P, win, times = 3) { const n = P.length; let A = P.map(p => p.slice()); for (let k = 0; k < times; k++) { const S = [[0, 0, 0, 0]]; for (let i = 0; i < n; i++) S.push(S[i].map((v, j) => v + A[i][j])); A = A.map((p, i) => { const w = Math.min(win, i, n - 1 - i), a = S[i - w], b = S[i + w + 1]; return p.map((_, j) => (b[j] - a[j]) / (2 * w + 1)); }); } return A; }
export class Track {
  // P: [[x, z, ry, vmax]..]; arm: metres that one radian of turning counts for; a, brake: m/s2; vEnd: speed at the end
  constructor(P, { arm = 0, a = .05, brake = a, vEnd = 0 } = {}) { this.P = P; this.a = a; this.brake = brake; const n = P.length, S = this.S = new Float32Array(n); for (let i = 1; i < n; i++) S[i] = S[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]) + Math.abs(P[i][2] - P[i - 1][2]) * arm; this.len = S[n - 1]; this.s = 0; this.i = 0; this.hold = Infinity; this.cap = Infinity; this.done = false;
    const V = this.V = new Float32Array(n); V[n - 1] = Math.max(vEnd, .05); for (let i = n - 2; i >= 0; i--) V[i] = Math.min(P[i][3], Math.sqrt(V[i + 1] ** 2 + 2 * brake * (S[i + 1] - S[i]))); }
  near(x, z) { let b = 0, d = 1e18; for (let i = 0; i < this.P.length; i++) { const p = this.P[i], q = (p[0] - x) ** 2 + (p[1] - z) ** 2; if (q < d) { d = q; b = i; } } return this.S[b]; }
  _i() { const { S } = this, n = S.length; while (this.i < n - 2 && S[this.i + 1] <= this.s) this.i++; return this.i; }
  // k: 0..1 slows down (a boat that has not turned its bow into the line yet)
  step(v, dt, k = 1) { const { S, V } = this, i = this._i(), u = cl((this.s - S[i]) / (S[i + 1] - S[i] || 1), 0, 1); let lim = Math.min(Math.max(.05, lerp(V[i], V[i + 1], u)) * k, this.cap); if (this.hold < 1e9) lim = Math.min(lim, Math.sqrt(2 * this.brake * Math.max(0, this.hold - this.s)));
    v += cl(lim - v, -this.brake * 1.8 * dt, this.a * dt); if (v < 0) v = 0; this.s = Math.min(this.len, this.s + v * dt); if (this.len - this.s < .03) { this.s = this.len; this.done = true; } return v; }
  pose(o) { const { S, P } = this, i = this._i(), u = cl((this.s - S[i]) / (S[i + 1] - S[i] || 1), 0, 1), a = P[i], b = P[i + 1]; o.x = lerp(a[0], b[0], u); o.z = lerp(a[1], b[1], u); o.ry = lerp(a[2], b[2], u); return o; }
}
// a place in another vessel's frame -> world
export const place = (b, lx, lz, lry, o) => { const c = Math.cos(b.ry), s = Math.sin(b.ry); o.x = b.x + lx * c + lz * s; o.z = b.z - lx * s + lz * c; o.ry = b.ry + lry; return o; };
