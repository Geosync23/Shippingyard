// THE BUILDING SITES OF BLOCK D: a fenced plot for every house of townplan_d.js that is not ready yet, with a sign of what is coming. Plain data, no three.js.
// Simulation: src/sim/town/works.js (who works where). Picture: src/view/town/west.js. A plot disappears by itself when its house is in READY_D.
import { BUILDINGS_D, READY_D } from '../townplan_d.js';
// x0..z1: the fence. gate: middle of the opening, side it lies at. stack: where the material lies (every site has one), wall: places where somebody builds, [x, z, heading, pose, seconds, what they say]
// solid: rectangles nobody walks through. from: courses that stand when the page opens, max: courses until the site waits for the next thing
const P = [
  { id: 'd1', name: 'Split Ends', note: 'Hairdresser. We listen too', x0: 381, x1: 396, z0: -548, z1: -520, gate: [393, -520, 's'], stack: [391.5, -541], from: 7, max: 26, kind: 'timber', frame: [383.5, -537, 393.5, -526],
    wall: [[382.5, -531, 0, 'hook', 9, 'Nails the frame of Split Ends'], [388, -538, 0, 'reach', 7, 'Holds a beam level'], [394.5, -532, Math.PI, 'hook', 8, 'Counts to three and hammers']] },
  { id: 'd2', name: 'The Loose Halyard', note: 'Pub. The cellar comes first', x0: 360, x1: 381, z0: -548, z1: -520, gate: [378, -520, 's'], stack: [363, -528], from: 0, max: 0, kind: 'pit', pit: [362.5, -545, 371, -535], heap: [376, -541], dig: [373.4, -533.4],
    wall: [[372.8, -546, Math.PI, 'point', 12, 'Shows the digger where the cellar ends'], [374, -544.8, 0, 'sweep', 10, 'Tidies the edge of the heap']] },
  { id: 'd3', name: 'Say It Twice', note: 'Flowers for every apology', x0: 345, x1: 360, z0: -548, z1: -520, gate: [357, -520, 's'], stack: [357, -541], from: 3, max: 14, kind: 'slab', frame: [347.5, -537, 355, -526],
    wall: [[346.8, -531, 0, 'scrub', 11, 'Smooths the floor before it sets'], [351, -538, 0, 'kneel', 9, 'Sets a stone, takes it out again'], [356.4, -529, Math.PI, 'crouch', 8, 'Checks with the spirit level']] },
  { id: 'd4', name: 'Engine 7', note: 'Fire station. No parking, really', x0: 372, x1: 396, z0: -500, z1: -462, gate: [391, -500, 'n'], stack: [392, -470], from: 9, max: 34, kind: 'brick', frame: [376, -491, 389, -478], crane: [383, -470],
    wall: [[375, -486, 0, 'tend', 8, 'Lays bricks for Engine 7'], [382, -492, -Math.PI / 2, 'tend', 9, 'Lays bricks, taps them straight'], [390, -485, Math.PI, 'reach', 7, 'Checks the wall with a plumb line']] },
  { id: 'd5', name: 'Paws and Claws', note: 'Vet. Please wipe your paws', x0: 345, x1: 370, z0: -500, z1: -462, gate: [366, -500, 'n'], stack: [366, -470], from: 0, max: 0, kind: 'strings', frame: [348, -491, 363, -479],
    wall: [[347, -493, .8, 'operate', 14, 'Looks through the level'], [364, -478, 2.4, 'read', 9, 'Notes what the level said'], [356, -493, -Math.PI / 2, 'crouch', 8, 'Ties a string to a peg']] },
  { id: 'd6', name: 'Bell School', note: 'New classrooms. Bring your own questions', x0: 306, x1: 325, z0: -421, z1: -401, gate: [325, -411, 'e'], stack: [310, -417], from: 2, max: 12, kind: 'play', frame: [309, -412, 317, -405],
    wall: [[318, -409, Math.PI, 'brush', 10, 'Paints a very small chair'], [313, -413.5, Math.PI / 2, 'crouch', 8, 'Mends the climbing frame']] },
];
const box = (x0, z0, x1, z1) => ({ x0, z0, x1, z1 });
export const PLOTS = P.filter(p => !READY_D.includes(p.id)).map(p => { const [x, z, s] = p.gate, solid = []; const f = p.frame; if (f) solid.push(box(...f)); if (p.pit) solid.push(box(...p.pit), box(p.heap[0] - 2, p.heap[1] - 2, p.heap[0] + 2, p.heap[1] + 2), box(p.dig[0] - 2, p.dig[1] - 2, p.dig[0] + 2, p.dig[1] + 2)); if (p.crane) solid.push(box(p.crane[0] - 1.5, p.crane[1] - 1.5, p.crane[0] + 1.5, p.crane[1] + 1.5)); solid.push(box(p.stack[0] - 1, p.stack[1] - 1, p.stack[0] + 1, p.stack[1] + 1));
  return { ...p, solid, gateRect: s == 's' ? box(x - 2, z - 1, x + 2, z + 1) : s == 'n' ? box(x - 2, z - 1, x + 2, z + 1) : box(x - 1, z - 2, x + 2, z + 2), house: BUILDINGS_D.find(b => b.id == p.id) }; });
export const PLOT = Object.fromEntries(PLOTS.map(p => [p.id, p]));
// where tippers and the flat lorry stand inside a plot: x, z = tail, ry = nose to the street, road = the lane they back in from (roads.dock)
export const YARDS = [{ id: 'd2', biz: 'works-d2', x: 378, z: -538, ry: -Math.PI / 2, road: 'M0>S1' }, { id: 'd4', biz: 'works-d4', x: 391, z: -484, ry: Math.PI / 2, road: 'S1>M0' }].filter(y => PLOT[y.id]);
export const HOURS = { from: 415, lunch: 720, coffee: 905, to: 965 }; //   07:00 to 16:00, with the way from the van
export const COURSE = .2, BOOM = [3.1, 2.3], JIB = 21, MAST = 17; //      height of a course of bricks or beams; arms of the digger; reach and height of the crane
