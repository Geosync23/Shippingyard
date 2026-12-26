// WHERE EVERYTHING IS. Plain data, no three.js: the simulation and the picture both read it.
// Metres. +x east, +y up, +z south. The sea is south (z > 0), the land north (z < 0). The quay edge is z = 0.
// Ground is y = 0 on the port side, the hub's floor is HUB.floor. Never write a coordinate down twice: import it from here.
export const WATER = -3.2; // sea level below the quay deck
export const QUAY = {
  x0: -345, x1: 335, z: 0, //                 the container quay
  railSea: -4, railLand: -34, //              crane rails
  lanes: [-12, -17, -22, -27], //             truck lanes under the portals, all westbound. The last one is the passing lane
  hatch: { z0: -54, z1: -38 }, //             backreach: hatch covers are laid down here
};
export const BERTHS = [ //                    ships lie with the bow to the west, starboard side to the quay. z of the centre line = beam / 2 + 1.4
  { id: 'B1', x0: -335, x1: -95, big: true }, { id: 'B2', x0: -85, x1: 155, big: true }, { id: 'F1', x0: 175, x1: 325, big: false },
];
// ---- yard: 3 columns by 4 rows of blocks, each worked by its own rubber-tyred gantry (RTG)
export const AISLES = [-340, -139, 62, 263]; // centre lines of the north-south roads
export const YARD = {
  rows: [-84, -124, -164, -204], //           z of the southern RTG wheel line of each row of blocks
  slots: 14, slot: 12.9, //                   40 ft slots along x
  across: 6, pitch: 2.85, //                  containers side by side
  high: 4, lift: 5, //                        stacked four high, the spreader passes over the fifth
  lane: -3.2, first: -8.0, north: -24.8, //   from the wheel line: truck lane, centre of the first row of boxes, northern wheel line
  bypass: -30,
};
export const BLOCKS = []; // {id:'1A', col, row, x0, x1, zs (wheel line), laneZ, use}
for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) {
  const x0 = AISLES[c] + 10.2, zs = YARD.rows[r];
  // row 1 (by the water) is export, then imports, reefers in 3C, empties go to the depot
  const use = r == 0 ? 'export' : r == 3 && c == 2 ? 'reefer' : r == 1 ? 'transship' : 'import';
  BLOCKS.push({ id: `${r + 1}${'ABC'[c]}`, i: BLOCKS.length, col: c, row: r, x0, x1: x0 + YARD.slots * YARD.slot, zs, laneZ: zs + YARD.lane, use });
}
export const slotX = (b, bay) => b.x0 + (bay + .5) * YARD.slot;
export const slotZ = (b, row) => b.zs + YARD.first - row * YARD.pitch;
// ---- empties: stacked high at the west end, worked by empty handlers (they come from the east side)
export const EMPTIES = { x0: -432, x1: -362, z0: -226, z1: -84 };
// ---- rail: four tracks under two rail-mounted gantries. Trains come from the west
export const RAIL = { legS: -239.8, legN: -280, lane: -243.2, tracks: [-250, -255, -260, -265], buffer: [-270, -273, -276], x0: -335, x1: 250, west: -900 };
// ---- gate
export const GATE = { inZ: -162.6, outZ: -122.6, lanesIn: [-9, -3, 3, 9], lanesOut: [-6, 0, 6], x0: 309, x1: 365, ocrX: 354, boothX: 326, rpmX: 318, outBoothX: 338, trouble: { x0: 296, x1: 384, z0: -215, z1: -180 } };
export const CUSTOMS = { x0: 291, x1: 336, z0: -106, z1: -72, scanX: 305, scanZ: -88, bay: { x: 320, tail: -96 }, desk: { x: 331, z: -76 } }; //        scanner hall and examination shed
export const OPS = { x0: 338, x1: 382, z0: -52, z1: -30, floors: 4 }; //  control room on top, canteen and lockers below
export const WORKSHOP = { x0: -432, x1: -362, z0: -70, z1: -30 }; //       cranes and trucks are repaired here
export const PORTS_PARK = { x0: 342, x1: 398, z0: -104, z1: -62 }; //       staff cars and crew buses
// ---- the parcel hub: long building, trailers and containers dock on the south face, vans on the north face
export const HUB = { x0: 455, x1: 645, z0: -290, z1: -200, floor: 1.2, high: 13, doorsS: { x0: 468, pitch: 4.6, n: 36 }, doorsN: { x0: 480, pitch: 4.4, n: 34 }, yardS: { z0: -198, z1: -112 }, yardN: { z0: -342, z1: -292 } };
export const HARBOUR_ROAD = 410; //           x of the public road, north to the town
// ---- road network. Junctions are boxes (half sizes hx, hz). Roads run between them; lanes keep right.
// road: {a, b, lanes: [offsets to the right of the travel direction a->b], back: [offsets for b->a], v: m/s, via: [[x,z]..], kind}
// corners of a road's via points as arcs (radius up to r)
export const rounded = (P, r = 16) => { if (P.length < 3) return P; const out = [P[0]]; for (let i = 1; i < P.length - 1; i++) { const [a, b, c] = [P[i - 1], P[i], P[i + 1]], u = [a[0] - b[0], a[1] - b[1]], w = [c[0] - b[0], c[1] - b[1]], lu = Math.hypot(...u), lw = Math.hypot(...w), t = Math.min(r, lu * .49, lw * .49), A = [b[0] + u[0] / lu * t, b[1] + u[1] / lu * t], B = [b[0] + w[0] / lw * t, b[1] + w[1] / lw * t]; for (let k = 0; k <= 8; k++) { const q = k / 8, p = 1 - q; out.push([p * p * A[0] + 2 * p * q * b[0] + q * q * B[0], p * p * A[1] + 2 * p * q * b[1] + q * q * B[1]]); } } out.push(P[P.length - 1]); return out; };
export const JUNCTIONS = {}; export const ROADS = [];
const J = (id, x, z, hx = 10, hz = 10) => { if (JUNCTIONS[id]) throw new Error('junction twice: ' + id); return JUNCTIONS[id] = { id, x, z, hx, hz }; };
const R = (a, b, o = {}) => ROADS.push({ id: a + '>' + b, a, b, lanes: [2.6], back: [2.6], v: 8.5, kind: 'port', ...o });
const ROWZ = [...YARD.rows.map(z => z + 1.4), RAIL.lane + 4.6]; // one road south of each block row (its north, westbound lane is the RTG lane, its south, eastbound lane is for driving), then the rail road
export const YARD_ROADS = ROWZ;
AISLES.forEach((x, i) => {
  J('Q' + i, x, -19.5, 11, 13); ROWZ.forEach((z, k) => J(`Y${k}${i}`, x, z, 10, 9));
  R('Q' + i, 'Y0' + i); for (let k = 0; k < 4; k++) R(`Y${k}${i}`, `Y${k + 1}${i}`);
});
for (let i = 0; i < 3; i++) {
  ROWZ.forEach((z, k) => R(`Y${k}${i}`, `Y${k}${i + 1}`, { lanes: [4.6], back: [4.6], v: 7, kind: 'yard' }));
  R('Q' + (i + 1), 'Q' + i, { lanes: QUAY.lanes.map(z => -19.5 - z), back: [], v: 6.5, kind: 'quay' }); // travelling west, right is north
}
// east end of the quay: the feeder berth's lanes
J('Q4', 318, -19.5, 9, 13); R('Q4', 'Q3', { lanes: QUAY.lanes.map(z => -19.5 - z), back: [], v: 6.5, kind: 'quay' }); J('C0', 302, -60, 8, 8); // customs: trucks leave the way to the gate at G3, drive south through the scanner (x = 305), and back over C0 and the quay, or into the examination shed
R('Y03', 'C0', { back: [], lanes: [0], via: [[281, -79], [289, -66]] }); R('C0', 'Q4', { back: [], lanes: [0], via: [[316, -49]] });
// gate and public road
const HR = HARBOUR_ROAD; export const NORTH = [2.6, 6.2]; // northbound lanes of Harbour Road between the gate exit (H1) and the vans' road (H3); elsewhere one
J('G1', 372, GATE.inZ, 7, 12); J('G2', 302, GATE.inZ, 7, 12); J('G3', 302, GATE.outZ, 7, 9); J('G4', 372, GATE.outZ, 7, 9);
J('H0', HR, -60); J('H1', HR, GATE.outZ, 9, 10); J('H2', HR, GATE.inZ, 9, 10); J('H3', HR, -330); J('H4', HR, -430);
R('H2', 'G1', { back: [], lanes: [0] }); R('G1', 'G2', { back: [], lanes: GATE.lanesIn, v: 5, kind: 'gate' }); R('G2', 'Y23', { back: [], lanes: [0] });
R('Y13', 'G3', { back: [], lanes: [0] }); R('G3', 'G4', { back: [], lanes: GATE.lanesOut, v: 5, kind: 'gate' }); R('G4', 'H1', { back: [], lanes: [0, 4.4] });
R('G3', 'C0', { back: [], lanes: [-3], v: 3, kind: 'customs' });
// trouble parking: from the gate north, three pull-through stands side by side (z -207, -200, -193), back to the head of the in-lanes
J('T0', 301, -198, 13, 14); J('T1', 374, -198, 10, 14); R('G2', 'T0', { back: [], lanes: [-4], v: 4, kind: 'gate' }); R('T0', 'T1', { back: [], lanes: [-9, -2, 5], v: 4, kind: 'gate' }); R('T1', 'G1', { back: [], lanes: [2], v: 4, kind: 'gate' });
J('P0', HR, -95.5, 8, 7); J('P2', 345, -83, 4, 8); // staff car park: a one-way loop (in at P0, z -95.5, out along z -70.5 to H0) with four rows of bays
R('H0', 'P0', { v: 12, kind: 'public' }); R('P0', 'H1', { v: 12, kind: 'public' }); R('P0', 'P2', { back: [], lanes: [0], v: 4, kind: 'park', via: [[349, -95.5]] }); R('P2', 'H0', { back: [], lanes: [0], v: 4, kind: 'park', via: [[349, -70.5], [396, -70.5]] }); R('H1', 'H2', { v: 12, kind: 'public', lanes: NORTH }); R('H2', 'H3', { v: 13, kind: 'public', lanes: NORTH }); R('H3', 'H4', { v: 13, kind: 'public' });
J('TOWN', HR, -640, 2, 2); J('MWAY', 1000, -470, 2, 2); J('COAST', 1000, -62, 2, 2); // PORTALS: traffic appears and leaves here
// the first street of the town (townplan.js, docs/parts/roads.md). M = Main Street, O = Orchard Lane (one way, westwards), D = Dray Lane (one way, eastwards; D0 has no way in but the driveway from Harbour Road), W = on the motorway road
J('M0', HR, -510); J('M1', 505, -510); J('M2', 600, -510); J('O0', HR, -564, 8, 8); J('O1', 505, -564, 8, 6); J('O2', 600, -564, 8, 6); J('D0', 426, -460, 1, 3); J('D1', 505, -460, 9, 6.5); J('D2', 600, -460, 9, 6.5); J('W0', 505, -431, 10, 8.5); J('W1', 600, -431.8, 10, 8.5);
// block C: Mill Lane, x 697.5. W2 and D3 are low boxes, so that a van or a lorry fits between them
J('M3', 697.5, -510); J('O3', 697.5, -564, 8, 6); J('D3', 697.5, -460, 9, 4.6); J('W2', 697.5, -437.04, 10, 7.2);
R('H4', 'M0', { v: 14, kind: 'public' }); R('M0', 'O0', { v: 14, kind: 'public' }); R('O0', 'TOWN', { v: 14, kind: 'public' }); R('H4', 'W0', { v: 17, kind: 'public' }); R('W0', 'W1', { v: 17, kind: 'public' }); R('W1', 'W2', { v: 17, kind: 'public', via: [[620, -432]] }); R('W2', 'MWAY', { v: 17, kind: 'public', via: [[820, -445]] });
// block D: Main Street west of Harbour Road Schoolhouse Lane, Bell Row, all both ways: with one-way lanes nobody could turn round at the west end, and the eastbound side of Main Street had no way in. Always here, used from OPEN_D on (townplan_d.js)
J('V1', 322, -510, 9, 9); J('V2', 322, -430, 8, 8);
const TS = { kind: 'town', lanes: [1.9], back: [1.9], v: 7.5 }; R('M0', 'M1', TS); R('M1', 'M2', TS); R('W0', 'D1', { ...TS, v: 6.5 }); R('D1', 'M1', { ...TS, v: 6.5 }); R('M1', 'O1', { ...TS, v: 6.5 }); R('W1', 'D2', { ...TS, v: 6.5 }); R('D2', 'M2', { ...TS, v: 6.5 }); R('M2', 'O2', { ...TS, v: 6.5 }); R('M2', 'M3', TS); R('W2', 'D3', { ...TS, v: 6.5 }); R('D3', 'M3', { ...TS, v: 6.5 }); R('M3', 'O3', { ...TS, v: 6.5 });
R('O2', 'O1', { kind: 'town', lanes: [-1.1], back: [], v: 4.5 }); R('O1', 'O0', { kind: 'town', lanes: [-1.1], back: [], v: 4.5 }); R('D0', 'D1', { kind: 'town', lanes: [1], back: [], v: 4 }); R('D1', 'D2', { kind: 'town', lanes: [1], back: [], v: 4 }); R('O3', 'O2', { kind: 'town', lanes: [-1.1], back: [], v: 4.5 }); R('D2', 'D3', { kind: 'town', lanes: [1], back: [], v: 4 });
R('V1', 'M0', TS); R('V1', 'V2', { ...TS, v: 6 }); R('V2', 'H4', { ...TS, v: 6 });
// the long public roads under their old names: whoever starts or ends at a portal need not know that junctions lie in between
export const WHOLE = { 'H4>TOWN': ['H4', 'M0', 'O0', 'TOWN'], 'H4>MWAY': ['H4', 'W0', 'W1', 'W2', 'MWAY'] }; R('H0', 'COAST', { v: 12, kind: 'public', via: [[600, -62]] });
// staff car park bays: nose at x, zn, pointing to dir (-1 north, 1 south); aisle = z of the lane that serves it. Bus stops: lay-bys at the kerb side of the lane
export const CARPARK = [-104, -87, -79, -62].flatMap((zn, r) => Array.from({ length: 15 }, (_, i) => ({ id: r * 15 + i, x: 356 + i * 2.6, zn: zn + (r % 2 ? -.4 : .4), dir: r % 2 ? 1 : -1, aisle: r < 2 ? -95.5 : -70.5 })));
export const STOPS = [{ id: 'Main Street', to: 'COAST', road: 'M0>M1', x: 462, z: -505.1 }, { id: 'Picture house', to: 'COAST', road: 'M2>M3', x: 640, z: -505.1 }, { id: 'Main Street', to: 'TOWN', road: 'M1>M0', x: 446, z: -514.9 }, { id: 'Picture house', to: 'TOWN', road: 'M3>M2', x: 650, z: -514.9 }, { id: 'Port gate', to: 'COAST', road: 'H3>H2', x: 403.8, z: -232 }, { id: 'Parcel hub', to: 'TOWN', road: 'H3>H4', x: 416.2, z: -384 }, { id: 'Quay road', to: 'COAST', road: 'H0>COAST', x: 470, z: -54.4 }, { id: 'Quay road', to: 'TOWN', road: 'COAST>H0', x: 500, z: -68 }];
// where a crew bus of any length can halt beside quay lane 3, between the lane and the crane rail: x, z = front of the halted bus (bow west), from = x in lane 3 where it leaves the lane, back = x in lane 3 where it is on the road again.
// The way in, as [part of the distance from x to `from`, z]: with less than this the tail of the long bus stays in the lane
export const BUSBAYS = [16, -16, -66, -114, -196, -246, -296].map(x => ({ x, z: -31, lane: 3, from: x + 32, back: x - 15 })), BUSWAY = [[.81, -28], [.63, -30.2], [.44, -31.2], [.22, -31.1]];
export const PORTALS = ['TOWN', 'MWAY', 'COAST'];
// hub, trailer side: in from H2, east along the trailer park, back west along the dock apron
J('S0', 451, GATE.inZ, 9, 9); J('S1', 451, -122, 9, 8); J('S2', 690, -122, 9, 8); J('S3', 690, -176, 9, 8);
R('H2', 'S0', { kind: 'hub', v: 7 }); R('S0', 'S1', { kind: 'hub', back: [], lanes: [0], v: 6 }); R('S1', 'S2', { kind: 'hub', back: [], lanes: [0], v: 7 }); R('S2', 'S3', { kind: 'hub', back: [], lanes: [0], v: 6 });
R('S3', 'S0', { kind: 'hub', back: [], lanes: [0], v: 6, via: [[660, -176], [484, -176], [466, -166]] });
// hub, van side
J('N0', 450, -330, 8, 8); J('N1', 672, -330, 8, 8); J('N2', 672, -308, 8, 7);
R('H3', 'N0', { kind: 'hub', v: 7 }); R('N0', 'N1', { kind: 'hub', back: [], lanes: [0], v: 7 }); R('N1', 'N2', { kind: 'hub', back: [], lanes: [0], v: 5 }); R('N2', 'N0', { kind: 'hub', back: [], lanes: [0], v: 5, via: [[650, -308], [470, -308], [464, -320]] });
// ---- light masts: 30 m high, their pools of light are drawn in the shader (kit.js) from the same grid
export const MASTS = { xs: [-348, -270, -205, -131, -70, -5, 70, 130, 195, 271, 333, 390], zs: [-60, -74, -115, -155, -195, -231.3], h: 30 };
// ---- water: ships come in from the south west through the gap in the breakwater, swing in the basin and are pushed alongside
export const SEA = { fairway: [[-1900, 2300], [-1200, 1650], [-620, 1080], [-330, 760], [-150, 520]], basin: { x: -60, z: 260, r: 190 }, gap: { x: -330, z: 760, w: 210 } };
export const BASIN2 = { x0: 345, x1: 470, z: -22 }; // tugs, pilot boat, launches. East of it: fishing harbour, marina, cruise quay
export const CRUISE = { x0: 640, x1: 930, z: 0 };
export const BOUNDS = { x0: -2600, x1: 2600, z0: -2200, z1: 3000 };
