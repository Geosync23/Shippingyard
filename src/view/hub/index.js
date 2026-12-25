// THE PARCEL HUB, OUTSIDE AND INSIDE. Plan: src/shared/hubplan.js, life: sim.hub
import * as THREE from 'three';
import { Builder, U } from '../../kit.js'; import { tile } from '../../tile.js'; import { HUB } from '../../shared/layout.js'; import { DOORS_S, DOORS_N, ZONE } from '../../shared/hubplan.js';
import { C, uWall, plainMat, shellMat, insideGlass } from './mats.js'; import { shell } from './shell.js'; import { site } from './site.js'; import { inside as hall } from './inside.js'; import { machines } from './machines.js'; import { moving } from './moving.js';
const USE = { stock: ZONE.stock, direct: ZONE.in, inbound: ZONE.in, flex: '#5f7884', linehaul: ZONE.out, waste: '#7c6a5a', van: ZONE.van };
export function create(E) {
  E.has.hub = true; const g = new THREE.Group(), inside = new THREE.Group(), H = () => E.sim.hub, cam = E.S.cam;
  const S = shell([...DOORS_S, ...DOORS_N].map(d => ({ side: d.side, x: d.x, no: d.i + 1, color: USE[d.use] }))); const ground = site(E); g.add(ground.group, S.group, inside);
  const mat = plainMat(), b = new Builder(), up = new Builder(), paint = new Builder(), wl = new Builder(), M = machines(b, mat), R = hall(b, up, paint, wl), upper = new THREE.Group(); const V2 = moving(mat); g.add(V2.outside); inside.add(M.group, upper, V2.group); let tris = 0; const gl = insideGlass();
  const put = (B, to, cast = true, mt = mat) => { const q = B.build(); tris += q.tris; if (q.opaque) { const x = new THREE.Mesh(q.opaque, mt); x.castShadow = cast; x.receiveShadow = true; to.add(x); } if (q.glass) { const x = new THREE.Mesh(q.glass, gl); x.renderOrder = 4; to.add(x); } }, sm = (s, to) => { const x = s.mesh(); x.receiveShadow = true; to.add(x); };
  put(b, inside); put(paint, inside, false); put(up, upper); put(wl, inside, false, shellMat()); sm(R.signs, inside); sm(R.signsUp, upper); tile(inside, 60, { most: 30000 }); console.log('hub shell', S.tris, 'inside', tris, 'yard', ground.tris);
  const V = { group: g, force: null, cut: 0, level: null, parts: V2, update };
  function update(dt, a) { ground.update(cam);
    const r = E.rig, near = r && r.t.x > HUB.x0 - 6 && r.t.x < HUB.x1 + 6 && r.t.z > HUB.z0 - 6 && r.t.z < HUB.z1 + 6, want = V.force ?? (near && r.dist < (V.cut > .5 ? 260 : 235) ? 1 : 0); V.cut += Math.sign(want - V.cut) * Math.min(Math.abs(want - V.cut), dt * 1.6 + .001); const c = V.cut; U.uCut.value.x = c;
    S.top.visible = c < .995; S.top.castShadow = S.walls.castShadow = c < .5; inside.visible = c > .01; upper.visible = V.level != 0;
    { const p = cam.position, t = r ? r.t : p, w = uWall.value, lo = HUB.floor + 1.1, k = Math.min(1, dt * 5), go = (key, open) => { const target = c > .5 && open ? lo : 11.5; w[key] += (target - w[key]) * k; }; if (w.x > 20) w.set(11.5, 11.5, 11.5, 11.5); if (c < .02) w.set(30, 30, 30, 30); else { go('x', p.z > t.z + 1); go('y', p.z < t.z - 1); go('z', p.x < t.x - 1); go('w', p.x > t.x + 1); } }
    if (inside.visible) { M.update(H(), a, E.sim.t, dt); V2.update(H(), a, cam, E.crowd, r?.dist ?? 50); } else V2.doors(H());
  }
  return V;
}
void C;
