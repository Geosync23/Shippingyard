// THE GROUND OF THE HUB SITE, x 424..706, z -350..-106. For now a plain plate: asphalt, concrete at the docks, grass at the edges. Roads, bays, planting and fence are still to come.
import * as THREE from 'three';
import { Builder, m } from '../../kit.js'; import { HUB } from '../../shared/layout.js'; import { plainMat } from './mats.js';
export const SITE = { x0: 424, x1: 706, z0: -350, z1: -106 };
export function site() {
  const b = new Builder(), A = m('#5b6067', { r: .95, p: 9 }), P = m('#b3b4af', { r: .9, p: 5 }), G = m('#6f9a4e', { r: .95, p: 8 }), top = (mt, x0, z0, x1, z1, y, h) => b.box(mt, (x0 + x1) / 2, y - h / 2, (z0 + z1) / 2, x1 - x0, h, z1 - z0);
  top(A, SITE.x0, SITE.z0, SITE.x1, SITE.z1, 0, 4); top(P, HUB.x0, HUB.z1, HUB.x1, HUB.z1 + 18, .03, .1); top(P, HUB.x0, HUB.z0 - 9, HUB.x1, HUB.z0, .03, .1); top(P, 446, HUB.z0, HUB.x0, HUB.z1, .03, .1);
  for (const r of [[424, -116, 706, -106], [424, -155, 441, -116], [424, -318, 446, -172], [424, -350, 706, -338], [698, -338, 706, -116]]) top(G, ...r, .12, .3);
  const g = new THREE.Mesh(b.build().opaque, plainMat({ outdoor: true })); g.receiveShadow = true; return g;
}
