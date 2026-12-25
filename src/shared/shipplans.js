// SHIP PLANS: the one description of a container ship that the stowage, the cranes, the crew and the picture share.
// Ship frame: origin at midships on the centre line AT THE WATERLINE, +x towards the bow, +y up, +z starboard. A ship lies bow west, so its frame is turned by pi at the berth.
// A cell is (bay, row, tier). bay 0 is the foremost 40 ft bay. row 0 is the port-most stack. tier < 0 is below the hatch covers (-1 is the top of the hold), tier >= 0 on deck.
// A cell holds one 40 ft box or a pair of 20 ft boxes. Real numbering (odd and even bays, tiers 02.. and 82..) is made by label().
export const BOX = { L: 12.19, W: 2.438, H: 2.59, HC: 2.896, L20: 6.058 };
export const CELL = { L: 13.0, W: 2.54, H: 2.72 }; // stacking pitch on board (guides and lashing gaps included). All tiers use the same height so that stacks stay aligned
function plan(o) {
  const bays = []; let x = o.x0; // from the bow aft
  o.bays.forEach((b, i) => { if (b.house) { bays.house = { x: x - b.house / 2, len: b.house }; x -= b.house; return; }
    if (b.gap) { bays.funnel = { x: x - b.gap / 2, len: b.gap }; x -= b.gap; return; }
    bays.push({ i: bays.length, x: x - CELL.L / 2 - .7, rows: b.rows ?? o.rows, high: b.high, holdRows: b.holdRows ?? o.holdRows, deep: b.deep ?? o.deep, covers: b.covers ?? o.covers }); x -= CELL.L + 1.4; });
  return { ...o, bays, house: bays.house, funnel: bays.funnel, cells: null };
}
export const SHIPS = {
  // two or three quay cranes work this one
  ocean: plan({ kind: 'ocean', name: 'Ocean carrier', loa: 236, beam: 30.4, draught: 10.4, freeboard: 8.6, rows: 11, holdRows: 9, deep: 3, covers: 3, x0: 98,
    bays: [{ high: 3, rows: 9, holdRows: 5, deep: 2 }, { high: 4, holdRows: 7 }, { high: 4 }, { high: 5 }, { high: 5 }, { high: 5 }, { high: 5 }, { house: 15 }, { high: 5 }, { high: 5 }, { gap: 9 }, { high: 5 }, { high: 5, deep: 2 }] }),
  // everyday ship
  panamax: plan({ kind: 'panamax', name: 'Coastal carrier', loa: 190, beam: 27.6, draught: 9.2, freeboard: 7.4, rows: 10, holdRows: 8, deep: 2, covers: 2, x0: 80,
    bays: [{ high: 3, rows: 8, holdRows: 4, deep: 1 }, { high: 3 }, { high: 4 }, { high: 4 }, { high: 4 }, { high: 4 }, { high: 4 }, { high: 4 }, { house: 16 }, { high: 3 }] }),
  feeder: plan({ kind: 'feeder', name: 'Feeder', loa: 128, beam: 20.6, draught: 6.6, freeboard: 5.2, rows: 7, holdRows: 6, deep: 1, covers: 1, x0: 52,
    bays: [{ high: 2, rows: 5, holdRows: 4 }, { high: 3 }, { high: 3 }, { high: 3 }, { high: 3 }, { house: 14 }] }),
};
// height of the hatch cover's top above the waterline
export const hatchY = p => p.freeboard + 2.1;
export function cellPos(p, bay, row, tier, out = {}) { // bottom centre of the box in the ship's frame
  const b = p.bays[bay], n = tier < 0 ? b.holdRows : b.rows; out.x = b.x; out.z = (row - (n - 1) / 2) * CELL.W; out.y = tier < 0 ? hatchY(p) - .9 + tier * CELL.H : hatchY(p) + tier * CELL.H; return out; }
// cover index above a hold row, and the deck rows that stand on a cover
export const coverOf = (b, z01) => Math.min(b.covers - 1, Math.max(0, Math.floor(z01 * b.covers)));
export function* cells(p) { for (const b of p.bays) { for (let r = 0; r < b.holdRows; r++) for (let t = 1; t <= b.deep; t++) yield [b.i, r, -t]; for (let r = 0; r < b.rows; r++) for (let t = 0; t < b.high; t++) yield [b.i, r, t]; } }
for (const k in SHIPS) SHIPS[k].cells = [...cells(SHIPS[k])].length;
// ISO style address: bay 02, 06, 10.. for 40 ft; rows even to port, odd to starboard, 00 in the middle; tiers 02.. in the hold and 82.. on deck
export function label(p, bay, row, tier) { const b = p.bays[bay], n = tier < 0 ? b.holdRows : b.rows, d = 2 * row - (n - 1); const two = v => String(v).padStart(2, '0'); const r = d == 0 ? 0 : n % 2 ? (d < 0 ? -d : d - 1) : (d < 0 ? -d + 1 : d); return `${two(bay * 4 + 2)} ${two(r)} ${two(tier < 0 ? (b.deep + tier + 1) * 2 : 82 + tier * 2)}`; }
