// THE FLEET: instance buffers per model and level of detail. Level 3 within arm's reach (a few at most), 0 near, 1 middle, 2 far. The middle mesh also throws the shadow of the near ones, so a near vehicle costs its detail only once.
import * as THREE from 'three';
import { VB, vehicleMaterials, STRIDE, BIT } from './vehicles_kit.js'; import { atlas } from './vehicles_art.js';
const NAMES = ['iA', 'iB', 'iC', 'iD', 'iE'], cache = new Map();
export const mats = () => vehicleMaterials(atlas());
export function build(key, make, L) { const k = key + '/' + L; let g = cache.get(k); if (!g) { atlas(); const b = new VB(L == 3 ? 0 : L, L == 3), meta = make(b) || {}; g = { ...b.done(), meta }; cache.set(k, g); } return g; }
export const pack = h => typeof h == 'string' ? parseInt(h.slice(1), 16) : h;
// meshes (body, glass) that read their instances from one interleaved buffer
export function meshes(src, ib, L) { const M = mats(), out = []; for (const k of ['o', 'g']) if (src[k]) { const g = new THREE.InstancedBufferGeometry(); for (const a in src[k].attributes) g.setAttribute(a, src[k].attributes[a]); g.setIndex(src[k].index); bind(g, ib); g.instanceCount = 1; const me = new THREE.Mesh(g, k == 'o' ? M.mat : M.glass); me.customDepthMaterial = M.depth; me.frustumCulled = false; me.receiveShadow = k == 'o'; me.castShadow = k == 'o' && L != 0 && L != 3; if (k == 'g') me.renderOrder = 3; out.push(me); } return out; }
const bind = (g, ib) => NAMES.forEach((n, i) => g.setAttribute(n, new THREE.InterleavedBufferAttribute(ib, 4, i * 4)));
class Layer {
  constructor(fleet, src, L) { this.L = L; this.n = this.extra = 0; this.tris = src.tris; this.alloc(8); this.meshes = meshes(src, this.ib, L); for (const me of this.meshes) { const g = me.geometry; me.visible = false; me.onBeforeRender = () => { g.instanceCount = this.n; }; me.onBeforeShadow = () => { g.instanceCount = this.n + this.extra; }; fleet.group.add(me); } }
  alloc(c) { const old = this.data; this.cap = c; this.data = new Float32Array(c * STRIDE); if (old) this.data.set(old); this.ib = new THREE.InstancedInterleavedBuffer(this.data, STRIDE, 1); this.ib.setUsage(THREE.DynamicDrawUsage); }
  add(src) { const k = this.n + this.extra; if (k >= this.cap) { this.alloc(this.cap * 2); for (const me of this.meshes) { bind(me.geometry, this.ib); me.geometry._maxInstanceCount = undefined; } } this.data.set(src, k * STRIDE); }
  flush() { const t = this.n + this.extra; for (const me of this.meshes) { me.visible = t > 0; if (this.L == 1 || this.L == 2) me.castShadow = me.receiveShadow && this.lit; /* no shadow when none of them stands in the lit square */ } if (!t) return; this.ib.clearUpdateRanges(); this.ib.addUpdateRange(0, t * STRIDE); this.ib.needsUpdate = true; } }
export class Fleet { // defs: key -> {make, far: key whose far version is used at level 2}
  constructor(defs) { this.defs = defs; this.group = new THREE.Group(); this.layers = {}; this.late = []; this.built = 0; this.stats = [0, 0, 0, 0]; }
  // at most one detailed model is built per frame; until then the next coarser one stands in
  layer(key, L) { if (L == 2) key = this.defs[key].far || key; const k = key + '/' + L; let l = this.layers[k]; if (!l) { if (L != 2 && this.built > 0) return null; if (L != 2) this.built++; l = this.layers[k] = new Layer(this, build(key, this.defs[key].make, L), L); } return l; }
  begin() { this.built = 0; this.late.length = 0; for (const k in this.layers) { const l = this.layers[k]; l.n = l.extra = 0; l.lit = false; } this.stats.fill(0); }
  put(key, L, A, lit = true) { let l = this.layer(key, L); while (!l) l = this.layer(key, L = L == 3 ? 0 : L + 1); l.add(A); l.n++; if (lit) l.lit = true; this.stats[L]++; if (L == 0 || L == 3) this.late.push(key, l, l.n - 1); }
  // near ones come last into the middle layer, behind the visible ones: there they only throw shadows
  end() { const Q = this.late; for (let i = 0; i < Q.length; i += 3) { const s = Q[i + 1], k = Q[i + 2], l = this.layer(Q[i], 1) || this.layer(Q[i], 2); l.add(s.data.subarray(k * STRIDE, (k + 1) * STRIDE)); l.extra++; l.lit = true; } for (const k in this.layers) this.layers[k].flush(); }
  tris() { let t = 0; for (const k in this.layers) { const l = this.layers[k]; t += l.tris * (l.n + (l.L == 1 || l.L == 2 ? l.n + l.extra : 0)); } return Math.round(t); }
  warm(keys, levels = [2, 1]) { for (const k of keys) for (const L of levels) { this.built = 0; this.layer(k, L); } } }
