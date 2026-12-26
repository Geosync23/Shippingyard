// EVERYTHING THAT ROLLS, in plain numbers: sizes the simulation and the picture must agree on, liveries, wagons. No three.js.
// Vehicle frame: x = 0 is the front bumper (centre), the body runs towards -x, y = 0 the ground under the wheels, +z the right hand side.
// Trailer frame: x = 0 is the coupling (king pin), the body runs towards -x. The tail of every trailer is at -TAIL (KINDS.tl in sim/traffic.js); its nose reaches 1.4 m forward over the tractor.
import { DECK as D } from './cranegeo.js';
export const DECK = D.road, BOX_BACK = D.back, TAIL = 11.9; // underside of a container on a chassis; centre of the container behind the coupling
export const FLOOR = 1.2; //        floor of a box trailer = floor of the hub
// size of each drawn model. `v.model` picks one, otherwise `v.kind` itself (a van is a step van, a car a random shape)
export const MODELS = {
  tractor: { len: 5.6, w: 2.6, wb: 3 }, jockey: { len: 5.2, w: 2.5, wb: 2.9 }, truck: { len: 6.4, w: 2.55, wb: 3.7 },
  van: { len: 6.6, w: 2.2, wb: 3.9 }, vansmall: { len: 5.4, w: 2, wb: 3.3 }, lorry: { len: 8.4, w: 2.5, wb: 4.8 }, tipper: { len: 7.8, w: 2.5, wb: 4.3 }, flatbed: { len: 8.4, w: 2.5, wb: 4.8 }, //   step van, small van, rigid box lorry with tail lift
  reach: { len: 11.6, w: 4.2, wb: 6 }, empty: { len: 7.6, w: 4, wb: 4.5 }, forklift: { len: 3.6, w: 1.3, wb: 1.7 }, //  forklift: with its forks, x = 0 is the fork tip
  pallet: { len: 2.4, w: .8, wb: 1.4 }, picker: { len: 3.1, w: 1, wb: 1.5 }, sweeper: { len: 4.6, w: 1.9, wb: 1.9 }, //  electric pallet truck, order picker, road sweeper
  crew: { len: 5.6, w: 2, wb: 3.3 }, service: { len: 7.5, w: 2.4, wb: 4.2 }, bucket: { len: 7.5, w: 2.4, wb: 4.2 }, customs: { len: 6.6, w: 2.1, wb: 3.9 }, // crew bus, workshop van with ladder, bucket truck, customs van with scanner
  fire: { len: 8.2, w: 2.5, wb: 4.5 }, ambulance: { len: 6.2, w: 2.1, wb: 3.7 }, police: { len: 4.6, w: 1.85, wb: 2.75 },
  car: { len: 4.4, w: 1.85, wb: 2.6 }, bus: { len: 11.5, w: 2.5, wb: 6 }, moto: { len: 2.1, w: .8, wb: 1.4 }, bike: { len: 1.8, w: .6, wb: 1.05 } };
// inside of what can be loaded, measured from the REAR end (r = distance of the inner back edge from the tail, then L long towards the front), floor height, inner width and height
export const INSIDE = {
  semi: { r: .06, L: 13, floor: FLOOR, w: 2.42, h: 2.6 }, //                             box trailer: rear end is the tail
  boxed: { r: TAIL - BOX_BACK - 6.045, L: 12.03, floor: DECK + .16, w: 2.35, h: 2.38 }, // container on a chassis
  van: { r: .08, L: 4.1, floor: .78, w: 1.98, h: 2 }, vansmall: { r: .08, L: 2.75, floor: .62, w: 1.66, h: 1.66 }, lorry: { r: .06, L: 5.8, floor: 1.1, w: 2.36, h: 2.3 } };
