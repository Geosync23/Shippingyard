// WHAT LIES IN THE STREETS: kerbs, pavements, crossings, parking bays, bus stops, docks. Plain data, no three.js. Simulation (src/sim/town/roads.js) and picture (src/view/town) read it. Roads and junctions: layout.js. Doors: fronts.js
import { BUILDING, SHOP } from '../townplan.js'; import { DOORS } from './fronts.js';
const r = (id, x0, z0, x1, z1) => ({ id, x0, z0, x1, z1 });
// carriageways (y = 0) between the kerbs, corners rounded with CORNER metres
export const DRIVES = [r('main', 415.3, -516, 605, -504), r('bell', 500.5, -567, 509.5, -436), r('rope', 595.5, -567, 604.5, -437), r('orchard', 415.3, -567, 604.5, -561), r('back', 424, -463.5, 604.5, -456.5), r('driveway', 415.3, -464, 424, -456)];
export const CORNER = 5;
// pavements (y = KERB)
export const WALKS = [r('hrE', 415.3, -606, 421, -436), r('mainN', 421, -520, 500.5, -516), r('mainN2', 509.5, -520, 595.5, -516), r('mainS', 421, -504, 500.5, -500), r('mainS2', 509.5, -504, 595.5, -500), r('bellW', 497, -561, 500.5, -436.4), r('bellE', 509.5, -561, 513, -436.4), r('ropeW', 592, -561, 595.5, -437.2), r('orchardN', 421, -569, 604, -567), r('orchardS', 421, -561, 595.5, -559), r('backN', 424, -464.8, 497, -463.5), r('backN2', 513, -464.8, 592, -463.5), r('backS', 421, -456.5, 592, -455.3), r('mw', 415.3, -438.4, 595.5, -436.4), r('hub', 415.3, -423.6, 421, -346)];
// zebra crossings: a rectangle on the carriageway, dir = direction in which people walk
export const CROSSINGS = [r('m0', 422, -516, 425, -504), r('green', 477, -516, 480, -504), r('m1', 516, -516, 519, -504), r('lofts', 565, -516, 568, -504), r('m2', 589, -516, 592, -504), r('bellN', 501, -525, 510, -522), r('bellS', 501, -498, 510, -495), r('mway', 422, -436, 425, -423), r('orchard1', 440, -567, 443, -561), r('orchard2', 545, -567, 548, -561), r('back1', 493, -464, 496, -456), r('back2', 515, -464, 518, -456)].map(c => ({ ...c, dir: /^bell/.test(c.id) ? 'x' : 'z' }));
// parking bays along the kerb. x, z = middle of the FRONT of the bay, ry = heading of the parked vehicle, len, kind 'car' | 'load' (couriers and lorries only) | 'bus'; road = the lane that serves it, side = pavement it lies at
export const BAYS = []; const E = 0, W = Math.PI, N = -514.95, S = -505.05, O = -565.95;
const bay = (kind, road, x, z, ry, len) => BAYS.push({ i: BAYS.length, id: road.replace('>', '') + '-' + BAYS.length, kind, road, x, z, ry, len, side: z == S ? 'S' : 'N' }), row = (road, z, ry, n, from, step = 6.4) => { for (let k = 0; k < n; k++) bay('car', road, from + k * step, z, ry, step); };
bay('load', 'M1>M0', 426.5, N, W, 11); bay('bus', 'M1>M0', 446, N, W, 17); row('M1>M0', N, W, 2, 481); bay('load', 'M0>M1', 437, S, E, 11); bay('bus', 'M0>M1', 462, S, E, 17); row('M0>M1', S, E, 2, 469.4); row('M0>M1', S, E, 2, 487.4);
bay('load', 'M2>M1', 520.5, N, W, 14); row('M2>M1', N, W, 4, 537); bay('load', 'M2>M1', 569.5, N, W, 11); row('M2>M1', N, W, 1, 582); row('M1>M2', S, E, 4, 527); bay('load', 'M1>M2', 563, S, E, 11); row('M1>M2', S, E, 3, 575.5);
row('O1>O0', O, W, 3, 445.6); row('O1>O0', O, W, 3, 470); row('O2>O1', O, W, 4, 516); row('O2>O1', O, W, 5, 551); row('D0>D1', -462.35, E, 4, 466);
// where lorries unload: the first goods door or dock of every shop that gets pallets. x, z = middle of the lorry's TAIL, ry = its heading (nose to the lane), road = the lane it backs in from, door = the door behind it
export const DOCKS = Object.values(SHOP).filter(s => s.by != 'van').flatMap(s => { const L = DOORS.filter(d => d.b == s.b && (d.to == 'dock' || d.to == 'goods')); return L.map((d, i) => { const n = BUILDING[s.b].front == 'n', k = n ? 1 : -1; return { id: s.id + (i || ''), biz: s.id, x: d.x, z: d.z + k * .7, ry: -k * Math.PI / 2, road: n ? (d.x < 500 ? 'D0>D1' : 'D1>D2') : d.x < 500 ? 'O1>O0' : 'O2>O1', door: d }; }); });
// how people come in from the streets round about, on foot: inside the tunnel mouth, out of sight
export const FOOT = [{ id: 'tunnel', x: 415.6, z: -628 }, { id: 'hub', x: 417.5, z: -349 }];
