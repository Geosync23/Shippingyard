// THE SHAPE OF A CONTAINER SHIP'S HULL: half the breadth at (x along the ship, y above the waterline). Simulation (fairleads, walkways) and picture (plating, lettering) use the same lines.
import { SHIPS, CELL, hatchY } from './shipplans.js'; import { FORECASTLE, foreX } from './harbourplan.js';
const cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, sm = t => t * t * (3 - 2 * t);
export const BULWARK = 1.15;
export const topY = k => SHIPS[k].freeboard + FORECASTLE[k] + BULWARK; // upper edge of the bow
export const stemX = (k, y) => { const p = SHIPS[k], L = p.loa, Y = topY(k); return y >= 0 ? L / 2 - .045 * L * Math.pow(1 - cl(y / Y), 1.35) : L / 2 - .045 * L - .02 * L * (y / p.draught) ** 2; };
// after end of the hull at height y: transom above, the counter sweeps up from the rudder
export const sternX = (k, y) => { const p = SHIPS[k], L = p.loa, c = p.draught * .22; return y >= 0 ? -L / 2 + .006 * L * cl(1 - y / 4) : -L / 2 + .006 * L + .1 * L * Math.pow(cl(-y / c * .25 + (y < -c ? .3 : 0)), .7); };
export function half(k, x, y) { const p = SHIPS[k], L = p.loa, B = p.beam / 2, T = p.draught, Y = topY(k), w = cl(y / Y), w8 = Math.pow(w, .8);
  const e = L * (y < 0 ? .3 + .05 * cl(-y / T) : .3 - .13 * w), t = cl((stemX(k, y) - x) / e); let f = 1; if (t < 1) f = w8 * Math.sqrt(1 - (1 - t) * (1 - t)) + (1 - w8) * (1 - Math.pow(1 - t, 1.8));
  const q = cl((y + 2.4) / 4.4), a0 = x + L / 2, up = 1 - .16 * Math.pow(1 - cl(a0 / (.16 * L)), 2), dn = Math.pow(sm(cl((a0 - .035 * L) / (.27 * L))), .75); const g = up * sm(q) + dn * (1 - sm(q));
  let h = B * Math.min(f, 1) * g; const r = .13 * p.beam, d = y + T; if (d < r) h = Math.max(0, h - r * (1 - Math.sqrt(cl(1 - (1 - d / r) ** 2)))); return x > stemX(k, y) ? 0 : h; }
// height of the deck under the feet
export const deckY = (k, x) => SHIPS[k].freeboard + (x > foreX(k) ? FORECASTLE[k] : 0);
// bridge: floor height, front edge, wings reach to the ship's side
export const bridge = k => { const p = SHIPS[k], y = hatchY(p) + Math.max(...p.bays.map(b => b.high)) * CELL.H + 2.4; return { y, x: p.house.x + p.house.len / 2 - 3.2, z: p.beam / 2 - .9 }; };
