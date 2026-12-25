// MATERIALS OF THE PORT. Kit materials with a few additions: things that can be cut open (operations building, workshop, customs), paint on the ground that wears off, inside surfaces that carry the room's own light.
import * as THREE from 'three';
import { U, makeOpaque, makeGlass, m, PAT } from '../../kit.js'; import { WORKSHOP } from '../../shared/layout.js';
const f = v => v.toFixed(2), ign = 'fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))';
// height above which something is cut away. ops: uCut.y is that height; roofs of workshop and customs fade out above their wall height
const CUT = {
  ops: `{float ck=(vWP.y-uCut.y)*24.+.5;if(ck>${ign})discard;}`,
  shop: `if(vWP.y>7.4&&vWP.z<${f(WORKSHOP.z1 + 5)}&&uCut.z>${ign}*.98+.01)discard;`,
  office: `if(vWP.y>2.72&&uCut.w>${ign}*.98+.01)discard;`,
  customs: `if(vWP.y>5.4&&uCut.w>${ign}*.98+.01)discard;`, none: '' };
const SECTION = c => `if(!gl_FrontFacing${c == 'ops' ? '&&uCut.y<90.' : ''}){diffuseColor.rgb=vec3(.045,.06,.075);kR=.9;}`;
const depth = {}; // shadows leave out the same parts
function depthMat(cut) { return depth[cut] ||= (() => { const d = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, side: THREE.DoubleSide }); d.onBeforeCompile = sh => { sh.uniforms.uCut = U.uCut; sh.vertexShader = 'varying vec3 vWP;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvWP=(modelMatrix*vec4(transformed,1.)).xyz;'); sh.fragmentShader = 'varying vec3 vWP;uniform vec4 uCut;\n' + sh.fragmentShader.replace('#include <clipping_planes_fragment>', '#include <clipping_planes_fragment>\n' + CUT[cut]); }; d.customProgramCacheKey = () => 'portdepth' + cut; return d; })(); }
const INSIDE = `{float up=.6+.4*clamp(vON.y,0.,1.);totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.94,.84)*up*mix(.1,.52,uNight);}`;
const made = {};
// cut: 'ops' | 'shop' | 'customs' | 'none'; inside: carries its own lamp light; glass
export function mat(cut = 'none', { inside = false, glass = false } = {}) { const k = cut + inside + glass; return made[k] ||= glass ? makeGlass({ key: 'port' + k, frag: CUT[cut] }) : makeOpaque({ key: 'port' + k, outdoor: !inside, params: cut == 'none' ? {} : { side: THREE.DoubleSide }, frag: cut == 'none' ? '' : CUT[cut] + SECTION(cut), emis: inside ? INSIDE : '' }); }
// puts a Builder's result into the scene
export function add(group, B, cut = 'none', o = {}) { const r = B.build(), out = []; for (const [g, glass] of [[r.opaque, false], [r.glass, true]]) { if (!g) continue; const q = new THREE.Mesh(g, mat(cut, { ...o, glass })); q.castShadow = !glass && !o.noShadow; q.receiveShadow = !glass; q.matrixAutoUpdate = false; if (cut != 'none' && q.castShadow) q.customDepthMaterial = depthMat(cut); if (glass) q.renderOrder = 4; group.add(q); out.push(q); } return out; }
export function cutSigns(signs, cut) { const mt = signs.material(), old = mt.onBeforeCompile; mt.onBeforeCompile = sh => { old(sh); sh.uniforms.uCut = U.uCut; sh.fragmentShader = sh.fragmentShader.replace('varying vec3 vWP;', 'varying vec3 vWP;uniform vec4 uCut;').replace('#include <color_fragment>', '#include <color_fragment>\n' + CUT[cut]); }; mt.customProgramCacheKey = () => 'portsigns' + cut; const q = new THREE.Mesh(signs.geometry(), mt); q.renderOrder = 5; q.matrixAutoUpdate = false; return q; }
// ---- colours used everywhere
export const C = {
  white: m('#f3f2ec', { r: .55 }), offwhite: m('#e6e4db', { r: .7 }), concrete: m('#b9b6ab', { r: .9, p: PAT.concrete }), dark: m('#3a3f47', { r: .6 }), black: m('#1d2025', { r: .7 }), steel: m('#a9b0b6', { r: .38, m: .75 }), galv: m('#b7bdc0', { r: .5, m: .55 }), rust: m('#8a4f33', { r: .9 }),
  yellow: m('#f4bd1d', { r: .5 }), orange: m('#ef7423', { r: .5 }), red: m('#d23a2c', { r: .5 }), blue: m('#1f5f8f', { r: .5 }), navy: m('#1e3a54', { r: .5 }), teal: m('#1f8a86', { r: .5 }), green: m('#3f9a5b', { r: .6 }), hedge: m('#4f7f3a', { r: .95, p: PAT.leaves }),
  wood: m('#b58a5a', { r: .7, p: PAT.wood }), rubber: m('#22252a', { r: .95 }), glass: m('#9fc4d0', { r: .06, g: 1, a: .3 }), dglass: m('#20303a', { r: .08, m: .3 }), lamp: m('#fff3d6', { r: .5, e: 5 }), lampcool: m('#eaf4ff', { r: .5, e: 4 }), brick: m('#a5563f', { r: .9, p: PAT.brick }), roof: m('#7d8790', { r: .7 }) };
export { m, PAT, U };
