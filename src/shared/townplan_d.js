// BLOCK D: Main Street goes on west of Harbour Road. Plain data in the shape of townplan.js. Grows ONE PLACE AT A TIME (docs/TOWN.md, section 9): READY_D lists what is finished and joined.
// Streets: Main Street west from Harbour Road (x 410, z -510) to Schoolhouse Lane (x 322), which runs south past the old school with the bell tower (it stands already, x 275 to 318, z -416 to -400) to Bell Row (z -430, straight opposite the motorway road) and back to Harbour Road at H4. All both ways. Fronts, kerbs and depth as on the rest of Main Street.
export const OPEN_D = true;  //        the streets are in use
export const READY_D = ['d1', 'd6', 'd2', 'd4', 'd3', 'd5', 'd7']; //          ids of houses that are finished
export const AREA_D = { x0: 262, x1: 402, z0: -566, z1: -392 };
export const STREETS_D = [
  { id: 'west', name: 'Main Street', a: [410, -510], b: [322, -510], drive: 12, walk: 4 },
  { id: 'school', name: 'Schoolhouse Lane', a: [322, -510], b: [322, -430], drive: 8, walk: 3 },
  { id: 'bellrow', name: 'Bell Row', a: [322, -430], b: [410, -430], drive: 8, walk: 3 }, //        the old street from the school to Harbour Road, brought up to the new standard
];
const B = (id, name, x0, x1, z0, z1, front, o) => ({ id, name, x0, x1, z0, z1, front, street: 'west', ...o });
export const BUILDINGS_D = [
  // north side, from Harbour Road westward
  B('d1', 'Comb house', 381, 396, -536, -520, 's', { house: 2, fl: [4, 3, 3], flats: [0, 3, 3], shop: 'hair', style: 'clapboard', roof: 'gable', yard: [381, -548, 396, -536] }), //      1st: the hairdresser on the corner
  B('d2', 'Halyard house', 360, 381, -538, -520, 's', { house: 4, fl: [4.4, 3], flats: [0, 4], shop: 'pub', style: 'shingle', roof: 'hip', yard: [360, -548, 381, -538] }), //          4th: pub with a small stage
  B('d3', 'Petal house', 345, 360, -536, -520, 's', { house: 6, fl: [4, 3, 3], flats: [0, 3, 3], shop: 'florist', style: 'brick', roof: 'mansard', yard: [345, -548, 360, -536] }), //    5th: florist, glasshouse in the yard
  // south side
  B('d4', 'Engine 7', 372, 396, -500, -480, 'n', { house: 1, fl: [5.4, 3.6], flats: [0, 0], shop: 'fire', shopFloors: 2, style: 'brick', roof: 'flat', yard: [372, -480, 396, -462] }), //  3rd: fire station with tower and pole
  B('d5', 'Whisker house', 345, 370, -500, -483, 'n', { house: 3, fl: [4, 3], flats: [0, 5], shop: 'vet', style: 'clapboard', roof: 'gable', yard: [345, -483, 370, -462] }), //           6th: vet
  // the hotel closes the view down Main Street: its front is the east side (R), its door stands exactly on the axis (z -510)
  B('d7', 'Lamplight house', 289, 308, -521, -499, 's', { street: 'school', house: 1, fl: [4.2, 3.4, 3.3], flats: [0, 0, 0], shop: 'hotel', shopFloors: 3, style: 'clapboard', roof: 'gable', yard: [280, -521, 289, -499] }), // 7th: The Late Arrival
  // the school: the house with the bell tower that children only seemed to go to
  B('d6', 'Bell School', 276, 306, -418, -400, 's', { street: 'school', house: 5, fl: [4.4, 3.8], flats: [0, 0], shop: 'school', shopFloors: 2, style: 'clapboard', roof: 'hip', yard: [306, -421, 325, -401] }), // 2nd: the yard lies east of it, towards the lane
];
export const SHOPS_D = [
  { id: 'hair', b: 'd1', name: 'Split Ends', sells: [], by: 'van', staff: 3, hours: [540, 1110], cuts: true }, //        three chairs, a dryer row, a cat, everything that was said is passed on (Town talk)
  { id: 'school', b: 'd6', name: 'Bell School', sells: [], by: 'van', staff: 7, hours: [480, 930], teaches: true }, //    three classes, bell, breaks in the yard, lunch, lost gloves
  { id: 'fire', b: 'd4', name: 'Engine 7', sells: [], by: 'van', staff: 6, hours: [0, 1440], rescues: true }, //          mostly polishing and cooking, then everything at once
  { id: 'pub', b: 'd2', name: 'The Loose Halyard', sells: [], by: 'van', staff: 5, hours: [960, 1410], stage: true }, // darts, a piano, open stage on some evenings, sailors
  { id: 'florist', b: 'd3', name: 'Say It Twice', sells: ['garden'], by: 'van', staff: 3, hours: [510, 1110], flowers: true },
  { id: 'hotel', b: 'd7', name: 'The Late Arrival', sells: [], by: 'van', staff: 6, hours: [0, 1440], sleeps: true }, // eight rooms, breakfast, a night porter
  { id: 'vet', b: 'd5', name: 'Paws and Claws', sells: ['pets'], by: 'van', staff: 3, hours: [510, 1080], animals: true },
];
