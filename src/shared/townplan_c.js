// BLOCK C of Main Street: plain data in the shape of townplan.js, which takes these lists over: streets, buildings and homes all, businesses only those that run (READY_C).
// The street goes on eastward: Main Street, Orchard Lane and Dray Lane reach Mill Lane (x 697.5, so that its western pavement has its 3.5 m before the houses that end at x 689), which runs from the motorway road (z about -438) north. Sailmakers' Arch moves to the east side of Mill Lane.
// true as soon as the streets of block C stand in the picture (facades): from then on buses, cars and people use them, and the arch lies at Mill Lane
export const OPEN_C = true;
// the businesses of block C that run. The others stand there with light in the windows and a shut door
export const READY_C = ['diner', 'cinema', 'clinic', 'library', 'clothes', 'gym', 'office'];
export const AREA_C = { x0: 606, x1: 706, z0: -594, z1: -440 };
export const STREETS_C = [
  { id: 'main', b: [697.5, -510] }, { id: 'orchard', b: [697.5, -564] }, { id: 'back', b: [697.5, -460] }, //       new ends of the old streets
  { id: 'mill', name: 'Mill Lane', a: [697.5, -438], b: [697.5, -562], drive: 9, walk: 3.5 },
];
const B = (id, name, x0, x1, z0, z1, front, o) => ({ id, name, x0, x1, z0, z1, front, street: 'main', ...o });
export const BUILDINGS_C = [
  // north side
  B('n9', 'Gull house', 609, 631, -538, -520, 's', { house: 17, fl: [4.4, 3, 3], flats: [0, 5, 5], shop: 'diner', style: 'clapboard', roof: 'gable', yard: [609, -558, 631, -538] }), //        terrace on the corner of Ropewalk
  B('n10', 'Thimble house', 631, 648, -536, -520, 's', { house: 19, fl: [4.2, 3, 3], flats: [0, 4, 4], shop: 'clothes', style: 'brick', roof: 'mansard', yard: [631, -558, 648, -536] }),
  B('n11', 'Ledger house', 648, 670, -538, -520, 's', { house: 21, fl: [4.4, 3.3, 3.3, 3.3], flats: [0, 0, 0, 0], shop: 'office', shopFloors: 4, style: 'granite', roof: 'flat', lift: true, yard: [648, -558, 670, -538] }), // four floors of offices with a post room
  B('n12', 'Quay house', 670, 689, -536, -520, 's', { house: 23, fl: [3.8, 3.4, 3], flats: [0, 0, 4], shop: 'clinic', shopFloors: 2, style: 'shingle', roof: 'hip', yard: [670, -558, 689, -536] }),
  // south side
  B('s6', 'Lantern Picture House', 609, 641, -500, -468, 'n', { house: 12, fl: [9.6], flats: [0], shop: 'cinema', style: 'deco', roof: 'flat', yard: [609, -468, 641, -464] }), //              canopy with light bulbs, film titles in loose letters
  B('s7', 'Second Half', 642, 664, -500, -482, 'n', { house: 14, fl: [4.4, 3.8, 3], flats: [0, 0, 5], shop: 'gym', shopFloors: 2, style: 'mill', roof: 'sawtooth', yard: [642, -482, 664, -464] }),
  B('s8', 'Linnet Library', 665, 689, -498, -474, 'n', { house: 16, fl: [5.2, 4.2], flats: [0, 0], shop: 'library', shopFloors: 2, style: 'granite', roof: 'dome', yard: [665, -474, 689, -464] }), //  steps with two stone linnets, reading garden
];
export const SHOPS_C = [
  { id: 'diner', b: 'n9', name: 'The Slow Gull', sells: ['grocery'], by: 'both', staff: 14, hours: [660, 1350], meals: true }, //      kitchen with a pass, twelve tables, a window for fried fish
  { id: 'clothes', b: 'n10', name: 'Needle and Tide', sells: ['clothes', 'sports'], by: 'van', staff: 4, hours: [570, 1110] }, //     fitting rooms, alterations at a sewing machine
  { id: 'office', b: 'n11', name: 'Ledger and Pine', sells: [], by: 'van', staff: 22, hours: [480, 1050], office: true }, //          insurers of small boats: desks, meetings, post room, coffee machine, a birthday
  { id: 'clinic', b: 'n12', name: 'Quay Clinic', sells: ['pharmacy'], by: 'van', staff: 6, hours: [480, 1080], health: true }, //     waiting room with a fish tank, doctor, dentist; prescriptions go to the pharmacy
  { id: 'cinema', b: 's6', name: 'Lantern Picture House', sells: [], by: 'van', staff: 6, hours: [840, 1430], shows: true }, //       foyer, popcorn, hall with 90 seats, projection room, reels that arrive by parcel
  { id: 'gym', b: 's7', name: 'The Second Half', sells: ['sports'], by: 'van', staff: 4, hours: [390, 1320], sport: true }, //        shop below, gym above
  { id: 'library', b: 's8', name: 'Linnet Library', sells: ['books'], by: 'van', staff: 4, hours: [570, 1140], lends: true }, //      books lent and brought back, story hour, map room, lost umbrellas
];
