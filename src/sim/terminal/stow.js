// STOWAGE: what stands where on a ship, what comes off, what goes on. Everything is thought in stacks: `keep` boxes at the bottom stay on board, `goal` is the height when loading is done.
// ship.grid[bay] = {deck: [row][tier], hold: [row][tier from the bottom]}; ship.work[bay] = {i, x, stacks, lids, open (covers that come off), state, crane, dis, load}
import { cellPos, CELL, label } from '../../shared/shipplans.js'; import { lidPos, lidW } from '../../shared/harbourplan.js';
export const worldOf = (ship, x, z, o = {}) => { const c = Math.cos(ship.ry), s = Math.sin(ship.ry); o.x = ship.x + x * c + z * s; o.z = ship.z - x * s + z * c; return o; };
const under = (p, b, row, n) => { const z = (row - (n - 1) / 2) * CELL.W, W = b.rows * CELL.W / b.covers, r = []; for (let c = 0; c < b.covers; c++) if (Math.abs(z - (c - (b.covers - 1) / 2) * W) < (W + 2.438) / 2 - .15) r.push(c); return r; };
export function layStacks(ship) { const p = ship.plan; ship.grid = []; ship.work = p.bays.map(b => { const g = { deck: [], hold: [] }, stacks = []; ship.grid.push(g); for (let r = 0; r < b.rows; r++) { const s = []; g.deck.push(s); stacks.push({ bay: b.i, deck: true, row: r, s, max: b.high, keep: 0, goal: 0, lids: under(p, b, r, b.rows), z: (r - (b.rows - 1) / 2) * CELL.W }); }
    for (let r = 0; r < b.holdRows; r++) { const s = []; g.hold.push(s); stacks.push({ bay: b.i, deck: false, row: r, s, max: b.deep, keep: 0, goal: 0, lids: under(p, b, r, b.holdRows), z: (r - (b.holdRows - 1) / 2) * CELL.W }); }
    return { i: b.i, b, stacks, deck: stacks.filter(s => s.deck), hold: stacks.filter(s => !s.deck), open: [], lids: [], pile: [], state: 'none', crane: null, dis: 0, load: 0, unlashed: false, lashed: false }; });
  return ship; }
const Q = {}; export const tierOf = (ship, st, k) => st.deck ? k : k - ship.plan.bays[st.bay].deep;
export const cell = (ship, st, k, o = Q) => cellPos(ship.plan, st.bay, st.row, tierOf(ship, st, k), o); // ship's frame
export function stowAt(ship, st, u, boxes) { const k = st.s.length, q = cell(ship, st, k); st.s.push(u); boxes.set(u, { k: 'ship', ship: ship.slot, bay: st.bay, row: st.row, tier: tierOf(ship, st, k) }, q.x, q.y, q.z, 0, ship.slot); }
export const cellName = (ship, a) => label(ship.plan, a.bay, a.row, a.tier);
// what is worked: about four bays in five; most of their deck comes off, in some of them covers come off too and the hold below is worked
export function planWork(ship, R, o) { const house = ship.plan.house?.x ?? 0; for (const w of ship.work) { const b = w.b, full = R.next(), kind = full < o.worked ? 'full' : full < o.worked + .16 ? 'top' : 'none'; const h = [];
    if (kind == 'full' && R.chance(o.hold)) { const all = [...Array(b.covers).keys()]; h.push(...(b.covers == 3 ? R.pick([[1], [1], [0, 1, 2], [0, 1], [1, 2]]) : b.covers == 2 ? R.pick([[0], [1], all]) : all)); }
    w.open = h; w.cool = Math.abs(b.x - house) < 26;
    for (const s of w.stacks) { const n = s.fill = s.deck ? Math.max(0, s.max - (R.chance(.3) ? 1 : 0) - (R.chance(.08) ? 1 : 0)) : R.chance(.93) ? s.max : s.max - 1; if (s.deck) s.keep = kind == 'none' ? n : s.lids.some(c => h.includes(c)) ? 0 : kind == 'top' ? Math.min(n, Math.max(1, s.max - 2)) : R.chance(.72) ? 0 : Math.min(n, 1); else s.keep = s.lids.every(c => h.includes(c)) ? (R.chance(.85) ? 0 : Math.min(n, 1)) : n; s.goal = s.keep; }
    w.dis = w.stacks.reduce((a, s) => a + s.fill - s.keep, 0); w.state = w.dis ? 'todo' : 'none'; } return ship.work.reduce((a, w) => a + w.dis, 0); }