export const SHELF = { van: { x0: .5, x1: 3.9, tiers: [.12, .72, 1.32], deep: .42 }, vansmall: { x0: .3, x1: 2.6, tiers: [.1, .6, 1.1], deep: .34 } }; // both sides; x from the rear end, tiers above the floor
// the eight shelf sections of a van: 1..4 on the left from front to back, 5..8 on the right. x0 > x1 in the frame of the van (front = 0), y = tops of the three boards, z0..z1 usable depth, high = room above each board
export const shelfAt = (model, sec) => { const S = SHELF[model], I = INSIDE[model], len = MODELS[model].len, side = sec > 4 ? 1 : -1, k = (sec - 1) % 4, w = (S.x1 - S.x0) / 4, front = -len + S.x1 - k * w, wall = I.w / 2 - .03;
  return { side, x0: front - .03, x1: front - w + .03, y: S.tiers.map(t => I.floor + t + .013), z0: side * (wall - S.deep), z1: side * wall, high: S.tiers.map((t, i) => (S.tiers[i + 1] ?? I.h - .25) - t - .06) }; };
// ---- rail. A car's x, z, ry is its middle; the train stands on rails whose top is at y = RAILTOP
export const RAILTOP = .18;
const flat = D.wagon - RAILTOP;
export const CARS = { //            len over couplings, deck = underside of the container above the RAIL TOP, bogies at +- bg
  loco: { len: 19.2, bg: 6.4 }, shunter: { len: 9.8, bg: 2.6 }, flat: { len: 14, deck: flat, bg: 4.9 }, well: { len: 14.8, deck: .42, bg: 6 }, tail: { len: 14, deck: flat, bg: 4.9 } };
// ---- liveries. style: 0 plain, 1 stripe, 2 two-tone, 3 swoosh, 4 chevrons, 5 blocks, 6 magpie. a = main colour, b = second, c = lettering
const Y = (name, a, b, c, style, mark, line) => ({ name, a, b, c, style, mark, line });
export const LIVERIES = [
  Y('Magpie Parcels', '#0e5a63', '#ffc83d', '#ffffff', 6, 'magpie', 'Finds everything'),
  Y('Tern Haulage', '#d8432f', '#ffffff', '#ffffff', 1, 'tern', 'Port and back'), Y('Brackwater Freight', '#1f4e8c', '#7fc4e8', '#ffffff', 3, 'wave', 'Goes with the tide'), Y('Oakum & Daughters', '#23563c', '#e9dcb4', '#f3e7c4', 2, 'knot', 'Since the ropewalk'),
  Y('Longmile', '#f2f1ec', '#e8622a', '#2a2f38', 4, 'mile', 'One more hill'), Y('Copperkettle', '#8c3f22', '#f0b978', '#ffe9cc', 1, 'kettle', 'Always warm'), Y('Heron & Pike', '#51606e', '#dfe6ea', '#ffffff', 2, 'fish', 'Patience, then speed'),
  Y('Mudlark', '#6b4e90', '#f6c945', '#ffffff', 5, 'bird', 'Low tide, high spirits'), Y('Blue Thistle', '#2d6fb7', '#e6eef6', '#ffffff', 0, 'thistle', 'Prickly about time'), Y('Drayhorse', '#f3c02c', '#2b2b2e', '#2b2b2e', 4, 'horse', 'One horse, many powers'),
  Y('Nightjar Cold', '#e9eff3', '#2b93b8', '#1c4660', 3, 'flake', 'Two degrees, all night'),
  Y('Hedgehop', '#4c9a3f', '#fff3cf', '#ffffff', 5, 'hedge', 'Over and there'), Y('Nuthatch Post', '#c62f3d', '#ffffff', '#ffffff', 2, 'horn', 'Letters and larger'), Y('Kitebird', '#f07f2e', '#33344a', '#ffffff', 3, 'kite', 'On a good wind'), Y('Porter Lane', '#2c2f3a', '#e6b980', '#f1dcc0', 1, 'key', 'To the door'),
  Y('Port Linnet', '#f4c430', '#23323f', '#23323f', 1, 'linnet', 'Terminal')];
