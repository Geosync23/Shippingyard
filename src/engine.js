// THE ENGINE: the living port without any interface. Games and the main page build on this.
import { close } from './view/close.js';
import * as THREE from 'three';
import { Stage } from './render.js'; import { U } from './kit.js'; import { Rig } from './rig.js'; import { createSim } from './sim/index.js'; import { Crowd } from './people.js'; import { parts } from './view/parts.js';
export const Q = new URLSearchParams(location.search), TEST = Q.has('test'), wait = ms => new Promise(r => setTimeout(r, ms));
const DEG = Math.PI / 180, cl = (v, a, b) => Math.max(a, Math.min(b, v));
export async function createEngine({ canvas, seed = 7, onProgress = () => { } }) {
  const E = { THREE, U, speed: 1, rate: 1 /* the speed really reached */, paused: false, time: 0, onTap: null, onUser: null, before: null, after: null, camera: null /* a game sets its own camera: return true when it did */, has: {}, view: {}, blur: false, dof: null, sel: null, follow: null }; window.G = E;
  const prog = async (p, t) => { onProgress(p, t); await wait(TEST ? 0 : 16); }; await prog(4, 'Filling the harbour');
  const mob = matchMedia('(pointer:coarse)').matches, S = E.S = new Stage(canvas, { dpr: Q.has('dpr') ? +Q.get('dpr') : mob ? 1.8 : 1.6, shadow: TEST ? 2048 : mob ? 2560 : 4096 });
  await prog(8, 'Calling the shift'); const sim = E.sim = createSim({ seed, today: Q.get('test') ? 0 : Math.floor(Date.now() / 864e5) /* other town stories on another day */, talk: Q.get('talk') ? +Q.get('talk') : Q.get('test') ? 0 : 1 + Math.floor(Math.random() * 2e9) /* and at every visit */, day: +(Q.get('day') ?? 1), minute: +(Q.get('t') ?? 450), due: Q.get('due') ? { berth: Q.get('due').split('.')[0], kind: Q.get('due').split('.')[1] } : null }); if (Q.has('run')) sim.advance(+Q.get('run')); // ?run=600 lets it run for so many seconds first
  const rig = E.rig = new Rig(S.cam, canvas);
  for (const [k, [name, words, mod]] of parts.entries()) { await prog(12 + 76 * k / parts.length, words); const t = performance.now(); try { const v = mod.create(E); E.view[name] = v; if (v.group) S.scene.add(v.group); v.ms = Math.round(performance.now() - t); } catch (e) { console.error('view ' + name, e); } }
  await prog(90, 'Waking the crews'); const crowd = E.crowd = new Crowd(S.scene, sim.agents.MAX); new ResizeObserver(() => S.resize()).observe(canvas);
  // big standing geometry lives on the graphics card only: its copy in script memory is let go after the upload (over 200 MB). Whoever needs the numbers later sets geometry.userData.keep.
  // If the browser takes the graphics card away (long time in the background) there is nothing left to send again: the page opens anew.
  try { E.close = close(E); } catch (e) { console.error('close', e); } // looks down on a small piece of ground: draw only what is there (src/view/close.js)
  const drop = function () { this.array = GONE; }, GONE = new Float32Array(0), big = q => q.isBufferAttribute && !q.isInstancedBufferAttribute && q.usage == THREE.StaticDrawUsage && q.version == 0 && q.array.byteLength > 6e4;
  for (const k of ['port', 'hub', 'world']) E.view[k]?.group?.traverse(o => { const g = o.geometry; if (!o.isMesh || o.isInstancedMesh || !g || g.userData.keep || !g.attributes.position) return; if (!g.boundingSphere) g.computeBoundingSphere(); for (const q of [...Object.values(g.attributes), g.index]) if (q && big(q)) q.onUpload(drop); });
  // what is built later (floors, houses, shops) gives its copy back once it has been drawn: three.js listens for the end of a geometry from its first drawing on. One part of the picture every second
  const LATE = ['port', 'town', 'hub']; let lateN = 0, lateT = 0; E.slim = () => { E.view[LATE[lateN++ % LATE.length]]?.group?.traverse(o => { const g = o.geometry; if (!o.isMesh || o.isInstancedMesh || !g || g.isInstancedBufferGeometry || g.userData.keep || g.userData.slim || !g._listeners?.dispose?.length) return; g.userData.slim = 1; if (!g.boundingSphere) g.computeBoundingSphere(); for (const q of [...Object.values(g.attributes), g.index]) if (q && big(q)) q.array = GONE; }); };
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); E.lost = true; S.r.setAnimationLoop(null); }); canvas.addEventListener('webglcontextrestored', () => location.reload());
  let slow = 0, fast = 0; function adapt(dt) { if (dt > .024) { slow++; fast = 0; } else { fast++; slow = Math.max(0, slow - .5); } if (slow > 50 && S.q.dpr > 1) { S.q.dpr = Math.max(1, S.q.dpr - .2); slow = 0; S.resize(); } else if (slow > 90 && S.q.ao) { S.q.ao = false; slow = 0; } if (dt < .0125 && fast > 700 && S.q.dpr < Math.min(devicePixelRatio, 2)) { S.q.dpr += .15; fast = 0; S.resize(); } }
  // the simulation may use at most 14 ms of a frame: at high speed on a slow phone time runs a little slower, but the picture stays smooth
  function advance(dt) { if (E.paused) return; let r = Math.min(dt, .05) * E.speed; const want = r, t0 = performance.now(); while (r > 0) { const h = Math.min(r, .2); sim.advance(h); r -= h; if (!TEST && performance.now() - t0 > 14) break; } if (want > 0) E.rate += ((want - Math.max(0, r)) / want * E.speed - E.rate) * Math.min(1, dt * 2); }
  const rc = new THREE.Raycaster(), v2 = new THREE.Vector2(), v3 = new THREE.Vector3(); E.aim = (x, y) => (rc.setFromCamera(v2.set(x / innerWidth * 2 - 1, 1 - y / innerHeight * 2), S.cam), rc);
  E.ground = (x, y, h = 0) => { const r = E.aim(x, y).ray, k = (h - r.origin.y) / r.direction.y; return k > 0 ? { x: r.origin.x + r.direction.x * k, z: r.origin.z + r.direction.z * k } : null; };
  E.project = (x, y, z) => { v3.set(x, y, z).project(S.cam); return { x: (v3.x + 1) / 2 * innerWidth, y: (1 - v3.y) / 2 * innerHeight, front: v3.z < 1 }; };
  // what is under the finger: {kind: 'person'|'box'|'vehicle'|'crane'|'ship'|'parcel'|.., id}. People win over things
  E.pick = (x, y) => { E.aim(x, y); const p = rig.dist < 300 ? crowd.pick(rc) : -1; if (p >= 0) return { kind: 'person', id: p }; let b = null; for (const k in E.view) { const h = E.view[k].pick?.(rc); if (h && (!b || h.d < b.d)) b = h; } return b; };
  // where a thing is now, for the marker and for following: every view part may offer pos(sel) -> {x, y, z, w} or null
  E.posOf = s => { if (!s) return null; const a = sim.alpha; if (s.kind == 'person') { const i = s.id; return sim.agents.alive[i] ? { x: crowd.wx[i], y: crowd.wy[i], z: crowd.wz[i], w: .8 } : null; } if (s.kind == 'box') { const B = sim.boxes, i = s.id; if (!B.alive[i]) return null; const x = B.px[i] + (B.x[i] - B.px[i]) * a, y = B.py[i] + (B.y[i] - B.py[i]) * a, z = B.pz[i] + (B.z[i] - B.pz[i]) * a, f = sim.ships[B.frame[i]]; if (B.frame[i] < 0) return { x, y, z, w: 7 }; if (!f) return null; const c = Math.cos(f.ry), q = Math.sin(f.ry); return { x: f.x + x * c + z * q, y: f.y + y, z: f.z - x * q + z * c, w: 7 }; } if (s.kind == 'vehicle') { const v = sim.traffic.byId.get(s.id); return v ? { x: v.px + (v.x - v.px) * a, y: 0, z: v.pz + (v.z - v.pz) * a, w: 5, ry: v.ry } : null; } for (const k in E.view) { const p = E.view[k].pos?.(s); if (p) return p; } return null; };
  rig.onTap = (x, y) => E.onTap?.(E.pick(x, y), x, y); rig.onUser = () => { E.follow = null; E.onUser?.(); };
  let skyT = -1, fr = 0; E.relight = () => { skyT = -1; };
  E.frame = dt => { E.time += dt; fr++; U.uTime.value = E.time; E.before?.(dt); advance(dt); const a = E.paused ? 1 : sim.alpha;
    if ((skyT -= dt * Math.max(1, E.speed)) < 0 || !S.sunDir) { skyT = 1; const d = new Date(Date.UTC(2027, 4, 3 + sim.day)); S.setTime(E.light ?? sim.minute, 20 + Math.floor(sim.day / 7), sim.weather); }
    if (E.follow) { const p = E.posOf(E.follow); if (p) { rig.g.t.set(p.x, (p.y || 0) + 1, p.z); if (rig.k < 9) rig.k += dt * 3; } }
    if (!E.camera?.(dt)) rig.update(dt); for (const k in E.view) E.view[k].update?.(dt, a); crowd.update(sim, a, dt, S.cam); S.fitShadow(rig.t, rig.dist); E.close?.update(dt); if ((lateT -= dt) < 0) { lateT = 1; E.slim(); }
    S.focus.dist = rig.dist; S.focus.range = Math.max(14, rig.dist * .5); S.dof = E.blur ? E.dof ?? .8 : 0; E.after?.(dt); if (!E.noDraw) S.render(rig.dist < 90 || fr % (rig.dist < 350 ? 2 : 4) == 0); E.overlay?.(dt); };
  E.start = () => { let l = performance.now(); S.r.setAnimationLoop(n => { const dt = Math.max(0, Math.min(.1, (n - l) / 1000)); l = n; adapt(dt); E.frame(dt); }); };
  // o: {at: [x, y, z], d, yaw, pitch}. yaw 90 looks north from the sea, 270 looks south from the land
  E.look = (o, now) => { rig.fly(o, o.k); if (now) { Object.assign(rig, { yaw: rig.g.yaw, pitch: rig.g.pitch, dist: rig.g.dist }); rig.t.copy(rig.g.t); } };
  E.DEG = DEG; E.clamp = cl; return E;
}
