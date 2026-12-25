// HOW THE CARGO REALLY STANDS IN ITS BOX: every carton of every line, in walls from the nose to the doors. Same cargo, same picture: X-ray, opened doors and customs all ask here. No three.js.
import { BY_ID } from './catalog.js'; import { hash } from '../sim/rng.js';
// inside measures in metres: length, width, height
export const INSIDE = { dry: [12.03, 2.35, 2.39], hc: [12.03, 2.35, 2.69], reefer: [11.56, 2.28, 2.5], pair: [11.8, 2.35, 2.39], opentop: [12.03, 2.35, 2.34], flat: [12.03, 2.35, 2.2] };
// goods without cartons: size of one piece in metres, kilos, outline
export const PIECE = { sacks: [.9, .55, .2, 60, 'soft'], rolls: [1.1, 1.1, 1.1, 850, 'roll'], timber: [5.7, 1.1, .55, 1700, 'planks'], bales: [1.1, .75, .7, 210, 'box'], drums: [1.05, 1.05, 1.1, 900, 'roll'], crates: [1.4, 1.1, 1, 900, 'planks'], pallets: [1.2, 1.1, 1.1, 1050, 'box'], bigbags: [1.1, 1.1, 1.05, 1000, 'soft'], fruit: [.5, .38, .24, 18, 'box'], whiteboxes: [.6, .4, .25, 21, 'box'], flowers: [1, .4, .25, 13, 'box'], machine: [2.4, 1.7, 1.7, 4000, 'planks'], pipes: [11.5, .4, .4, 1350, 'roll'], scrap: [1.1, 1.1, .9, 1100, 'box'] };
const TURN = [[0, 1, 2], [1, 0, 2], [0, 2, 1], [2, 0, 1], [1, 2, 0], [2, 1, 0]];
// what is to be stowed: [{k: line, n, s: [l, w, h], id, v}]
export function pieces(c) { if (!c || c.kind == 'empty') return []; if (c.bulk) { const p = PIECE[c.bulk.shape]; return p ? [{ k: 0, n: Math.max(1, Math.round(c.kg / p[3])), s: p.slice(0, 3), form: p[4] }] : []; }
  return (c.lines || []).map((l, k) => { const it = BY_ID[l.id]; return { k, n: l.cartons || 1, s: it.odd ? it.size.map(q => (q + 12) / 100).map((q, i, a) => a[[0, 2, 1][i]]) : it.pack.size.map(q => q / 100), id: l.id, v: l.v || 0, odd: !!it.odd }; }); }
function walls(P, W, H, turns) {
  const out = []; let x = 0, z = 0, deep = 0, col = null;
  const lay = P.map(p => { let b = null; for (const t of TURN.slice(0, p.odd ? 2 : turns)) { const [l, w, h] = t.map(i => p.s[i]); if (w > W || h > H) continue; const e = Math.floor(W / w + 1e-6) * w / W * Math.floor(H / h + 1e-6) * h / H - (p.odd ? 0 : l * .02); if (!b || e > b.e) b = { l, w, h, e }; } return b || { l: p.s[0], w: Math.min(W, p.s[1]), h: Math.min(H, p.s[2]) }; });
  P.forEach((p, i) => { const q = lay[i]; for (let n = 0; n < p.n; n++) {
    if (!(col && col.y + q.h <= H + 1e-6 && q.l <= col.l + 1e-6 && q.w <= col.w + 1e-6)) { if (z + q.w > W + 1e-6) { x += deep; z = 0; deep = 0; } col = { x, z, y: 0, l: q.l, w: q.w }; z += q.w; if (q.l > deep) deep = q.l; }
    out.push({ x: col.x + q.l / 2, y: col.y, z: col.z + q.w / 2, l: q.l, w: q.w, h: q.h, k: p.k, col }); col.y += q.h; } });
  return { out, len: x + deep }; }
const memo = new WeakMap();
// [{x: metres from the middle towards the doors (+), y: foot, z, l, w, h, k: number of its line, i}]. Nose at -x, doors at +x
export function stow(c, type = 'dry') { if (!c) return []; let r = memo.get(c); if (r) return r; const [L, W, H] = INSIDE[type] || INSIDE.dry, P = pieces(c); let b = walls(P, W, H, 2); if (b.len > L) { const q = walls(P, W, H, 6); if (q.len < b.len) b = q; }
  const f = b.len > L ? L / b.len : 1, row = new Map(); /* f: cardboard gives a little */ for (const q of b.out) row.set(q.col.x, Math.max(row.get(q.col.x) || 0, q.col.z + q.col.w));
  r = b.out.map((q, i) => { const free = W - row.get(q.col.x); return { x: q.x * f - L / 2, y: q.y, z: q.z - W / 2 + free * q.z / W, l: q.l * f, w: q.w, h: q.h, k: q.k, i }; }); r.fit = f; r.inside = [L, W, H]; memo.set(c, r); return r; }
// the carton our thing is in: one of its own line, high up and near a side
export function ours(c, type, item, n = 0) { const k = (c?.lines || []).findIndex(l => l.id == item?.id && (l.v || 0) == (item.v || 0)); let b = -1, bs = -1e9; if (k >= 0) for (const q of stow(c, type)) if (q.k == k) { const s = q.y * 1.2 + Math.abs(q.z) + (hash(q.i, n + 3) % 100) / 60 - Math.abs(q.x) * .08; if (s > bs) { bs = s; b = q.i; } } return b; }
