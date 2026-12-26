// THE FIRST STREET OF THE TOWN: two blocks of Main Street, north of the parcel hub. Plain data, no three.js: simulation, picture and address book read it. Contract: docs/TOWN.md
// Same axes as layout.js (+x east, +z south, metres). The ground here is flat: carriageway y = 0, pavements and ground floors y = KERB.
import { BUILDINGS_C, SHOPS_C, STREETS_C, READY_C } from './townplan_c.js'; // block C, joined on 26 December
import { BUILDINGS_D, SHOPS_D, STREETS_D, READY_D, OPEN_D } from './townplan_d.js'; // block D, house by house
export const KERB = .15;
export const AREA = { x0: 418, x1: 706, z0: -594, z1: -440 }; //      everything inside is the town's
// ---- streets: centre lines and widths. drive = carriageway with parking bays, walk = pavement on each side
export const STREETS = [
  { id: 'main', name: 'Main Street', a: [410, -510], b: [606, -510], drive: 12, walk: 4 }, //            two lanes and parking bays at both kerbs
  { id: 'bell', name: 'Bell Lane', a: [505, -431], b: [505, -562], drive: 9, walk: 3.5 }, //            from the motorway road north, between block A and block B
  { id: 'rope', name: 'Ropewalk', a: [600, -432], b: [600, -562], drive: 9, walk: 3.5 },
  { id: 'orchard', name: 'Orchard Lane', a: [424, -564], b: [600, -564], drive: 6, walk: 2 }, //         cottages on its north side, back yards of Main Street on its south side
  { id: 'back', name: 'Dray Lane', a: [424, -460], b: [600, -460], drive: 7, walk: 1.2 }, //             service lane south of the shops: lorries for the grocery and the big shops
];
for (const c of STREETS_C) { const s = STREETS.find(s => s.id == c.id); if (s) s.b = c.b; else STREETS.push(c); }
if (OPEN_D || READY_D.length) for (const c of STREETS_D) if (!STREETS.some(s => s.id == c.id)) STREETS.push(c); //      the old streets go on to Mill Lane
// ---- buildings. front: side that faces the street ('s' or 'n'). fl = floor heights from the ground up. flats = homes on each upper floor (first number: ground floor)
// shop = id of the business on the ground floor (furniture: two floors). yard = open space behind, down to the lane
const B = (id, name, x0, x1, z0, z1, front, o) => ({ id, name, x0, x1, z0, z1, front, ...o });
export const BUILDINGS = [
  // north side of Main Street, block A
  B('n1', 'Baker\'s corner', 424, 440, -536, -520, 's', { street: 'main', house: 1, fl: [4.2, 3, 3], flats: [0, 4, 4], shop: 'bakery', style: 'clapboard', roof: 'gable', yard: [424, -558, 440, -536] }),
  B('n2', 'Copper house', 440, 458, -536, -520, 's', { street: 'main', house: 3, fl: [4.2, 3, 3], flats: [0, 4, 4], shop: 'homewares', style: 'brick', roof: 'flat', yard: [440, -558, 458, -536] }),
  B('n3', 'Lantern house', 458, 476, -536, -520, 's', { street: 'main', house: 5, fl: [4.2, 3, 3, 3], flats: [0, 4, 4, 4], shop: 'books', style: 'brick', roof: 'mansard', yard: [458, -558, 476, -536] }),
  B('n4', 'Linnet Court', 476, 497, -537, -520, 's', { street: 'main', house: 7, fl: [3.6, 3, 3, 3, 3], flats: [2, 4, 4, 4, 4], style: 'brick', roof: 'flat', lift: true, yard: [476, -558, 497, -537] }), // hall with letter boxes, lift, roof garden
  // north side, block B
  B('n5', 'Mole End', 513, 539, -540, -520, 's', { street: 'main', house: 9, fl: [4.4, 3.6, 3], flats: [0, 0, 6], shop: 'furniture', shopFloors: 2, style: 'brick', roof: 'sawtooth', yard: [513, -558, 539, -540] }),
  B('n6', 'Mortar house', 539, 556, -536, -520, 's', { street: 'main', house: 11, fl: [4.2, 3, 3], flats: [0, 4, 4], shop: 'pharmacy', style: 'clapboard', roof: 'gable', yard: [539, -558, 556, -536] }),
  B('n7', 'Post house', 556, 573, -536, -520, 's', { street: 'main', house: 13, fl: [4.4, 3, 3], flats: [0, 4, 4], shop: 'post', style: 'granite', roof: 'hip', yard: [556, -558, 573, -536] }), //                                     clock over the door
  B('n8', 'Tern Terrace', 573, 592, -536, -520, 's', { street: 'main', house: 15, fl: [3.8, 3, 3, 3], flats: [0, 4, 4, 4], shop: 'laundry', style: 'shingle', roof: 'mansard', yard: [573, -558, 592, -536] }),
  // south side, block A
  B('s1', 'Hobb\'s corner', 424, 444, -500, -484, 'n', { street: 'main', house: 2, fl: [4.2, 3, 3], flats: [0, 4, 4], shop: 'hardware', style: 'shingle', roof: 'gable', yard: [424, -484, 444, -464] }),
  B('s2', 'Valve house', 444, 462, -500, -484, 'n', { street: 'main', house: 4, fl: [4.2, 3, 3], flats: [0, 4, 4], shop: 'electronics', style: 'brick', roof: 'flat', yard: [444, -484, 462, -464] }),
  // south side, block B
  B('s4', 'Marigold Market', 513, 565, -500, -472, 'n', { street: 'main', house: 8, fl: [7.2], flats: [0], shop: 'grocery', style: 'market', roof: 'lantern', yard: [513, -472, 565, -464] }), //                                            the big one: market hall with glass roof lanterns, loading bay on Dray Lane
  B('s5', 'Cannery Lofts', 567, 592, -500, -482, 'n', { street: 'main', house: 10, fl: [3.8, 3.4, 3.4, 3.4], flats: [4, 5, 5, 5], style: 'mill', roof: 'flat', lift: true, yard: [567, -482, 592, -464] }), //                          old brick cannery, big windows
  // cottages north of Orchard Lane, gardens behind them
  ...Array.from({ length: 8 }, (_, i) => { const x = 428 + i * 20 + (i > 3 ? 12 : 0); return B('c' + (i + 1), ['Fig', 'Plum', 'Quince', 'Pear', 'Cherry', 'Medlar', 'Damson', 'Russet'][i] + ' cottage', x, x + 11, -582, -573, 's', { street: 'orchard', house: 1 + i * 2, fl: [2.8, 2.6], flats: [1, 0], cottage: true, style: i % 2 ? 'shingle' : 'clapboard', roof: 'gable', yard: [x - 4, -594, x + 15, -569] }); }),
];
BUILDINGS.push(...BUILDINGS_C, ...BUILDINGS_D.filter(b => READY_D.includes(b.id)));
export const GREEN = { id: 'green', name: 'Linnet Green', x0: 464, x1: 497, z0: -500, z1: -464 }; //      small park: trees, benches, playground, a stage for music, market stalls on some days
export const BUILDING = Object.fromEntries(BUILDINGS.map(b => [b.id, b]));
export const floorY = (b, f) => { let y = KERB; for (let i = 0; i < f; i++) y += b.fl[i]; return y; };
// ---- the businesses. sells = departments of the catalogue (item.sold). by = how goods come: van (parcels), pallet (lorry), both
export const SHOPS = [
  { id: 'grocery', b: 's4', name: 'Marigold Market', sells: ['grocery', 'bakery', 'household', 'pets'], by: 'pallet', staff: 16, hours: [420, 1260] },
  { id: 'bakery', b: 'n1', name: 'Three Loaves', sells: ['bakery'], by: 'both', staff: 6, hours: [390, 1080], cafe: true },
  { id: 'homewares', b: 'n2', name: 'Copper Pan', sells: ['kitchen', 'household'], by: 'both', staff: 4, hours: [540, 1110] },
  { id: 'books', b: 'n3', name: 'Lantern Books and Toys', sells: ['books', 'toys', 'art'], by: 'van', staff: 3, hours: [570, 1110] },
  { id: 'furniture', b: 'n5', name: 'Mole End Furniture', sells: ['furniture'], by: 'pallet', staff: 6, hours: [570, 1110], delivers: true },
  { id: 'pharmacy', b: 'n6', name: 'Bell Lane Pharmacy', sells: ['pharmacy'], by: 'van', staff: 3, hours: [510, 1110] },
  { id: 'post', b: 'n7', name: 'Main Street post office', sells: ['office'], by: 'van', staff: 3, hours: [510, 1080], parcels: true },
  { id: 'laundry', b: 'n8', name: 'Soap and Tide', sells: [], by: 'van', staff: 2, hours: [390, 1290] },
  { id: 'hardware', b: 's1', name: 'Hobb\'s Hardware', sells: ['hardware', 'garden'], by: 'both', staff: 4, hours: [450, 1080] },
  { id: 'electronics', b: 's2', name: 'Wire and Valve', sells: ['electronics', 'music'], by: 'van', staff: 3, hours: [570, 1110] },
];
SHOPS.push(...SHOPS_C.filter(s => READY_C.includes(s.id)), ...SHOPS_D.filter(s => READY_D.includes(s.b))); //      the others keep their doors shut until they run
export const SHOP = Object.fromEntries(SHOPS.map(s => [s.id, s]));
// ---- homes: one record per flat or cottage. n = number on the floor from west to east, street side first. The rooms inside: src/shared/town/homes.js
export const HOMES = []; for (const b of BUILDINGS) b.flats.forEach((c, f) => { for (let n = 0; n < c; n++) HOMES.push({ i: HOMES.length, id: `${b.id}.${f}.${n}`, b: b.id, floor: f, n, of: c, street: STREETS.find(s => s.id == b.street).name, house: b.house, flat: b.cottage ? 0 : f * 10 + n + 1 }); });
export const HOME = Object.fromEntries(HOMES.map(h => [h.id, h]));
