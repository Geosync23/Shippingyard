// THE PORT IN DETAIL: fixed places inside the fence that the picture draws and the simulation uses. Plain data, no three.js. Big positions are in layout.js, bollards and fenders in harbourplan.js, tracks in railplan.js.
// Two kinds of direction: `ry` of a thing = its long axis (heading = (cos ry, -sin ry)); `face` of a person = 0 looks to +z (south), PI/2 to +x (east), PI north, -PI/2 west.
import { gearStrip } from './gearplan.js'; import { QUAY, AISLES, YARD, YARD_ROADS, BLOCKS, MASTS, GATE, CUSTOMS, OPS, WORKSHOP, EMPTIES, BASIN2, slotZ } from './layout.js';
import { BOLLARDS as BX, BOLLARD, FENDER } from './harbourplan.js';
const S = 0, E = Math.PI / 2, N = Math.PI, W = -Math.PI / 2, range = (a, b, d) => { const r = []; for (let x = a; d > 0 ? x <= b + 1e-6 : x >= b - 1e-6; x += d) r.push(+x.toFixed(3)); return r; };
// ---- the ground that belongs to the port (worldplan.js SITES.port). Quay edge z = 0 from x0 to basinX, then the corner of the tug basin, then z = basinZ to x1
export const SITE = { x0: -450, x1: 398, z0: -300, basinX: BASIN2.x0, basinZ: BASIN2.z };
// ---- quay edge
export const BOLLARD_AT = [...range(BOLLARD.x0 - 98, BOLLARD.x0 - 14, 14), ...BX].filter(x => x < 344);
export const FENDER_AT = range(FENDER.x0 - 98, 338, FENDER.pitch);
export const LADDERS = range(-419, 330, 56).map(x => ({ x: x + 3.2, z: 0 }));
export const LIFERINGS = range(-391, 330, 56).map(x => ({ x, z: -2.9 }));
export const SHORE_POWER = [-251, -181, -6, 78, 253].map(x => ({ x, z: -1.5 }));
export const HYDRANTS = range(-300, 300, 100).map(x => ({ x, z: -36.4 }));
// ---- light masts: the grid of layout.js without the places where something else stands (canopies, walls and small lamps light those)
const NOMAST = [[280, -110, 398, -60], [300, -130, 380, -112], [300, -176, 380, -148], [337, -53, 383, -29]];
export const MAST_LIST = MASTS.xs.flatMap(x => MASTS.zs.map(z => ({ x, z: x > 300 && x < 380 && z == -195 ? -188.6 : z, r: .5 }))).filter(p => !NOMAST.some(r => p.x > r[0] && p.x < r[2] && p.z > r[1] && p.z < r[3]));
// ---- on foot. Rectangles [x0, z0, x1, z1]: WALKS are painted green. ZEBRAS cross roads; axis 'z' = people walk along z over them, 'x' = along x
export const WALKS = [], ZEBRAS = [];
export const W1 = [-57.4, -55.6]; //                            the main walkway, along the back of the hatch cover area
const AW = AISLES.map((x, i) => x - (i ? 6.6 : 5.8)), zeb = (x0, z0, x1, z1, axis) => ZEBRAS.push({ x0, z0, x1, z1, axis }); // a walkway runs along the west side of every north-south road
const eastWest = (z0, z1, end) => { let x = AW[0] - .7; for (const a of AISLES) { WALKS.push([x, z0, a - 4.4, z1]); zeb(a - 4.4, z0 - .3, a + 4.4, z1 + .3, 'x'); x = a + 4.4; } if (end > x) WALKS.push([x, z0, end, z1]); };
eastWest(...W1, 281); WALKS.push([279, W1[1], 281, -44.8], [279, -44.8, 312.5, -42.8], [323, -44.8, 337.6, -42.8]); zeb(312.5, -45.1, 323, -42.5, 'x');
export const YARD_WALKS = [-71.2, -111.9, -151.9, -191.9, -231]; // south of every yard road
for (const z of YARD_WALKS) eastWest(z - .7, z + .7, 0);
WALKS.push([-330, -3.3, 330, -1.95]); //                       along the quay edge, seaward of the crane rail
export const QUAY_STRIPS = [[-9.2, -5.2], [-33.2, -29.8]]; //   on both sides of the truck lanes: free to walk, not painted green
export const QUAY_CROSS = [-300, -250, -200, -165, -118, -70, -20, 30, 84, 130, 180, 235, 290], QUAY_LINKS = [-250, -118, -20, 84, 180, 235]; // where people cross the truck lanes; from LINKS a path goes on to W1: please keep hatch covers 1.5 m away from it
for (const x of QUAY_CROSS) zeb(x - 1.5, -29.6, x + 1.5, -9.4, 'z'); for (const x of QUAY_LINKS) WALKS.push([x - 1, W1[1], x + 1, -34.9]);
for (const x of AW) { let z = W1[0]; for (const r of YARD_ROADS) { WALKS.push([x - .7, r + 6.6, x + .7, z]); zeb(x - 1.1, r - 6.6, x + 1.1, r + 6.6, 'z'); z = r - 6.6; } }
// crew buses halt beside the way from C0 to the quay (heading south), next to the operations building
export const HALT = { x: 322.4, z: -33, ry: -Math.PI / 2, shelter: { x: 326.4, z: -36.5 }, wait: [0, 1, 2, 3, 4, 5].map(k => ({ x: 325 + (k % 2) * .8, z: -39 + k * .85, face: W })) };
WALKS.push([324.2, -42.8, 325.8, -33.2]);
// east side: turnstile at the fence > past the staff park > operations building; from there to the gate offices and the trouble parking
export const TURNSTILE = { x: 397.2, z: -109 }; //              staff walk in here, from the pavement of the public road
WALKS.push([338, -110, 396.6, -108.2], [338, -108.2, 339.8, -54.6], [339.8, -56.4, 362, -54.6], [356.9, -54.6, 359.1, -52], [347, -113.4, 349, -110], [347, -150.6, 349, -131.8], [311, -139.6, 347, -137.8], [311, -150.6, 313, -139.6], [311, -183.4, 313, -174.6], [313, -185.2, 343, -183.4]);
zeb(346.5, -131.8, 349.5, -113.4, 'z'); zeb(310.5, -174.6, 313.5, -150.6, 'z');
// small shelters for the gangs on the main walkway: benches, water, coffee, toilet. Open to the south
export const HUTS = [-230, -52, 146].map((x, i) => ({ id: 'hut' + i, x, z: -61.4, w: 9, d: 3.4, door: { x: x - 3, z: -59.2 }, seats: [0, 1, 2, 3, 4].map(k => ({ x: x - 1.6 + k * .75, z: -61.9, face: S })), outside: [0, 1, 2].map(k => ({ x: x + 2 + k * .8, z: -58.8, face: S })) }));
export const GEAR = QUAY_LINKS.slice(0, 5).map(x => ({ x: x + 9, z: -61.4 })); // racks with lashing rods, twist-lock bins, the cage for the crane; take things at z + 1.8
export const SPREADER_STANDS = [-290, 50, 215].map(x => ({ x, z: -63 })); //       spare spreaders
// ---- reefer racks: narrow gangways between two bays in the reefer block, one for every pair of bays, three floors. Climb at `foot`, walk along x = rack.x
const RB = BLOCKS.find(b => b.use == 'reefer');
export const REEFER = { block: RB.i, y: [2.66, 5.32, 7.98], w: .6, z0: slotZ(RB, YARD.across - 1) - 1.3, z1: slotZ(RB, 0) + 1.7,
  racks: range(0, 6, 1).map(k => ({ k, x: RB.x0 + (2 * k + 1) * YARD.slot, bays: [2 * k, 2 * k + 1], foot: { x: RB.x0 + (2 * k + 1) * YARD.slot, z: slotZ(RB, 0) + 2.1 } })) }; // the plug of (row, tier) is at z = slotZ(row), standing on y = tier ? y[tier - 1] : 0