export const MAGPIE = 0, HAULIERS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10], PARTNERS = [11, 12, 13, 14], PORT = 15;
export const TRAILERS = ['bomb', 'chassis', 'semi', 'curtain', 'reefer']; // yard cart with corner guides, road container chassis, box trailer, curtain side, cooled trailer
// ---- which drawn body a vehicle has: trucks and cars come in several shapes, chosen by v.shape or by the id
export const vhash = (i, k) => { let s = Math.imul(i ^ (k * 0x9e3779b1), 0x85ebca6b); s = Math.imul(s ^ (s >>> 13), 0xc2b2ae35); return ((s ^ (s >>> 16)) >>> 0) / 4294967296; };
export const bodyOf = v => { const k = v.model || v.kind; return k == 'truck' ? 'truck' + (v.shape ?? [0, 1, 1, 2, 0, 1, 3, 1][vhash(v.id, 1) * 8 | 0]) % 4 : k == 'car' ? 'car' + (v.shape ?? [0, 1, 2, 3, 0, 3, 5, 2, 4, 1][vhash(v.id, 1) * 10 | 0]) % 6 : k; };
// ---- seats: [back from the front bumper, floor under a chair of .45 m, right]. SEATS[body]; seatsOf(v) picks the right one. stand: nobody sits, he stands on the machine; lift: he goes up and down with v.h
const pair = (b, u, r) => ({ drive: [b, u, -r], ride: [[b, u, r]] });
const auto = (b, sy, z) => ({ drive: [b, sy - .39, -z], ride: [[b, sy - .39, z], [b + .92, sy - .36, -z], [b + .92, sy - .36, z]] });
export const SEATS = {
  tractor: { drive: [1.43, 1.01, -.7] }, jockey: { drive: [1.58, 1.11, 0] }, truck0: pair(1.25, 1.14, .62), truck1: pair(1.25, 1.14, .62), truck2: pair(2.77, 1.14, .62), truck3: pair(1.25, 1.14, .62),
  van: pair(1.95, .89, .5), vansmall: pair(1.95, .65, .46), customs: pair(1.95, .65, .46), ambulance: pair(1.95, .65, .46), lorry: pair(1.12, .97, .52), tipper: pair(1.12, .97, .52), flatbed: pair(1.12, .97, .52), service: pair(1.12, .97, .52), bucket: pair(1.12, .97, .52),
  crew: { drive: [1.95, .65, -.46], ride: [[1.95, .65, .46], [2.95, .65, -.62], [2.95, .65, -.16], ...[1, 2].flatMap(r => [-.62, -.16, .52].map(z => [2.95 + r * .92, .65, z]))] },
  fire: { drive: [1.12, 1.14, -.55], ride: [[1.12, 1.14, .55], [2.5, 1.14, -.6], [2.5, 1.14, 0], [2.5, 1.14, .6]] },
  bus: { drive: [1.35, .77, -.6], ride: Array.from({ length: 44 }, (_, k) => [2.6 + (k >> 2) * .78, .56, [-.98, -.52, .52, .98][k & 3]]).filter(s => !(s[2] > 0 && Math.abs(s[0] - 6.1) < .7)) },
  reach: { drive: [6.5, 1.87, 0] }, empty: { drive: [4.5, 1.82, 0] }, forklift: { drive: [2.52, .68, 0] }, sweeper: { drive: [1.6, .73, 0] }, pallet: { drive: [2.1, .17, 0], stand: true }, picker: { drive: [1.7, .19, 0], stand: true, lift: true },
  car0: auto(2.14, .3, .4), car1: auto(2.37, .3, .4), car2: auto(2.34, .3, .4), police: auto(2.34, .3, .4), car3: auto(2.17, .39, .41), car4: { drive: [2.37, .03, -.41], ride: [[2.37, .03, .41]] }, car5: auto(1.82, .3, .36),
  moto: { drive: [1.24, .43, 0] }, bike: { drive: [1.16, .52, 0] } };
SEATS.truck = SEATS.truck0; SEATS.car = SEATS.car0;
export const seatsOf = v => SEATS[bodyOf(v)] || SEATS.car0;
