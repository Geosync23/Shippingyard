// THE PARCEL HUB, OUTSIDE AND INSIDE. Plan: src/shared/hubplan.js, life: sim.hub
import * as THREE from 'three';
import { shell } from './shell.js'; import { HUB } from '../../shared/layout.js'; import { C } from './mats.js';
export function create(E) {
  E.has.hub = true; const g = new THREE.Group(), doors = []; for (let i = 0; i < 36; i++) doors.push({ side: 'S', x: HUB.doorsS.x0 + i * HUB.doorsS.pitch, no: i + 1, color: C.teal }); for (let i = 0; i < 34; i++) doors.push({ side: 'N', x: HUB.doorsN.x0 + i * HUB.doorsN.pitch, no: i + 1, color: C.orange });
  const S = shell(doors); g.add(S.group); console.log('hub shell tris', S.tris);
  return { group: g, update() { } };
}
