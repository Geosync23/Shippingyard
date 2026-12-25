// THE CROWD. Three instanced draw calls (near / far / tiny detail) sharing one vertex rig. Joint angles are computed on the CPU per visible agent (cheap, blendable, no foot skating) and posed in the vertex shader.
import * as THREE from 'three';
import { personNear, personFar, personTiny, BIT } from './people/geo.js';
import { personMaterials } from './people/shader.js';
import { POSE } from './sim/people.js';
import { lookOf, rnd, LOOK } from './people/clothes.js'; import { G } from './people/bits.js'; import { target, strideOf, T, TOOL, NJ } from './people/poses.js';
export { lookOf, strideOf };
const PI = Math.PI;
export const POSES = [...Object.keys(POSE), 'run'];
const I16 = 32767 / PI;
class Layer { constructor(geo, mats, max) { this.g = geo; this.max = max; this.attrs = []; const F = (n, k) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(max * k), k); a.setUsage(THREE.DynamicDrawUsage); geo.setAttribute(n, a); this.attrs.push(a); return a.array; };
    this.pos = F('iPos', 4); this.misc = F('iMisc', 4); this.c1 = F('iC1', 4); this.c2 = F('iC2', 4); this.c3 = F('iC3', 4);
    const ib = this.ib = new THREE.InstancedInterleavedBuffer(new Int16Array(max * NJ), NJ, 1); ib.setUsage(THREE.DynamicDrawUsage); this.j = ib.array; for (let k = 0; k < 4; k++) geo.setAttribute('iJ' + k, new THREE.InterleavedBufferAttribute(ib, 4, k * 4, true));
    geo.instanceCount = 0; const m = this.mesh = new THREE.Mesh(geo, mats.mat); m.customDepthMaterial = mats.depth; m.frustumCulled = false; m.castShadow = m.receiveShadow = true; this.n = 0; }
  flush() { this.g.instanceCount = this.n; this.mesh.visible = this.n > 0; if (!this.n) return; for (const a of this.attrs) { a.clearUpdateRanges(); a.addUpdateRange(0, this.n * a.itemSize); a.needsUpdate = true; } this.ib.clearUpdateRanges(); this.ib.addUpdateRange(0, this.n * NJ); this.ib.needsUpdate = true; } }