// spreads n boxes to load over the worked bays: holds first, then the deck tier by tier
export function planLoad(ship, n) { const W = ship.work.filter(w => w.state != 'none' && w.state != 'done'), cap = s => Math.max(0, s.max - s.keep); for (const w of W) for (const s of w.stacks) if (s.keep < s.fill || s.keep < s.max && s.deck) s.goal = s.keep; let left = n;
  for (const w of W) for (const s of w.hold) if (s.fill > s.keep) { const k = Math.min(left, cap(s)); s.goal = s.keep + k; left -= k; } for (let t = 0; t < 6 && left > 0; t++) for (const w of W) for (const s of w.deck) if (left > 0 && s.goal == t && s.goal < s.max && s.keep <= t) { s.goal++; left--; } for (const w of W) w.load = w.stacks.reduce((a, s) => a + s.goal - s.keep, 0); return n - left; }
// ---- what may be done next in a bay
export const offLeft = w => { let n = 0; for (const s of w.stacks) if (!s.on && s.s.length > s.keep) n += s.s.length - s.keep; return n; };
export const onLeft = w => { let n = 0; for (const s of w.stacks) n += Math.max(0, s.goal - (s.on ? s.s.length : s.keep)); return n; };
const deckOff = w => { let n = 0; for (const s of w.deck) if (!s.on) n += Math.max(0, s.s.length - s.keep); return n; };
const flip = w => { for (const s of w.stacks) if (!s.on && s.s.length <= s.keep) s.on = true; };
const lidOff = (w, c) => w.lids[c] && !w.lids[c].on;
export function nextOff(w) { flip(w); if (!w.unlashed) return null; let best = null; for (const s of w.deck) if (!s.on && (!best || s.s.length >= best.s.length)) best = s; if (best) return best; for (const s of w.hold) if (!s.on && s.lids.every(c => lidOff(w, c))) return s; return null; }
export function nextOn(w, u) { flip(w); let best = null; for (const s of w.hold) if (s.on && s.s.length < s.goal && s.lids.every(c => lidOff(w, c))) return s; if (deckOff(w) > 5) return null;
  for (const s of w.deck) { if (!s.on || s.s.length >= s.goal || s.lids.some(c => lidOff(w, c)) || s.s.length && s.s[s.s.length - 1].type == 'flat') continue; if (w.hold.some(h => (h.s.length != h.goal || !h.on) && h.lids.some(c => s.lids.includes(c)) && h.fill > h.keep)) continue; let q = s.s.length * 20 + s.row * .1; if (u?.type == 'flat') q -= s.s.length == s.goal - 1 ? 200 : 0; if (!best || q < best.q) best = { s, q }; } return best?.s || null; }
export function lidToOpen(w) { flip(w); for (const c of w.open) if (w.lids[c].on && !w.lids[c].used && w.deck.every(s => !s.lids.includes(c) || s.on && !s.s.length)) return w.lids[c]; return null; }
export function lidToClose(w) { flip(w); const l = w.pile[w.pile.length - 1]; if (!l) return null; return w.hold.every(s => !s.lids.includes(l.c) || s.fill <= s.keep && s.goal <= s.keep || s.on && s.s.length >= s.goal) ? l : null; }
export function trim(w) { flip(w); for (const s of w.stacks) if (s.on && s.goal > s.s.length) s.goal = s.s.length; w.load = w.loaded || 0; }
// heights over the quay in the plane of a bay, as obstacles for the crane: [{a, b, top}] in world z
export function obstacles(ship, w, extra) { const p = ship.plan, y0 = ship.y, o = [{ a: ship.z - p.beam / 2, b: ship.z + p.beam / 2, top: y0 + p.freeboard + 1.3 }], q = {}; for (const s of w.stacks) { const k = s.s.length; worldOf(ship, 0, s.z, q); if (s.deck) { if (!k) continue; } else if (!s.lids.some(c => lidOff(w, c))) continue; if (!k) continue; const y = y0 + cell(ship, s, k).y - .02; o.push({ a: q.z - 1.22, b: q.z + 1.22, top: y }); }
  const top = y0 + lidPos(p, w.i, 0).y + .87, W = lidW(w.b); w.lids.forEach((l, c) => { if (l.on) { worldOf(ship, 0, lidPos(p, w.i, c).z, q); o.push({ a: q.z - W / 2, b: q.z + W / 2, top }); } }); const hw = w.b.holdRows * CELL.W / 2 + .12, bw = w.b.rows * CELL.W / 2 + .1; if (bw > hw + .3) o.push({ a: ship.z - bw, b: ship.z - hw - .1, top: top - .8 }, { a: ship.z + hw + .1, b: ship.z + bw, top: top - .8 }); return extra ? o.concat(extra) : o; }
