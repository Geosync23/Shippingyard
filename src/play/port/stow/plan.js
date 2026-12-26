// A BAY AS A PUZZLE: rules of the stowage game, no picture. Boxes come one by one; what stands on top must leave first.
// box: {port 1.. (1 = first call), wt (t), cool (needs a plug), u (the real box)}. Stack = array from the bottom.
export const HEAVY = 6; //                a box may be this many tonnes heavier than the one below
export class Bay {
  // o: {cols, high, ports, queue: [box], spare (places to keep one aside), plugs: [col..] (reefer sockets at the lowest `plugHigh` tiers), plugHigh, heel (t m allowed, 0 = not asked), start: [[box]..]}
  constructor(o) { this.cols = o.cols; this.high = o.high; this.ports = o.ports; this.queue = [...o.queue]; this.spares = o.spare ?? 1; this.aside = []; this.plugs = o.plugs || []; this.plugHigh = o.plugHigh || 1; this.limit = o.heel || 0; this.st = Array.from({ length: o.cols }, (_, i) => [...(o.start?.[i] || [])]); this.done = false; this.order = []; }
  clone() { const b = Object.create(Bay.prototype); Object.assign(b, this); b.queue = this.queue.slice(); b.aside = this.aside.slice(); b.st = this.st.map(s => s.slice()); b.order = this.order.slice(); return b; }
  get cur() { return this.queue[0] || null; }
  can(c) { return c >= 0 && c < this.cols && this.st[c].length < this.high; }
  // from: 0 = the box on the hook, k >= 1 = the k-th kept aside
  put(c, from = 0) { if (!this.can(c)) return false; const b = from ? this.aside.splice(from - 1, 1)[0] : this.queue.shift(); if (!b) return false; this.st[c].push(b); this.order.push({ b, c }); this.done = !this.queue.length && !this.aside.length; return true; }
  // a change of route: two ports trade places, for everything that is here or still comes
  swap(a, b) { for (const s of [this.queue, this.aside, ...this.st]) for (const q of s) q.port = q.port == a ? b : q.port == b ? a : q.port; }
  keep() { if (!this.queue.length || this.aside.length >= this.spares) return false; this.aside.push(this.queue.shift()); return true; }
  // what is wrong with putting box b on column c: words for the player
  wrong(b, c) { const s = this.st[c], t = s[s.length - 1], w = []; if (t && s.some(q => q.port < b.port)) w.push('dig'); if (t && b.wt > t.wt + HEAVY) w.push('heavy'); if (b.cool && !(this.plugs.includes(c) && s.length < this.plugHigh)) w.push('warm'); return w; }
  tilt() { let m = 0; this.st.forEach((s, c) => { for (const b of s) m += b.wt * (c - (this.cols - 1) / 2); }); return m; }
  // the voyage: at every port the boxes for it come off; what stands on them is lifted off and put back
  voyage() { const S = this.st.map(s => s.slice()), log = []; for (let p = 1; p <= this.ports; p++) { const off = [], dig = []; S.forEach((s, c) => { let k = s.findIndex(b => b.port == p); if (k < 0) return; const back = []; for (let i = s.length - 1; i >= k; i--) { const b = s.pop(); if (b.port == p) off.push({ b, c }); else { back.push(b); dig.push({ b, c }); } } while (back.length) s.push(back.pop()); }); log.push({ port: p, off, dig }); } return log; }
  bill() { const dig = this.voyage().reduce((n, l) => n + l.dig.length, 0); let heavy = 0, warm = 0; this.st.forEach((s, c) => s.forEach((b, k) => { if (k && b.wt > s[k - 1].wt + HEAVY) heavy++; if (b.cool && !(this.plugs.includes(c) && k < this.plugHigh)) warm++; })); const lean = this.limit ? Math.max(0, Math.abs(this.tilt()) / this.limit - 1) : 0; return { dig, heavy, warm, lean, cost: dig + heavy + warm * 2 + Math.min(4, lean * 3) }; }
}
// cards for a level. pick(i) may give a real box {wt, cool, u}; else weights are drawn
export function deal(L, rng, pick) { const n = L.n, Q = []; for (let i = 0; i < n; i++) { const r = pick?.(i), cool = L.cool ? (r ? !!r.cool : rng() < L.cool) : false; Q.push({ port: 1 + Math.floor(rng() * L.ports), wt: r ? Math.round(r.wt) : Math.round(L.heavy ? 5 + rng() * 25 : 12 + rng() * 5), cool, u: r?.u || null, id: i }); } let k = Q.filter(b => b.cool).length; const room = (L.plugs || []).length * (L.plugHigh || 1); for (const b of Q) if (b.cool && k > room) { b.cool = false; k--; } return Q; }
// what a good planner reaches who sees only `see` boxes ahead: beam search with a guess for the rest. Also the automatic player
export function value(b) { let v = b.bill().cost * 10; b.st.forEach((s, c) => { let low = 9; for (const q of s) low = Math.min(low, q.port); const free = b.high - s.length; if (s.length) v += free * (b.ports - low) * .55 * (low < b.ports ? 1 : 0); if (b.plugs.includes(c)) { const need = b.queue.some(q => q.cool); if (need && s.length >= b.plugHigh && !s.slice(0, b.plugHigh).some(q => q.cool)) v += 3; } const t = s[s.length - 1]; if (t && free) v += Math.max(0, 14 - t.wt) * .05 * free; }); v += b.aside.reduce((n, q) => n + .8 + (q.cool ? .5 : 0), 0); if (b.limit) v += Math.abs(b.tilt()) / b.limit * 1.2; return v; }
export function moves(b) { const L = []; const push = (c, f) => { if (b.can(c)) L.push([c, f]); }; for (let c = 0; c < b.cols; c++) { if (b.cur) push(c, 0); for (let k = 1; k <= b.aside.length; k++) push(c, k); } if (b.cur && b.aside.length < b.spares) L.push([-1, 0]); return L; }
export const act = (b, [c, f]) => c < 0 ? b.keep() : b.put(c, f);
export function think(b, { width = 24, depth = 4 } = {}) { let B = [{ b, v: 0, m: null }]; for (let d = 0; d < depth; d++) { const N = []; for (const n of B) { if (n.b.done) { N.push(n); continue; } for (const m of moves(n.b)) { const q = n.b.clone(); act(q, m); N.push({ b: q, v: value(q), m: n.m || m }); } } N.sort((x, y) => x.v - y.v); B = N.slice(0, width); if (!B.length) return null; } return B[0].m; }
export function solve(b, o) { const q = b.clone(); while (!q.done) { const m = think(q, o); if (!m) return null; act(q, m); } return q; }
export const rate = (cost, best, n) => Math.max(0, Math.min(1, 1 - Math.max(0, cost - best) / (n * .32)));
