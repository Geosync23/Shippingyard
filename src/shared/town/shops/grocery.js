// MARIGOLD MARKET, 52 x 28 m: the plan. Front to the north (Main Street, z -500), yard and three docks to the south (Dray Lane). Simulation: src/sim/town/trade, picture: src/view/town/shops.
// Entrance x 532.5, exit x 545.5. West: produce market. Along the south wall from the west: dairy, deli, cheese, fish, ready meals, and in the south-east the open bakery. Middle: six gondolas. East: freezers, drinks. Tills by the exit, cafe in the north-east window.
// Behind the south wall: freezer room, cold store, stock with the docks, staff room with the office above it.
import { Plan, gondola, COLD, CL, N, S, E, W } from './kit.js';
export const BACK = -480.6; // wall between hall and back rooms
export function grocery() {
  const P = new Plan('grocery', 's4', { x0: 513, z0: -500, x1: 565, z1: -472, f: 0, h: 7.2 }), B1 = BACK + .08, SO = -472.3;
  P.room('hall', 'shop', 513.3, -499.7, 564.7, BACK - .08).room('freeze', 'cold', 513.3, B1, 516.8, SO, { h: 3.2, temp: -20 }).room('chill', 'cold', 517, B1, 520.8, SO, { h: 3.2, temp: 3 }).room('store', 'stock', 521, B1, 545.4, SO).room('staff', 'staff', 545.6, B1, 552, SO, { h: 3.2 }).room('office', 'office', 545.6, B1, 552, SO, { y: 3.4, h: 3 }).room('bakery', 'bakery', 552.2, B1, 564.7, SO);
  P.wall(513.3, BACK, 552.1, BACK, { h: 7.2 }); P.wall(516.9, BACK, 516.9, SO); P.wall(520.9, BACK, 520.9, SO); P.wall(545.5, BACK, 545.5, SO); P.wall(552.1, BACK, 552.1, SO, { h: 7.2 });
  P.door('swing', 523.4, BACK, N, { w: 2, swing: true, a: 'hall', b: 'store' }); P.door('chill', 520.9, -475, E, { w: 1.6, cold: true, a: 'chill', b: 'store' }); P.door('freeze', 516.9, -475, E, { w: 1.6, cold: true, a: 'freeze', b: 'chill' }); P.door('staff', 545.5, -475, E, { w: 1.2, a: 'store', b: 'staff' }); P.door('bakery', 552.1, -475.5, E, { w: 1.2, a: 'staff', b: 'bakery' });
  P.dock = { x: 530.4, z: -472, ry: S, inside: [530.4, -473.6], out: [530.4, -470.8], drop: [525.4, 527, 528.6, 530.2, 531.8, 533.4, 535, 536.6].map(x => [x, -477]).concat([[538.4, -477], [538.4, -475.2], [540, -477]]), fresh: [524, -473.6], waste: [536.8, -473.6] }; // here the pallets stand first
  // ---- entrance
  P.thing('trolleys', 524.2, -498.9, S, 4.6, 1.1, 1.05, { n: 24, use: [{ x: 525, z: -497.8, ry: N }, { x: 523.6, z: -497.8, ry: N }] }); P.thing('baskets', 530.4, -499, S, .6, .6, .9, { n: 30, use: [{ x: 530.4, z: -498, ry: N }] });
  P.shelf('stand', 'flowers', 528.3, -499.1, S, 2.4, .9, 1, [.2, .5], { id: 'flowers', gaps: [.6, .7], parts: 4, depths: [.4, .38], step: .42, form: 'pile' }); P.thing('board', 534.4, -499.2, S, .8, .3, 1.8, { text: 'Today' });
  // ---- produce market: six islands of slanted crates, each turned a little, and a misted wall
  let k = 0; for (const [x, z, a] of [[518.3, -495, .1], [523.7, -494.6, -.16], [518, -491.2, -.12], [523.4, -490.9, .2], [518.4, -487.4, .16], [523.8, -487.2, -.1]]) for (const s of [N, S]) P.shelf('produce', 'fruit', x + .42 * Math.sin(s + a), z + .42 * Math.cos(s + a), s == N && a > 0 ? a - N : s + a, 2.8, .84, 1, [.62, .82], { id: `p${k++}`, gaps: [.3, .3], parts: 3, depths: [.4, .38], step: .4, rx: .3, form: 'pile', crate: true });
  for (let i = 0; i < 5; i++) P.shelf('produce', 'veg', 513.8, -494.6 + i * 1.95, E, 1.9, .9, 2.1, [.5, .9, 1.3], { id: `v${i}`, gaps: [.35, .35, .35], parts: 3, depths: [.55, .45, .4], rx: .22, form: 'pile', mist: true, cold: 8 });
  P.thing('scale', 527, -489, W, .5, .5, 1.3); P.shelf('table', 'tasting', 529.2, -486.2, N, 1.2, 1.2, 1, [.9], { id: 'taste', gaps: [.3], parts: 3, form: 'tray', round: true });
  // ---- the south wall: dairy, then the counters with a lane for staff behind them, then ready meals
  for (let i = 0; i < 4; i++) P.shelf('fridge', 'dairy', 514.9 + i * 2, -481.15, N, 1.95, .85, 2.1, CL, { id: `m${i}`, cold: 4, ...COLD });
  P.shelf('deli', 'deli', 527.2, -483.4, N, 3.6, .9, 1.3, [.55, .85], { id: 'd0', gaps: [.26, .3], parts: 5, form: 'tray', glass: true, serve: true, cold: 3 }); P.shelf('deli', 'cheese', 531, -483.4, N, 3.6, .9, 1.3, [.55, .85], { id: 'd1', gaps: [.26, .3], parts: 5, form: 'tray', glass: true, serve: true, cold: 4 }); P.shelf('fish', 'fish', 537, -483.4, N, 5.6, 1, 1, [.82], { id: 'f0', gaps: [.35], parts: 7, rx: .14, form: 'pile', ice: true, serve: true, cold: 0 });
  P.thing('slicer', 527.4, -481, N, 1.6, .6, 1.3, { use: [{ x: 527.4, z: -482, ry: S }] }); P.thing('scales', 531, -481, N, 1.2, .6, 1.2, { use: [{ x: 531, z: -482, ry: S }] }); P.thing('sink', 534, -481, N, 1.8, .6, .9, { use: [{ x: 534, z: -482, ry: S }] }); P.thing('icemaker', 538.6, -481, N, 1.2, .7, 1.8, { use: [{ x: 538.6, z: -482, ry: S }] });
  P.thing('tickets', 534.1, -484, N, .3, .3, 1.3);
  for (let i = 0; i < 5; i++) P.shelf('fridge', 'chilled', 542.2 + i * 2, -481.15, N, 1.95, .85, 2.1, CL, { id: `c${i}`, cold: 5, ...COLD });
  // ---- open bakery in the south-east corner
  for (let i = 0; i < 2; i++) P.shelf('rack', 'bread', 555.5 + i * 1.7, -482.6, N, 1.6, .5, 1.9, [.4, .75, 1.1, 1.45], { id: `b${i}`, gaps: [.3, .3, .3, .35], parts: 2, rx: .2, form: 'pile', bread: true });
  P.shelf('counter', 'pastry', 560.6, -482.6, N, 4, .8, 1.3, [.55, .85], { id: 'b2', gaps: [.26, .3], parts: 5, form: 'tray', glass: true, serve: true, bread: true });
  P.thing('oven', 563.9, -478.4, W, 3, 1.4, 2.1, { deck: 3 }); P.thing('oven', 563.9, -475, W, 1.6, 1.4, 2.1, { deck: 5 }); P.thing('bench', 558.6, -477.8, S, 3.2, 1, .9, { use: [{ x: 558, z: -476.7, ry: N }, { x: 559.2, z: -478.9, ry: S }] }); P.thing('mixer', 553.2, -478.6, E, .8, .8, 1.4); P.thing('proofer', 554.8, -472.9, N, 1.8, .9, 2); P.thing('flour', 557.6, -472.9, N, 2, .8, 1); P.thing('trays', 560.4, -472.9, N, 1.2, .7, 1.8);
  // ---- east wall and freezers
  for (let i = 0; i < 5; i++) P.shelf('fridge', 'drinks', 564.3, -492.8 + i * 2, W, 1.95, .8, 2.1, CL, { id: `w${i}`, cold: 6, doors: true, ...COLD });
  for (const [j, x] of [[0, 556.4], [1, 560.1]]) for (let i = 0; i < 4; i++) for (const s of [W, E]) P.shelf('freezer', 'frozen', x + (s == E ? .47 : -.47), -491.4 + i * 1.8, s, 1.75, .92, .95, [.3], { id: `z${j}${i}${s == E ? 'e' : 'w'}`, gaps: [.45], parts: 3, cold: -20 });
  // ---- gondolas, all ending at z -485.2, some shorter: what stands on their west and east faces
  const F = [[5, 'breakfast', 'coffee'], [6, 'spread', 'baking'], [6, 'pasta', 'tins'], [5, 'sauce', 'snacks'], [6, 'sweets', 'wine'], [5, 'pets', 'cleaning']]; F.forEach(([n, a, b], i) => gondola(P, 536 + i * 3.3, -485.2, n, a, b, i % 2 ? 'offer' : 'season', 'offer', i));
  P.shelf('pyramid', 'offer', 534.3, -493.6, N, 1, 1, 1.3, [.1], { id: 'pyramid', gaps: [1.2], parts: 1, form: 'pile', pyramid: true });
  // ---- four tills, one out of line, by the exit: the belt runs north, the cashier sits east of it. load = lays things on the belt, queue[0] = next, pay = at its end, bag = packs up
  for (let i = 0; i < 4; i++) { const x = 541 + i * 3, z = -496.6 + (i == 1 ? .5 : 0); P.tills.push({ id: `t${i + 1}`, k: 'belt', x, z, ry: N, w: .6, d: 2.4, seat: { x: x + .8, z: z - .4, ry: W, seat: .5 }, load: { x: x - .8, z: z + .8, ry: E }, pay: { x: x - .8, z: z - .4, ry: E }, bag: { x: x - .8, z: z - 1.1, ry: E }, queue: [0, 1, 2, 3].map(q => ({ x: x - .8 - (q > 1 ? .5 : 0), z: z + 1.6 + q * .55, ry: N })) }); }
  for (let i = 0; i < 6; i++) { const x = 535.6 + (i % 3) * 1.3, s = i < 3 ? 1 : -1, z = -496.9; P.tills.push({ id: `s${i + 1}`, k: 'self', x, z: z + s * .4, ry: s > 0 ? S : N, w: .7, d: .6, pay: { x, z: z + s * 1.2, ry: s > 0 ? N : S } }); }
  P.thing('desk', 553.4, -497.2, W, 2.2, .8, 1.1, { text: 'Customer desk', use: [{ x: 552.4, z: -497.2, ry: E }] });
  // ---- cafe corner in the north-east window
  P.shelf('counter', 'cafe', 562.6, -496.6, W, 2.6, .7, 1.2, [.75], { id: 'cafe', gaps: [.35], parts: 4, form: 'tray', glass: true, serve: true }); P.thing('coffeemachine', 564.4, -496.8, W, .9, .5, 1.5, { use: [{ x: 563.6, z: -496.8, ry: E }] });
  for (const [x, z] of [[556.4, -498.7], [559.2, -498.7], [557, -495.8], [559.9, -496]]) P.thing('cafetable', x, z, 0, .7, .7, .75, { use: [{ x: x - .7, z, ry: E, seat: .46, pose: 'sit' }, { x: x + .7, z, ry: W, seat: .46, pose: 'sit' }] });
  // ---- back rooms. stock: places that hold cartons (racks); pallets stand on dock.drop
  for (let i = 0; i < 9; i++) for (let l = 0; l < 3; l++) P.stock.push({ id: `r${i}${l}`, k: 'rack', x: 526.3 + i * 2.1, z: -480, y: .15 + l * .95, w: 2, d: .8, h: .85, use: { x: 526.3 + i * 2.1, z: -479, ry: N }, cap: 12 });
  for (let i = 0; i < 3; i++) P.stock.push({ id: `k${i}`, k: 'chill', x: 517.7 + i * 1.15, z: -479.9, y: .15, w: 1.1, d: .8, h: 1.9, use: { x: 517.7 + i * 1.15, z: -478.9, ry: N }, cap: 24, cold: 3 }, { id: `i${i}`, k: 'freeze', x: 513.9 + i * 1.15, z: -479.9, y: .15, w: 1.1, d: .8, h: 1.9, use: { x: 513.9 + i * 1.15, z: -478.9, ry: N }, cap: 24, cold: -20 });
  P.thing('baler', 542.6, -473.2, N, 1.6, 1.2, 2.2); P.thing('wastebins', 540.1, -472.8, N, 1.6, .7, 1.2); P.thing('cages', 533.6, -472.8, N, 2.2, .8, 1.7, { n: 4 }); P.thing('cleaning', 544.9, -479.4, W, .8, .7, 1.8);
  P.thing('restable', 548.4, -478, 0, 1.8, .9, .75, { use: [[547.9, -478.8, S], [548.9, -478.8, S], [547.9, -477.2, N], [548.9, -477.2, N]].map(([x, z, ry]) => ({ x, z, ry, pose: 'sit', seat: .46 })) }); P.thing('lockers', 549.4, -472.7, N, 2.4, .5, 1.9); P.thing('stairs', 551.4, -478.2, S, 1, 4.2, 3.4, { from: [551.4, -475.4], to: [551.4, -480.2] }); P.thing('officedesk', 546.4, -477, W, 1.8, .8, .75, { y: 3.4, use: [{ x: 547.3, z: -477, ry: W, pose: 'type', seat: .46 }] });
  P.posts = [{ id: 'bakery', x: 560.4, z: -481.6, ry: N }, { id: 'deli', x: 528.4, z: -482.3, ry: N }, { id: 'fish', x: 537, z: -482.2, ry: N }, { id: 'desk', x: 554.3, z: -497.2, ry: W }, { id: 'cafe', x: 563.6, z: -496, ry: W }, { id: 'taste', x: 529.2, z: -485.1, ry: N }, { id: 'self', x: 539.6, z: -496.9, ry: W }];
  P.enter = 'shop2'; P.exit = 'shop1'; // people come in at x 532.5 and leave at x 545.5
  return P;
}