const seatHash = new Set(), sk = (x, z) => Math.round(x * 2) + ',' + Math.round(z * 2);
// whoever builds seats announces them here, so that eating, typing and reading are done sitting down
export function addSeats(list) { for (const s of list) for (const dx of [-.25, .25]) for (const dz of [-.25, .25]) seatHash.add(sk(s.x + dx, s.z + dz)); }
export class Crowd {
  constructor(scene, max = 3200) { const mats = this.mats = personMaterials(); this.max = max; this.near = new Layer(personNear(), mats, Math.min(max, 420)); this.far = new Layer(personFar(), mats, max); this.tiny = new Layer(personTiny(), mats, max); this.group = new THREE.Group(); this.group.name = 'crowd'; this.group.add(this.near.mesh, this.far.mesh, this.tiny.mesh); this.frame = 0; scene.add(this.group);
    this.joints = new Float32Array(max * NJ); this.phase = new Float32Array(max); this.age = new Float32Array(max); this.last = new Int8Array(max).fill(-1); this.lx = new Float32Array(max); this.lz = new Float32Array(max); this.key = new Float64Array(max).fill(-1); this.look = new Float64Array(max * LOOK); this.bare = new Int32Array(max); /* gear bits somebody has taken off: whoever knows (sim: people.off_) */ this.sit = new Float32Array(max); this.bed = new Uint8Array(max); this.tp = new Float32Array(max); this.th = new Float32Array(max);
    this.wx = new Float32Array(max); this.wy = new Float32Array(max); this.wz = new Float32Array(max); this.wr = new Float32Array(max); this.drawn = new Uint32Array(max); this.nDrawn = 0; this.t = 0; this.vp = new THREE.Matrix4(); this.pl = new Float32Array(24); this.nearPx = 100; this.farPx = 42; this.stats = { near: 0, far: 0 }; }
  // colour the crowd by any quantity: fn(agentIndex) → 0xRRGGBB, or -1 to dim. null restores clothes. Sampled 5x a second.
  setLens(fn) { this.lens = fn || null; this.lensAge = 1; }
  _names(sim) { if (this._ps === sim.POSE) return this._nm; this._ps = sim.POSE; const p = sim.POSE; return this._nm = !p ? POSES : Array.isArray(p) ? p.slice() : (() => { const o = []; for (const k in p) if (typeof p[k] == 'number') o[p[k]] = k; else o[+k] = p[k]; return o; })(); }
  update(sim, alpha, dt, camera) { const A = sim.agents, N = Math.min(A.n, this.max), names = this._names(sim), nr = this.near, fr = this.far, ty = this.tiny, farPx = this.farPx, frame = ++this.frame, J = this.joints; dt = Math.min(.1, dt); this.t += dt; const t = this.t; nr.n = fr.n = ty.n = 0; this.nDrawn = 0;
    const lens = this.lens; let lensNow = false; if (lens) { this.lensCol ||= new Int32Array(this.max).fill(-2); this.lensAge += dt; if (this.lensAge > .2) { this.lensAge = 0; lensNow = true; } }
    // ships that carry people: poses between two ticks
    const poses = sim.ships.map(q => { if (!q) return null; let d = q.ry - q.pry; d -= Math.round(d / (2 * PI)) * 2 * PI; const h = q.pry + d * alpha; return { x: q.px + (q.x - q.px) * alpha, y: q.py + (q.y - q.py) * alpha, z: q.pz + (q.z - q.pz) * alpha, h, c: Math.cos(h), s: Math.sin(h) }; });
    camera.updateMatrixWorld(); const e = this.vp.multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse).elements, P = this.pl; for (let i = 0; i < 6; i++) { const r = i >> 1, sg = i & 1 ? -1 : 1; let a = e[3] + sg * e[r], b = e[7] + sg * e[4 + r], c = e[11] + sg * e[8 + r], d = e[15] + sg * e[12 + r]; const l = Math.hypot(a, b, c) || 1; P[i * 4] = a / l; P[i * 4 + 1] = b / l; P[i * 4 + 2] = c / l; P[i * 4 + 3] = d / l; }
    const cx = camera.matrixWorld.elements[12], cy = camera.matrixWorld.elements[13], cz = camera.matrixWorld.elements[14], persp = camera.isPerspectiveCamera, ky = camera.projectionMatrix.elements[5] * 450 * 1.75; // px height of a person on a 900px view at 1m
    const rain = sim.time?.weather && /rain/.test(sim.time.weather.kind) && sim.time.weather.amount > .15, minK = this.nearPx;
    for (let i = 0; i < N; i++) { if (A.alive[i] != 1) { this.last[i] = -1; this.key[i] = -1; continue; }
      const tr = A.frame[i];
      const dx = A.x[i] - A.px[i], dz = A.z[i] - A.pz[i], jump = dx * dx + dz * dz > 9, k = jump ? 1 : alpha; let x = A.px[i] + dx * k, y = A.py[i] + (A.y[i] - A.py[i]) * k, z = A.pz[i] + dz * k; let dr = A.ry[i] - A.pry[i]; dr -= Math.round(dr / (2 * PI)) * 2 * PI; let ry = A.pry[i] + dr * k; const lx = x, lz = z, ly = y, kind = null;
      if (tr >= 0) { const q = poses[tr]; if (!q) continue; x = q.x + lx * q.c + lz * q.s; z = q.z - lx * q.s + lz * q.c; y = q.y + ly; ry += q.h; }
      this.wx[i] = x; this.wy[i] = y; this.wz[i] = z; this.wr[i] = ry; if (this.skip && this.skip(i, x, z)) continue; // a game may keep the view clear
      // cull
      let vis = true; for (let p = 0; p < 24; p += 4) if (P[p] * x + P[p + 1] * (y + .9) + P[p + 2] * z + P[p + 3] < -4) { vis = false; break; }
      const ddx = lx - this.lx[i], ddz = lz - this.lz[i], mv = Math.sqrt(ddx * ddx + ddz * ddz); this.lx[i] = lx; this.lz[i] = lz; if (!vis) { this.last[i] = -1; continue; }
      // look (only when it changes)
      const lo = i * LOOK, LK = this.look, bare = A.bare ? A.bare[i] : 0, key = A.look[i] * 65536 + A.acc[i] + A.role[i] / 64 + bare * 7.3e12; if (key !== this.key[i]) { this.key[i] = key; lookOf(A.look[i], A.acc[i], A.role[i], LK, lo, bare); if (mv > 1) this.phase[i] = rnd(A.look[i] | 0, 40); }
      const s = LK[lo], g = LK[lo + 1], pi = A.pose[i], v = Math.min(5, A.speed ? A.speed[i] : mv / Math.max(dt, .001)); let pose = names[pi] || 'stand'; if (pose == 'walk' && v > 2.5) pose = 'run'; if (mv < 1.2) this.phase[i] = (this.phase[i] + mv / strideOf(v, s)) % 1;
      const fresh = this.last[i] < 0; if (pi !== this.last[i]) { this.last[i] = pi; this.age[i] = fresh ? 9 : 0; this._seat(i, pose, kind, lx, lz, ly); } else this.age[i] += dt;
      const S = this.sit[i] > 0 && pose != 'walk' && pose != 'run' && pose != 'stand' && pose != 'lean', hold = A.hold ? A.hold[i] : 0, size = A.size ? A.size[i] : .4, bed = this.bed[i] && pose == 'sleep', q = (A.look[i] % 997) / 997; let bits = LK[lo + 8]; if (pose == 'phone') bits |= BIT.phone; else if (pose == 'read') bits |= BIT.book; else if (pose == 'eat' && !(bits & BIT.cup)) bits |= BIT.food; if (bed) { bits |= BIT.blanket; bits &= ~(1 | 2 | 4 | 8 | 32 | 64 | 128 | 2048 | 4096 | BIT.beanie); } if (S && tr >= 0) bits &= ~(1 | 2 | 4 | 8 | 2048 | BIT.beanie); if (pose == 'eat' || pose == 'type' || pose == 'play' || pose == 'read') { if (pose != 'eat') bits &= ~128; bits &= ~4096; }
      if (bits & BIT.umbrella && rain) bits = bits & ~BIT.umbrella | BIT.umbrellaOpen;
      // LOD by pixel height
      const d = Math.sqrt((x - cx) ** 2 + (y - cy) ** 2 + (z - cz) ** 2), px = persp ? ky / Math.max(.1, d) : ky, Y = px > minK && nr.n < nr.max ? nr : px > farPx ? fr : ty, n = Y.n++, o = n * 4;
      const jo = i * NJ, age = this.age[i]; // far-off people who are not walking refresh their pose every 8th frame
      if (Y !== ty || age < .6 || pose == 'walk' || pose == 'run' || !(i + frame & 7)) { target(pose, S, this.sit[i], this.phase[i], v, t, q, s, bits, bed, age, hold, size); if (hold) { this.tp[i] += (TOOL.pitch - this.tp[i]) * (age > .55 ? .5 : .25); this.th[i] = TOOL.h; } const ar = this.arms && this.arms.get(i); if (ar) for (let m = 0; m < 4; m++) if (ar[m] != null) T[4 + m] = ar[m]; /* a game moves the arms */ const kk = age > .55 ? 1 : 1 - Math.exp(-dt * (7 + 60 * age * age)); if (kk >= 1) for (let m = 0; m < NJ; m++) J[jo + m] = T[m]; else for (let m = 0; m < NJ; m++) J[jo + m] += (T[m] - J[jo + m]) * kk; }
      let ox = x, oz = z, oy = y; if (S) { ox -= Math.sin(ry) * .1; oz -= Math.cos(ry) * .1; } if (bed) { oy = y + .11 * g; }
      Y.pos[o] = ox; Y.pos[o + 1] = oy; Y.pos[o + 2] = oz; Y.pos[o + 3] = ry; const mi = Y.misc; mi[o] = s; mi[o + 1] = g; const tl = pose == 'walk' || pose == 'run' ? 1 : 0; mi[o + 2] = tl ? Math.min(1, age * 4 + (fresh ? 1 : 0)) : Math.max(0, 1 - age * 4); mi[o + 3] = S ? .35 : 0; if (hold) { mi[o + 2] = this.tp[i]; mi[o + 3] = this.th[i]; }
      const c1 = Y.c1, c2 = Y.c2; c1[o] = LK[lo + 2]; c1[o + 1] = LK[lo + 3]; c1[o + 2] = LK[lo + 4]; c1[o + 3] = LK[lo + 5]; c2[o] = LK[lo + 6]; c2[o + 1] = LK[lo + 7]; c2[o + 2] = bits; c2[o + 3] = LK[lo + 9] + (pose == 'sleep' ? .5 : 0); const c3 = Y.c3; c3[o] = LK[lo + 10]; c3[o + 1] = LK[lo + 11]; c3[o + 2] = LK[lo + 12]; c3[o + 3] = hold + Math.min(.49, size * .25);
      if (lens) { const LC = this.lensCol; if (lensNow || fresh || LC[i] === -2) LC[i] = lens(i); c1[o] = LC[i] < 0 ? 0x565b63 : LC[i]; c2[o + 3] = -1; }
      const jj = Y.j, jn = n * NJ; for (let m = 0; m < NJ; m++) jj[jn + m] = J[jo + m] * I16; this.drawn[this.nDrawn++] = i; }
    this.stats.near = nr.n; this.stats.far = fr.n; this.stats.tiny = ty.n; nr.flush(); fr.flush(); ty.flush(); }
  // is this agent on something to sit on? decides whether reading/typing/eating is done seated, and how high the seat is
  _seat(i, pose, kind, x, z, y) { this.bed[i] = 0; if (pose == 'walk' || pose == 'stand' || pose == 'lean' || pose == 'run' || pose == 'cycle' || pose == 'lookup') { this.sit[i] = 0; return; }
    this.sit[i] = pose == 'sit' || pose == 'drive' || pose == 'sleep' || pose == 'play' ? .45 :  WORKING.has(pose) ? 0 : this.simSit?.(i) ? .45 : seatHash.has(sk(x, z)) ? .45 : 0; }
  // the middle between the hands of somebody who carries: whoever draws the thing puts it there (bottom of the thing = y - .1)
  hand(i, out = {}) { const p = POSES[this.last[i]] || '', k = .42, r = this.wr[i]; out.x = this.wx[i] + Math.sin(r) * k; out.z = this.wz[i] + Math.cos(r) * k; let h = 1.05; if (p == 'lift') { let e = Math.min(1, this.age[i] / 1.15); e = e * e * (3 - 2 * e); h = .32 + .73 * e; } else if (p == 'reach') h = 1.8; else if (p == 'hook') h = 1.5; else if (p == 'crouch') h = .55; out.y = this.wy[i] + h; out.ry = r; return out; }
  worldPos(i, out = new THREE.Vector3()) { return out.set(this.wx[i], this.wy[i], this.wz[i]); }
  // nearest agent whose capsule the ray passes; forgiving radius that grows with distance so thumbs work
  pick(raycaster) { const o = raycaster.ray.origin, d = raycaster.ray.direction; let best = -1, bs = 1e9; for (let k = 0; k < this.nDrawn; k++) { const i = this.drawn[k], h = this.sit[i] > 0 ? .65 : .9, rx = this.wx[i] - o.x, rz = this.wz[i] - o.z, ry = this.wy[i] - o.y; const den = 1 - d.y * d.y; let t; // closest approach between ray and vertical segment
        if (den > 1e-5) { t = (rx * d.x + rz * d.z) / den; const yh = o.y + d.y * t - this.wy[i]; const yc = Math.max(.1, Math.min(h * 1.8, yh)); t = rx * d.x + rz * d.z + (ry + yc) * d.y; const ex = o.x + d.x * t - this.wx[i], ez = o.z + d.z * t - this.wz[i], ey = o.y + d.y * t - this.wy[i] - yc; const r = .28 + t * .006, dd = Math.sqrt(ex * ex + ez * ez + ey * ey); if (t > 0 && dd < r) { const sc = t + dd / r * 2; if (sc < bs) { bs = sc; best = i; } } } }
    return best; }
}
const WORKING = new Set('carry push pull lift scan wave reach twist crouch point climb sweep signal heave hook kneel'.split(' '));
let prevMats = null, prevGeo = null;
// one posed person for an inspector portrait: {look, acc, role, pose:'name', t}. returns Mesh with .pose(name, t) to re-pose
export function personPreview(a = {}) { prevMats ||= personMaterials(); prevGeo ||= personNear(); const g = new THREE.InstancedBufferGeometry(); for (const k of ['position', 'normal', 'aP']) g.setAttribute(k, prevGeo.attributes[k]); g.setIndex(prevGeo.index); const L1 = new Layer(g, prevMats, 1); L1.mesh.castShadow = true; const lk = new Float64Array(LOOK), hold = a.hold | 0, size = a.size ?? .4; lookOf(a.look >>> 0, a.acc | 0, a.role | 0, lk, 0, a.bare | 0);
  L1.mesh.pose = (name = 'stand', t = 0) => { const S = name == 'sit' || name == 'drive' || !!a.seated; let bits = lk[8]; if (name == 'phone') bits |= BIT.phone; if (name == 'read') bits |= BIT.book; target(name, S, .45, (t * .9) % 1, name == 'walk' || a.moving ? 1.3 : name == 'climb' ? .6 : 0, t, a.q ?? .5, lk[0], bits, false, a.age ?? (t % 2.4), hold, size); for (let m = 0; m < NJ; m++) L1.j[m] = T[m] * I16; L1.pos.set([0, 0, 0, 0]); L1.misc.set(hold ? [lk[0], lk[1], TOOL.pitch, TOOL.h] : [lk[0], lk[1], name == 'walk' ? 1 : 0, 0]); L1.c3.set([lk[10], lk[11], lk[12], hold + Math.min(.49, size * .25)]); L1.c1.set([lk[2], lk[3], lk[4], lk[5]]); L1.c2.set([lk[6], lk[7], bits, lk[9]]); L1.n = 1; L1.flush(); return L1.mesh; }; L1.mesh.userData.height = lk[0] * 1.72; return L1.mesh.pose(a.pose || 'stand', a.t || 0); }
