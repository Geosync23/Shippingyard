// THE UNDERSIDE OF THE ROOF, only drawn when the camera itself stands in the hall: trusses, skylights, lamps, ducts, sprinklers, cable trays.
import * as THREE from 'three';
import { Builder, m } from '../../kit.js'; import { HUB } from '../../shared/layout.js'; import { F, LOOP } from '../../shared/hubplan.js'; import { C, EAVE, plainMat } from './mats.js'; import { TD, TEETH, OFFX } from './shell.js';
const Q = Math.PI / 2;
export function ceiling() { const b = new Builder(), W = m('#eef0ed', { r: .8 }), T = m('#f3f4f1', { r: .5 }), DU = m('#c3cacd', { r: .35, m: .5, p: 4 }), RED = m('#c8372b', { r: .5 }), ST = m('#aab3b8', { r: .45, m: .5 }), BK = m(C.black, { r: .8 }), LED = m('#fff8ea', { e: 3.2 }), SKY = m('#e6f3fb', { e: 0, p: 23 }), x0 = HUB.x0 + .3, x1 = HUB.x1 - .3, L = x1 - x0, mx = (x0 + x1) / 2, Y = EAVE - .06;
  for (let k = 0; k < TEETH; k++) { const z1 = HUB.z1 - k * TD, z0 = z1 - TD; b.box(W, mx, Y, (z0 + z1) / 2 + 1.2, L, .05, TD - 2.4); b.box(SKY, (OFFX + x1) / 2, Y + .02, z0 + 1.15, x1 - OFFX, .04, 2.2); b.box(W, (x0 + OFFX) / 2, Y, z0 + 1.2, OFFX - x0, .05, 2.4); for (let x = OFFX + 5.4; x < x1; x += 5.4) b.box(T, x, Y - .02, z0 + 1.15, .1, .1, 2.2);
    // truss along x under every valley
    b.box(T, mx, Y - .12, z1, L, .14, .16); b.box(T, mx, Y - 1.05, z1, L, .12, .14); for (let x = x0 + 1, i = 0; x < x1 - 1.6; x += 1.8, i++) b.bar(T, [x, i % 2 ? Y - .15 : Y - 1.02, z1], [x + 1.8, i % 2 ? Y - 1.02 : Y - .15, z1], .06); }
  for (let x = 482; x < x1; x += 10.8) { b.box(T, x, Y - .3, (HUB.z0 + HUB.z1) / 2, .16, .36, HUB.z1 - HUB.z0 - .8); b.box(T, x, Y - .5, (HUB.z0 + HUB.z1) / 2, .3, .04, HUB.z1 - HUB.z0 - .8); }
  // lamps in long rows
  for (let k = 0; k < 9; k++) for (let x = 460; x < x1 - 3; x += 7.2) { const z = HUB.z1 - 6.2 - k * TD; b.box(T, x, Y - 1.5, z, 3.2, .07, .3); b.box(LED, x, Y - 1.545, z, 3.1, .03, .22); for (const e of [-1.3, 1.3]) b.box(BK, x + e, Y - .75, z, .012, 1.45, .012); }
  // air ducts with outlets, two long ones and branches
  for (const z of [-239.6, -276.6]) { b.cyl(DU, mx, Y - 1, z, .55, .55, L - 6, 18, { rz: Q }); for (let x = x0 + 6; x < x1; x += 6) b.cyl(ST, x, Y - 1, z, .57, .57, .08, 18, { rz: Q }); for (let x = 470; x < x1 - 6; x += 14.4) { b.cyl(DU, x, Y - 1.1, z + 3.4, .28, .28, 6, 14, { rx: Q }); b.cyl(DU, x, Y - 1.55, z + 6.4, .28, .42, .7, 14); b.box(BK, x, Y - 1.905, z + 6.4, .5, .02, .5); } }
  // sprinklers, trays, a banner now and then
  for (let k = 0; k < 9; k++) { const z = HUB.z1 - 3.4 - k * TD; b.cyl(RED, mx, Y - .75, z, .045, .045, L - 2, 6, { rz: Q }); for (let x = x0 + 3; x < x1; x += 7.2) { b.cyl(RED, x, Y - .85, z, .02, .02, .2, 5); b.cyl(ST, x, Y - .97, z, .06, .06, .02, 8); } } b.cyl(RED, x1 - 4, Y - .8, (HUB.z0 + HUB.z1) / 2, .08, .08, HUB.z1 - HUB.z0 - 4, 8, { rx: Q });
  for (const z of [-228.4, -256.4]) { b.box(ST, mx, Y - 1.7, z, L - 6, .03, .5); for (const e of [-.25, .25]) b.box(ST, mx, Y - 1.65, z + e, L - 6, .1, .02); [[BK, -.15, .07], [m('#2f6fc0', { r: .7 }), 0, .06], [m('#e07a2c', { r: .7 }), .13, .05]].forEach(([M, e, r]) => b.box(M, mx, Y - 1.66, z + e, L - 6, r, r * 1.3)); for (let x = x0 + 5; x < x1 - 4; x += 5.4) for (const e of [-.25, .25]) b.box(BK, x, Y - .85, z + e, .014, 1.65, .014); }
  // lamps that hang low over the sorter
  const o = {}; for (let s = 4; s < LOOP.path.len; s += 9) { LOOP.path.at(s, o); b.cyl(m(C.teal, { r: .4 }), o.x, F + 8.05, o.z, .1, .34, .24, 14); b.cyl(LED, o.x, F + 7.92, o.z, .3, .3, .03, 14); b.box(BK, o.x, F + 8.6, o.z, .014, .9, .014); }
  const q = b.build(), g = new THREE.Mesh(q.opaque, plainMat()); g.receiveShadow = false; g.visible = false; return g; }
