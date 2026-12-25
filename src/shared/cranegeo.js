// THE MEASURES OF CRANES AND BOXES that the motion (sim) and the picture (view/cranes.js, view/boxes.js) share. Plain data, no three.js. Metres, world axes.
// `hoist` of every crane = world height of the UNDERSIDE of the spreader = top of the box that hangs in it. Box bottom = hoist - boxH(type).
import { QUAY, YARD, RAIL } from './layout.js';
// drawn and stacked height of a box. High cubes and reefers are taller; a ship's cell (2.72) takes both
export const boxH = type => type == 'hc' || type == 'reefer' ? 2.7 : 2.59;
// height of the bottom of a box above the ground on what carries it, and the box centre behind the trailer's coupling point
export const DECK = { yard: 1.2, road: 1.2, wagon: 1.15, ground: .02, back: 5.5 };
export const STS = {
  half: 12.5, legX: 9.2, clear: 16.8, apart: 27.5, //   half width over the buffers, leg centre lines, free width between the legs (box and hatch cover pass through), smallest distance between two crane centres
  zSea: QUAY.railSea, zLand: QUAY.railLand, //          wheel lines
  out: 38, back: -49, park: -19, //                     trolley range as world z of the load; resting place between the legs
  hoistMax: 29, hoistMin: .5, railY: 36, // the trolley runs at railY; rope length = railY - 2 - hoist
  hinge: 1.5, boomLen: 40.5, boomUp: 80, // boom hinge (world z), length, degrees when parked
  trolleyClearBoom: -1, // the trolley must be at or landward of this before the boom goes up
};
export const RTG = { half: 6.3, legX: 3.7, apart: 14, span: -YARD.north, girderY: 18.6, out: -3.2, back: -22.3, hoistMax: 16.4, hoistMin: .5 }; // crane.z = southern wheel line (block.zs); trolley as WORLD z, between z + out and z + back
export const RMG = { half: 9, legX: 7, apart: 20, girderY: 16.6, zS: RAIL.legS, zN: RAIL.legN, out: RAIL.lane, back: RAIL.buffer[2], hoistMax: 14.2, hoistMin: .5 };
export const MHC = { z: -7.5, half: 8, halfZ: 6, pivot: 2.2, pivotY: 13.5, boomLen: 38, rMin: 10, rMax: 34, hoistMax: 24, hoistMin: .5 }; // stands on outriggers, body along x
// where the load of a crane hangs (world), without sway
export function loadAt(c, o = {}) { if (c.kind == 'mhc') { o.x = c.x + Math.cos(c.slew) * c.radius; o.z = c.z - Math.sin(c.slew) * c.radius; } else { o.x = c.x; o.z = c.trolley; } o.y = c.hoist; return o; }

// ---- the operator: the way up on foot (dx from crane.x, y, z: world for sts and rmg, from crane.z for rtg and mhc) with the trolley at rest at `rest`, and the seat
STS.climb = [[11.3, 0, -31], [11.3, 6, -36.5], [11.3, 12, -31], [11.3, 18, -36.5], [11.3, 24, -31], [11.3, 30, -36.5], [11.3, 36.4, -31], [4.3, 36.4, -31], [4.3, 36.4, STS.park - 5.4], [.95, 36.4, STS.park - 5.4], [.95, 31.2, STS.park - 5.4]];
STS.cab = { dz: -5.4, y: 31.2 }; STS.rest = STS.park; //                   cabin landward of the load, looks out to sea
RTG.climb = [[4.9, 0, 0], [4.9, 20.2, 0], [3.7, 20.2, -.8], [.9, 20.2, -.8], [.9, 16.3, -.2]]; RTG.cab = { dz: 3, y: 16.3 }; RTG.rest = RTG.out; //   rest relative to crane.z
RMG.climb = [[8.2, 0, RMG.zS], [8.2, 18.4, RMG.zS], [7, 18.4, RMG.zS - .8], [.9, 18.4, RMG.zS - .8], [.9, 13.9, RMG.out + 3.2]]; RMG.cab = { dz: 3.2, y: 13.9 }; RMG.rest = RMG.out;
MHC.climb = [[-6.6, 0, 3.2], [-5.6, 2.3, 2.6], [-1.2, 2.3, 2.6], [-1.2, 9, 1.6], [0, 16.6, 1.9]]; MHC.cab = { fwd: 1.7, side: 2, y: 16.6 }; //    on the tower, turns with it
// floor of the cabin under the seat; ry 0 looks along +z
export function seatAt(c, o = {}) {
  if (c.kind == 'mhc') { const a = Math.cos(c.slew), b = Math.sin(c.slew), k = MHC.cab; o.x = c.x + a * k.fwd + b * k.side; o.z = c.z - b * k.fwd + a * k.side; o.y = k.y; o.ry = c.slew + Math.PI / 2; return o; }
  const k = (c.kind == 'sts' ? STS : c.kind == 'rtg' ? RTG : RMG).cab; o.x = c.x; o.y = k.y; o.z = c.trolley + k.dz; o.ry = c.kind == 'sts' ? 0 : Math.PI; return o; }
