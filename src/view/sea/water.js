// THE WATER: one mesh around the camera, fine near and coarse far, really moved by the waves of src/shared/waves.js; everything else happens per pixel:
// ripples, colour by depth, mirrored sky, sun glitter, mirrored ships, foam at walls, hulls and crests, streaks of light at night.
import * as THREE from 'three';
import { WATER, MASTS } from '../../shared/layout.js'; import { GLSL_WAVES, NW, MAP, seaMap, amps } from '../../shared/waves.js'; import { U } from '../../kit.js'; import { half } from '../../shared/hull.js';
export const NH = 8; // hulls that are mirrored and foam at the waterline
// a tile of ripples: slope in rg, height in b, foam bubbles in a. Whole waves only, so it repeats without a seam
function ripples(n = 256) { const H = new Float32Array(n * n), F = new Float32Array(n * n); let s = 11; const R = () => (s = (s * 16807) % 2147483647) / 2147483647; const W = []; for (let i = 0; i < 52; i++) { const f = 2 + Math.pow(R(), 1.5) * 19, a = R() * 6.283; W.push([Math.round(Math.cos(a) * f), Math.round(Math.sin(a) * f), R() * 6.283, 1 / Math.pow(f, 1.25)]); }
  const T = new Float32Array(1024); for (let i = 0; i < 1024; i++) T[i] = Math.sin(i / 1024 * 6.283185); for (const [a, b, p, q] of W) for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) H[y * n + x] += T[((a * x + b * y) / n * 1024 + p * 163 + 1048576) & 1023] * q;
  for (const cells of [9, 19, 41]) { const P = Array.from({ length: cells * cells }, () => [R(), R()]); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const u = x / n * cells, v = y / n * cells, i = u | 0, j = v | 0; let d1 = 9, d2 = 9; for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) { const q = P[((j + b + cells) % cells) * cells + (i + a + cells) % cells], d = Math.hypot(i + a + q[0] - u, j + b + q[1] - v); if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) d2 = d; } F[y * n + x] += (1 - Math.min(1, (d2 - d1) * 2.6)) * (cells == 9 ? .5 : cells == 19 ? .32 : .22); } } // foam: threads between bubbles
  const D = new Uint8Array(n * n * 4), at = (x, y) => H[((y + n) % n) * n + (x + n) % n]; let m = 0; for (const v of H) m = Math.max(m, Math.abs(v)); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = y * n + x, g = 9 / m; D[i * 4] = 127.5 + Math.max(-127, Math.min(127, (at(x + 1, y) - at(x - 1, y)) * 60 * g)); D[i * 4 + 1] = 127.5 + Math.max(-127, Math.min(127, (at(x, y + 1) - at(x, y - 1)) * 60 * g)); D[i * 4 + 2] = 127.5 + H[i] / m * 127; D[i * 4 + 3] = Math.min(255, F[i] * 255); }
  const t = new THREE.DataTexture(D, n, n); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t; }
