// LAMP LIGHT INSIDE BUILDINGS. One small map seen from above (.25 m a point) covers the whole first street; whoever opens a floor writes its lamps into it, any number of them.
// Materials that stand inside add GLSL_LAMPS / LAMP_EMIS and the uniforms LAMPS (goods and people may do the same). A point in front of a surface is read, so sides that face a lamp are brighter.
import * as THREE from 'three';
import { AREA as A0 } from '../../../shared/townplan.js'; const AREA = { ...A0, x0: 284, x1: 706 }; // with blocks C and D and the hotel
const C = .25, W = Math.ceil((AREA.x1 - AREA.x0) / C), H = Math.ceil((AREA.z1 - AREA.z0) / C), D = new Uint8Array(W * H * 4), T = new THREE.DataTexture(D, W, H); T.magFilter = T.minFilter = THREE.LinearFilter;
export const LAMPS = { tLamps: { value: T }, uLampBox: { value: new THREE.Vector4(AREA.x0, AREA.z0, 1 / (W * C), 1 / (H * C)) }, uLampDay: { value: .5 } };
export const GLSL_LAMPS = `uniform sampler2D tLamps;uniform vec4 uLampBox;uniform float uLampDay;
vec3 lampLight(vec3 P,vec3 N,float night){vec2 u=(P.xz+N.xz*.5-uLampBox.xy)*uLampBox.zw;if(u.x<0.||u.y<0.||u.x>1.||u.y>1.)return vec3(0.);vec3 l=texture2D(tLamps,u).rgb;return l*l*3.2*(.66+.34*N.y)*mix(uLampDay,.6,night);}
`;
export const LAMP_EMIS = 'totalEmissiveRadiance+=diffuseColor.rgb*(1.-vPbr.y*.55)*lampLight(vWP,vON,uNight);';
// box = [x0, z0, x1, z1] of the building; rooms = [{x0, z0, x1, z1}] stop light at walls; lamps = [{x, z, r: reach in m, c: '#colour', i: strength, on}]
const col = new THREE.Color();
export function lampMap(...a) { for (const _ of lampSteps(...a)); }
// the same in portions: rests after every few thousand points
export function* lampSteps(box, rooms, lamps) { let n = 0;
  const x0 = Math.floor((box[0] - AREA.x0) / C), z0 = Math.floor((box[1] - AREA.z0) / C), w = Math.ceil((box[2] - box[0]) / C), h = Math.ceil((box[3] - box[1]) / C), F = new Float32Array(w * h * 3);
  for (const l of lamps) { if (l.on === false || l.i <= 0) continue; const room = l.room === null ? null : rooms.find(r => l.x >= r.x0 && l.x <= r.x1 && l.z >= r.z0 && l.z <= r.z1), R = l.r * 2.6; const cr = col.set(l.c).r, cg = col.g, cb = col.b;
    const a0 = Math.max(room?.x0 ?? box[0], l.x - R), a1 = Math.min(room?.x1 ?? box[2], l.x + R), b0 = Math.max(room?.z0 ?? box[1], l.z - R), b1 = Math.min(room?.z1 ?? box[3], l.z + R);
    for (let j = Math.max(0, Math.floor((b0 - box[1]) / C)); j < Math.min(h, Math.ceil((b1 - box[1]) / C)); j++) for (let i = Math.max(0, Math.floor((a0 - box[0]) / C)); i < Math.min(w, Math.ceil((a1 - box[0]) / C)); i++) {
      const dx = box[0] + (i + .5) * C - l.x, dz = box[1] + (j + .5) * C - l.z, q = (dx * dx + dz * dz) / (l.r * l.r), e = Math.max(0, 1 - q / 6.76), f = l.i * e * e / Math.pow(1 + q, 1.2), o = (j * w + i) * 3; F[o] += cr * f; F[o + 1] += cg * f; F[o + 2] += cb * f; n++; } if (n > 9000) { n = 0; yield; } }
  for (let j = 0; j < h; j++) { if (j % 40 == 39) yield; for (let i = 0; i < w; i++) { const X = x0 + i, Z = z0 + j; if (X < 0 || Z < 0 || X >= W || Z >= H) continue; const o = (Z * W + X) * 4, q = (j * w + i) * 3; for (let k = 0; k < 3; k++) D[o + k] = Math.min(255, Math.sqrt(F[q + k] / 3.2) * 255); D[o + 3] = 255; } }
  T.needsUpdate = true; }
export const lampsOff = box => lampMap(box, [], []);
