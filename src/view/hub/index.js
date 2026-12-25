// THE PARCEL HUB, OUTSIDE AND INSIDE. Plan: src/shared/hubplan.js, life: sim.hub
import * as THREE from 'three';
import { Builder, U } from '../../kit.js'; import { HUB } from '../../shared/layout.js'; import { DOORS_S, DOORS_N, ZONE } from '../../shared/hubplan.js';
import { C, uWall, plainMat } from './mats.js'; import { shell } from './shell.js'; import { machines } from './machines.js'; import { Parcels } from './parcels.js';
const USE = { stock: ZONE.stock, direct: ZONE.in, inbound: ZONE.in, flex: '#5f7884', linehaul: ZONE.out, waste: '#7c6a5a', van: ZONE.van };
export function create(E) {
  E.has.hub = true; const g = new THREE.Group(), inside = new THREE.Group(), H = () => E.sim.hub, cam = E.S.cam;
  const S = shell([...DOORS_S, ...DOORS_N].map(d => ({ side: d.side, x: d.x, no: d.i + 1, color: USE[d.use] }))); g.add(S.group, inside);
  const mat = plainMat(), b = new Builder(), M = machines(b, mat); inside.add(M.group); const st = b.build(), fix = new THREE.Mesh(st.opaque, mat); fix.castShadow = fix.receiveShadow = true; inside.add(fix); console.log('hub shell', S.tris, 'fixed', st.tris);
  const V = { group: g, force: null, cut: 0, update };
  function update(dt, a) {
    const r = E.rig, near = r && r.t.x > HUB.x0 - 6 && r.t.x < HUB.x1 + 6 && r.t.z > HUB.z0 - 6 && r.t.z < HUB.z1 + 6, want = V.force ?? (near && r.dist < (V.cut > .5 ? 260 : 235) ? 1 : 0); V.cut += Math.sign(want - V.cut) * Math.min(Math.abs(want - V.cut), dt * 1.6 + .001); const c = V.cut; U.uCut.value.x = c;
    S.top.visible = c < .995; S.top.castShadow = S.walls.castShadow = c < .5; inside.visible = c > .01;
    { const p = cam.position, t = r ? r.t : p, w = uWall.value, lo = HUB.floor + 1.1, k = Math.min(1, dt * 5), go = (key, open) => { const target = c > .5 && open ? lo : 11.5; w[key] += (target - w[key]) * k; }; if (w.x > 20) w.set(11.5, 11.5, 11.5, 11.5); if (c < .02) w.set(30, 30, 30, 30); else { go('x', p.z > t.z + 1); go('y', p.z < t.z - 1); go('z', p.x < t.x - 1); go('w', p.x > t.x + 1); } }
    if (inside.visible) M.update(H(), a, E.sim.t, dt);
  }
  return V;
}
void C; void Parcels;