// ---- gate (state from sim.gate.lanes). Trucks come in westbound
export const GATES = {
  in: GATE.lanesIn.map((o, i) => ({ id: 'I' + (i + 1), dir: 'in', z: GATE.inZ - o, booth: { x: GATE.boothX, z: GATE.inZ - o + 2.95 }, bar: GATE.boothX - 5, scale: [GATE.boothX - 4, GATE.boothX + 15] })),
  out: GATE.lanesOut.map((o, i) => ({ id: 'O' + (i + 1), dir: 'out', z: GATE.outZ + o, booth: { x: GATE.outBoothX, z: GATE.outZ + o - 2.95 }, bar: GATE.outBoothX + 5 })) };
export const GATE_OFFICE = { x0: 317, x1: 334, z0: -148, z1: -141, door: { x: 326, z: -140.2 }, desks: [320, 324.5, 329].map(x => ({ x, z: -145.6, face: N })), counter: [321, 323, 330].map(x => ({ x, z: -140.1, face: N })) };
export const TOILETS = { x0: 337.5, x1: 343.5, z0: -147, z1: -143.5, door: { x: 340.5, z: -142.8 } };
export const COFFEE = { x: 354.4, z: -141.8, seller: { x: 354.4, z: -142 }, queue: [0, 1, 2, 3, 4, 5].map(k => ({ x: 354.7 - k * .85, z: -139.7 + (k ? .25 : 0), face: k ? E : N })), tables: [[359.8, -139], [359.8, -142.4]].map(([x, z]) => ({ x, z, seats: [[-.75, E], [.75, W]].map(([a, f]) => ({ x: x + a, z, face: f })) })) };
export const TROUBLE = { x0: 314, x1: 364, rows: [-207, -200, -193], cabin: { x: 340, z: -187.4, w: 6, d: 2.6, door: { x: 340, z: -185.4 } } };
// ---- customs: scanner hall (trucks drive south through it) and examination shed beside it, floor on the ground
export const SCANNER = { x: CUSTOMS.scanX, z: CUSTOMS.scanZ, x0: 298.5, x1: 311.5, z0: CUSTOMS.z0, z1: CUSTOMS.z1, door: 6.4, room: { x: 300.6, z: -88, face: E } };
export const EXAM = { x0: 311.5, x1: CUSTOMS.x1, z0: CUSTOMS.z0, z1: CUSTOMS.z1, bay: CUSTOMS.bay, gap: [316.5, 323.5], door: { x: 333, z: -71.2 }, tables: [-100, -94, -88].map(z => ({ x: 334.4, z, stand: { x: 333.4, z, face: E } })) };
export const BIKES = { x0: 352, x1: 366, z: -112.2 };
// ---- workshop: hall open to the south, five bays, floor on the ground; an overhead crane runs along x
export const SHOP = { ...WORKSHOP, high: 11.5, crane: 8.6, bays: [0, 1, 2, 3, 4].map(i => ({ i, x: WORKSHOP.x0 + 7 + i * 14, z: WORKSHOP.z1, use: ['stores', 'spreaders', 'tractor', 'wheels', 'machines'][i] })),
  lift: { x: WORKSHOP.x0 + 35, z: -46, up: 1.5 }, //   the tractor on the lift
  work: [[-400, -43, E], [-394, -48, W], [-407, -46, W], [-414.5, -52, E], [-385, -44, N], [-381, -52, E], [-371, -46, N], [-366, -55, E], [-424, -60, N], [-420, -41, S], [-398, -66.6, N], [-388, -66.6, N], [-376, -66.6, N]].map(([x, z, face]) => ({ x, z, face })), // where a mechanic can stand and work
  parts: { x0: -358, x1: -349.5, z0: -69, z1: -40 } }; //    spare parts yard, outdoors
