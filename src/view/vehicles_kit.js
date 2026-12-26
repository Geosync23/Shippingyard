// HOW THINGS ON WHEELS ARE BUILT AND MOVED. One material for all of them. Every vertex knows its part (wheel, door, mast ..), its paint slot, its lamp and its place in the picture atlas;
// every instance carries pose, colours, livery, lamps and four numbers of its own. The vertex shader does the rest, so a hundred trucks with turning wheels are one draw call.
import * as THREE from 'three';
import { toCreasedNormals } from 'three/addons/utils/BufferGeometryUtils.js';
import { Builder, U, m, patch } from '../kit.js';
// parts. pivot = three numbers whose meaning depends on the part
export const PART = { body: 0, wheel: 1, steer: 2, rear: 3, still: 4, slide: 5, hinge: 6, roll: 7, lift: 8, boom: 9, tele: 10, tip: 11, ram: 12, driver: 13, legs: 14, fifth: 15, roof: 16, pallet: 17, tail: 18, brush: 19, level: 20, bars: 21, riser: 22, some: 23, upto: 24 }; // upto: seen while its number is below D.w
export const LAMP = { head: 1, tail: 2, left: 3, right: 4, beacon: 5, back: 6, cabin: 7, mark: 8, work: 9, blueA: 10, blueB: 11, sign: 12 };
export const BIT = { on: 1, brake: 2, left: 4, right: 8, beacon: 16, back: 32, siren: 64, cut: 128, man: 256, inside: 512 };
export const STRIDE = 20; // floats per instance: A pose, B steer roll pitch lean, C paint paint livery bits, D four moving numbers, E number seed heave pivot-x
export const ATLAS = { S: 2048, side: [1024, 200], door: [256, 100], doorY: 1600, digit: 40 }; // sides 2 x 8 from the top, door marks 8 x 2 below, everything else under them
export const REACH = { x: -8.6, y: 3.7 }; // boom hinge of the reach stacker
const f8 = v => v.toFixed(8);
const VDECL = `
attribute vec4 aPart,aExt,iA,iB,iC,iD,iE;varying vec4 vArt;varying vec3 vLamp;uniform vec4 uCut;
void vrY(inout vec3 p,inout vec3 n,float a){float c=cos(a),s=sin(a);p.xz=vec2(p.x*c+p.z*s,p.z*c-p.x*s);n.xz=vec2(n.x*c+n.z*s,n.z*c-n.x*s);}
void vrZ(inout vec3 p,inout vec3 n,float a){float c=cos(a),s=sin(a);p.xy=vec2(p.x*c-p.y*s,p.x*s+p.y*c);n.xy=vec2(n.x*c-n.y*s,n.x*s+n.y*c);}
float vbit(float b){return step(.5,mod(floor(iC.w/b),2.));}
void vpose(inout vec3 p,inout vec3 n){int id=int(aPart.w+.5);vec3 v=aPart.xyz;bool sprung=true;
 if(id==0){}
 else if(id<=3){p-=v;vrZ(p,n,-iB.y/max(v.y,.05));if(id==2)vrY(p,n,iB.x);if(id==3)vrY(p,n,-iB.x);p+=v;sprung=false;}
 else if(id==4)sprung=false;
 else if(id==5){float k=iD.y;p.x-=v.x*k;p.z+=v.z*min(1.,k*8.);}
 else if(id==6){vec3 c=vec3(v.x,0.,v.z);p-=c;vrY(p,n,v.y*iD.x);p+=c;}
 else if(id==7)p.y=mix(p.y,v.y,iD.x*step(p.y,v.y));
 else if(id==8)p.y+=max(0.,iD.z-v.x)*v.y;
 else if(id==9||id==10){p-=v;if(id==10)p.x+=iD.w;vrZ(p,n,iD.y);p+=v;}
 else if(id==11){p.x+=iD.x;p.y+=iD.z;}
 else if(id==12){float c=cos(iD.y),s=sin(iD.y);vec2 q=aExt.zw,e=vec2(${f8(REACH.x)},${f8(REACH.y)})+vec2(q.x*c-q.y*s,q.x*s+q.y*c)-v.xy;float l=length(e);vec3 g=p-v;if(aTag>.05)g.x+=l-aTag;vrZ(g,n,atan(e.y,e.x));p=v+g;}
 else if(id==13){if(vbit(256.)<.5)p=v;}
 else if(id==14){p.y+=(1.-iD.y)*.42;}
 else if(id==15){p-=v;vrZ(p,n,.05*(1.-iD.y));p+=v;p.y+=iD.y*.34;}
 else if(id==16){if(vbit(128.)>.5&&uCut.x>.5)p=vec3(v.x,-3.,0.);}
 else if(id==17){if(abs(iD.w-v.x)>.4)p=vec3(-1.,.1,0.);p.y+=max(0.,iD.z);}
 else if(id==18){float a=min(1.,iD.y/.45),b=max(0.,(iD.y-.45)/.55);p-=v;vrZ(p,n,1.5708*a);p+=v;p.y-=b*(v.y-.12);}
 else if(id==19){p-=v;vrY(p,n,uTime*7.*iD.x);p+=v;}
 else if(id==20){p.xy+=vec2(iD.x,iD.z);}
 else if(id==21){p-=v;vrY(p,n,iB.x);p+=v;}
 else if(id==23){if(abs(mod(floor(mod(iE.y,1000.)),4.)-v.x)>.4)p=vec3(-1.,.5,0.);}
 else if(id==24){if(v.x+.5>iD.w)p=vec3(-1.,.5,0.);}
 else if(id==22){if(vbit(256.)<.5)p=v;else p.y+=max(0.,iD.z);}
 if(sprung)p.y+=(p.x-iE.w)*iB.z+p.z*iB.w+iE.z;
 vrY(p,n,iA.w);p+=iA.xyz;}
`;
const UNP = 'vec3 vunp(float c){vec3 k=vec3(floor(c/65536.),mod(floor(c/256.),256.),mod(c,256.))/255.;return pow(k,vec3(2.2));}';
const VERT = `transformed=vPp;vON=objectNormal;
{float pt=aExt.x;float sq=mod(iE.y,1000.),wr=floor(iE.y/1000.)*.1;vec3 sd=fract(vec3(sq*.137,sq*.317,sq*.713)),pc=vec3(1.);
 if(pt>.5&&pt<1.5)pc=vunp(iC.x);else if(pt>1.5&&pt<2.5)pc=vunp(iC.y);
 else if(pt>2.5&&pt<3.5)pc=mix(mix(vec3(.02,.05,.13),vec3(.35,.08,.04),step(.5,sd.x)),vec3(.5,.48,.42),step(.72,sd.y));else if(pt>3.5)pc=mix(vec3(.72,.46,.32),vec3(.13,.06,.035),sd.z*sd.z);
 vColor.rgb*=pc;vArt=vec4(aExt.zw,0.,0.);float md=aTag;
 #ifndef VGLASS
 if(aPart.w<11.5||aPart.w>12.5){float k=iC.z;
 if(md>.5&&md<1.5)vArt=vec4((mod(k,2.)+aExt.z)*.5,1.-(floor(k*.5)+1.-aExt.w)*${f8(200 / 2048)},0.,1.);
 else if(md>1.5&&md<2.5)vArt=vec4((mod(k,8.)+aExt.z)*.125,${f8(1 - 1600 / 2048)}-(floor(k/8.)+1.-aExt.w)*${f8(100 / 2048)},0.,1.);
 else if(md>2.5&&md<3.5)vArt.w=1.;
 else if(md>3.5){float d=mod(floor(iE.x/pow(10.,md-4.)+.001),10.);vArt=vec4(aExt.z+d*${f8(40 / 2048)},aExt.w,0.,1.);}}
 #endif
 vArt.z=wr+(pt>.5&&pt<2.5||md>.5&&md<2.5?10.:0.);
 int lp=int(aExt.y+.5);vec3 L=vec3(0.);float on=vbit(1.)*smoothstep(.12,.4,uNight),bl=step(.5,fract(uTime*1.35+sd.x));
 if(lp==1)L=vec3(1.,.93,.78)*(on*5.+vbit(1.)*.35);
 else if(lp==2)L=vec3(1.,.03,.02)*(on*.9+vbit(2.)*2.6);
 else if(lp==3)L=vec3(1.,.42,.02)*vbit(4.)*bl*4.;
 else if(lp==4)L=vec3(1.,.42,.02)*vbit(8.)*bl*4.;
 else if(lp==5){float a=fract(uTime*1.1+sd.y)-.3;L=vec3(1.,.5,.04)*vbit(16.)*(.15+5.*exp(-40.*a*a));}
 else if(lp==6)L=vec3(.95,.95,1.)*vbit(32.)*3.;
 else if(lp==7)L=vec3(1.,.85,.6)*(vbit(512.)*uNight*1.1);
 else if(lp==8)L=vColor.rgb*on*2.2;
 else if(lp==9)L=vec3(1.,.95,.85)*on*4.;
 else if(lp==10)L=vec3(.05,.2,1.)*vbit(64.)*6.*step(.5,fract(uTime*2.2));
 else if(lp==11)L=vec3(.05,.2,1.)*vbit(64.)*6.*step(.5,fract(uTime*2.2+.5));
 else if(lp==12)L=vec3(.9,.62,.2)*(.25+vbit(1.)*uNight*.8);
 vLamp=L;}`;
