// THE WAVES: one function for the picture (GLSL) and the simulation (JS). Gerstner waves with fixed length and direction (else they would jump when the wind turns);
// the wind only decides how strong each one is. Long swell comes from the open sea and is stopped by the breakwater, short chop runs everywhere. No storms.
import { depth, shore, MOLES, OLD } from './worldplan.js'; import { WATER } from './layout.js';
const cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, sm = (a, b, v) => { v = cl((v - a) / (b - a)); return v * v * (3 - 2 * v); };
// length m, heading they run to (like ry), share of the height, swell?
export const WAVES = [[96, 1.95, .62, 1], [57, 1.5, .38, 1], [31, .75, .34, 0], [21, 2.75, .27, 0], [15.5, -.55, .23, 0], [11, 1.65, .17, 0], [8.3, -2.1, .14, 0]].map(([L, dir, a, swell]) => { const k = 2 * Math.PI / L; return { L, k, dir, dx: Math.cos(dir), dz: -Math.sin(dir), w: Math.sqrt(9.81 * k) * .82, a, swell }; });
export const NW = WAVES.length, STEEP = .72; // STEEP: how far the water also moves to and fro (peaked crests)
// heights in metres for the weather of the moment -> out[NW]
export function amps(w, out = new Float32Array(NW)) { const v = Math.min(11, w?.wind ?? 4), d = w?.dir ?? 1; WAVES.forEach((q, i) => { out[i] = q.swell ? q.a * (.26 + .034 * v) : q.a * (.14 + .085 * v) * (.3 + .7 * Math.max(0, Math.cos(q.dir - d))); }); return out; }
// how much swell and chop arrive at a place, without looking at the depth. The gap lets a little swell in
export const swellAt = (x, z) => Math.min(1, sm(770, 1010, z) + .3 * Math.exp(-(((x + 300) / 190) ** 2)) * sm(280, 800, z) + .05);
export const chopAt = (x, z) => .5 + .5 * sm(740, 980, z) - .32 * sm(330, 390, x) * (1 - sm(632, 690, x)) * (1 - sm(64, 104, z));
// ---- map of the sea bed: distance to the nearest edge and depth, once, 10 m apart. Same numbers go to the shader as a texture
export const MAP = { x0: -1900, z0: -160, cell: 10, w: 380, h: 190, d: null, dep: null };
const seg = (x, z, P, w) => { let m = 1e9; for (let i = 0; i < P.length - 1; i++) { const [a, b] = P[i], [c, e] = P[i + 1], dx = c - a, dz = e - b, k = cl(((x - a) * dx + (z - b) * dz) / (dx * dx + dz * dz)); m = Math.min(m, Math.hypot(a + dx * k - x, b + dz * k - z)); } return m - w; };
export function seaMap() { if (MAP.d) return MAP; const { x0, z0, cell, w, h } = MAP, D = MAP.d = new Float32Array(w * h), P = MAP.dep = new Float32Array(w * h), S = 4, big = new Map(), far = (i, j) => { const k = i + j * 1000; if (!big.has(k)) big.set(k, shore(x0 + i * S * cell, z0 + j * S * cell).d); return big.get(k); };
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const n = j * w + i, x = x0 + i * cell, z = z0 + j * cell, a = i / S | 0, b = j / S | 0, u = i / S - a, v = j / S - b, c = (far(a, b) * (1 - u) + far(a + 1, b) * u) * (1 - v) + (far(a, b + 1) * (1 - u) + far(a + 1, b + 1) * u) * v; let d = c; if (Math.abs(c) < 90) d = shore(x, z).d; d = -d; P[n] = d < -12 ? 0 : d > 150 ? 13 + Math.min(7, (d - 150) * .02) : depth(x, z);
    for (const m of MOLES) d = Math.min(d, seg(x, z, m.pts, m.base / 2 + .5)); d = Math.min(d, seg(x, z, OLD.mole.pts, OLD.mole.w / 2)); D[n] = d; } return MAP; }