// ---- north-east corner: dangerous goods pad with a bund, ranks where yard tractors wait and charge, washing and repair of containers
export const HAZARD = { x0: 354, x1: 393, z0: -293, z1: -264, slots: [0, 1, 2, 3, 4, 5].map(i => ({ i, x: 365 + (i % 2) * 16, z: -270 - (i >> 1) * 7.4, ry: 0 })) };
export const TRACTOR_PARK = { rows: [-243, -238.5, -234, -228.5, -224], fronts: [309, 328, 347], ry: 0, back: -248 }; // ranks heading east: the first stops with its front at x = 347; out at the east end and back west along z = back
export const WASH = { x0: 357, x1: 387, z0: -248, z1: -222 };
// ---- empties: the fence round the stacks, open to the east
export const EMPTY_FENCE = { x0: EMPTIES.x0 - 4, x1: EMPTIES.x1 + 4, z0: EMPTIES.z0 - 3, z1: EMPTIES.z1 + 3 };
// ---- the fence, piece by piece; `gate`: an opening
const FX = SITE.x1 - .8, FW = SITE.x0 + 1, FN = SITE.z0 + 1.5;
export const FENCE = [{ a: [FW, -1], b: [FW, -246] }, { a: [FW, -246], b: [FW, -269], gate: 'rail' }, { a: [FW, -269], b: [FW, FN] }, { a: [FW, FN], b: [FX, FN] },
  ...[[FN, -168.6], [-168.6, -156.6, 'in'], [-156.6, -127.8], [-127.8, -117.4, 'out'], [-117.4, -110.4], [-110.4, -107.6, 'turnstile'], [-107.6, -99], [-99, -92, 'cars'], [-92, -74], [-74, -67, 'cars'], [-67, SITE.basinZ - .4]].map(([a, b, gate]) => ({ a: [FX, a], b: [FX, b], gate }))];
