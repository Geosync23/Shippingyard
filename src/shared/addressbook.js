// WHO LIVES WHERE: the addresses parcels are written to. Plain data, always the same. The town takes this over: every address here becomes a real door.
import { hash } from '../sim/rng.js'; import { HOMES, SHOPS as MAIN, BUILDING, STREETS as MSTREETS } from './townplan.js'; import { STREETS, FIRST, LAST, BUYERS } from '../goods/places.js'; import { BUILDINGS_C } from './townplan_c.js';
export const TOWN = 'Port Linnet';
// what lies round the town, served by the same vans
export const DISTRICTS = [{ name: 'Old Harbour', k: 0 }, { name: 'Upper Town', k: 1 }, { name: 'Saltmarsh', k: 2 }, { name: 'Orchard Hill', k: 3 }, { name: 'Lower Fen', k: 4 }, { name: 'Curlew Sands', k: 5 }];
const MORE = ['Kettle Street', 'Harbour Street', 'Sandpiper Way', 'Quarry Lane', 'Mill Race', 'Candle Court', 'Larch Avenue', 'Ferry Lane', 'Drum Hill', 'Almond Walk', 'Netmakers Row', 'Plum Street', 'Foghorn Road', 'Seven Steps', 'Barley Mow', 'Thistle Bank', 'Wherry Lane', 'Copper Street', 'Chapel Rise', 'Willow End',
  'Anchor Yard', 'Heron Walk', 'Rook Lane', 'Station Road', 'Sluice Street', 'Tanner Row', 'Hazel Grove', 'Windmill Lane', 'Cooper Street', 'Lime Walk', 'Market Rise', 'Oyster Row', 'Pilot Street', 'Quince Lane', 'Reed Street', 'Sailmaker Lane', 'Tallow Street', 'Ash Terrace', 'Vine Street', 'Washhouse Lane', 'Yew Tree Road', 'Bramble Close', 'Cherry Tree Lane',
  'Dune Road', 'Elm Street', 'Fisher Row', 'Garden Street', 'Holly Lane', 'Ivy Street', 'Juniper Way', 'Kiln Lane', 'Lobster Lane', 'Moorhen Road'];
export const TOWNSTREETS = [...STREETS, ...MORE]; // 68: two to a route
// the other end of the long roads: one per linehaul door. zone = first digit of the three-digit code on the label
export const REGIONS = [['Vesterholm', 2], ['Hollin Cross', 3], ['Marrow Vale', 4], ['Great Tarn', 5], ['Ellersby', 6], ['Port Halloran', 7], ['Quillon', 8], ['Sankt Aurel', 9], ['Brackwater', 2], ['Long Reach', 5]].map(([name, zone], k) => ({ k, name, zone, code: 'H' + (k + 1) }));
export const ROUTES = 34, STOPS = 44;
// address: {id, route 0..33, order 0..43 (stop on the route), name, street, house, flat, town, zone, shop}
const SHOPSON = r0 => new Map(BUYERS.filter(b => b.where == 'town').map((b, i) => [(r0 + i % 3) * STOPS + 5 + 6 * (i / 3 | 0), b.name])); // every shop of the town once, on the three routes after Main Street
// routes 0 to 2 are Main Street and Orchard Lane: every home and every shop of townplan.js that gets parcels, a real door each. home = id of the home, biz = id of the shop. The names of the people are set when they move in (trade)
// block C comes last, so that nobody's address changes when it is joined to the plan: it is route 3 then
const inC = new Set(BUILDINGS_C.map(b => b.id)), late = d => inC.has(d.b) ? 1 : 0;
const DOORS = [...HOMES.map(h => ({ b: h.b, home: h.id, biz: null, name: 'The people at number ' + h.house, street: h.street, house: h.house, flat: h.flat })), ...MAIN.filter(s => s.id != 'grocery').map(s => ({ b: s.b, home: null, biz: s.id, name: s.name, street: MSTREETS.find(q => q.id == BUILDING[s.b].street).name, house: BUILDING[s.b].house, flat: 0 }))].sort((a, b) => late(a) - late(b)).map(({ b, ...d }) => d);
export const MAIN_ROUTES = Math.ceil(DOORS.length / STOPS); // 3 today, 4 with block C
const SHOPS = SHOPSON(MAIN_ROUTES);
export const ADDRESS = []; for (let r = 0; r < ROUTES; r++) { const d = Math.floor(r / 6), a = TOWNSTREETS[(2 * r) % 68], b = TOWNSTREETS[(2 * r + 1) % 68]; for (let o = 0; o < STOPS; o++) { const id = r * STOPS + o, h = hash(id, 91), first = o < STOPS / 2, k = first ? o : o - STOPS / 2, shop = SHOPS.get(id) || null;
  if (DOORS[id]) { ADDRESS.push({ id, route: r, order: o, ...DOORS[id], town: TOWN, zone: 100 + r, shop: !!DOORS[id].biz }); continue; } ADDRESS.push({ id, route: r, order: o, name: shop || `${FIRST[h % FIRST.length]} ${LAST[(h >>> 8) % LAST.length]}`, street: first ? a : b, house: 1 + k * 2 + (h >>> 16) % 2, flat: h % 5 == 0 ? 1 + (h >>> 20) % 9 : 0, town: d ? DISTRICTS[d].name : TOWN, zone: 10 * d + 100 + r % 10, shop: !!shop }); } }
// somebody at the other end of a long road; made up on the spot, the same number gives the same person
export function farAddress(line, n) { const R = REGIONS[line], h = hash(line, n, 5); return { id: -1 - n, route: -1, order: 0, name: `${FIRST[h % FIRST.length]} ${LAST[(h >>> 9) % LAST.length]}`, street: TOWNSTREETS[(h >>> 4) % TOWNSTREETS.length], house: 1 + (h >>> 14) % 98, flat: 0, town: R.name, zone: R.zone * 100 + (h >>> 7) % 90 }; }
export const line1 = a => `${a.street} ${a.house}${a.flat ? '/' + a.flat : ''}`;