function bedTexture() { const m = seaMap(), n = m.w * m.h, D = new Uint8Array(n * 4); for (let i = 0; i < n; i++) { D[i * 4] = Math.max(0, Math.min(255, (m.d[i] + 16) * 2)); D[i * 4 + 1] = Math.max(0, Math.min(255, m.dep[i] * 12.75)); D[i * 4 + 3] = 255; } const t = new THREE.DataTexture(D, m.w, m.h); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t; }
export const shared = {}; // textures and uniforms that the wakes use as well
export const VERT_HEAD = `${GLSL_WAVES}
uniform sampler2D tBed;const vec4 MB=vec4(${MAP.x0.toFixed(1)},${MAP.z0.toFixed(1)},${(1 / (MAP.cell * MAP.w)).toFixed(8)},${(1 / (MAP.cell * MAP.h)).toFixed(8)});
vec2 bedAt(vec2 p){vec4 t=texture2D(tBed,clamp((p-MB.xy+${(MAP.cell / 2).toFixed(1)})*MB.zw,.002,.998));return vec2(t.r*127.5-16.,t.g*20.);}
`;
const LIGHT = `float hsh(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}`;
export function makeWater(E) {
  const NR = 150, NA = 300, pos = new Float32Array((NR + 1) * (NA + 1) * 3), I = new Uint32Array(NR * NA * 6); let k = 0; for (let i = 0; i <= NR; i++) for (let j = 0; j <= NA; j++) { pos[k++] = i / NR; pos[k++] = j / NA; pos[k++] = 0; } k = 0; for (let i = 0; i < NR; i++) for (let j = 0; j < NA; j++) { const a = i * (NA + 1) + j, b = a + NA + 1; I[k++] = a; I[k++] = a + 1; I[k++] = b; I[k++] = b; I[k++] = a + 1; I[k++] = b + 1; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); const fineI = new THREE.BufferAttribute(I, 1), J = new Uint32Array(NR * NA / 4 * 6); k = 0; for (let i = 0; i < NR; i += 2) for (let j = 0; j < NA; j += 2) { const a = i * (NA + 1) + j, b = a + 2 * (NA + 1); J[k++] = a; J[k++] = a + 2; J[k++] = b; J[k++] = b; J[k++] = a + 2; J[k++] = b + 2; } const wideI = new THREE.BufferAttribute(J, 1); /* every second line, for a high camera */ g.setIndex(fineI);
  const V4 = () => Array.from({ length: NH }, () => new THREE.Vector4()), V3 = () => Array.from({ length: NH }, () => new THREE.Color()), own = { uC: { value: new THREE.Vector4() }, uS: { value: new THREE.Vector4() }, uHullA: { value: V4() }, uHullB: { value: V4() }, uHullC: { value: V3() }, uHullD: { value: V3() }, uWind: { value: 4 }, uRain: { value: 0 }, fogC: { value: new THREE.Color() }, fogN: { value: new THREE.Vector2() } };
  Object.assign(shared, { uAmp: { value: new Float32Array(NW) }, uWT: { value: 0 }, tRip: { value: ripples() }, tBed: { value: bedTexture() }, uNight: U.uNight, fogC: own.fogC, fogN: own.fogN, sunC: E.S.skyU.sunC, hor: E.S.skyU.hor, top: E.S.skyU.top });
  const uniforms = { ...THREE.UniformsUtils.clone(THREE.UniformsLib.lights), ...own, ...shared, sunD: E.S.skyU.sunD, cloud: E.S.skyU.cloud, uGlow: U.uGlow };
  const mat = new THREE.ShaderMaterial({ uniforms, lights: true, toneMapped: false,
    vertexShader: `${VERT_HEAD}
uniform vec4 uC,uS;varying vec2 vP;varying vec3 vW;varying float vH;
#include <common>
#include <shadowmap_pars_vertex>
void main(){float u=position.x,e=(exp(uS.x*u)-1.)/(exp(uS.x)-1.);float r=uS.y*e;float an=uS.z+(position.y-.5)*uS.w;vec2 p=uC.xy+vec2(cos(an),sin(an))*r;
float cell=uC.w*max(uS.y*uS.x*exp(uS.x*u)/(exp(uS.x)-1.)/${NR.toFixed(1)},r*uS.w/${NA.toFixed(1)});vec2 bd=bedAt(p);vec3 o=waveAt(p,wsm(.2,4.5,bd.y),max(cell,.05));o*=1.-smoothstep(1500.,3000.,r);
vP=p;vec4 worldPosition=vec4(p.x+o.x,${WATER.toFixed(2)}+o.y,p.y+o.z,1.);vW=worldPosition.xyz;vH=o.y;vec3 objectNormal=vec3(0.,1.,0.);vec3 transformedNormal=normalMatrix*objectNormal;
#include <shadowmap_vertex>
gl_Position=projectionMatrix*viewMatrix*worldPosition;}`,
    fragmentShader: `${VERT_HEAD}${LIGHT}
uniform sampler2D tRip;uniform vec4 uHullA[${NH}],uHullB[${NH}];uniform vec3 uHullC[${NH}],uHullD[${NH}];uniform float uNight,uWind,uRain,cloud;uniform vec3 top,hor,sunC,sunD,uGlow,fogC;uniform vec2 fogN;varying vec2 vP;varying vec3 vW;varying float vH;
#include <common>
#include <packing>
#include <lights_pars_begin>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
const float MX[${MASTS.xs.length}]=float[${MASTS.xs.length}](${MASTS.xs.map(v => v.toFixed(1)).join()});
vec3 skyAt(vec3 d){float h=max(d.y,0.);vec3 c=mix(hor,top,pow(1.-exp(-h*3.6),.9));float s=max(dot(d,sunD),0.);return c+sunC*(pow(s,6.)*.12+pow(s,60.)*.2)*(1.-cloud*.8);}
void main(){vec3 toC=cameraPosition-vW;float dist=length(toC);vec3 V=toC/dist;float px=dist*.0011/max(.12,V.y);vec2 bd=bedAt(vP);float shoal=wsm(.2,4.5,bd.y);
 vec3 sl=waveSlope(vP,shoal,px);sl.xy*=.35+1.3*texture2D(tRip,vP/260.+vec2(.003,-.002)*uWT).b;float t=uWT;float rough=.5+.5*swellAt(vP);float w=clamp(uWind/8.,.25,1.3);
 vec4 r1=mix(texture2D(tRip,vP/37.+vec2(.011,.007)*t),texture2D(tRip,vec2(vP.x*.8+vP.y*.6,vP.y*.8-vP.x*.6)/171.+vec2(.004,.003)*t),smoothstep(250.,900.,dist)*.75),r2=texture2D(tRip,vec2(vP.y,-vP.x)/13.7+vec2(-.019,.023)*t),r3=texture2D(tRip,vec2(vP.x+vP.y,vP.y-vP.x)/5.1+vec2(.04,-.03)*t,-.7);vec4 r4=texture2D(tRip,vec2(vP.x*.9-vP.y*.44,vP.y*.9+vP.x*.44)/2.3+vec2(-.07,.05)*t,-.7);
 float gust=smoothstep(.25,.75,texture2D(tRip,vP/520.+vec2(.0021,.0013)*t).b);float ra=w*(.55+.9*gust);
 vec2 rip=((r1.rg-.5)*.30+(r2.rg-.5)*.26+(r3.rg-.5)*.22*(1.-smoothstep(120.,420.,dist))+(r4.rg-.5)*.24*(1.-smoothstep(12.,70.,dist)))*ra;if(uRain>.02){vec4 q=texture2D(tRip,vP/1.7+vec2(.3,.21)*t);rip+=(q.rg-.5)*.35*uRain*(1.-smoothstep(40.,160.,dist));}
 vec2 s=sl.xy+rip;vec3 N=normalize(vec3(-s.x,1.,-s.y));float nv=max(dot(N,V),.02);float F=.02+.98*pow(1.-nv,5.);F*=1.-.35*smoothstep(200.,1500.,dist);
 vec3 R=reflect(-V,N);R.y=abs(R.y)+.015;R=normalize(R);
 // hulls: foam along the side, and the mirror image of ship and boxes
 float hull=99.,shade=1.;vec3 mir=vec3(0.);float hit=0.,best=1e6;vec3 Rs=reflect(-V,normalize(vec3(-s.x,1./mix(1.5,.45,smoothstep(60.,500.,dist)),-s.y)));Rs.y=abs(Rs.y)+.02;Rs=normalize(Rs);
 for(int i=0;i<${NH};i++){vec4 A=uHullA[i],B=uHullB[i];if(B.x<1.)continue;vec2 d=vP-A.xy;if(dot(d,d)>160000.)continue;vec2 q=vec2(d.x*A.z-d.y*A.w,d.x*A.w+d.y*A.z);float u=clamp((q.x-B.x*.36)/(B.x*.64),0.,1.),ua=clamp((-q.x-B.x*.62)/(B.x*.38),0.,1.),b=B.y*(1.-pow(u,1.75))*(1.-.52*ua*ua);vec2 e=vec2(abs(q.x)-B.x,abs(q.y)-b);hull=min(hull,length(max(e,0.))+min(max(e.x,e.y),0.));
  vec3 dr=vec3(Rs.x*A.z-Rs.z*A.w,Rs.y,Rs.x*A.w+Rs.z*A.z);vec2 inv=1./(abs(dr.xz)+1e-4)*sign(dr.xz+1e-6);vec2 bx=vec2(B.x*.94,B.y);vec2 t0=(-bx*sign(inv)-q)*inv,t1=(bx*sign(inv)-q)*inv;float a=max(max(t0.x,t0.y),0.),z=min(t1.x,t1.y);
  if(z>a&&a<best){float y=dr.y*a+.0;vec3 h=vec3(q.x,0.,q.y)+dr*a;float inX=1.-smoothstep(.72,.9,abs(h.x)/B.x);float endF=1.-smoothstep(.70,.93,abs(h.x)/B.x);float topY=mix(B.z,B.w,inX);if(y<topY){best=a;float bay=floor(h.x/14.4),tier=floor((y-B.z)/2.72),row=floor(h.z/2.54);vec3 bc=.5+.5*cos(6.283*(hsh(vec2(bay+row*7.,tier+float(i)*13.))+vec3(0.,.33,.6)));bc=mix(vec3(dot(bc,vec3(.33))),bc,.55)*.42;if(uHullD[i].g>.5)bc=mix(vec3(.80,.80,.77),vec3(.10,.15,.18),mix(step(.42,fract(y/2.85))*step(.25,fract(h.x/2.9)),.42,smoothstep(40.,140.,dist))*.75);vec3 c=y<B.z?uHullC[i]:bc;float lit=.35+.55*max(0.,dot(sunD,normalize(vec3(V.x,.6,V.z))));mir=c*(sunC*lit*(1.-uNight*.9)+hor*.5);float wn=mix(step(.6,hsh(vec2(floor(h.x/2.6),floor(y/2.9)))),.3+.2*hsh(vec2(floor(h.x/9.),2.)),smoothstep(30.,160.,dist));mir+=uGlow*uNight*wn*uHullD[i].r*step(B.z,y);hit=(1.-smoothstep(topY-5.,topY+.5,y))*endF;}}}
 float sh=getShadowMask();float sunUp=clamp(sunD.y*2.2+.1,0.,1.);
 vec3 deep=vec3(.007,.085,.120),mid=vec3(.012,.165,.190),shal=vec3(.10,.46,.40);float dp=bd.y;vec3 body=mix(shal,mix(mid,deep,smoothstep(5.,17.,dp)),1.-exp(-dp*.30));body=mix(body,vec3(.40,.36,.24),exp(-dp*2.2)*.6);body*=.80+.38*gust;
 float crest=clamp(.5+sl.z*1.1,0.,1.);body+=vec3(.01,.12,.11)*crest*crest*.5*rough*(.35+.65*max(0.,dot(-V.xz,normalize(sunD.xz+1e-4))));
 body*=1.+clamp(dot(s,normalize(sunD.xz+1e-4))*-2.6,-.45,.8);
 vec3 amb=hor*.55+top*.35;vec3 lightIn=amb+sunC*sunUp*(.55+.45*sh)*.95*(1.-cloud*.45);vec3 c=body*lightIn;
 vec3 rf=skyAt(R);
 // quay wall, waterfront and the lights behind it, seen in the water from the south
 if(R.z<-.02&&vP.x>-560.&&vP.x<960.){float tq=(vP.y)/-R.z;vec3 h=vec3(vP.x,0.,vP.y)+R*tq;if(tq>0.&&h.x>-560.&&h.x<930.){float wall=1.-smoothstep(2.6,3.4,h.y);rf=mix(rf,vec3(.20,.20,.19)*(sunC*.35*(1.-uNight)+hor*.6),wall);}
  if(uNight>.02){float tm=(vP.y+60.)/-R.z;vec3 m=vec3(vP.x,0.,vP.y)+R*tm;if(m.x<360.){float dm=1e5;for(int i=0;i<${MASTS.xs.length};i++)dm=min(dm,abs(m.x-MX[i]));float g=exp(-dm*dm*.012)*exp(-pow((m.y-33.)/13.,2.))*2.6+exp(-dm*.05)*exp(-m.y*.09)*.22;rf+=uGlow*g*uNight;}else if(m.x<960.){float cx=floor(m.x/11.),on=hsh(vec2(cx,3.));float fx=abs(fract(m.x/11.)-.5);float g=step(.35,on)*exp(-fx*fx*40.)*exp(-pow((m.y-6.-on*7.)/5.,2.))*1.5;rf+=mix(uGlow,vec3(1.,.55,.25),on)*g*uNight;}}}
 rf=mix(rf,mir,hit*(1.-smoothstep(260.,700.,best))*.92);
 c=mix(c,rf,F);
 // sun on the ripples: broad glow far away, single sparks near by
 vec3 Hv=normalize(V+sunD);vec3 Ng=normalize(vec3(-s.x*1.5,1.,-s.y*1.5));float nh=max(dot(Ng,Hv),0.);float gl=pow(nh,900.)*3.5*(1.-smoothstep(60.,500.,dist));
 // glitter: how much of the water leans the right way (envelope), cut into dashes whose size stays the same on the screen, so that the path sparkles up to the horizon
 {vec2 need=Hv.xz/max(Hv.y,.08),dm=need+sl.xy;float sg=.085+.05*w;float env=exp(-dot(dm,dm)/(2.*sg*sg));float az=atan(toC.z,toC.x);vec2 q=vec2(az*7.002817,log(dist)*3.4);float a=textureLod(tRip,q+vec2(.03,.21)*t+rip*.6,0.).b,b=textureLod(tRip,q*vec2(2.,1.9)+vec2(-.05,.33)*t+rip*.8,0.).b,c2=textureLod(tRip,q*vec2(.25,.31)+vec2(.01,.05)*t,0.).b;float sp=smoothstep(.56,.74,a*.55+b*.45+(c2-.5)*.22);gl+=env*(.10+sp*4.6);}
c+=sunC*gl*sh*(1.-hit)*(1.-cloud*.75)*mix(1.,1.7,uNight);
 // foam: at the edge of the land, along hulls, on crests out at sea
 vec4 fo=texture2D(tRip,vP/9.+vec2(.004,-.006)*t+rip*.3);vec4 fo2=texture2D(tRip,vP/23.-vec2(.005,.003)*t);float bub=fo.a*.65+fo2.a*.5;
 float lap=.5+.5*sin(t*.9+vP.x*.06+vP.y*.05+fo2.b*5.);float e1=1.-smoothstep(.2,2.2+2.6*lap*(1.-smoothstep(4.,12.,dp))+1.2*fo2.b,bd.x);float e2=(1.-smoothstep(-.5,.35+.35*lap,hull))*.42;float flat_=1.-smoothstep(.06,.13,dp/max(bd.x,1.));float ln=pow(.5+.5*sin(bd.x*.40+t*.7+r1.b*5.),12.);float surf=ln*flat_*smoothstep(1.,3.,bd.x)*(1.-smoothstep(12.,34.,bd.x))*(.75+.5*gust);float edge=max(max(e1,e2),surf);float foam=smoothstep(1.05-edge*1.05,1.45-edge*.85,bub+edge*.55);
 float cap=smoothstep(.36,.62,sl.z)*smoothstep(4.5,9.,uWind)*rough;foam=max(foam,cap*smoothstep(.45,.75,bub)*.8);foam*=1.-smoothstep(900.,2200.,dist);
 vec3 fl=(amb*1.1+sunC*sunUp*(.35+.65*sh))*.80;fl=mix(fl,vec3(dot(fl,vec3(.333)))*vec3(.42,.43,.44),uNight);c=mix(c,fl,foam*(.85-.35*uNight));
 c*=1.-.35*(1.-smoothstep(-1.,5.,hull)); // dark under the side of a ship
 c=mix(c,fogC,smoothstep(fogN.x,fogN.y,dist));gl_FragColor=vec4(c,1.);}` });
  const mesh = new THREE.Mesh(g, mat); mesh.frustumCulled = false; mesh.receiveShadow = true; mesh.renderOrder = 4; mesh.name = 'water';
  const D = new THREE.Vector3(); let n = 0;
  return { mesh, hull(x, z, ry, L, B, deck, top, col, lights = 1, white = 0) { if (n >= NH) return; own.uHullA.value[n].set(x, z, Math.cos(ry), Math.sin(ry)); own.uHullB.value[n].set(L / 2, B / 2, deck, top); own.uHullC.value[n].copy(col); own.uHullD.value[n].setRGB(lights, white, 0); n++; }, begin() { n = 0; for (const v of own.uHullB.value) v.x = 0; },
    update(cam, sim, alpha) { const h = sim.harbour, w = sim.weather; if (h) { shared.uWT.value = h.pwt + (h.wt - h.pwt) * alpha; shared.uAmp.value.set(h.A); } else amps(w, shared.uAmp.value); own.uWind.value = w.wind ?? 4; own.uRain.value = w.kind == 'rain' ? w.amount ?? .5 : 0; const f = E.S.scene.fog; own.fogC.value.copy(f.color); own.fogN.value.set(f.near, f.far);
      // the mesh: from a point a little behind the foot of the camera, a fan towards where it looks; a full circle when it looks down
      const y = Math.max(1.5, cam.position.y - WATER); { const q = y > 150 ? wideI : fineI; if (g.index != q) g.setIndex(q); own.uC.value.w = q == wideI ? 2 : 1; } cam.getWorldDirection(D); const l = Math.hypot(D.x, D.z) || 1e-3, half = Math.min(1.45, Math.atan(Math.tan(cam.fov * Math.PI / 360) * cam.aspect) / Math.max(.3, l) + .28), down = -D.y > .8, back = down ? 0 : Math.max(4, y * .25); const cx = cam.position.x - D.x / l * back, cz = cam.position.z - D.z / l * back; own.uC.value.x = cx; own.uC.value.y = cz; const R = 7200, s0 = Math.max(.35, y * .022); let G = 4; for (let i = 0; i < 24; i++) G += Math.log(R * G / (Math.exp(G) - 1) / NR / s0) * .8; G = Math.max(.5, Math.min(12, G)); own.uS.value.set(G, R, Math.atan2(D.z, D.x), down ? 6.2832 : Math.min(6.2832, half * 2)); } };
}
