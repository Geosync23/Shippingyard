// EVERYTHING BUILT INSIDE THE PORT FENCE that does not drive: ground, quay, yard fittings, gate, customs, workshop, operations building, small life. Positions: src/shared/layout.js and portplan.js.
import * as THREE from 'three';
import { U } from '../../kit.js'; import * as ground from './ground.js'; import { quay } from './quay.js'; import { yard } from './yard.js'; import { tile } from '../../tile.js';
export function create(E) {
  const group = new THREE.Group(); group.name = 'port'; E.has.port = E.has.roads = true; U.uCut.value.set(0, 99, 0, 0);
  const V = { group, level: null, places: [], ups: [], picks: [] }; ground.build(group, E.sim);
  for (const f of [quay, yard]) f(V, E); tile(group, 90);
  V.update = (dt, a) => { for (const u of V.ups) u(dt, a); };
  V.pick = () => null; return V;
}