const addPose = mat => { const f = mat.onBeforeCompile; mat.onBeforeCompile = (sh, r) => { f(sh, r); sh.vertexShader = sh.vertexShader.replace('#include <beginnormal_vertex>', 'vec3 vPp=position;vec3 objectNormal=vec3(normal);vpose(vPp,objectNormal);'); }; return mat; };
let MATS = null;
export function vehicleMaterials(atlas) { if (MATS) return MATS;
  const vdecl = VDECL + UNP, fdecl = 'varying vec4 vArt;varying vec3 vLamp;uniform sampler2D uAtlas;', uniforms = { uAtlas: { value: atlas } };
  const mat = addPose(patch(new THREE.MeshStandardMaterial({ vertexColors: true, envMapIntensity: 1.05 }), { key: 'veh', local: true, vdecl, fdecl, uniforms, vert: VERT,
    frag: `if(vArt.w>.5){vec4 q=texture2D(uAtlas,vArt.xy);if(q.a<.4)discard;diffuseColor.rgb=q.rgb/q.a;}
     {float w=vArt.z,pn=step(5.,w);w-=pn*10.;vec2 q=abs(vON.z)>.6?vOP.xy:abs(vON.x)>.6?vOP.zy:vOP.xz;float nr=1.-smoothstep(.004,.03,fwidth(q.x)+fwidth(q.y)),n1=vn(q*1.7+vOP.z*3.);
      float g=smoothstep(1.25,.2,vOP.y)*(.35+.65*n1);vec3 dust=vec3(.23,.20,.165);diffuseColor.rgb=mix(diffuseColor.rgb,dust,g*(.14+.5*w));kR=mix(kR,.85,g*.4);
      if(abs(vON.y)<.5){float st=smoothstep(.55,.95,vn(vec2(q.x*7.,q.y*.55+n1)));diffuseColor.rgb*=1.-st*w*.28*pn;}
      else if(vON.y>.6)diffuseColor.rgb=mix(diffuseColor.rgb,dust,w*.35*vn(q*.9+4.));
      float wc=clamp((w-.35)*1.6,0.,1.),ch=vn(q*9.)*.5+vn(q*31.)*.5,e=ch-(.97-wc*.2),k=smoothstep(0.,.02,e)*pn*nr*step(.01,wc);diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.34,.3,.26),vec3(.11,.045,.022),smoothstep(.0,.05,e)),k*.9);kR=mix(kR,.9,k);}`, emis: 'totalEmissiveRadiance+=vLamp;' }));
  const glass = addPose(patch(new THREE.MeshStandardMaterial({ vertexColors: true, transparent: true, depthWrite: false, envMapIntensity: 1.4, side: THREE.DoubleSide }), { key: 'vehglass', local: true, vdecl: '\n#define VGLASS\n' + vdecl, fdecl, uniforms, vert: VERT, frag: 'diffuseColor.a=vTag;', emis: 'totalEmissiveRadiance+=vLamp*.4;' }));
  const depth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }); depth.onBeforeCompile = sh => { sh.uniforms.uTime = U.uTime; sh.uniforms.uCut = U.uCut;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float aTag;uniform float uTime;' + VDECL.replace('varying vec4 vArt;varying vec3 vLamp;', '')).replace('#include <begin_vertex>', 'vec3 vPp=position;vec3 vNn=vec3(0.,1.,0.);vpose(vPp,vNn);vec3 transformed=vPp;'); }; depth.customProgramCacheKey = () => 'vehdepth';
  return MATS = { mat, glass, depth }; }