export const PUMPHOUSE = { x0: -446, x1: -433, z0: -26, z1: -12 }; //  old brick house with the faded name of the old port
export const PITCH = { x0: 384.5, x1: 396.4, z0: -55, z1: -39 }; //   a corner to kick a ball
export const FLOWERS = [[353, -53.4, S], [363.5, -53.4, S], [343, -28.7, N], [349, -28.7, N], [332.5, -139.9, S], [336, -139.9, S]].map(([x, z, f]) => ({ x, z, stand: { x, z: z - (f == S ? 1 : -1), face: f } })); // somebody waters them
export const NOTICE = { x: 350.5, z: -53.6 }; //                       days without accident
export const CAT = { x: -363.2, z: -28.6 };
// ---- OPERATIONS BUILDING. Four floors of the same outline, the control room on top hangs 1.6 m over. u = x - 338 (0..44), w = z + 52 (0..22)
export const FLOORY = [.15, 4.35, 8.35, 12.35], ROOFY = 17.35;
const ox = u => +(OPS.x0 + u).toFixed(3), oz = w => +(OPS.z0 + w).toFixed(3), st = (u, w, face, o) => ({ x: ox(u), z: oz(w), face, ...o });
const core = [{ id: 'stairs', name: 'Stairs', u: [26, 33], w: [0, 7] }, { id: 'lift', name: 'Lift', u: [23, 26], w: [0, 3] }, { id: 'lifthall', name: 'Lift hall', u: [23, 26], w: [3, 7] }], hall = (f, a = 0) => ({ id: 'hall' + f, name: 'Corridor', u: [a, 44], w: [7, 9.5] }), wc = f => ({ id: 'wc' + f, name: 'Toilets', u: [33, 38], w: [0, 7] });
const cd = [[29.5, 7, 6], [24.5, 7, 2.4], [24.5, 3, 1.4]]; //             doors of the core: stairs, lift hall, lift
// rooms: u, w ranges; doors: [u, w, width (1.1)] middle of a gap in the wall
export const OPS_PLAN = [
  { y: FLOORY[0], rooms: [{ id: 'muster', name: 'Mustering hall', u: [0, 16], w: [9.5, 22] }, { id: 'lockerA', name: 'Locker room A', u: [16, 30], w: [9.5, 22] }, { id: 'lockerB', name: 'Locker room B', u: [30, 44], w: [9.5, 22] }, { id: 'aid', name: 'First aid', u: [0, 7], w: [0, 7] }, { id: 'safety', name: 'Permits and safety', u: [7, 15], w: [0, 7] }, { id: 'lobby', name: 'Lobby', u: [15, 23], w: [0, 7] }, ...core, wc(0), { id: 'dry', name: 'Drying room', u: [38, 44], w: [0, 7] }, hall(0)],
    doors: [[8, 22, 2.4], [20, 0, 2.4], [19, 7, 6], [8, 9.5, 2.4], [28, 9.5], [42, 9.5], [4, 7], [11, 7], [35.5, 7], [41, 7], [0, 8.2, 1.6], ...cd] },
  { y: FLOORY[1], rooms: [{ id: 'canteen', name: 'Canteen', u: [0, 29], w: [9.5, 22] }, { id: 'kitchen', name: 'Kitchen', u: [29, 44], w: [9.5, 22] }, { id: 'training', name: 'Training room', u: [0, 13], w: [0, 7] }, { id: 'quiet', name: 'Quiet room', u: [13, 23], w: [0, 7] }, ...core, wc(1), { id: 'store', name: 'Cold store', u: [38, 44], w: [0, 7] }, hall(1)],
    doors: [[12, 9.5, 2.4], [22.4, 9.5, 2.4], [31, 9.5, 1.4], [11.6, 7], [18, 7], [35.5, 7], [41, 7], [29, 12.6], ...cd] },
  { y: FLOORY[2], rooms: [{ id: 'planning', name: 'Planning office', u: [0, 27], w: [9.5, 22] }, { id: 'meeting', name: 'Meeting room', u: [27, 36], w: [9.5, 22] }, { id: 'manager', name: 'Terminal manager', u: [36, 44], w: [9.5, 22] }, { id: 'hr', name: 'Staff office', u: [0, 9], w: [0, 7] }, { id: 'server', name: 'Server room', u: [9, 14], w: [0, 7] }, { id: 'customer', name: 'Customer service', u: [14, 23], w: [0, 7] }, ...core, wc(2), { id: 'archive', name: 'Archive', u: [38, 44], w: [0, 7] }, hall(2)],
    doors: [[13, 9.5, 2.4], [28.6, 9.5, 1.4], [38, 9.5], [4, 7], [11.5, 7], [18, 7], [35.5, 7], [40.4, 7], ...cd] },
  { y: FLOORY[3], rooms: [{ id: 'control', name: 'Control room', u: [0, 44], w: [9.5, 22] }, { id: 'shift', name: 'Shift manager', u: [3, 13], w: [0, 7] }, { id: 'tea', name: 'Tea kitchen', u: [13, 23], w: [0, 7] }, ...core, wc(3), { id: 'terrace', name: 'Terrace', u: [38, 44], w: [0, 7] }, hall(3, 3)],
    doors: [[4.4, 9.5, 1.6], [40, 9.5, 1.6], [8, 7], [18, 7, 2.4], [35.5, 7], [41, 7, 1.4], ...cd] },
];
// stairs from floor n to n + 1: walk these points (x, z, k = height above floor n as a share of the storey)
export const STAIRS = [[27.6, 7.9, 0], [27.6, 6.2, 0], [27.6, 1.9, .5], [31.4, 1.9, .5], [31.4, 6.2, 1], [31.4, 7.9, 1]].map(([u, w, k]) => ({ x: ox(u), z: oz(w), k }));
export const LIFT = { x: ox(24.5), z: oz(1.5), door: { x: ox(24.5), z: oz(4.4) } };
export const OPS_DOORS = [{ id: 'north', out: { x: ox(20), z: oz(-1.4) }, in: { x: ox(20), z: oz(1) } }, { id: 'south', out: { x: ox(8), z: oz(23.4) }, in: { x: ox(8), z: oz(21) } }, { id: 'west', out: { x: ox(-1.4), z: oz(8.2) }, in: { x: ox(1), z: oz(8.2) } }];
// SEATS[floor] = {x, z, face, kind, room, post?}. kind: desk (sit and type), chair, bench, table (eat), sofa. STANDS[floor] = {x, z, face, what, room}. FURN[floor]: solid furniture {k: kind, u, w (middle), a (size along u), b (along w)}
export const SEATS = [[], [], [], []], STANDS = [[], [], [], []], FURN = [[], [], [], []];
{ const seat = (f, u, w, face, kind, room, post) => SEATS[f].push(st(u, w, face, { kind, room, ...(post ? { post } : {}) })), stand = (f, u, w, face, what, room) => STANDS[f].push(st(u, w, face, { what, room })), fu = (f, k, u, w, a, b, o) => FURN[f].push({ k, u, w, a, b, ...o });
  // ground floor
  for (let r = 0; r < 4; r++) { fu(0, 'bench', 9.6 - r * 1.9, 14.6, .45, 5.2); for (let i = 0; i < 6; i++) seat(0, 9.6 - r * 1.9, 12.4 + i * .85, W, 'bench', 'muster'); }
  fu(0, 'board', .4, 14.6, .3, 6.4); stand(0, 1.8, 14.6, E, 'brief', 'muster'); fu(0, 'coffee', 15.4, 12, .7, 1.8); stand(0, 14.3, 12, E, 'coffee', 'muster'); fu(0, 'rack', 13.4, 21.4, 3.6, .6); stand(0, 13.4, 20.2, S, 'helmet', 'muster');
  for (const [u0, room] of [[16, 'lockerA'], [30, 'lockerB']]) { for (const w of [12.6, 16]) { fu(0, 'lockers', u0 + 5.4, w, 7.6, .9); fu(0, 'bench', u0 + 5.4, w + 1.9, 6.6, .4); for (let i = 0; i < 6; i++) { seat(0, u0 + 2.4 + i * 1.2, w + 1.9, N, 'bench', room); stand(0, u0 + 2.4 + i * 1.2, w + 1, N, 'change', room); } } for (let i = 0; i < 5; i++) { fu(0, 'shower', u0 + 1.8 + i * 1.7, 21, 1.6, 1.7); stand(0, u0 + 1.8 + i * 1.7, 20.8, S, 'shower', room); } fu(0, 'sinks', u0 + 13.4, 14.4, .6, 4); for (let i = 0; i < 3; i++) stand(0, u0 + 12.4, 13.2 + i * 1.2, E, 'wash', room); }
  fu(0, 'bed', 1.2, 3, 1, 2.1); fu(0, 'desk', 5, 1.5, 1.6, .8); seat(0, 5, 2.5, N, 'desk', 'aid', 'firstaid'); for (const u of [9, 12.6]) { fu(0, 'desk', u, 2, 1.6, .8); seat(0, u, 3, N, 'desk', 'safety', 'safety'); } fu(0, 'counter', 17, 3.6, .8, 3); seat(0, 16, 3.6, E, 'desk', 'lobby', 'reception'); fu(0, 'sofa', 22.3, 5, .9, 2); for (const w of [4.5, 5.5]) seat(0, 22.2, w, W, 'sofa', 'lobby');
  fu(0, 'rack', 41, .6, 5, .6); fu(0, 'rack', 43.4, 4, .6, 4); stand(0, 41, 1.8, N, 'boots', 'dry');
  // canteen: eleven tables of six, a counter to the kitchen
  for (let c = 0; c < 4; c++) for (let r = 0; r < 3; r++) { if (c == 3 && r == 0) continue; const u = 3.6 + c * 5.4, w = 12.6 + r * 3.6; fu(1, 'table', u, w, 2.4, .9); for (let i = 0; i < 3; i++) { seat(1, u - .8 + i * .8, w - .85, S, 'table', 'canteen'); seat(1, u - .8 + i * .8, w + .85, N, 'table', 'canteen'); } }
  fu(1, 'servery', 27.2, 16.6, 1, 7.4); for (let i = 0; i < 8; i++) stand(1, 26, 20 - i * .95, i ? N : E, 'queue', 'canteen'); for (const w of [14, 16.4, 18.8]) stand(1, 28.3, w, W, 'serve', 'canteen'); fu(1, 'till', 26.4, 11, .7, .9); fu(1, 'salad', 20.6, 12.9, 2.8, 1.2); fu(1, 'trolley', 23.6, 20.9, .7, .7); seat(1, 27.5, 11, W, 'chair', 'canteen', 'till');
  fu(1, 'stove', 34.6, 16, 5, 1.2); stand(1, 33.4, 17.2, N, 'cook', 'kitchen'); stand(1, 36, 17.2, N, 'cook', 'kitchen'); stand(1, 34.6, 14.8, S, 'cook', 'kitchen'); fu(1, 'worktop', 37, 21.4, 12, .8); stand(1, 34, 20.3, S, 'chop', 'kitchen'); stand(1, 38.5, 20.3, S, 'wash', 'kitchen'); fu(1, 'fridge', 43.3, 14, .9, 5);
  for (let r = 0; r < 3; r++) for (let i = 0; i < 4; i++) { fu(1, 'desk1', 3.6 + r * 2.8, 1.2 + i * 1.3, .6, 1); seat(1, 4.5 + r * 2.8, 1.2 + i * 1.3, W, 'chair', 'training'); } fu(1, 'board', .4, 3.2, .3, 3.6); stand(1, 1.6, 3.4, E, 'teach', 'training');
  for (const [u, t] of [[14.2, 0], [21.8, 1]]) { fu(1, 'sofa', u, 3, .9, 3); for (const d of [-1, 0, 1]) seat(1, u + (t ? -.05 : .05), 3 + d * .85, t ? W : E, 'sofa', 'quiet'); } fu(1, 'low', 18, 3, 1.4, .8);
  // planning office: ship, yard, rail, berth planners
  ['ship', 'ship', 'berth', 'yard', 'yard', 'rail', 'gate', 'crew'].forEach((p, k) => { const c = k % 4, r = k >> 2, u = 3.6 + c * 6.2, w = 13.4 + r * 5.4; fu(2, 'desk2', u, w, 3.4, 1.7); for (const d of [-.85, .85]) { seat(2, u + d, w - 1.45, S, 'desk', 'planning', p + 'plan'); seat(2, u + d, w + 1.45, N, 'desk', 'planning', p + 'plan'); } });
  fu(2, 'meet', 31.5, 16, 2, 6); for (let i = 0; i < 4; i++) { seat(2, 29.9, 13.8 + i * 1.45, E, 'chair', 'meeting'); seat(2, 33.1, 13.8 + i * 1.45, W, 'chair', 'meeting'); } fu(2, 'board', 35.7, 16, .2, 4); stand(2, 34.6, 16, W, 'present', 'meeting');
  fu(2, 'desk', 41, 14.6, 2, .9); seat(2, 41, 15.7, N, 'desk', 'manager', 'manager'); fu(2, 'sofa', 36.8, 19, .9, 2); seat(2, 36.9, 18.5, E, 'sofa', 'manager'); seat(2, 36.9, 19.5, E, 'sofa', 'manager'); fu(2, 'model', 41, 20.6, 4, .9);
  for (const u of [2.2, 6.6]) { fu(2, 'desk', u, 2, 1.8, .8); seat(2, u, 3, N, 'desk', 'hr', 'staff'); } for (const u of [9.8, 11.5, 13.2]) fu(2, 'server', u, 2.6, .7, 3.4); for (const u of [15.8, 18.4, 21]) { fu(2, 'desk', u, 2, 1.8, .8); seat(2, u, 3, N, 'desk', 'customer', 'service'); } for (const u of [39.3, 41.4, 43.4]) fu(2, 'shelf', u, 2.8, .6, 4.6);
  // control room: a wall of screens on the north side (w = 9.5), two bowed rows of desks looking at it, one row looking out over the quay
  [['vessel', 7, 14.2], ['vessel', 11.2, 13.7], ['vessel', 15.4, 13.35], ['yardctl', 19.6, 13.2], ['yardctl', 23.8, 13.2], ['railctl', 28, 13.35], ['gatectl', 32.2, 13.7], ['reefer', 36.4, 14.2]].forEach(([p, u, w]) => { fu(3, 'console', u, w, 3.4, 1.1); seat(3, u - .75, w + 1.2, N, 'desk', 'control', p); seat(3, u + .75, w + 1.2, N, 'desk', 'control', p); });
  [['shiftlead', 16.2, 17.3], ['berthctl', 21.8, 17.1], ['shiftlead', 27.4, 17.3]].forEach(([p, u, w]) => { fu(3, 'console', u, w, 3.8, 1.1); seat(3, u - .8, w + 1.2, N, 'desk', 'control', p); seat(3, u + .8, w + 1.2, N, 'desk', 'control', p); });
  for (const u of [6, 11, 33, 38]) { fu(3, 'console', u, 20.9, 3.2, 1, { back: 1 }); seat(3, u, 19.7, S, 'desk', 'control', 'harbourwatch'); } stand(3, 19, 20.9, S, 'look', 'control'); stand(3, 25, 20.9, S, 'look', 'control'); stand(3, 22, 11.4, N, 'look', 'control'); fu(3, 'portmodel', 30.6, 11.5, 2.6, 1); fu(3, 'counter3', .4, 19.4, .8, 2.5);
  fu(3, 'desk', 7, 2.4, 2, .9); seat(3, 7, 3.5, N, 'desk', 'shift', 'shiftmanager'); fu(3, 'worktop', 18, .55, 7, .7); stand(3, 16, 1.6, N, 'coffee', 'tea'); stand(3, 19, 1.6, N, 'coffee', 'tea'); fu(3, 'low', 20, 4.6, 1, 1); for (const [a, b, f] of [[-1, 0, E], [1, 0, W], [0, 1, N]]) seat(3, 20 + a, 4.6 + b, f, 'chair', 'tea');
  for (let f = 0; f < 4; f++) for (let i = 0; i < 3; i++) stand(f, 34.2 + i * 1.3, 1.4, N, 'wc', 'wc' + f);
}
export const SCREENS = { z: oz(9.66), y: FLOORY[3] + 2.7, list: [['berths', 9, 4.6], ['yard', 14.2, 5.2], ['cranes', 20, 5.2], ['kpi', 25.6, 5.2], ['gate', 30.8, 4.6], ['rail', 35.8, 4.6]].map(([name, u, w]) => ({ name, x: ox(u), w, h: w * 9 / 16 })) };
// walls of a floor as {ax: 0 along u, 1 along w; fix: the other coordinate; a, b: from, to; outer}, door gaps cut out
export function opsWalls(f) { const P = OPS_PLAN[f], seg = new Map(), out = []; for (const r of P.rooms) for (const [a, b, fix, ax] of [[...r.u, r.w[0], 0], [...r.u, r.w[1], 0], [...r.w, r.u[0], 1], [...r.w, r.u[1], 1]]) { const k = ax + ':' + fix; (seg.get(k) || seg.set(k, []).get(k)).push([a, b]); }
  for (const [k, L] of seg) { const [ax, fix] = k.split(':').map(Number), outer = fix == 0 || fix == (ax ? 44 : 22), M = []; L.sort((a, b) => a[0] - b[0]); for (const [a, b] of L) { const l = M[M.length - 1]; if (l && a <= l[1]) l[1] = Math.max(l[1], b); else M.push([a, b]); }
    const D = P.doors.filter(d => Math.abs(d[ax ? 0 : 1] - fix) < .01).map(d => { const c = d[ax ? 1 : 0], h = (d[2] || 1.1) / 2; return [c - h, c + h]; }).sort((a, b) => a[0] - b[0]);
    for (const [a, b] of M) { let s = a; for (const [p, q] of D) if (p > a - .01 && q < b + .01) { if (p > s + .01) out.push({ ax, fix, a: s, b: p, outer }); s = q; } if (b > s + .01) out.push({ ax, fix, a: s, b, outer }); } } return out; }
