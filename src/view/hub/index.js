// THE PARCEL HUB, OUTSIDE AND INSIDE. Plan: src/shared/hubplan.js, life: sim.hub
import * as THREE from 'three';
import { Builder, U } from '../../kit.js'; import { HUB } from '../../shared/layout.js'; import { DOORS_S, DOORS_N, ZONE } from '../../shared/hubplan.js';
import { C, uWall, plainMat, shellMat, insideGlass } from './mats.js'; import { shell } from './shell.js'; import { site } from './site.js'; import { inside as hall } from './inside.js'; import { machines } from './machines.js'; import { SEATS } from './furniture.js'; import { addSeats } from '../../people.js'; import { moving } from './moving.js'; import { Dual, LodField } from './lod.js'; import { info } from './info.js'; import { ceiling } from './ceiling.js'; import { screens } from './screens.js';
const USE = { stock: ZONE.stock, direct: ZONE.in, inbound: ZONE.in, flex: '#5f7884', linehaul: ZONE.out, waste: '#7c6a5a', van: ZONE.van };
export function create(E) {
  E.has.hub = true; const g = new THREE.Group(), inside = new THREE.Group(), H = () => E.sim.hub, cam = E.S.cam;
  const S = shell([...DOORS_S, ...DOORS_N].map(d => ({ side: d.side, x: d.x, no: d.i + 1, color: USE[d.use] }))); const ground = site(E); g.add(ground.group, S.group, inside);
  const mat = plainMat(), b = new Dual(), up = new Dual(), paint = new Builder(), wl = new Builder(), M = machines(b, mat), R = hall(b, up, paint, wl), upper = new THREE.Group(); const V2 = moving(mat); g.add(V2.outside); inside.add(M.group, upper, V2.group); let tris = 0; const gl = insideGlass();
  const put = (B, to, cast = true, mt = mat) => { const q = B.build(); tris += q.tris; if (q.opaque) { const x = new THREE.Mesh(q.opaque, mt); x.castShadow = cast; x.receiveShadow = true; to.add(x); } if (q.glass) { const x = new THREE.Mesh(q.glass, gl); x.renderOrder = 4; to.add(x); } }, sm = (s, to) => { const x = s.mesh(); x.receiveShadow = true; to.add(x); };
  const lod = new LodField(HUB.x0, HUB.z0), two = (B, to) => { const n = B.build(), f = B.lo.build(); tris += n.tris; far += f.tris; lod.add(to, n.opaque, f.opaque, mat); if (n.glass) { const x = new THREE.Mesh(n.glass, gl); x.renderOrder = 4; to.add(x); } }; let far = 0; two(b, inside); put(paint, inside, false); two(up, upper); put(wl, inside, false, shellMat()); sm(R.signs, inside); sm(R.signsUp, upper); console.log('hub shell', S.tris, 'inside', tris, 'plain', far, 'yard', ground.tris);
  const top = ceiling(); inside.add(top); const wall = screens(); inside.add(wall.group); upper.add(wall.up);
  addSeats(SEATS);
  const V = { group: g, force: null, cut: 0, level: null, parts: V2, update, ...info(E, V2), opened(s, on) { if (s?.kind == 'building' && s.id == 'hub') V.force = on ? 1 : null; }, places: [
    { id: 'hubdocks', name: 'Trailer docks', look: { at: [540, 2, -208], d: 95, yaw: 70, pitch: 28 } }, { id: 'hubscan', name: 'Scan tunnel', look: { at: [508, 2.4, -236], d: 15, yaw: 62, pitch: 22 } }, { id: 'hubsmall', name: 'Small sort', look: { at: [513, 2, -256], d: 34, yaw: 70, pitch: 30 } },
    { id: 'hubstock', name: 'Stock and packing', look: { at: [474, 3, -236], d: 70, yaw: 40, pitch: 32 } }, { id: 'hubcontrol', name: 'Hub control room', look: { at: [471, 6.6, -261], d: 22, yaw: 40, pitch: 32 } }, { id: 'hubgarden', name: 'Break garden', look: { at: [676, 1, -222], d: 80, yaw: 100, pitch: 28 } }] };
  function update(dt, a) { ground.update(cam);
    const r = E.rig, near = r && r.t.x > HUB.x0 - 6 && r.t.x < HUB.x1 + 6 && r.t.z > HUB.z0 - 6 && r.t.z < HUB.z1 + 6, ce = cam.position, under = ce.x > HUB.x0 + .5 && ce.x < HUB.x1 - .5 && ce.z > HUB.z0 + .5 && ce.z < HUB.z1 - .5 && ce.y < 9.2, want = V.force ?? (under ? 0 : near && r.dist < (V.cut > .5 ? 320 : 290) ? 1 : 0); if (under) V.cut = want; else V.cut += Math.sign(want - V.cut) * Math.min(Math.abs(want - V.cut), dt * 1.6 + .001); const c = V.cut; U.uCut.value.x = c; V.in = under;
    S.top.visible = c < .995; S.top.castShadow = S.walls.castShadow = c < .5 && !under; top.visible = under; if (under) S.top.visible = false; inside.visible = c > .01 || under; upper.visible = V.level != 0;
    { const p = cam.position, t = r ? r.t : p, w = uWall.value, lo = HUB.floor + 1.1, k = Math.min(1, dt * 5), go = (key, open) => { const target = c > .5 && open ? lo : 11.5; w[key] += (target - w[key]) * k; }; if (w.x > 20) w.set(11.5, 11.5, 11.5, 11.5); if (c < .02) w.set(30, 30, 30, 30); else { go('x', p.z > t.z + 1); go('y', p.z < t.z - 1); go('z', p.x < t.x - 1); go('w', p.x > t.x + 1); } }
    wall.update(E, dt, inside.visible && (r?.dist ?? 0) < 130, cam); if (inside.visible) { lod.update(cam.position); M.update(H(), a, E.sim.t, dt, cam); V2.update(H(), a, cam, E.crowd, r?.dist ?? 50); } else V2.doors(H());
  }
  return V;
}
void C;