// ---- materials of the toolbox
export const K = { P: m('#ffffff', { r: .34 }), S: m('#ffffff', { r: .5 }), blk: m('#17181b', { r: .8 }), dark: m('#26282c', { r: .62 }), plas: m('#1d1f23', { r: .55 }), frame: m('#2b2d31', { r: .7, m: .2 }), rub: m('#141416', { r: .93 }), steel: m('#a9aeb3', { r: .38, m: .8 }), chrome: m('#dfe3e6', { r: .12, m: 1 }),
  rim: m('#c3c6c9', { r: .4, m: .55 }), galv: m('#9ba1a5', { r: .55, m: .5 }), seat: m('#3a3f49', { r: .9 }), trim: m('#5a5d62', { r: .85 }), white: m('#f1f1ee', { r: .5 }), red: m('#a81512', { r: .35 }), amber: m('#e07a10', { r: .35 }), lens: m('#e9edf0', { r: .12, m: .3 }), pane: m('#1a242c', { r: .07, m: .4 }),
  wood: m('#a57c4c', { r: .85 }), ply: m('#b99a6c', { r: .8 }), zinc: m('#c8ccce', { r: .5, m: .35 }), yel: m('#f2b91d', { r: .5 }), org: m('#ee6a1c', { r: .5 }), rope: m('#1f5fa8', { r: .6 }), hv: m('#ff6a13', { r: .8, e: .12 }), blue: m('#1b4fd1', { r: .2 }), glass: m('#1d2c33', { r: .05, m: .1, g: 1, a: .42 }), clear: m('#cfe0e4', { r: .05, g: 1, a: .16 }) };
