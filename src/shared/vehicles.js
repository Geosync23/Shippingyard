// EVERYTHING THAT ROLLS, in plain numbers: sizes the simulation and the picture must agree on, liveries, wagons. No three.js.
// Vehicle frame: x = 0 is the front bumper (centre), the body runs towards -x, y = 0 the ground under the wheels, +z the right hand side.
// Trailer frame: x = 0 is the coupling (king pin), the body runs towards -x. The tail of every trailer is at -TAIL (KINDS.tl in sim/traffic.js); its nose reaches 1.4 m forward over the tractor.
import { DECK as D } from './cranegeo.js';
export const DECK = D.road, BOX_BACK = D.back, TAIL = 11.9; // underside of a container on a chassis; centre of the container behind the coupling
export const FLOOR = 1.2; //        floor of a box trailer = floor of the hub
// size of each drawn model. `v.model` picks one, otherwise `v.kind` itself (a van is a step van, a car a random shape)
export const MODELS = {
  tractor: { len: 5.6, w: 2.6, wb: 3 }, jockey: { len: 5.2, w: 2.5, wb: 2.9 }, truck: { len: 6.4, w: 2.55, wb: 3.7 },
  van: { len: 6.6, w: 2.2, wb: 3.9 }, vansmall: { len: 5.4, w: 2, wb: 3.3 }, lorry: { len: 8.4, w: 2.5, wb: 4.8 }, //   step van, small van, rigid box lorry with tail lift
  reach: { len: 11.6, w: 4.2, wb: 6 }, empty: { len: 7.6, w: 4, wb: 4.5 }, forklift: { len: 3.6, w: 1.3, wb: 1.7 }, //  forklift: with its forks, x = 0 is the fork tip
  pallet: { len: 2.4, w: .8, wb: 1.4 }, picker: { len: 3.1, w: 1, wb: 1.5 }, sweeper: { len: 4.6, w: 1.9, wb: 1.9 }, //  electric pallet truck, order picker, road sweeper
  crew: { len: 5.6, w: 2, wb: 3.3 }, service: { len: 7.5, w: 2.4, wb: 4.2 }, bucket: { len: 7.5, w: 2.4, wb: 4.2 }, customs: { len: 6.6, w: 2.1, wb: 3.9 }, // crew bus, workshop van with ladder, bucket truck, customs van with scanner
  fire: { len: 8.2, w: 2.5, wb: 4.4 }, ambulance: { len: 6.2, w: 2.1, wb: 3.7 }, police: { len: 4.6, w: 1.85, wb: 2.75 },
  car: { len: 4.4, w: 1.85, wb: 2.6 }, bus: { len: 11.5, w: 2.5, wb: 6 }, moto: { len: 2.1, w: .8, wb: 1.4 }, bike: { len: 1.8, w: .6, wb: 1.05 } };
// inside of what can be loaded, measured from the REAR end (r = distance of the inner back edge from the tail, then L long towards the front), floor height, inner width and height
export const INSIDE = {
  semi: { r: .06, L: 13, floor: FLOOR, w: 2.42, h: 2.6 }, //                             box trailer: rear end is the tail
  boxed: { r: TAIL - BOX_BACK - 6.045, L: 12.03, floor: DECK + .16, w: 2.35, h: 2.38 }, // container on a chassis
  van: { r: .08, L: 4.1, floor: .78, w: 1.98, h: 2 }, vansmall: { r: .08, L: 2.75, floor: .62, w: 1.66, h: 1.66 }, lorry: { r: .06, L: 5.8, floor: 1.1, w: 2.36, h: 2.3 } };
export const SHELF = { van: { x0: .5, x1: 3.9, tiers: [.12, .72, 1.32], deep: .42 }, vansmall: { x0: .3, x1: 2.6, tiers: [.1, .6, 1.1], deep: .34 } }; // both sides; x from the rear end, tiers above the floor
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
