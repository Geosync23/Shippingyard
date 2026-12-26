// THE WATER: one mesh around the camera, fine near and coarse far, really moved by the waves of src/shared/waves.js; everything else happens per pixel:
// ripples, colour by depth, mirrored sky, sun glitter, mirrored ships, foam at walls, hulls and crests, streaks of light at night.
import * as THREE from 'three';
import { WATER, MASTS } from '../../shared/layout.js'; import { GLSL_WAVES, NW, MAP, seaMap, amps } from '../../shared/waves.js'; import { U } from '../../kit.js'; import { rippleTile, RMS } from './ripples.js';
export const NH = 8; // hulls that are mirrored and foam at the waterline
function bedTexture() { const m = seaMap(), n = m.w * m.h, D = new Uint8Array(n * 4); for (let i = 0; i < n; i++) { D[i * 4] = Math.max(0, Math.min(255, (m.d[i] + 16) * 2)); D[i * 4 + 1] = Math.max(0, Math.min(255, m.dep[i] * 12.75)); D[i * 4 + 3] = 255; } const t = new THREE.DataTexture(D, m.w, m.h); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t; }
export const shared = {}; // textures and uniforms that the wakes use as well
export const VERT_HEAD = `${GLSL_WAVES}
uniform sampler2D tBed;const vec4 MB=vec4(${MAP.x0.toFixed(1)},${MAP.z0.toFixed(1)},${(1 / (MAP.cell * MAP.w)).toFixed(8)},${(1 / (MAP.cell * MAP.h)).toFixed(8)});
vec2 bedAt(vec2 p){vec4 t=texture2D(tBed,clamp((p-MB.xy+${(MAP.cell / 2).toFixed(1)})*MB.zw,.002,.998));return vec2(t.r*127.5-16.,t.g*20.);}
`;
// three sizes of the ripple tile, turned against each other and drifting with the wind. TA..TC: metres a tile covers
const RIPS = () => `const float TA=27.,TB=11.3,TC=4.3,RTOP=${shared.tRip.value.top.toFixed(6)},RMS=${RMS.toFixed(3)};
vec2 uvA(vec2 p){return vec2(p.x*.54-p.y*.84,p.x*.84+p.y*.54)/TA+vec2(-.046,.006)*uWT;}
vec2 uvB(vec2 p){return vec2(p.x*.91-p.y*.41,p.x*.41+p.y*.91)/TB+vec2(-.082,.021)*uWT;}
vec2 uvC(vec2 p){return vec2(p.x*.17-p.y*.985,p.x*.985+p.y*.17)/TC+vec2(-.16,-.05)*uWT;}
float ampR(float gust){return (.42+.085*uWind)*(.62+.62*gust);}
float shw(vec2 p){return .72+.28*chopAt(p)+.25*swellAt(p);}
`;
const LIGHT = `float hsh(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}`;
export function makeWater(E) {
  const NR = 150, NA = 300, pos = new Float32Array((NR + 1) * (NA + 1) * 3), I = new Uint32Array(NR * NA * 6); let k = 0; for (let i = 0; i <= NR; i++) for (let j = 0; j <= NA; j++) { pos[k++] = i / NR; pos[k++] = j / NA; pos[k++] = 0; } k = 0; for (let i = 0; i < NR; i++) for (let j = 0; j < NA; j++) { const a = i * (NA + 1) + j, b = a + NA + 1; I[k++] = a; I[k++] = a + 1; I[k++] = b; I[k++] = b; I[k++] = a + 1; I[k++] = b + 1; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); const fineI = new THREE.BufferAttribute(I, 1), J = new Uint32Array(NR * NA / 4 * 6); k = 0; for (let i = 0; i < NR; i += 2) for (let j = 0; j < NA; j += 2) { const a = i * (NA + 1) + j, b = a + 2 * (NA + 1); J[k++] = a; J[k++] = a + 2; J[k++] = b; J[k++] = b; J[k++] = a + 2; J[k++] = b + 2; } const wideI = new THREE.BufferAttribute(J, 1); /* every second line, for a high camera */ g.setIndex(fineI);
  const V4 = () => Array.from({ length: NH }, () => new THREE.Vector4()), V3 = () => Array.from({ length: NH }, () => new THREE.Color()), own = { uC: { value: new THREE.Vector4() }, uS: { value: new THREE.Vector4() }, uHullA: { value: V4() }, uHullB: { value: V4() }, uHullC: { value: V3() }, uHullD: { value: V3() }, uWind: { value: 4 }, uRain: { value: 0 }, uNH: { value: 0 }, fogC: { value: new THREE.Color() }, fogN: { value: new THREE.Vector2() } };
  Object.assign(shared, { uAmp: { value: new Float32Array(NW) }, uWT: { value: 0 }, tRip: { value: rippleTile() }, tBed: { value: bedTexture() }, uNight: U.uNight, fogC: own.fogC, fogN: own.fogN, sunC: E.S.skyU.sunC, hor: E.S.skyU.hor, top: E.S.skyU.top });
  const uniforms = { ...THREE.UniformsUtils.clone(THREE.UniformsLib.lights), ...own, ...shared, sunD: E.S.skyU.sunD, cloud: E.S.skyU.cloud, uGlow: U.uGlow };
  const coarse = shared.tRip.value.clone(); coarse.anisotropy = 2; coarse.needsUpdate = true; shared.tRip.value.anisotropy = 4; // anisotropy is what costs most in this shader
  const make = lite => new THREE.ShaderMaterial({ uniforms: lite ? { ...uniforms, tRip: { value: coarse } } : uniforms, lights: true, toneMapped: false, defines: lite ? { LITE: 1 } : {},
    vertexShader: `${VERT_HEAD}
uniform vec4 uC,uS;uniform sampler2D tRip;uniform float uWind;${RIPS()}varying vec2 vP;varying vec3 vW;varying float vH;
#include <common>
#include <shadowmap_pars_vertex>
void main(){float u=position.x,e=(exp(uS.x*u)-1.)/(exp(uS.x)-1.);float r=uS.y*e;float an=uS.z+(position.y-.5)*uS.w;vec2 p=uC.xy+vec2(cos(an),sin(an))*r;
float cell=uC.w*max(uS.y*uS.x*exp(uS.x*u)/(exp(uS.x)-1.)/${NR.toFixed(1)},r*uS.w/${NA.toFixed(1)});vec2 bd=bedAt(p);vec3 o=waveAt(p,wsm(.2,4.5,bd.y),max(cell,.05));o*=1.-smoothstep(1500.,3000.,r);
float gb=smoothstep(.25,.75,texture2D(tRip,p/520.+vec2(.0021,.0013)*uWT).b);float ft=(1.-smoothstep(.5,2.6,cell))*shw(p)*wsm(.3,3.,bd.y);if(ft>.001)o.y+=(textureLod(tRip,uvA(p),log2(max(1.,cell*512./TA))).b-.5)*2.*RTOP*TA*ampR(gb)*ft;
vP=p;vec4 worldPosition=vec4(p.x+o.x,${WATER.toFixed(2)}+o.y,p.y+o.z,1.);vW=worldPosition.xyz;vH=o.y;vec3 objectNormal=vec3(0.,1.,0.);vec3 transformedNormal=normalMatrix*objectNormal;
#include <shadowmap_vertex>
gl_Position=projectionMatrix*viewMatrix*worldPosition;}`,
    fragmentShader: `${VERT_HEAD}${LIGHT}
uniform float uWind;${RIPS()}uniform sampler2D tRip;uniform vec4 uHullA[${NH}],uHullB[${NH}];uniform vec3 uHullC[${NH}],uHullD[${NH}];uniform int uNH;uniform float uNight,uRain,cloud;
#ifdef LITE
#define FMIN .12
#define SHARP .6
#else
#define SHARP .8
#define FMIN .01
#endif
uniform vec3 top,hor,sunC,sunD,uGlow,fogC;uniform vec2 fogN;varying vec2 vP;varying vec3 vW;varying float vH;
#include <common>
#include <packing>
#include <lights_pars_begin>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
const float MX[${MASTS.xs.length}]=float[${MASTS.xs.length}](${MASTS.xs.map(v => v.toFixed(1)).join()});
vec3 skyAt(vec3 d){float h=max(d.y,0.);vec3 c=mix(hor,top,pow(1.-exp(-h*3.6),.9));float s=max(dot(d,sunD),0.);return c+sunC*(pow(s,6.)*.12+pow(s,60.)*.2)*(1.-cloud*.8);}
vec2 rot(vec2 v,float c,float s){return vec2(v.x*c+v.y*s,-v.x*s+v.y*c);} // slope of a turned tile back into the world
void main(){vec3 toC=cameraPosition-vW;float dist=length(toC);vec3 V=toC/dist;vec2 fx=dFdx(vP),fy=dFdy(vP);float px=min(max(length(fx),length(fy)),60.),pmin=max(1e-4,min(length(fx),length(fy)));vec2 bd=bedAt(vP);float shoal=wsm(.2,4.5,bd.y),t=uWT;
 float gust=smoothstep(.25,.75,texture2D(tRip,vP/520.+vec2(.0021,.0013)*t).b);
#ifdef LITE
 float patch_=.35+.3*gust;
#else
 float patch_=texture2D(tRip,vP/190.+vec2(-.004,.003)*t).b;
#endif
 // ---- slope of the surface: long waves, then three sizes of ripples; what is too fine for a pixel becomes roughness
 float ra=ampR(gust)*shw(vP)*wsm(.05,2.,bd.y),pq=mix(px,pmin,.45);vec3 fd=vec3(1.-smoothstep(TA*.03,TA*.16,pq),1.-smoothstep(TB*.03,TB*.16,pq),1.-smoothstep(TC*.03,TC*.16,pq));vec3 wg=vec3(.80,.62,.55);
 // a size that is too fine here is not read at all (gradients by hand, because these reads stand in branches)
 vec4 r1=vec4(.5),r2=r1,r3=r1;if(fd.x>.01)r1=textureGrad(tRip,uvA(vP),rot(fx,.54,-.84)*(SHARP/TA),rot(fy,.54,-.84)*(SHARP/TA));if(fd.y>FMIN)r2=textureGrad(tRip,uvB(vP),rot(fx,.91,-.41)*(SHARP/TB),rot(fy,.91,-.41)*(SHARP/TB));if(fd.z>FMIN)r3=textureGrad(tRip,uvC(vP),rot(fx,.17,-.985)*(SHARP/TC),rot(fy,.17,-.985)*(SHARP/TC));vec2 s1=(r1.rg-.5)*2.4,s2=(r2.rg-.5)*2.4,s3=(r3.rg-.5)*2.4;
 vec2 rip=(rot(s1,.54,.84)*wg.x*fd.x+rot(s2,.91,.41)*wg.y*fd.y+rot(s3,.17,.985)*wg.z*fd.z)*ra;if(uRain>.02&&pq<.2){vec4 q=textureGrad(tRip,vP/1.3+vec2(.9,.7)*t,fx/1.3,fy/1.3);rip+=(q.rg-.5)*.9*uRain*(1.-smoothstep(.03,.2,pq));}
 vec3 sl=waveSlope(vP,shoal,pq*1.4);sl.xy*=1.15;vec2 s=sl.xy+rip;float lost=RMS*ra*sqrt(max(0.,dot(wg*wg,1.-fd*fd)));float sig=sqrt(lost*lost+.0016);
 vec3 N=normalize(vec3(-s.x,1.,-s.y));float nv=dot(N,V);
 // facets that lean away from the eye are hidden behind others: bring them back to the edge of sight
 if(nv<.04){N=normalize(N+V*(.04-nv));nv=.04;}
 float F=.02+.98*pow(1.-nv,5.*exp(-2.69*sig))/(1.+22.7*pow(sig,1.5));
 vec3 R=reflect(-V,N);R.y=max(R.y,0.)+.02+sig*.55*(1.-R.y);R=normalize(R);
 // ---- what stands around the water is mirrored softly: the picture is stretched towards the eye, broken by the waves, and the edges get wider with distance
 vec2 vd=normalize(toC.xz+1e-4);float along=dot(s,vd);vec2 sm_=vd*along*.85+(s-vd*along)*.42;vec3 Nm=normalize(vec3(-sm_.x,1.,-sm_.y));vec3 Rs=reflect(-V,Nm);Rs.y=abs(Rs.y)+.015;Rs=normalize(Rs);float spread=.05+.42*ra*RMS+sig*.8;
 vec3 day=sunC*(1.-uNight*.92);vec3 rf=skyAt(R);float cover=0.;
 // hills behind the port, seen to the north
 {float n=smoothstep(.05,.5,-Rs.z)*(1.-smoothstep(900.,1300.,vP.y));float hz=Rs.x/max(.05,-Rs.z);float hh=.11+.014*sin(hz*7.)+.009*sin(hz*17.+1.);float k=n*(1.-smoothstep(hh-.05,hh+.07,Rs.y));rf=mix(rf,vec3(.045,.085,.032)*(day*.75+hor*.6),k*.62);cover=k*.4;}
 // quay wall, then the lamps behind it
 float wz=vP.x>345.&&vP.x<632.?-22.:0.;if(Rs.z<-.01&&vP.y>wz){float tq=(vP.y-wz)/-Rs.z;vec3 h=vec3(vP.x,0.,vP.y)+Rs*tq;float w=.5+tq*spread*.5;float k=(1.-smoothstep(3.2-w,3.2+w,h.y))*smoothstep(-600.,-540.,h.x)*(1.-smoothstep(915.,950.,h.x));rf=mix(rf,vec3(.19,.18,.16)*(day*.42+hor*.55),k*.85);cover=max(cover,k*.8);
  if(uNight>.02){float tm=(vP.y+60.)/-Rs.z;vec3 m=vec3(vP.x,0.,vP.y)+Rs*tm;float ws=1.+tm*spread*.05;if(m.x<360.){float dm=1e5;for(int i=0;i<${MASTS.xs.length};i++)dm=min(dm,abs(m.x-MX[i]));dm/=ws;float g=exp(-dm*dm*.016)*exp(-pow((m.y-33.)/13.,2.))*2.6/ws+exp(-dm*.05)*exp(-m.y*.09)*.22;rf+=uGlow*g*uNight*(1.-smoothstep(330.,360.,m.x));}else if(m.x<960.){float cx=floor(m.x/11.),on=hsh(vec2(cx,3.));float xx=abs(fract(m.x/11.)-.5);float g=step(.35,on)*exp(-xx*xx*40.)*exp(-pow((m.y-6.-on*7.)/5.,2.))*1.5*smoothstep(360.,380.,m.x);rf+=mix(uGlow,vec3(1.,.55,.25),on)*g*uNight;}}}
 // hulls with what is on deck
 float hull=99.;for(int i=0;i<${NH};i++){if(i>=uNH)break;vec4 A=uHullA[i],B=uHullB[i];vec2 d=vP-A.xy;float dd=dot(d,d);if(dd>250000.)continue;vec2 q=vec2(d.x*A.z-d.y*A.w,d.x*A.w+d.y*A.z);float u=clamp((q.x-B.x*.36)/(B.x*.64),0.,1.),ua=clamp((-q.x-B.x*.62)/(B.x*.38),0.,1.),b=B.y*(1.-pow(u,1.75))*(1.-.52*ua*ua);vec2 e=vec2(abs(q.x)-B.x,abs(q.y)-b);hull=min(hull,length(max(e,0.))+min(max(e.x,e.y),0.));
  vec2 dr=vec2(Rs.x*A.z-Rs.z*A.w,Rs.x*A.w+Rs.z*A.z);float zs=sign(q.y+1e-5);float tz=dr.y*zs<-.02?max(0.,(abs(q.y)-B.y)/(-dr.y*zs)):1e5;float xs=sign(q.x+1e-5);float tx=dr.x*xs<-.02?max(0.,(abs(q.x)-B.x*.95)/(-dr.x*xs)):1e5;
  float a1=tz,x1=q.x+dr.x*tz;float w1=3.5+a1*spread;float k1=a1<2000.?1.-smoothstep(B.x*1.05-w1*1.3,B.x*1.05+w1*.6,abs(x1)):0.;float a2=tx,z2=q.y+dr.y*tx;float k2=a2<2000.?1.-smoothstep(B.y-1.,B.y+1.+a2*spread*.3,abs(z2)):0.;
  float useSide=step(k2,k1);float a=mix(a2,a1,useSide),k=max(k1,k2);if(k<.004)continue;float hx=mix(xs*B.x,x1,useSide),y=Rs.y*a,wy=.35+a*spread*.42;float inX=1.-smoothstep(.70,.92,abs(hx)/B.x);float top_=mix(B.z,B.w,inX);k*=1.-smoothstep(top_-wy*1.4,top_+wy*.6,y);k*=1.-smoothstep(330.,500.,sqrt(dd));
  float bay=floor(hx/14.4),tier=floor((y-B.z)/2.72);vec3 bc=vec3(.13,.115,.11);
#ifndef LITE
 if(wy<3.2){vec3 b2=.5+.5*cos(6.283*(hsh(vec2(bay,tier+float(i)*13.))+vec3(0.,.33,.6)));bc=mix(b2*b2*.42,bc,smoothstep(.6,3.2,wy)*.85);}
#endif
 if(uHullD[i].g>.5)bc=mix(vec3(.78,.78,.75),vec3(.10,.15,.18),mix(step(.42,fract(y/2.85))*step(.25,fract(hx/2.9)),.42,smoothstep(.3,1.5,wy))*.7);
  vec3 col=mix(uHullC[i],bc,smoothstep(B.z-wy*.7,B.z+wy*.7,y));float lit=.30+.6*max(0.,dot(normalize(sunD.xz+1e-4),-normalize(Rs.xz+1e-4)))*step(.02,sunD.y);col*=day*lit+hor*.45+top*.12;
  if(uNight>.02){float wn=mix(step(.6,hsh(vec2(floor(hx/2.6),floor(y/2.9)))),.3+.2*hsh(vec2(floor(hx/9.),2.)),smoothstep(.4,1.6,wy));col+=uGlow*uNight*wn*uHullD[i].r*smoothstep(B.z-wy,B.z+wy,y);}col=mix(vec3(dot(col,vec3(.33))),col,.86);k*=.93*(.35+.65*exp(-a*.012));rf=mix(rf,col,k);cover=max(cover,k);}
 // ---- colour of the water itself: clear green-blue, lighter in the shallows and where the light shines through a crest
 float sh=1.;
#if defined(LITE)&&defined(USE_SHADOWMAP)&&NUM_DIR_LIGHT_SHADOWS>0
 if(dist<700.){vec4 k=vDirectionalShadowCoord[0];k.xyz/=k.w;if(k.x>0.&&k.x<1.&&k.y>0.&&k.y<1.&&k.z<1.)sh=texture2DCompare(directionalShadowMap[0],k.xy,k.z+directionalLightShadows[0].shadowBias);}
#elif !defined(LITE)
 if(dist<1100.)sh=getShadowMask();
#endif
 float sunUp=clamp(sunD.y*2.2+.1,0.,1.);float dp=bd.y;
 vec3 deep=vec3(.0035,.056,.068),mid=vec3(.008,.118,.132),shal=vec3(.085,.43,.37);vec3 body=mix(shal,mix(mid,deep,smoothstep(5.,17.,dp)),1.-exp(-dp*.30));body=mix(body,vec3(.40,.36,.24),exp(-dp*2.2)*.6);body*=.84+.22*gust+.16*(patch_-.5);
 float hgt=sl.z+(r1.b-.5)*2.*RTOP*TA*ra*fd.x;vec2 sd=normalize(sunD.xz+1e-4);float thin=clamp(.5+hgt*2.2,0.,1.);float back=max(0.,dot(-V.xz,sd));body+=vec3(.006,.105,.092)*thin*thin*(.25+.95*back)*clamp(.35+length(s)*2.2,0.,1.)*.55;
 body*=1.+clamp(-dot(s,sd)*1.5,-.4,.6);
 vec3 amb=hor*.55+top*.35;vec3 lightIn=amb+sunC*sunUp*(.55+.45*sh)*.95*(1.-cloud*.45);vec3 c=body*lightIn;c=mix(c,rf,F);
 // ---- sun: glints on single facets near by, further off a path of sparks whose size stays the same on the screen
 vec3 Hv=normalize(V+sunD);vec2 need=-Hv.xz/max(Hv.y,.06);float nh=max(dot(N,Hv),0.);float gl=(pow(nh,1400.)*26.+pow(nh,220.)*1.1)*(1.-smoothstep(.02,.35,pq));
 {vec2 dm=need-sl.xy*.8;float sg=RMS*ra*.95+.03;float env=exp(-dot(dm,dm)/(2.*sg*sg))*smoothstep(.02,.25,pq)*smoothstep(1.2,.2,dot(need,need));if(env>.004){float hd=max(1.,length(toC.xz));vec2 q=vec2(atan(toC.z,toC.x)/6.2831853,log(dist));
 // a spark is about six pixels wide and two high wherever the camera stands: two neighbouring powers of two, blended (whole numbers round the circle, so there is no seam)
 float hi=smoothstep(.15,.75,V.y);vec2 want=vec2(1.3,.8)*smoothstep(.05,.35,V.y)+log2(vec2(1./(76.*pmin/(6.2831853*hd)),1./(34.*px/dist)));vec2 lo=floor(want),fr=want-lo,a0=exp2(max(lo,0.)),a1=a0*2.;
#ifdef LITE
 vec2 ar=exp2(max(floor(want+.6),0.));float a=textureLod(tRip,q*ar+vec2(.03,.17)*t,0.).b,b=textureLod(tRip,q*ar*vec2(1.,2.)+vec2(-.05,.27)*t+.37,0.).b;float n=.5+(mix(a,b,.5)-.5)*1.13;
#else
 float a=textureLod(tRip,q*a0+vec2(.03,.17)*t,0.).b,b=textureLod(tRip,q*vec2(a1.x,a0.y)+vec2(-.05,.27)*t,0.).b,c1=textureLod(tRip,q*vec2(a0.x,a1.y)+vec2(.02,-.21)*t,0.).b,d1=textureLod(tRip,q*a1+vec2(-.04,.24)*t,0.).b;
 float n=mix(mix(a,b,fr.x),mix(c1,d1,fr.x),fr.y);float k2=1./sqrt(max(.25,dot(vec4((1.-fr.x)*(1.-fr.y),fr.x*(1.-fr.y),(1.-fr.x)*fr.y,fr.x*fr.y),vec4((1.-fr.x)*(1.-fr.y),fr.x*(1.-fr.y),(1.-fr.x)*fr.y,fr.x*fr.y))));n=.5+(n-.5)*k2*.8;
#endif
 float sp=smoothstep(.57+.17*(1.-env)+.05*hi,.80+.10*(1.-env),n)*mix(1.,.55,hi);gl+=env*(.06+sp*3.6);}}
 c+=sunC*gl*sh*(1.-cover)*(1.-cloud*.75)*mix(1.,1.5,uNight);
 // foam: at the edge of the land, along hulls, on crests out at sea
 float cap=smoothstep(.34,.62,hgt)*smoothstep(4.5,9.,uWind)*(.5+.5*swellAt(vP));if((bd.x<36.||hull<1.2||cap>.01)&&dist<2200.){
 vec4 fo=textureGrad(tRip,vP/9.+vec2(.004,-.006)*t+rip*.12,fx/9.,fy/9.);
#ifdef LITE
 float bub=fo.a*1.08,fb=.5+.3*sin(vP.x*.21)*sin(vP.y*.17+1.);
#else
 vec4 fo2=textureGrad(tRip,vP/23.-vec2(.005,.003)*t,fx/23.,fy/23.);float bub=fo.a*.65+fo2.a*.5,fb=fo2.b;
#endif
 float lap=.5+.5*sin(t*.9+vP.x*.06+vP.y*.05+fb*5.);float e1=1.-smoothstep(.2,2.2+2.6*lap*(1.-smoothstep(4.,12.,dp))+1.2*fb,bd.x);float e2=(1.-smoothstep(-.5,.35+.35*lap,hull))*.42;float flat_=1.-smoothstep(.06,.13,dp/max(bd.x,1.));float ln=pow(.5+.5*sin(bd.x*.40+t*.7+r1.b*5.),12.);float surf=ln*flat_*smoothstep(1.,3.,bd.x)*(1.-smoothstep(12.,34.,bd.x))*(.75+.5*gust);float edge=max(max(e1,e2),surf)*smoothstep(-4.,-1.,bd.x);float foam=smoothstep(1.05-edge*1.05,1.45-edge*.85,bub+edge*.55);
 foam=max(foam,cap*smoothstep(.45,.75,bub)*.8);foam*=1.-smoothstep(900.,2200.,dist);
 vec3 fl=(amb*1.1+sunC*sunUp*(.35+.65*sh))*.80;fl=mix(fl,vec3(dot(fl,vec3(.333)))*vec3(.42,.43,.44),uNight);c=mix(c,fl,foam*(.85-.35*uNight));}
 c*=1.-.35*(1.-smoothstep(-1.,5.,hull)); // dark under the side of a ship
 c=mix(c,fogC,smoothstep(fogN.x,fogN.y,dist));gl_FragColor=vec4(c,1.);}` });
  let lite = null; const mats = [make(false), make(true)], mesh = new THREE.Mesh(g, mats[0]); mesh.frustumCulled = false; mesh.receiveShadow = true; mesh.renderOrder = 4; mesh.name = 'water';
  const phone = matchMedia('(pointer:coarse)').matches, D = new THREE.Vector3(), eye = new THREE.Vector3(); let n = 0;
  return { mesh, hull(x, z, ry, L, B, deck, top, col, lights = 1, white = 0) { if (n >= (lite ? 5 : NH) || Math.hypot(x - eye.x, z - eye.z) > 900) return; own.uHullA.value[n].set(x, z, Math.cos(ry), Math.sin(ry)); own.uHullB.value[n].set(L / 2, B / 2, deck, top); own.uHullC.value[n].copy(col); own.uHullD.value[n].setRGB(lights, white, 0); n++; }, begin() { n = 0; eye.copy(E.S.cam.position); }, end() { own.uNH.value = n; }, get lite() { return lite; }, mats,
    update(cam, sim, alpha) { const h = sim.harbour, w = sim.weather; if (h) { shared.uWT.value = h.pwt + (h.wt - h.pwt) * alpha; shared.uAmp.value.set(h.A); } else amps(w, shared.uAmp.value); own.uWind.value = w.wind ?? 4; own.uRain.value = w.kind == 'rain' ? w.amount ?? .5 : 0; const f = E.S.scene.fog; own.fogC.value.copy(f.color); own.fogN.value.set(f.near, f.far);
      // the mesh: from a point a little behind the foot of the camera, a fan towards where it looks; a full circle when it looks down
      const y = Math.max(1.5, cam.position.y - WATER); { const lo = E.S.q.water ? E.S.q.water == 'lite' : !E.S.q.ao || (phone && E.S.q.dpr < 2); if (lo != lite) { lite = lo; mesh.material = mats[lo ? 1 : 0]; } const q = y > (lo ? 40 : 150) || cam.position.z < -260 /* from the town the sea is far away */ ? wideI : fineI; if (g.index != q) g.setIndex(q); own.uC.value.w = q == wideI ? 2 : 1; } cam.getWorldDirection(D); const l = Math.hypot(D.x, D.z) || 1e-3, half = Math.min(1.45, Math.atan(Math.tan(cam.fov * Math.PI / 360) * cam.aspect) / Math.max(.3, l) + .28), down = -D.y > .8, back = down ? 0 : Math.max(4, y * .25); const cx = cam.position.x - D.x / l * back, cz = cam.position.z - D.z / l * back; own.uC.value.x = cx; own.uC.value.y = cz; const R = 7200, s0 = Math.max(.35, y * .022); let G = 4; for (let i = 0; i < 24; i++) G += Math.log(R * G / (Math.exp(G) - 1) / NR / s0) * .8; G = Math.max(.5, Math.min(12, G)); own.uS.value.set(G, R, Math.atan2(D.z, D.x), down ? 6.2832 : Math.min(6.2832, half * 2)); } };
}