export class VB extends Builder {
  // L: 0 near, 1 middle, 2 far
  constructor(L = 0, best = false) { super(); this.L = L; this.best = best; this.pt = [0, 0, 0, 0]; this.pa = 0; this.la = 0; this.ar = 0; this.uv = null; this.uc = null; this.x = { o: { a: [], b: [] }, g: { a: [], b: [] } }; }
  geo(mt, geom, mat4) { const k = mt.g ? 'g' : 'o', S = this[k], v0 = S.v; super.geo(mt, geom, mat4); const X = this.x[k], n = S.v - v0, q = this.uv, c = this.uc; for (let i = 0; i < n; i++) { X.a.push(...this.pt); X.b.push(this.pa, this.la, q ? q[i * 2] : c ? c[0] : 0, q ? q[i * 2 + 1] : c ? c[1] : 0); if (!mt.g) S.t[v0 + i] = this.ar; } return this; }
  part(id, x, y, z, f) { const o = this.pt; this.pt = [x, y, z, PART[id]]; f(); this.pt = o; return this; }
  paint(k, f) { const o = this.pa; this.pa = k; f(); this.pa = o; return this; }
  lamp(k, f) { const o = this.la; this.la = LAMP[k]; f(); this.la = o; return this; }
  near(f) { if (this.L == 0) f(); return this; } mid(f) { if (this.L < 2) f(); return this; } far(f) { if (this.L == 2) f(); return this; }
  // only on the model one sees from two metres
  hero(f) { if (this.best) f(); return this; }
  // things only every fourth vehicle has: k = 0..3
  some(k, f) { return this.part('some', k, 0, 0, f); }
  // boxes: chamfered up close, plain otherwise
  bx(mt, x, y, z, w, h, d, o = {}) { return this.box(mt, x, y, z, w, h, d, this.L == 0 && o.b ? o : { ...o, b: 0 }); }
  seg(n) { return this.L == 0 ? n : this.L == 1 ? Math.max(6, Math.round(n * .55)) : Math.max(5, Math.round(n * .35)); }
  both(f) { f(1); f(-1); return this; } // right side, left side
  // a picture on a flat face. face R (+z) L (-z) F (+x) B (-x) T (top). mode 1 livery side, 2 livery door mark, 3 common picture {x, y, w, h} in atlas pixels, 4.. digit of the number
  decal(mode, x, y, z, w, h, face, r, mt = K.P) { const c = { R: [1, 0, 0, 1], L: [-1, 0, 0, -1], F: [0, -1, 1, 0], B: [0, 1, -1, 0], T: [0, 1, 0, 0] }[face], g = new THREE.BufferGeometry(), P = [], N = [], uv = [], S = ATLAS.S;
    let [u0, v0, u1, v1] = Array.isArray(r) ? r : [0, 0, 1, 1]; if (mode >= 3) { if (!r) return this; u0 = (r.x + .5) / S; u1 = (r.x + r.w - .5) / S; v1 = 1 - (r.y + .5) / S; v0 = 1 - (r.y + r.h - .5) / S; }
    for (const [a, b] of [[-.5, -.5], [.5, -.5], [.5, .5], [-.5, .5]]) { if (face == 'T') { P.push(x + b * h, y, z + a * w); N.push(0, 1, 0); } else { P.push(x + a * w * c[0], y + b * h, z + a * w * c[1]); N.push(c[2], 0, c[3]); } uv.push(a < 0 ? u0 : u1, b < 0 ? v0 : v1); }
    g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); g.setIndex([0, 1, 2, 0, 2, 3]); this.uv = uv; this.ar = mode; this.geo(mt, g); this.uv = null; this.ar = 0; return this; }
  // fleet number, n digits, on a face
  number(x, y, z, h, face, D, n = 3, mt = K.P) { const w = h * .62, dir = { R: [1, 0], L: [-1, 0], F: [0, -1], B: [0, 1], T: [0, 1] }[face]; for (let k = 0; k < n; k++) { const o = (n / 2 - .5 - k) * w; this.decal(4 + k, x + dir[0] * o, y, z + dir[1] * o, w, h, face, D, mt); } return this; }
  mesh(mt, P, I, crease) { let g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g = toCreasedNormals(g, crease ?? .6); return this.geo(mt, g); }
  // wheel: x, r, z of the OUTER face; s = side (+1 right). o: {w width, part, dual, st: 'truck'|'car'|'solid'|'bike', rim: material}
  wheel(x, r, z, s, o = {}) { const w = o.w || .3, n = this.L == 0 ? (r < .25 ? 14 : 22) : this.L == 1 ? 12 : 8, zc = z - s * w / 2, rim = o.rim || K.rim, st = o.st || 'truck', ri = r * (st == 'car' ? .66 : st == 'solid' ? .55 : st == 'bike' ? .88 : .58);
    this.part(o.part || 'wheel', x, r, zc, () => {
      const ring = (mt, pts) => { const P = [], I = [], q = pts.length; for (let i = 0; i <= n; i++) { const a = i / n * Math.PI * 2; for (const [rr, zz] of pts) P.push(x + Math.cos(a) * rr, r + Math.sin(a) * rr, zc + s * zz); } for (let i = 0; i < n; i++) for (let j = 0; j < q - 1; j++) { const a = i * q + j, b = a + q; s > 0 ? I.push(a, b, a + 1, b, b + 1, a + 1) : I.push(a, a + 1, b, b, a + 1, b + 1); } this.mesh(mt, P, I, .7); };
      const h = w / 2; if (this.L == 2) { ring(K.rub, [[r, -h], [r, h], [ri, h]]); ring(rim, [[ri, h * .8], [0, h * .6]]); return; }
      ring(K.rub, this.L ? [[r, -h], [r, h], [ri, h]] : [[r * .9, -h], [r, -h * .72], [r, h * .72], [r * .93, h], [ri * 1.02, h], [ri, h * .7]]); if (!this.L) ring(K.rub, [[ri, -h], [r * .9, -h]]);
      if (st == 'bike') { ring(K.steel, [[ri, h], [ri * .96, 0]]); ring(K.steel, [[ri * .96, 0], [ri, -h]]); for (let k = 0; k < (this.L ? 3 : 6); k++) this.box(K.steel, x, r, zc, ri * 2, .008, .008, { rz: k * Math.PI / (this.L ? 3 : 6) }); return; }
      const deep = st == 'car' ? .3 : o.dual ? -.35 : .45; ring(rim, [[ri, h * .72], [ri * .9, h * deep], [ri * .32, h * (deep + .12)], [ri * .3, h * (deep + .42)], [0, h * (deep + .45)]]);
      const fz = zc + s * (h * (deep + .1) + .012); if (this.L) { if (st != 'solid') this.box(K.blk, x, r, fz, ri * 1.3, ri * .2, .012); return; }
      if (st == 'car') for (let k = 0; k < 5; k++) { const a = k * 1.2566; this.box(K.blk, x + Math.cos(a) * ri * .62, r + Math.sin(a) * ri * .62, fz, ri * .36, ri * .26, .02, { rz: a }); }
      else if (st == 'truck') for (let k = 0; k < 8; k++) { const a = k * .7854, b = a + .39; this.cyl(K.blk, x + Math.cos(a) * ri * .68, r + Math.sin(a) * ri * .68, fz, ri * .12, ri * .12, .02, 8, { rx: Math.PI / 2 }); this.cyl(K.steel, x + Math.cos(b) * ri * .42, r + Math.sin(b) * ri * .42, fz + s * .015, .022, .022, .05, 6, { rx: Math.PI / 2 }); }
      else for (let k = 0; k < 5; k++) { const a = k * 1.2566; this.cyl(K.steel, x + Math.cos(a) * ri * .5, r + Math.sin(a) * ri * .5, fz + s * .01, .025, .025, .04, 6, { rx: Math.PI / 2 }); } });
    if (o.dual && this.L < 2) { const q = z - s * (w + .05 + w / 2); this.part(o.part || 'wheel', x, r, q, () => this.cyl(K.rub, x, r, q, r, r, w, this.L ? 10 : 18, { rx: Math.PI / 2 })); } return this; }
  axle(x, r, w) { return this.part('still', 0, 0, 0, () => { this.box(K.frame, x, r, 0, .13, .13, w); this.near(() => this.cyl(K.frame, x, r, 0, .17, .17, .34, 10, { rx: Math.PI / 2 })); }); }
  // curved mudguard over a wheel at x with centre height y
  mudguard(x, y, r, z, w, mt = K.plas, a0 = .25, a1 = 2.9) { const n = this.L ? 5 : 9, P = [], I = [], J = []; for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * i / n; for (const zz of [z - w / 2, z + w / 2]) P.push(x + Math.cos(a) * r, y + Math.sin(a) * r, zz); } for (let i = 0; i < n; i++) { const a = i * 2; I.push(a, a + 2, a + 1, a + 1, a + 2, a + 3); J.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } this.mesh(mt, P, I, 1); return this.mesh(K.blk, P, J, 1); }
  // THE BODY. o: {w, line: [[x, y, key], ..] profile from front bottom over the roof to rear bottom, key = material of the stretch that ENDS here (a paint, b second paint, g glass, k dark, w white, - open),
  // wins: [[[x, y], ..], ..] side windows, arch: [[x, r, y]], base: y of the lower edge, warp: {nf, nr: rounding of nose and tail in plan, tf, tr: taper of nose and tail, th: leaning in of the sides above yb, e: rounding of the roof edge}, pa / ps: paint slot of skin / sides}
  shell(o) { const L = this.L, hw = o.w / 2, wp = o.warp || {}, line = o.line, xs = line.map(p => p[0]), xf = Math.max(...xs), xr = Math.min(...xs), yt = Math.max(...line.map(p => p[1])), yb = wp.yb ?? 1, zf = wp.zf || 1.2;
    const W = this.W = (x, y, z) => { const u = Math.min(1, Math.abs(z) / hw), kf = Math.max(0, Math.min(1, (x - xf + zf) / zf)), kr = Math.max(0, Math.min(1, (xr + zf - x) / zf)), h = Math.max(0, (y - yb) / (yt - yb)), u4 = u * u * u * u; return [x - (wp.nf || 0) * u4 * kf * kf + (wp.nr || 0) * u4 * kr * kr, y - (wp.e || 0) * u4 * u4 * Math.min(1, h * 1.6), z * (1 - (wp.th || 0) * Math.pow(h, 1.25) - (wp.tf || 0) * kf * kf * kf - (wp.tr || 0) * kr * kr * kr)]; };
    const mt = { a: K.P, b: K.P, g: L ? K.pane : K.glass, k: K.plas, c: K.chrome, w: K.white }, pk = { a: o.pa ?? 1, b: 2 };
    const cols = L == 0 ? [-1, -.94, -.8, -.45, 0, .45, .8, .94, 1] : L == 1 ? [-1, -.85, 0, .85, 1] : [-1, 1];
    const strip = (pts, key, inn) => { const P = [], I = [], q = cols.length; for (const p of pts) for (const u of cols) P.push(...W(p[0], p[1] - (inn ? .03 : 0), u * hw * (inn ? .985 : 1))); for (let i = 0; i < pts.length - 1; i++) for (let j = 0; j < q - 1; j++) { const a = i * q + j, b = a + q; inn ? I.push(a, a + 1, b, b, a + 1, b + 1) : I.push(a, b, a + 1, b, b + 1, a + 1); } this.paint(inn ? 0 : pk[key] || 0, () => this.mesh(inn ? K.trim : mt[key], P, I, o.crease)); };
    let run = [line[0]], key = null; const flush = () => { if (run.length > 1 && key != '-') { strip(run, key); if (!L && o.inner !== false && key != 'g') strip(run, key, true); } }; for (let i = 1; i < line.length; i++) { const k = line[i][2] || 'a'; if (key != null && k != key) { flush(); run = [line[i - 1]]; } key = k; run.push(line[i]); } flush();
    const base = o.base ?? line[line.length - 1][1], low = [], n = L == 0 ? 12 : L == 1 ? 7 : 4; low.push([xr, base]); for (const [ax, ar, ay = .5] of [...(o.arch || [])].sort((a, b) => a[0] - b[0])) { const s = Math.asin(Math.max(-1, Math.min(1, (base - ay) / ar))); for (let i = 0; i <= n; i++) { const a = Math.PI - s - (Math.PI - 2 * s) * i / n; low.push([ax + Math.cos(a) * ar, ay + Math.sin(a) * ar]); } } low.push([xf, base]);
    const near = (p, q) => Math.hypot(p[0] - q[0], p[1] - q[1]) < .02, out = [...low, ...line.filter(p => !near(p, low[0]) && !near(p, low[low.length - 1])).map(p => [p[0], p[1]])], wins = o.wins || [];
    const cut = L == 0 ? o.cutR || [] : [], side = (poly, holes, mat, pk, dz, inn) => { if (holes && cut.length) { for (const sg of [1, -1]) half(poly, sg > 0 ? [...holes, ...cut] : holes, mat, pk, dz, inn, sg); return; } half(poly, holes, mat, pk, dz, inn, 0); }, half = (poly, holes, mat, pk, dz, inn, only) => { const s = new THREE.Shape(poly.map(p => new THREE.Vector2(p[0], p[1]))); if (holes) for (const h of holes) s.holes.push(new THREE.Path(h.map(p => new THREE.Vector2(p[0], p[1])))); const f = new THREE.ShapeGeometry(s, 1), p = f.attributes.position, ix = f.index.array; for (const sg of only ? [only] : [1, -1]) { const P = [], I = []; for (let i = 0; i < p.count; i++) { const q = W(p.getX(i), p.getY(i), hw * sg); P.push(q[0], q[1], q[2] + dz * sg); } const fl = (sg > 0) != !!inn; for (let i = 0; i < ix.length; i += 3) fl ? I.push(ix[i], ix[i + 1], ix[i + 2]) : I.push(ix[i], ix[i + 2], ix[i + 1]); this.paint(pk, () => this.mesh(mat, P, I, .5)); } };
    side(out, L == 0 ? wins : null, K.P, o.ps ?? o.pa ?? 1, 0); if (!L && o.inner !== false && wins.length) side(out, wins, K.trim, 0, -.035, true); for (const h of wins) side(h, null, L ? K.pane : K.glass, 0, L == 0 ? -.012 : L == 1 ? .012 : .03);
    if (!L) for (const [ax, ar, ay = .5] of o.arch || []) this.both(s => { const P = [], I = [], z1 = hw - .015, z0 = Math.max(.1, hw - .42); for (let i = 0; i <= 12; i++) { const a = Math.PI * i / 12; for (const z of [z0, z1]) P.push(ax + Math.cos(a) * ar, ay + Math.sin(a) * ar, z * s); } for (let i = 0; i < 12; i++) { const a = i * 2, q = [a, a + 1, a + 2, a + 1, a + 3, a + 2]; if (s < 0) q.reverse(); I.push(...q); } this.mesh(K.blk, P, I, 1); const D = [ax, ay, z0 * s], J = []; for (let i = 0; i <= 12; i++) D.push(ax + Math.cos(Math.PI * i / 12) * ar, ay + Math.sin(Math.PI * i / 12) * ar, z0 * s); for (let i = 1; i <= 12; i++) s > 0 ? J.push(0, i, i + 1) : J.push(0, i + 1, i); this.mesh(K.blk, D, J, 1); });
    if (!L) for (const h of wins) for (const s of [1, -1]) for (let i = 0; i < h.length; i++) this.bar(K.blk, W(...h[i], hw * s), W(...h[(i + 1) % h.length], hw * s), .022, .03);
    return this; }
  // thin dark joint line on both sides
  seam(pts, z, w = .012) { return this.near(() => this.both(s => { for (let i = 0; i < pts.length - 1; i++) this.bar(K.blk, this.W(...pts[i], z * s), this.W(...pts[i + 1], z * s), w, .012); })); }
  // somebody in the seat when no real person rides along. x, y, z = hips; facing +x
  driver(x, y, z, o = {}) { if (this.L == 2) return this; return this.part('driver', x, y, z, () => { const hv = o.hv, sh = f => hv ? f(K.hv) : this.paint(3, () => f(K.S)), L = this.L;
      sh(q => { this.bx(q, x - .02, y + .33, z, .24, .5, .4, { b: .07, rz: .1 }); this.both(s => this.bar(q, [x - .03, y + .5, z + s * .22], [x + .14, y + .27, z + s * .27], .1)); }); if (hv && !L) this.box(K.white, x - .02, y + .3, z, .27, .05, .42, { rz: .1 });
      this.paint(4, () => { this.sphere(K.S, x + .01, y + .74, z, .115, L ? 6 : 12); this.both(s => this.bar(K.S, [x + .14, y + .27, z + s * .27], [x + (o.reach || .42), y + .34, z + s * .15], .07)); if (!L) this.cyl(K.S, x - .01, y + .62, z, .055, .06, .12, 8); });
      if (o.helmet) { this.sphere(m(o.helmet, { r: .4 }), x, y + .785, z, .13, L ? 6 : 10); if (!L) this.box(m(o.helmet, { r: .4 }), x + .12, y + .79, z, .09, .02, .2); } else this.sphere(m('#2b1d14', { r: .9 }), x - .025, y + .775, z, .118, L ? 6 : 10);
      if (!L) this.both(s => { this.bar(K.dark, [x, y + .06, z + s * .1], [x + .42, y + .1, z + s * .12], .14); this.bar(K.dark, [x + .42, y + .08, z + s * .12], [x + .5, y - .33, z + s * .12], .11); this.box(K.blk, x + .55, y - .36, z + s * .12, .24, .08, .09); }); }); }
  seat(x, y, z, o = {}) { return this.mid(() => { const q = o.mt || K.seat; this.bx(q, x, y - .06, z, .5, .13, .48, { b: .04 }); this.bx(q, x - .27, y + .3, z, .12, .68, .46, { b: .05, rz: .14 }); this.near(() => { this.bx(q, x - .36, y + .72, z, .09, .17, .26, { b: .03, rz: .14 }); this.box(K.blk, x, y - .24, z, .3, .24, .34); }); }); }
  steering(x, y, z, r = .21) { return this.near(() => { this.torus(K.blk, x, y, z, r, .016, { ry: Math.PI / 2, rx: -.5, seg: 18 }); this.bar(K.blk, [x, y, z], [x + .28, y - .3, z], .05); this.box(K.blk, x, y, z, .02, .05, r * 1.9); }); }
  mirror(x, y, z, s, h = .5) { this.near(() => { for (const k of [.5, -.3]) this.bar(K.blk, [x - .05, y + h * k, z - s * .03], [x + .16, y + h * k, z + s * .2], .025); }); return this.mid(() => { this.bx(K.plas, x + .17, y, z + s * .24, .09, h, .22, { b: .03 }); this.near(() => this.box(K.chrome, x + .122, y, z + s * .24, .006, h * .84, .18)); }); }
  lampBox(kind, mt, x, y, z, w, h, d) { return this.lamp(kind, () => this.bx(mt, x, y, z, w, h, d, { b: .012 })); }
  // rear lamp cluster for one side: red, amber, white
  tails(x, y, z, s, o = {}) { const w = o.w || .34, h = o.h || .13; this.lampBox('tail', K.red, x, y, z, .04, h, w * .5); return this.mid(() => { this.lampBox(s > 0 ? 'right' : 'left', K.amber, x, y, z + s * w * .37, .04, h, w * .22); this.lampBox('back', K.lens, x, y, z - s * w * .37, .04, h, w * .2); }); }
  beacon(x, y, z, r = .08) { this.mid(() => this.cyl(K.blk, x, y + .02, z, r * 1.1, r * 1.1, .04, this.seg(10))); return this.lamp('beacon', () => this.cyl(K.amber, x, y + .04 + r * .8, z, r * .8, r, r * 1.6, this.seg(12))); }
  done() { const out = {}; for (const k of ['o', 'g']) { const g = this[k].geo(); if (g) { g.setAttribute('aPart', new THREE.Float32BufferAttribute(this.x[k].a, 4)); g.setAttribute('aExt', new THREE.Float32BufferAttribute(this.x[k].b, 4)); } out[k] = g; } out.tris = (this.o.i.length + this.g.i.length) / 3; return out; }
}
export { m };
