// THE MEASURES OF CRANES AND BOXES that the motion (sim) and the picture (view/cranes.js, view/boxes.js) share. Plain data, no three.js. Metres, world axes.
// `hoist` of every crane = world height of the UNDERSIDE of the spreader = top of the box that hangs in it. Box bottom = hoist - boxH(type).
import { QUAY, YARD, RAIL } from './layout.js';
// drawn and stacked height of a box. High cubes and reefers are taller; a ship's cell (2.72) takes both
export const boxH = type => type == 'hc' || type == 'reefer' ? 2.7 : 2.59;
// height of the bottom of a box above the ground on what carries it, and the box centre behind the trailer's coupling point
export const DECK = { yard: 1.2, road: 1.2, wagon: 1.15, ground: .02, back: 6.4 };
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
