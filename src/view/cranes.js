// ALL CRANES IN THE PICTURE: quay cranes, mobile harbour crane, yard gantries, rail gantries. Shapes in cranes_geo.js; here they are placed from sim.cranes[] (docs/INTERFACES.md).
// Every moving part is one set of instances with a near and a far shape; ropes and festoon cables are ribbons that never get thinner than a pixel.
import * as THREE from 'three';
import { makeOpaque, makeGlass, Signs, U } from '../kit.js'; import { STS, RTG, RMG, MHC, boxH, seatAt } from '../shared/cranegeo.js'; import { BOX } from '../shared/shipplans.js';
import * as G from './cranes_geo.js'; import * as I from './cranes_inside.js'; import { craneSigns, craneScreen } from './cranes_signs.js';
const COL = { sts: ['#e2543b', '#1f8fae', '#f0b021', '#2f9d78', '#8a5aa8'], mhc: ['#e2543b'], rtg: ['#f08a24', '#f0b021', '#2f9fb5'], rmg: ['#3d6fc2', '#3d6fc2'] };
export const NAME = { Q1: 'Juno', Q2: 'Otto', Q3: 'Stella', Q4: 'Bruno', Q5: 'Magda', M1: 'Heron', G1: 'Castor', G2: 'Pollux' };
const lerp = (a, b, t) => a + (b - a) * t, cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), NEARD = 210, ROPES = 900, HY = 36; // HY: height of the boom hinge
const turn = d => d - Math.round(d / 6.2832) * 6.2832;
let api = null;
const CRANE_SHADER = {
  key: 'crane', outdoor: true, vdecl: 'attribute vec3 iCol;attribute vec4 iFx;attribute float iCut;varying vec4 vFx;varying float vCut;varying vec3 vHouse;', fdecl: 'varying vec4 vFx;varying float vCut;varying vec3 vHouse;',
  vert: 'vFx=iFx;vCut=iCut;\n#ifdef USE_INSTANCING\nvHouse=instanceMatrix[3].xyz;\n#endif\nif((aTag>.5&&aTag<1.5)||aTag>24.5)vColor=iCol;if(aTag>10.5&&aTag<14.5&&abs(aTag-11.-floor(iFx.w*3.99))>.5)transformed*=0.;\n#ifdef USE_INSTANCING\nvON=normalize(mat3(instanceMatrix)*normal);\n#endif\n',
  frag: `{float k=vTag;
if(k>19.5){k=k>24.5?k-5.:k;vec3 d=cameraPosition-vHouse;bool off=k<20.5||(k<21.5&&d.x>4.)||(k>21.5&&k<22.5&&d.x<-4.)||(k>22.5&&k<23.5&&d.z>6.6)||(k>23.5&&d.z<-6.6);if(off&&h21(floor(gl_FragCoord.xy*.5))<vCut)discard;k=0.;}
if(vFx.y>1.5&&vFx.y<2.5&&k<.5)kR=max(kR,.3);
if(k>.5&&k<1.5){float n=vn(vWP.xy*.55+vWP.z*.31)*.6+vn(vOP.xy*2.3+vOP.z)*.4;diffuseColor.rgb*=.9+.16*n;float st=vn(vec2((vOP.x+vOP.z)*5.,vOP.y*.22));diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.72,.62,.52),smoothstep(.62,.95,st)*.45);}
else if(k>1.5&&k<2.5){float p=(fract(uTime*.9+vFx.w)-.5)*7.;kE+=vec3(1.,.42,.04)*vFx.x*(.25+6.*exp(-p*p));}
else if(k>2.5&&k<3.5)kE+=vec3(1.,.9,.7)*uNight*4.*vFx.y;
else if(k>3.5&&k<4.5)kE+=vec3(1.,.06,.03)*uNight*(.5+3.5*step(.5,fract(uTime*.45+vFx.w)));
else if(k>4.5&&k<5.5)kE+=diffuseColor.rgb*(.12+uNight*1.3);
else if(k>5.5&&k<6.5){vec3 g=vFx.z>.5?vec3(.05,1.,.25):vec3(1.,.45,.03);diffuseColor.rgb=mix(diffuseColor.rgb,g,.6);kE+=g*(.35+1.6*uNight);}}`,
  emis: 'totalEmissiveRadiance+=diffuseColor.rgb*uGlow*uNight*(.10+.30*vFx.y*smoothstep(70.,8.,vWP.y)*step(vFx.y,1.5))*(.6-.35*clamp(vON.y,-1.,1.));if(vFx.y>1.5)totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.93,.82)*(vFx.y>2.5?.34+.22*uNight:.10+.24*uNight)*(.65+.35*vON.y);',
};
const ROPE_V = `attribute vec4 a,b;varying float vA,vS;uniform float uRes;
#include <fog_pars_vertex>
void main(){vec3 p=mix(a.xyz,b.xyz,position.x);vec4 mvPosition=viewMatrix*vec4(p,1.);vec3 d=mat3(viewMatrix)*(b.xyz-a.xyz);vec3 s=normalize(cross(d,mvPosition.xyz)+1e-5);
float px=max(.0001,-mvPosition.z)*2./(projectionMatrix[1][1]*uRes);float w=max(a.w,px*.62);vA=clamp(a.w/w*1.15,0.,1.)*(1.-smoothstep(900.,1700.,-mvPosition.z));vS=position.y;mvPosition.xyz+=s*position.y*w;gl_Position=projectionMatrix*mvPosition;
#include <fog_vertex>
}`, ROPE_F = `varying float vA,vS;uniform float uNight;
#include <fog_pars_fragment>
void main(){vec3 c=mix(vec3(.075,.085,.09),vec3(.02,.025,.035),uNight)*(1.35-.6*vS*vS);gl_FragColor=vec4(c,vA);
#include <fog_fragment>
}`;
export function create(E) {
  const { sim } = E, group = new THREE.Group(), M = new THREE.Matrix4(), M2 = new THREE.Matrix4(), W = new THREE.Matrix4(), Q = new THREE.Quaternion(), Eu = new THREE.Euler(), P = new THREE.Vector3(), S1 = new THREE.Vector3(1, 1, 1);
  const A = new THREE.Vector3(), B = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0), mat = makeOpaque(CRANE_SHADER), glass = makeGlass({ key: 'crane', params: { envMapIntensity: 1.6 } });
  class Part { // instances of one shape, near and far
    constructor(make, cap, o = {}) { this.cap = cap; this.n = [0, 0]; const mk = d => { const g = make(d).build(), out = []; for (const [geo, m] of [[g.opaque, mat], [g.glass, glass]]) if (geo) { const I = new THREE.InstancedMesh(geo, m, cap); geo.setAttribute('iCol', new THREE.InstancedBufferAttribute(new Float32Array(cap * 3), 3)); geo.setAttribute('iFx', new THREE.InstancedBufferAttribute(new Float32Array(cap * 4), 4)); geo.setAttribute('iCut', new THREE.InstancedBufferAttribute(new Float32Array(cap), 1));
      I.frustumCulled = false; I.castShadow = m == mat && !o.noShadow; I.receiveShadow = m == mat; I.count = 0; I.tris = geo.index.count / 3; group.add(I); out.push(I); } return out; }; this.L = o.one ? [mk(true)] : [mk(true), mk(false)]; }
    add(m, c, near, lit = 0, cut = 0) { const l = this.L.length > 1 && !near ? 1 : 0, i = this.n[l]; if (i >= this.cap) return; this.n[l]++; for (const I of this.L[l]) { I.setMatrixAt(i, m); I.geometry.attributes.iCol.setXYZ(i, c.r, c.g, c.b); I.geometry.attributes.iFx.setXYZW(i, c.beacon, lit || Math.min(c.lit, 1), c.lock, c.seed); I.geometry.attributes.iCut.setX(i, cut); } }
    flush() { this.L.forEach((L, l) => { for (const I of L) { I.count = this.n[l]; I.visible = I.count > 0; if (I.count) { I.instanceMatrix.needsUpdate = true; I.geometry.attributes.iCol.needsUpdate = true; I.geometry.attributes.iFx.needsUpdate = true; I.geometry.attributes.iCut.needsUpdate = true; } } this.n[l] = 0; }); }
  }
  const T = { sts: new Part(G.stsFrame, 6), boom: new Part(G.stsBoom, 6), trol: new Part(G.stsTrolley, 6), ytrol: new Part(G.yardTrolley, 16), hang: new Part(G.yardHang, 16), cab: new Part(I.cabin, 24), shell: new Part(I.houseShell, 6), house: new Part(I.houseInside, 6, { one: true, noShadow: true }), drum: new Part(I.drum, 18), spr: new Part(G.spreader, 24), end: new Part(G.spreaderEnd, 48),
    flip: new Part(G.flipper, 96, { one: true, noShadow: true }), wheel: new Part(G.railWheel, 240), tyre: new Part(G.tyre, 260), reel: new Part(G.reel, 8), rtg: new Part(G.rtgFrame, 14), rmg: new Part(G.rmgFrame, 3), mb: new Part(G.mhcBase, 2), mt: new Part(G.mhcTop, 2), mm: new Part(G.mhcBoom, 2) };
  const barG = new THREE.BoxGeometry(1, 1, 1); { const n = 24, f = (v, k) => new THREE.Float32BufferAttribute(v, k); barG.setAttribute('color', f(new Array(n * 3).fill(1), 3)); barG.setAttribute('pbr', f(Array.from({ length: n }, () => [.45, .1, 0, 0]).flat(), 4)); barG.setAttribute('aTag', f(new Array(n).fill(1), 1)); barG.deleteAttribute('uv'); }
  T.bar = new Part(() => ({ build: () => ({ opaque: barG }) }), 80, { one: true });
  // ---- ropes: ribbons turned to the camera, at least a pixel wide, paler instead of thinner
  const rg = new THREE.InstancedBufferGeometry(), ra = new Float32Array(ROPES * 8), rb = new THREE.InstancedInterleavedBuffer(ra, 8, 1); rb.setUsage(THREE.DynamicDrawUsage); let nr = 0;
  rg.setAttribute('position', new THREE.Float32BufferAttribute([0, -1, 0, 1, -1, 0, 1, 1, 0, 0, 1, 0], 3)); rg.setIndex([0, 1, 2, 0, 2, 3]); rg.setAttribute('a', new THREE.InterleavedBufferAttribute(rb, 4, 0)); rg.setAttribute('b', new THREE.InterleavedBufferAttribute(rb, 4, 4));
  const rm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, fog: true, uniforms: { ...THREE.UniformsUtils.clone(THREE.UniformsLib.fog), uRes: { value: 600 } }, vertexShader: ROPE_V, fragmentShader: ROPE_F }); rm.uniforms.uNight = U.uNight;
  const ropes = new THREE.Mesh(rg, rm); ropes.frustumCulled = false; ropes.renderOrder = 3; group.add(ropes);
  const rope = (x, y, z, X, Y, Z, r = .02) => { if (nr >= ROPES) return; const i = nr++ * 8; ra[i] = x; ra[i + 1] = y; ra[i + 2] = z; ra[i + 3] = r; ra[i + 4] = X; ra[i + 5] = Y; ra[i + 6] = Z; };
  // ---- light on the ground under working cranes
  const pm = new THREE.ShaderMaterial({ transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -2, uniforms: { uNight: U.uNight, uGlow: U.uGlow }, vertexShader: 'varying vec2 q;void main(){q=uv*2.-1.;gl_Position=projectionMatrix*viewMatrix*instanceMatrix*vec4(position,1.);}',
    fragmentShader: 'varying vec2 q;uniform float uNight;uniform vec3 uGlow;void main(){float d=dot(q,q);gl_FragColor=vec4(uGlow*uNight*.13*max(0.,exp(-d*2.6)-.075),1.);}' }), pools = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2), pm, 24); pools.frustumCulled = false; group.add(pools); let np = 0;
  const pool = (x, z, w, d) => { if (np < 24) pools.setMatrixAt(np++, M.compose(P.set(x, .07, z), Q.identity(), S1.set(w, 1, d))); S1.set(1, 1, 1); };
  const signs = craneSigns(group, NAME); let signKey = '';
  // ---- where things are, between two ticks
  let al = 1; const val = (c, k, d = 0) => { const v = c[k] ?? d, p = c['p' + k]; return p == null ? v : p + (v - p) * al; }, ang = (c, k) => { const v = c[k] ?? 0; return v - turn(v - (c['p' + k] ?? v)) * (1 - al); };
  const mem = new Map(), at = (x, y, z, ry = 0, rx = 0, rz = 0) => M.compose(P.set(x, y, z), Q.setFromEuler(Eu.set(rx, ry, rz, 'YXZ')), S1.set(1, 1, 1));
  function bar(c, x, y, z, X, Y, Z, w) { A.set(x, y, z); B.set(X, Y, Z); const L = A.distanceTo(B); if (L < .01) return; M2.lookAt(A, B, Math.abs(Y - y) > L * .99 ? P.set(1, 0, 0) : UP); Q.setFromRotationMatrix(M2); T.bar.add(M.compose(P.copy(A).add(B).multiplyScalar(.5), Q, S1.set(w, w, L)), c, true); S1.set(1, 1, 1); }
  const H = { x: 0, y: 0, z: 0, ry: 0, tilt: 0 }, seat = {};
  function load(c, k) { // where the spreader is: on top of the box that hangs in it, so that it always fits
    const u = c.load, X = sim.boxes; if (u && X.alive[u.i] && X.moving[u.i] && X.frame[u.i] < 0) { const i = u.i, t = X.tilt[i], h = boxH(u.type), ry = X.pry[i] + turn(X.ry[i] - X.pry[i]) * al, s = Math.sin(t) * h;
      H.x = lerp(X.px[i], X.x[i], al) + s * Math.sin(ry); H.y = lerp(X.py[i], X.y[i], al) + Math.cos(t) * h; H.z = lerp(X.pz[i], X.z[i], al) + s * Math.cos(ry); H.ry = ry; H.tilt = t; return H; }
    H.x = k.lx + (c.ox || 0); H.z = k.lz + (c.oz || 0) + (c.kind == 'mhc' ? 0 : k.sway); H.y = k.hoist; H.ry = c.lry ?? 0; H.tilt = k.sway * .02; return H; }
  // spreader, its two ends, flippers and ropes. (tx, ty, tz): middle of the sheaves above; pinch < 1 draws the ropes together there
  function hangers(c, k, m, tx, ty, tz, near, px = 1, pz = 1) {
    const h = load(c, k), half = lerp(BOX.L20, BOX.L, m.spread) / 2; W.compose(P.set(h.x, h.y, h.z), Q.setFromEuler(Eu.set(h.tilt, h.ry, 0, 'YXZ')), S1.set(1, 1, 1)); T.spr.add(W, m, near);
    for (const s of [-1, 1]) { M2.makeRotationY(s > 0 ? 0 : Math.PI).setPosition(s * half, 0, 0); T.end.add(M.multiplyMatrices(W, M2), m, near); if (near) for (const q of [-1, 1]) { M2.compose(P.set(s * (half - .5), .3, q * 1.235), Q.setFromEuler(Eu.set(0, -q * Math.PI / 2, (1 - m.flip) * 2.75, 'YXZ')), S1); T.flip.add(M.multiplyMatrices(W, M2), m, true); } }
    for (const s of [-1, 1]) for (const q of [-1, 1]) for (const e of near ? [-.3, .3] : [0]) { const X = s * 1.75 + e; P.set(X, 1.6, q * .72).applyMatrix4(W); rope(tx + X * px, ty, tz + q * .72 * pz, P.x, P.y, P.z, near ? .017 : .03); }
    if (near) { P.set(0, 1.7, 0).applyMatrix4(W); rope(tx, ty, tz, P.x, P.y, P.z, .03); } const o = k.H ||= {}; o.x = h.x; o.y = h.y; o.z = h.z; }
  // ---- cabins and what is printed in them. The two screens show real figures for the cabin nearest to the camera
  const cam = E.S.cam.position; let dtt = .016, nc = 0, nh = 0, best = 1e9; const bestM = new THREE.Matrix4(); let bestC = null;
  const print = (f, cap) => { const s = f(new Signs(1024)), I = new THREE.InstancedMesh(s.geometry(), s.material(), cap); I.frustumCulled = false; I.count = 0; group.add(I); return I; }, cabPr = print(I.cabinPrint, 24), housePr = print(I.housePrint, 6);
  function cab(M, m, x, y, z, c, k) { const d = Math.hypot(cam.x - x, cam.y - y - 1.3, cam.z - z); T.cab.add(M, m, d < 95, 2); if (d < 60) cabPr.setMatrixAt(nc++, M); if (d < best) { best = d; bestM.copy(M); bestC = c; } }
  const screen = craneScreen(); group.add(screen.mesh);
  function quayCrane(c, k, m, near, close) {
    const x = k.x, an = k.boom * STS.boomUp * Math.PI / 180, ca = Math.cos(an), sa = Math.sin(an), hz = STS.hinge; T.sts.add(at(x, 0, 0), m, near); T.boom.add(at(x, HY, hz, 0, -an), m, near);
    for (const q of [16.5, 34.5]) for (const s of [-1, 1]) { // forestays: two links that fold outwards when the boom goes up
      const X = x + s * 4.05, y0 = 57.7, z0 = -2.6, y1 = HY + q * sa + 1.35 * ca, z1 = hz + q * ca - 1.35 * sa, L = Math.hypot(y0 - HY - 1.35, q + hz - z0) / 2, dy = y1 - y0, dz = z1 - z0, D = Math.hypot(dy, dz) / 2, h = Math.sqrt(Math.max(0, L * L - D * D)) * (dz > 0 ? -1 : 1), my = (y0 + y1) / 2 + dz / (2 * D) * h, mz = (z0 + z1) / 2 - dy / (2 * D) * h;
      bar(m, X, y0, z0, X, my, mz, .34); bar(m, X, my, mz, X, y1, z1, .34); }
    for (const s of [-1.5, -.9, .9, 1.5]) { rope(x + s, 59.5, -2, x + s * .8, HY + 34.5 * sa + 1.6 * ca, hz + 34.5 * ca - 1.6 * sa, .02); rope(x + s, 59.5, -2.8, x + s, 40.6, -42.05, .02); }
    T.trol.add(at(x, 35.28, k.trolley), m, near); cab(at(x, STS.cab.y, k.trolley + STS.cab.dz), m, x, STS.cab.y, k.trolley, c, k); hangers(c, k, m, x, 35.6, k.trolley, near);
    { const hy = 37.15, hz = -48.8, D = Math.hypot(cam.x - x, cam.y - hy - 2, cam.z - hz), open = m.open || D < 62; m.cut = (m.cut || 0) + ((open ? 1 : 0) - (m.cut || 0)) * (1 - Math.exp(-dtt * 4)); if (m.cut < .004) m.cut = 0; T.shell.add(at(x, hy, hz), m, D < 150, 0, m.cut * 1.02);
      if (D < 150) { T.house.add(M, m, true, 3, m.cut * 1.02); housePr.setMatrixAt(nh++, M); for (const [z, q, r] of [[1.2, 1, k.hoist / .6], [-2.46, .8, k.trolley / .48], [4.84, .8, k.boom * 90]]) T.drum.add(M.compose(P.set(x, hy + .98 * q, hz + z), Q.setFromEuler(Eu.set(r, 0, 0, 'YXZ')), S1.set(q, q, q)), m, D < 70, 3); S1.set(1, 1, 1); } }
    if (near) { const n = 16, z0 = -56, L = Math.max(4, k.trolley - 3 - z0), X = x - 5.15; let pz = z0; for (let j = 1; j <= n; j++) { const q = z0 + L * j / n, w = L / n, sag = Math.sqrt(Math.max(.1, 4.6 * 4.6 * 1.4 - w * w)) * .45; let py = 35.6, zz = pz; for (let v = 1; v <= 5; v++) { const t = v / 5, y = 35.6 - sag * 4 * t * (1 - t), Z = pz + (q - pz) * t; rope(X, py, zz, X, y, Z, .035); py = y; zz = Z; } pz = q; }
      rope(X, 35.7, z0, X, 35.7, 1, .03); rope(X, 35.6, k.trolley - 3, x - 2.4, 36, k.trolley - 3, .035); }
    for (const zz of [STS.zSea, STS.zLand]) for (const s of [-1, 1]) for (let j = 0; j < 8; j++) if (close || j % 2 == 0) T.wheel.add(at(x + s * 9.1 + (j - 3.5) * .8 + (j < 4 ? -.15 : .15), .44, zz, 0, 0, -x / .4), m, close);
    T.reel.add(at(x + 4.5, 6.2, STS.zLand - 1.45, 0, 0, -x / 2), m, near); rope(x + 6.2, 6.2, STS.zLand - 1.45, x + 6.0, .05, STS.zLand - 1.45, .035); }
  function gantryCrane(c, k, m, near, close) {
    const r = c.kind == 'rtg', R = r ? RTG : RMG, x = k.x, z = k.z, top = R.girderY + (r ? 1.47 : 1.92); (r ? T.rtg : T.rmg).add(at(x, 0, r ? z : 0), m, near); T.ytrol.add(at(x, top, k.trolley), m, near); at(x, R.cab.y, k.trolley + R.cab.dz, Math.PI); T.hang.add(M, m, near); cab(M, m, x, R.cab.y, k.trolley, c, k); hangers(c, k, m, x, top + .3, k.trolley, near);
    if (r) { const st = val(c, 'steer'), roll = -(st > .5 ? -z : x) / .78; for (const zz of [z, z - R.span]) for (const s of [-1, 1]) for (const q of [-.92, .92]) for (const w of close ? [-.32, .32] : [0]) T.tyre.add(M.compose(P.set(x + s * 5 + q, .8, zz + w), Q.setFromEuler(Eu.set(0, st * Math.PI / 2, roll, 'YXZ')), S1.set(1, 1, close ? 1 : 2.1)), m, close); S1.set(1, 1, 1); pool(x, z - 11, 22, 34); }
    else { for (const zz of [R.zS, R.zN]) for (const s of [-1, 1]) for (let j = 0; j < 4; j++) T.wheel.add(at(x + s * 6.4 + (j - 1.5) * .9, .44, zz, 0, 0, -x / .4), m, close); pool(x, -259, 30, 52); } }
  function mobileCrane(c, k, m, near, close) {
    const x = k.x, z = k.z, L = MHC.boomLen, an = Math.acos(cl((k.radius - MHC.pivot) / L, -.2, .999)), ca = Math.cos(k.slew), sa = Math.sin(k.slew), ty = MHC.pivotY + Math.sin(an) * L, X = k.lx, Z = k.lz, e1 = MHC.pivot + Math.cos(an) * 11;
    T.mb.add(at(x, 0, z), m, near); T.mt.add(at(x, 0, z, k.slew), m, near); T.mm.add(at(x + ca * MHC.pivot, MHC.pivotY, z - sa * MHC.pivot, k.slew, 0, an), m, near); for (let j = 0; j < 14; j++) T.tyre.add(at(x + ((j >> 1) - 3) * 2.05, .78, z + (j % 2 ? 1 : -1) * 1.05, 0, 0, -x / .78), m, close);
    for (const s of [-.5, .5]) { const ax = x + ca * .3 + sa * s, az = z - sa * .3 + ca * s; rope(ax, 25.6, az, X + sa * s * .5, ty + .4, Z + ca * s * .5, .022); rope(ax, 25.6, az, x - ca * 5 + sa * s, 6.6, z + sa * 5 + ca * s, .022); }
    bar(m, x + ca * .8, 4.6, z - sa * .8, x + ca * e1, MHC.pivotY + Math.sin(an) * 11 - .6, z - sa * e1, .34); seatAt({ kind: 'mhc', x, z, slew: k.slew }, seat); cab(at(seat.x, seat.y, seat.z, seat.ry), m, seat.x, seat.y, seat.z, c, k); hangers(c, k, m, X, ty - .2, Z, near, .12, .3); }
  const fr = new THREE.Frustum(), fm = new THREE.Matrix4(), ball = new THREE.Sphere();
  function update(dt, a) {
    { const q = E.S.cam; q.updateMatrixWorld(); fr.setFromProjectionMatrix(fm.multiplyMatrices(q.projectionMatrix, q.matrixWorldInverse)); } al = a; dtt = dt; nc = nh = 0; best = 1e9; const C = sim.cranes; if (!C || !C.length) return; rm.uniforms.uRes.value = E.S.rt.height; nr = 0; np = 0; const sk = C.map(c => c.id + (c.name || '')).join(); if (sk != signKey) { signKey = sk; signs.make(C); }
    for (let i = 0; i < C.length; i++) { const c = C[i]; let m = mem.get(c.id); if (!m) { const L = COL[c.kind] || COL.sts, n = +String(c.id).replace(/\D/g, '') - 1 || 0, q = new THREE.Color(c.color || L[c.kind == 'rtg' ? Math.floor(n / 4) % 3 : n % L.length]); m = { r: q.r, g: q.g, b: q.b, beacon: 0, lit: 1, lock: 0, seed: (n * .37) % 1, flip: 0, spread: 1, k: {} }; mem.set(c.id, m); }
      const k = m.k; k.x = val(c, 'x'); k.z = val(c, 'z'); k.trolley = val(c, 'trolley'); k.hoist = val(c, 'hoist', 20); k.boom = val(c, 'boom'); k.sway = val(c, 'sway'); k.slew = ang(c, 'slew'); k.radius = val(c, 'radius', 20); if (c.kind == 'mhc') { k.lx = k.x + Math.cos(k.slew) * (k.radius + k.sway); k.lz = k.z - Math.sin(k.slew) * (k.radius + k.sway); } else { k.lx = k.x; k.lz = k.trolley; }
      const moving = Math.abs(c.x - (c.px ?? c.x)) > 1e-4 || c.state == 'move' || c.state == 'boom' || c.state == 'wind' || c.state == 'broken', e = 1 - Math.exp(-dt * 5); m.beacon += ((moving ? 1 : 0) - m.beacon) * e; m.lit += ((c.state == 'idle' && c.boom > .9 ? .35 : 1) - m.lit) * e; m.lock = c.locked || c.load ? 1 : 0; m.flip += ((c.flip ?? 0) - m.flip) * (1 - Math.exp(-dt * 7)); m.spread = val(c, 'spread', 1);
      const cz = c.kind == 'rtg' ? k.z - 12 : c.kind == 'rmg' ? -260 : c.kind == 'mhc' ? 0 : -5, d = Math.hypot(cam.x - k.x, cam.y - 18, cam.z - cz), near = d < NEARD, close = d < 120; signs.at(i, k.x, c.kind == 'rtg' || c.kind == 'mhc' ? k.z : 0, m.cut || 0);
      ball.center.set(k.x, 30, cz); ball.radius = 118; if (!fr.intersectsSphere(ball) && d > 200) continue; // out of the picture, and so is its shadow
      c.kind == 'sts' ? quayCrane(c, k, m, near, close) : c.kind == 'mhc' ? mobileCrane(c, k, m, near, close) : gantryCrane(c, k, m, near, close); }
    for (let i = 0, n = 0; i < 6; i++) { while (n < C.length && C[n].kind != 'sts' && C[n].kind != 'mhc') n++; const c = C[n++], v = U.uWork.value[i], m = c && mem.get(c.id); m ? v.set(m.k.x, .95 * m.lit, m.lit * (c.kind == 'mhc' ? .9 : cl(1 - m.k.boom * 2.5)), 0) : v.set(0, 0, 0, 0); }
    for (const k in T) T[k].flush(); cabPr.count = nc; housePr.count = nh; cabPr.instanceMatrix.needsUpdate = housePr.instanceMatrix.needsUpdate = true; cabPr.visible = nc > 0; housePr.visible = nh > 0; screen.show(best < 45 ? bestC : null, bestM, mem.get(bestC?.id)?.k, sim, dt); rg.instanceCount = nr; rb.clearUpdateRanges(); rb.addUpdateRange(0, nr * 8); rb.needsUpdate = true; pools.count = np; pools.visible = U.uNight.value > .02; pools.instanceMatrix.needsUpdate = true;
  }
  // ---- the finger: rough bodies, [x0, y0, z0, x1, y1, z1] from the crane
  const BODY = { sts: [[-12.5, 0, -5.5, 12.5, 4, -2.5], [-12.5, 0, -35.5, 12.5, 4, -32.5], [-10.4, 4, -5, -8, 40, -3], [8, 4, -5, 10.4, 40, -3], [-10.4, 4, -35, -8, 40, -33], [8, 4, -35, 12, 40, -31], [-5, 34, -58, 5, 38, 2], [-5, 37, -56, 5, 43, -41], [-4.5, 40, -5, 4.5, 59, -1], [-9, 10.8, -35, 9, 12.7, -33], [-9, 10.8, -5, 9, 12.7, -3]],
    rtg: [[-6.3, 0, -.8, 6.3, 4, .8], [-6.3, 0, -25.6, 6.3, 5, -24], [-4.6, 18.4, -27, 4.6, 21, 3], [-4.3, 2, -.6, 4.3, 19, .6], [-4.3, 2, -25.4, 4.3, 19, -24.2]], rmg: [[-9, 0, -241, 9, 4, -238.6], [-9, 0, -281, 9, 5, -279], [-5, 16, -283, 5, 19, -237], [-7.5, 3, -240.6, 7.5, 17, -239], [-7.5, 3, -280.8, 7.5, 17, -279.2]], mhc: [[-8, 0, -6, 8, 4, 6], [-3, 3, -2.5, 3, 25, 2.5]] };
  const BB = new THREE.Box3(), hit = new THREE.Vector3();
  function pick(rc) { let best = null; for (const c of sim.cranes || []) { const k = mem.get(c.id)?.k; if (!k) continue; const L = [...(BODY[c.kind] || [])], z = c.kind == 'rmg' || c.kind == 'sts' ? 0 : k.z;
    if (c.kind == 'sts') { const an = k.boom * STS.boomUp * Math.PI / 180; for (let i = 0; i < 6; i++) { const q = (i + .5) * STS.boomLen / 6, y = HY + Math.sin(an) * q, w = STS.hinge + Math.cos(an) * q; L.push([-5, y - 3, w - 3.4, 5, y + 3, w + 3.4]); } L.push([-3, 31, k.trolley - 6, 3, 37, k.trolley + 3]); } if (k.H) L.push([k.H.x - k.x - 6, k.H.y, k.H.z - z - 1.2, k.H.x - k.x + 6, k.H.y + 2, k.H.z - z + 1.2]);
    for (const b of L) { BB.min.set(b[0] + k.x, b[1], b[2] + z); BB.max.set(b[3] + k.x, b[4], b[5] + z); if (rc.ray.intersectBox(BB, hit)) { const d = hit.distanceTo(rc.ray.origin); if (!best || d < best.d) best = { kind: 'crane', id: c.id, d }; } } } return best; }
  const get = id => (sim.cranes || []).find(c => c.id == id);
  api = { group, update, pick, parts: T, mem, opened: (s, on) => { const m = s?.kind == 'crane' && mem.get(s.id); if (m) m.open = on; }, name: id => get(id)?.name ?? NAME[id],
    pos: s => { if (s.kind != 'crane') return null; const k = mem.get(s.id)?.k, c = get(s.id); if (!k || !c) return null; return c.kind == 'sts' ? { x: k.x, y: 36, z: -4, w: 14 } : c.kind == 'rtg' ? { x: k.x, y: 20, z: k.z - 12, w: 9 } : c.kind == 'rmg' ? { x: k.x, y: 18, z: -260, w: 12 } : { x: k.x, y: 14, z: k.z, w: 10 }; },
    cabinView(id, o = { pos: new THREE.Vector3(), target: new THREE.Vector3() }) { const c = get(id), k = mem.get(id)?.k; if (!c || !k) return null; seatAt({ kind: c.kind, x: k.x, z: k.z, trolley: k.trolley, slew: k.slew }, seat); const sx = Math.sin(seat.ry), sz = Math.cos(seat.ry); /* leaning forward, as they really sit, so that the knees do not fill the picture; a little beyond the spreader, so that it hangs in the lower middle */ o.pos.set(seat.x + sx * .6, seat.y + 1.3, seat.z + sz * .6); o.target.set(k.H?.x ?? k.lx, Math.min((k.H?.y ?? k.hoist) - 1, seat.y - 7), k.H?.z ?? k.lz); const down = (o.pos.y - o.target.y) * .2; o.target.x += sx * down; o.target.z += sz * down; o.fov = 64; return o; } };
  E.has.cranes = true; return api;
}
// eyes of the operator and the point that is looked at: {pos, target, fov}. Use the wide fov: with the port's long lens the spreader fills the picture
export const cabinView = (id, out) => api?.cabinView(id, out);