const bi = (A, x, z) => { const { x0, z0, cell, w, h } = MAP, u = cl((x - x0) / cell, 0, w - 1.001), v = cl((z - z0) / cell, 0, h - 1.001), i = u | 0, j = v | 0, a = u - i, b = v - j, n = j * w + i; return (A[n] * (1 - a) + A[n + 1] * a) * (1 - b) + (A[n + w] * (1 - a) + A[n + w + 1] * a) * b; };
export const shoal = (x, z) => { seaMap(); return sm(.2, 4.5, bi(MAP.dep, x, z)); };
export const bed = (x, z) => { seaMap(); return bi(MAP.dep, x, z); };
// ---- height of the water above WATER at (x, z). A: amps(), t: the harbour's wave clock. `quick` leaves out the sideways motion (good enough for a hull)
export function wave(x, z, t, A, quick) { const s = swellAt(x, z) * shoal(x, z), c = chopAt(x, z) * shoal(x, z); let X = x, Z = z, y = 0; for (let n = quick ? 1 : 4; n--;) { let ox = 0, oz = 0; y = 0; for (let i = 0; i < NW; i++) { const q = WAVES[i], a = A[i] * (q.swell ? s : c), f = q.k * (q.dx * X + q.dz * Z) - q.w * t; y += a * Math.cos(f); if (!quick) { const h = -a * STEEP * Math.sin(f); ox += q.dx * h; oz += q.dz * h; } } if (n) { X = x - ox; Z = z - oz; } } return y; }
const F = v => { const s = v.toFixed(5); return s; };
export const GLSL_WAVES = `
#define NW ${NW}
const vec4 WV[NW]=vec4[NW](${WAVES.map(q => `vec4(${F(q.dx)},${F(q.dz)},${F(q.k)},${F(q.w)})`).join()});
const vec2 WS[NW]=vec2[NW](${WAVES.map(q => `vec2(${F(q.swell)},${F(q.L)})`).join()});
uniform float uAmp[NW];uniform float uWT;
float wsm(float a,float b,float v){v=clamp((v-a)/(b-a),0.,1.);return v*v*(3.-2.*v);}
float swellAt(vec2 p){float q=(p.x+300.)/190.;return min(1.,wsm(770.,1010.,p.y)+.3*exp(-q*q)*wsm(280.,800.,p.y)+.05);}
float chopAt(vec2 p){return .5+.5*wsm(740.,980.,p.y)-.32*wsm(330.,390.,p.x)*(1.-wsm(632.,690.,p.x))*(1.-wsm(64.,104.,p.y));}
// displacement of a surface point; cell: size of the mesh here, waves too short for it are left out
vec3 waveAt(vec2 p,float shoal,float cell){float s=swellAt(p)*shoal,c=chopAt(p)*shoal;vec3 o=vec3(0.);for(int i=0;i<NW;i++){float a=uAmp[i]*mix(c,s,WS[i].x)*smoothstep(2.2,5.,WS[i].y/cell);float f=WV[i].z*dot(WV[i].xy,p)-WV[i].w*uWT;o.y+=a*cos(f);float h=-a*${F(STEEP)}*sin(f);o.xz+=WV[i].xy*h;}return o;}
// slope (dy/dx, dy/dz) and height at an undisplaced point; px: size of a pixel on the water
vec3 waveSlope(vec2 p,float shoal,float px){float s=swellAt(p)*shoal,c=chopAt(p)*shoal;vec3 o=vec3(0.);for(int i=0;i<NW;i++){float a=uAmp[i]*mix(c,s,WS[i].x)*smoothstep(1.5,4.,WS[i].y/px);if(a<.0006)continue;float f=WV[i].z*dot(WV[i].xy,p)-WV[i].w*uWT;o.xy-=WV[i].xy*(a*WV[i].z*sin(f));o.z+=a*cos(f);}return o;}
`;
export { WATER };
