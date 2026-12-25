// WAYS ON FOOT. One coarse grid outdoors (2 m) and fine grids indoors (.5 m), joined by doors. A* with typed arrays; walking tasks ask for a path once and follow it.
const HI = new Int32Array(1 << 18), HF = new Float32Array(1 << 18);
export class Grid {
  // o: {id, x0, z0, x1, z1, cell, y (floor height)}
  constructor(o) { Object.assign(this, o); this.w = Math.ceil((o.x1 - o.x0) / o.cell); this.h = Math.ceil((o.z1 - o.z0) / o.cell); const n = this.w * this.h; this.cost = new Uint8Array(n).fill(1); /* 0 = solid, 1 = pavement, up to 255 = please avoid */ this.g = new Float32Array(n); this.from = new Int32Array(n); this.seen = new Uint32Array(n); this.stamp = 0; }
  has(x, z) { return x >= this.x0 && x < this.x1 && z >= this.z0 && z < this.z1; }
  idx(x, z) { const a = Math.floor((x - this.x0) / this.cell), b = Math.floor((z - this.z0) / this.cell); return a < 0 || b < 0 || a >= this.w || b >= this.h ? -1 : b * this.w + a; }
  rect(x0, z0, x1, z1, c = 0) { const k = this.cell, a0 = Math.max(0, Math.floor((Math.min(x0, x1) - this.x0) / k + .01)), a1 = Math.min(this.w - 1, Math.ceil((Math.max(x0, x1) - this.x0) / k - .01) - 1), b0 = Math.max(0, Math.floor((Math.min(z0, z1) - this.z0) / k + .01)), b1 = Math.min(this.h - 1, Math.ceil((Math.max(z0, z1) - this.z0) / k - .01) - 1); for (let b = b0; b <= b1; b++) for (let a = a0; a <= a1; a++) this.cost[b * this.w + a] = c; return this; }
  free(i) { if (i >= 0 && this.cost[i]) return i; if (i < 0) return -1; const a = i % this.w, b = (i / this.w) | 0; for (let r = 1; r < 14; r++) for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) { if (Math.max(Math.abs(x), Math.abs(y)) != r) continue; const p = a + x, q = b + y; if (p >= 0 && q >= 0 && p < this.w && q < this.h && this.cost[q * this.w + p]) return q * this.w + p; } return -1; }
  // nothing solid and nothing dearer than where one stands
  los(x0, z0, x1, z1) { const d = Math.hypot(x1 - x0, z1 - z0), n = Math.ceil(d / this.cell * 2) || 1; const c0 = this.cost[this.idx(x0, z0)] || 1; for (let i = 0; i <= n; i++) { const c = this.cost[this.idx(x0 + (x1 - x0) * i / n, z0 + (z1 - z0) * i / n)]; if (!c || c > c0 + 1) return false; } return true; }
  // [[x, z], ...] without the start, or null. Best-first search on typed heaps shared by all grids; `Grid.work` counts looked-at cells, walkers spread their questions over the ticks with it
  path(x0, z0, x1, z1) { const s = this.free(this.idx(x0, z0)), e = this.free(this.idx(x1, z1)); if (s < 0 || e < 0) return null; if (this.cost[this.idx(x1, z1)] && this.los(x0, z0, x1, z1)) return [[x1, z1]]; const { w, h, cost, g, from, seen } = this, st = ++this.stamp, ex = e % w, ez = (e / w) | 0; let H = HI, F = HF, len = 0, n = 0, ok = false;
    const hq = i => { const a = i % w, dx = Math.abs(a - ex), dz = Math.abs((i - a) / w - ez); return (dx > dz ? dx + .414 * dz : dz + .414 * dx) * 1.12; };
    const push = (i, f) => { if (len >= H.length) return; let k = len++; while (k) { const p = (k - 1) >> 1; if (F[p] <= f) break; H[k] = H[p]; F[k] = F[p]; k = p; } H[k] = i; F[k] = f; };
    g[s] = 0; seen[s] = st; from[s] = -1; push(s, hq(s));
    while (len) { const i = H[0], fi = F[0]; len--; if (len) { const l = H[len], f = F[len]; let k = 0; for (; ;) { let c = 2 * k + 1; if (c >= len) break; if (c + 1 < len && F[c + 1] < F[c]) c++; if (F[c] >= f) break; H[k] = H[c]; F[k] = F[c]; k = c; } H[k] = l; F[k] = f; }
      if (i == e) { ok = true; break; } if (fi > g[i] + hq(i) + 1e-2) continue; n++; const a = i % w, b = (i - a) / w, gi = g[i];
      for (let y = -1; y <= 1; y++) { const q = b + y; if (q < 0 || q >= h) continue; for (let x = -1; x <= 1; x++) { if (!x && !y) continue; const p = a + x; if (p < 0 || p >= w) continue; const j = q * w + p, c = cost[j]; if (!c) continue; if (x && y && (!cost[b * w + p] || !cost[q * w + a])) continue; const ng = gi + (x && y ? 1.414 : 1) * c; if (seen[j] != st || ng < g[j] - 1e-3) { seen[j] = st; g[j] = ng; from[j] = i; push(j, ng + hq(j)); } } } }
    Grid.work += n; if (!ok) return null; const R = []; for (let i = e; i != s && i >= 0; i = from[i]) R.push([this.x0 + (i % w + .5) * this.cell, this.z0 + (((i / w) | 0) + .5) * this.cell]); R.reverse(); if (this.cost[this.idx(x1, z1)]) { if (R.length) R.pop(); R.push([x1, z1]); } const out = []; let cx = x0, cz = z0, k = 0; while (k < R.length) { let m = k; while (m + 1 < R.length && m - k < 60 && this.los(cx, cz, R[m + 1][0], R[m + 1][1])) m++; out.push(R[m]); [cx, cz] = R[m]; k = m + 1; } return out; }
}
Grid.work = 0;
// grids joined by doors: door = {a: gridId, ax, az, b: gridId, bx, bz, via?: [[x, z, y], ..], cost?, shut?, pass?: function*(p, back)}. Stairs, ramps, gangways are doors with a length: `via` are the points in between, from a to b
export class Nav {
  constructor() { this.grids = {}; this.doors = []; }
  grid(o) { return this.grids[o.id] = new Grid(o); }
  door(d) { this.doors.push(d); }
  undoor(d) { const i = this.doors.indexOf(d); if (i >= 0) this.doors.splice(i, 1); }
  // legs [{grid, pts:[[x,z]..]} | {door, back}] from (grid, x, z) to (grid, x, z)
  route(g0, x0, z0, g1, x1, z1) { if (g0 == g1) { const p = this.grids[g0].path(x0, z0, x1, z1); return p && [{ grid: g0, pts: p }]; }
    const best = new Map([['s', { c: 0, g: g0, x: x0, z: z0, p: null }]]), Q = ['s']; let goal = null; while (Q.length) { let m = 0; for (let i = 1; i < Q.length; i++) if (best.get(Q[i]).c < best.get(Q[m]).c) m = i; const k = Q.splice(m, 1)[0], n = best.get(k); if (n.done) continue; n.done = true; if (n.g == g1) { goal = n; break; } this.doors.forEach((d, i) => { for (const back of [0, 1]) { const [g, x, z, G, X, Z] = back ? [d.b, d.bx, d.bz, d.a, d.ax, d.az] : [d.a, d.ax, d.az, d.b, d.bx, d.bz]; if (g != n.g || d.shut) continue; const key = i + ':' + back, c = n.c + Math.hypot(x - n.x, z - n.z) + Math.hypot(X - x, Z - z) + (d.cost || 0) + (G == g1 ? Math.hypot(X - x1, Z - z1) * .999 : 0), o = best.get(key); if (!o || c < o.c && !o.done) { best.set(key, { c, g: G, x: X, z: Z, p: n, d, back }); Q.push(key); } } }); }
    if (!goal) return null; const chain = []; for (let n = goal; n.p; n = n.p) chain.push(n); chain.reverse(); const legs = []; let cx = x0, cz = z0, g = g0; for (const n of chain) { const d = n.d, ex = n.back ? d.bx : d.ax, ez = n.back ? d.bz : d.az, p = this.grids[g].path(cx, cz, ex, ez); if (!p) return null; legs.push({ grid: g, pts: p }, { door: d, back: n.back }); cx = n.x; cz = n.z; g = n.g; } const p = this.grids[g1].path(cx, cz, x1, z1); if (!p) return null; legs.push({ grid: g1, pts: p }); return legs; }
}
