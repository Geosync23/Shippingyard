// PLACES OF THE TERMINAL that simulation and picture share, beyond layout.js and cranegeo.js. Plain data, metres, world axes.
import { QUAY, YARD, EMPTIES, MASTS, AISLES } from './layout.js'; import { DECK } from './cranegeo.js';
export const CRANE_LANE = [3, 2, 1, 2, 1], MHC_LANE = 2; //  truck lane (index into QUAY.lanes) of quay crane Q1..Q5 and of the mobile crane
export const CRANE_HOME = [-318, -250, -170, 20, 130], CRANE_RANGE = [-331, 196];
export const MHC_RANGE = [222, 246]; //                     the mobile crane drives between these
export const PORTAL_TOP = 12.6; //                          cross beams between the two sea legs and between the two land legs: loads pass over them
export const LID_PILE = { z: (QUAY.hatch.z0 + QUAY.hatch.z1) / 2, y: .12, step: .95, zM: -34 }; // covers lie behind the crane at x of their bay, piled. zM: the same for the mobile crane
export const stand = K => K.hitch + DECK.back; //            from the front bumper back to the middle of the box
// ---- empties depot: columns side by side along z; boxes lie north-south, stacked from the west fence towards the east, six high.
export const DEPOT = { cols: 11, pitchZ: 12.9, z0: EMPTIES.z0, x0: EMPTIES.x0 + 1.5, deep: 13, pitchX: 2.62, high: 6,
  truckX: -368, passX: -357, //              trucks stand on x = truckX heading south, others drive past on passX, handlers turn on laneX
  laneX: -383, stops: [{ z: -170, cols: [0, 3] }, { z: -143, cols: [4, 6] }, { z: -116, cols: [7, 10] }] }; // z of the box while it is handled, columns of handler 1..3
export const depotZ = c => DEPOT.z0 + (c + .5) * DEPOT.pitchZ, depotX = r => DEPOT.x0 + (r + .5) * DEPOT.pitchX;
// ---- lay-bys: tractors without work wait south of the driving lane of each block row, heading east. {x (front), z, row, col}
export const LAYBYS = [];
YARD.rows.forEach((zs, row) => { for (let col = 0; col < 3; col++) { const z = zs + 10; let x = AISLES[col] + 48; const end = AISLES[col + 1] - 26; while (x < end) { const m = MASTS.xs.find(q => q > x - 30 && q < x + 14); if (m != null) { x = m + 30.5; continue; } LAYBYS.push({ x, z, row, col }); x += 33; } } });
// ---- where the middle of a ship lies (x) when it is not the middle of the berth: so that trucks under her cranes do not stand in the junctions Q1 and Q2
export const LIE = { ocean: { B1: -219.5, B2: 49 }, panamax: { B1: -215, B2: 17 } };