// makes the four walking grids `ops0`..`ops3` (.4 m) with walls and furniture. Crew adds the doors between them from STAIRS, LIFT and OPS_DOORS
export function opsGrids(nav) { return OPS_PLAN.map((P, f) => { const G = nav.grid({ id: 'ops' + f, x0: OPS.x0, z0: OPS.z0, x1: OPS.x1, z1: OPS.z1, cell: .4, y: P.y }), hard = (u0, w0, u1, w1) => { for (let b = 0; b < G.h; b++) for (let a = 0; a < G.w; a++) { const u = (a + .5) * .4, w = (b + .5) * .4; if (u > u0 && u < u1 && w > w0 && w < w1) G.cost[b * G.w + a] = 0; } };
  for (const s of opsWalls(f)) s.ax ? hard(s.fix - .21, s.a, s.fix + .21, s.b) : hard(s.a, s.fix - .21, s.b, s.fix + .21); for (const q of FURN[f]) if (q.k != 'shower' && q.k != 'board') hard(q.u - q.a / 2, q.w - q.b / 2, q.u + q.a / 2, q.w + q.b / 2); if (f == 3) hard(0, 0, 3, 7); return G; }); }
// solid things on the ground outside [x0, z0, x1, z1], for the grid `out`. Workshop hall, scanner and examination shed stay open where their doors are
const box = (x, z, a, b) => [x - a, z - b, x + a, z + b];
export const SOLID = [
  [OPS.x0, OPS.z0, OPS.x1, OPS.z1], [GATE_OFFICE.x0, GATE_OFFICE.z0, GATE_OFFICE.x1, GATE_OFFICE.z1], [TOILETS.x0, TOILETS.z0, TOILETS.x1, TOILETS.z1], box(COFFEE.x, COFFEE.z, 2.6, 1.1), box(TROUBLE.cabin.x, TROUBLE.cabin.z, 3, 1.3),
  [SCANNER.x0, SCANNER.z0, SCANNER.x - 3.2, SCANNER.z0 + 1], [SCANNER.x0, SCANNER.z1 - 1, SCANNER.x - 3.2, SCANNER.z1], [SCANNER.x0, SCANNER.z0, SCANNER.x0 + 1, SCANNER.z1], [SCANNER.x + 3.2, SCANNER.z0, EXAM.x0 + 1, SCANNER.z1], [EXAM.x0, EXAM.z0, EXAM.x1, EXAM.z0 + 1], [EXAM.x1 - 1, EXAM.z0, EXAM.x1, EXAM.z1], [EXAM.x0, EXAM.z1 - 1, EXAM.gap[0], EXAM.z1], [EXAM.gap[1], EXAM.z1 - 1, EXAM.door.x - 1, EXAM.z1],
  [SHOP.x0, SHOP.z0, SHOP.x1, SHOP.z0 + 2], [SHOP.x0, SHOP.z0, SHOP.x0 + 1, SHOP.z1], [SHOP.x1 - 1, SHOP.z0, SHOP.x1, SHOP.z1], [PUMPHOUSE.x0, PUMPHOUSE.z0, PUMPHOUSE.x1, PUMPHOUSE.z1],
  ...HUTS.map(h => box(h.x, h.z, h.w / 2, h.d / 2)), ...GEAR.map(g => box(g.x, g.z, 3, 1.4)), ...SPREADER_STANDS.map(s => box(s.x, s.z, 6.5, 1.4)), ...MAST_LIST.map(p => box(p.x, p.z, .8, .8)),
];
// spare gear behind the quay, laid out round what stands there already
export const STRIP = gearStrip(SOLID, QUAY_LINKS); for (const g of STRIP) SOLID.push(box(g.x, g.z, g.w / 2, g.d / 2));
// furniture in the middle of the examination shed: what, x, z, width, depth
export const EXAM_GEAR = [['packing', 328, -86.6, 3.4, 1.1], ['officer', 327.4, -79.4, 2.6, 2.4], ['sniff', 328.4, -74.6, 4.4, .6], ['steps', 325.2, -90.6, 1.1, 2]]; for (const [, x, z, w, d] of EXAM_GEAR) SOLID.push(box(x, z, w / 2, d / 2));
