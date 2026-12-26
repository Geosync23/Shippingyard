// MATERIALS OF THE SHOPS: the kit's one material plus lamp light, own floors and tiles. A surface chooses its pattern with the tag: m(colour, {t: S.x})
import * as THREE from 'three'; import { makeOpaque, makeGlass, m } from '../../../kit.js'; import { LAMPS, GLSL_LAMPS, LAMP_EMIS } from './light.js';
// checker: two colours on the slant · hex: small honeycomb with flowers · metro: glazed tiles in half bond · quarry: red kitchen tiles · plank: narrow boards · zelli: hand-made small tiles · scale: fish scales · ice: crushed ice · frost · belt: moving belt · slat · mosaic · cork · lino · paper: striped wallpaper · oven: glowing inside
export const S = { checker: 1, hex: 2, metro: 3, quarry: 4, plank: 5, zelli: 6, scale: 7, ice: 8, frost: 9, belt: 10, slat: 11, mosaic: 12, cork: 13, lino: 14, paper: 15, oven: 16, wear: 17, burlap: 18, cab: 19,
  /* small shops */ tin: 20, check: 21, penny: 22, terrazzo: 23, tv: 24, herring: 25, bead: 26, bloom: 27, deco: 28, peg: 29, books: 30, neon: 31 };
const DECL = GLSL_LAMPS + `
float sL(float v,float w){float f=fwidth(v)+1e-4;return (1.-smoothstep(w,w+f*1.3,abs(fract(v-.5)-.5)))*(1.-smoothstep(.3,.8,f));}
void shopPat(int t,vec3 P,vec3 N,inout vec3 c,inout float r,inout vec3 em){
 vec3 an=abs(N);vec2 q=an.y>.6?P.xz:(an.x>an.z?P.zy:P.xy);float fw=max(fwidth(q.x),fwidth(q.y)),near=1.-smoothstep(.02,.2,fw),k,l;
 if(t==1){vec2 u=vec2(q.x+q.y,q.x-q.y)*1.18,i=floor(u);float s=mod(i.x+i.y,2.);vec2 f=max(fwidth(u),1e-4);float soft=1.-smoothstep(.4,1.2,max(f.x,f.y));k=h21(i);l=max(sL(u.x,.012),sL(u.y,.012));vec3 d=vec3(.93,.88,.76);c=mix(c,d,s*soft+.5*(1.-soft));c*=.92+.13*k;c*=1.-.3*l;c*=.93+.1*vn(P.xz*.45);r=mix(.22+.2*vn(P.xz*1.7),.9,l);}
 else if(t==2){vec2 u=q/.11;u.x*=1.1547;u.y+=.5*mod(floor(u.x),2.);vec2 i=floor(u),f=abs(fract(u)-.5);float e=max(f.x*1.5+f.y,f.y*2.);l=smoothstep(.88,.97,e)*near;k=h21(i);c*=.94+.1*k;vec2 b=floor(q/.88);vec2 g=fract(q/.88)-.5;float d=length(g);c=mix(c,vec3(.16,.33,.29),(1.-smoothstep(.13,.15,d))*step(.06,d)*step(.3,h21(b))*.9*near);c=mix(c,vec3(.8,.5,.12),(1.-smoothstep(.05,.06,d))*step(.3,h21(b))*near);c*=1.-.35*l;r=.3+.5*l;}
 else if(t==3){vec2 u=q/vec2(.2,.1);u.x+=.5*mod(floor(u.y),2.);vec2 f=abs(fract(u)-.5);k=h21(floor(u));l=max(sL(u.x,.02),sL(u.y,.04));float bev=max(smoothstep(.38,.47,f.x),smoothstep(.34,.45,f.y))*near;c*=.95+.08*k;c*=1.-.08*bev;c*=1.-.28*l;r=mix(.14+.08*k,.8,l);}
 else if(t==4){vec2 u=q/.2;k=h21(floor(u));l=max(sL(u.x,.03),sL(u.y,.03));c*=.82+.3*k;c*=1.-.35*l;c*=.9+.16*vn(q*1.3);r=.45+.3*l+.2*k;}
 else if(t==5){vec2 u=vec2(q.x/.13,q.y);float b=floor(u.x);u.y=q.y/1.7+h21(vec2(b,1.7));k=h21(vec2(b,floor(u.y)));float g=vn(vec2(q.x*60.,q.y*3.+k*40.))*.6+vn(vec2(q.x*17.+k*9.,q.y*.8))*.4;c*=.76+.3*k+.22*(g-.5)*near;l=max(sL(u.x,.02),sL(u.y,.002)*near);c*=1.-.42*l;c*=.93+.1*vn(q*.5+3.);r=.38+.25*g;}
 else if(t==6){vec2 u=q/.1;k=h21(floor(u));float k2=h21(floor(u)+7.);l=max(sL(u.x,.03),sL(u.y,.03));c*=.72+.5*k;c+=vec3(.0,.03,.05)*k2*c;c=mix(c,c*vec3(.8,1.1,1.15),step(.8,k2)*.6);c=mix(c,vec3(.8,.77,.7),l*.55);r=mix(.1+.2*k2,.8,l);}
 else if(t==7){vec2 u=q/vec2(.13,.075);float row=floor(u.y);u.x+=.5*mod(row,2.);vec2 f=fract(u)-vec2(.5,.98);float d=length(f*vec2(1.,.72));k=h21(floor(u));l=smoothstep(.06,.0,abs(d-.52))*near;c*=.75+.45*k;c*=1.-.35*l;r=.14+.2*k;}
 else if(t==8){vec2 u=q/.028;k=h21(floor(u));float k2=vn(q*22.),k3=vn(q*70.);c*=.8+.16*k2+.16*k3;c+=vec3(.5)*step(.965,k)*near;r=.12+.4*k2;}
 else if(t==9){float n=vn(q*3.)*.5+vn(q*14.)*.3+vn(q*60.)*.2;c=mix(c,vec3(.93,.97,1.),smoothstep(.3,.75,n));r=.55+.3*n;}
 else if(t==10){c*=.93+.07*step(.5,fract((q.x)*18.));r=.62;}
 else if(t==11){l=sL(q.x/.06,.12);k=h21(vec2(floor(q.x/.06),3.));c*=(.84+.25*k)*(1.-.55*l);c*=.9+.2*vn(q*vec2(80.,4.))*near;}
 else if(t==12){vec2 u=q/.05;k=h21(floor(u));l=max(sL(u.x,.05),sL(u.y,.05));vec3 a=c*(.8+.35*k);a=mix(a,vec3(.12,.34,.3),step(.86,k));a=mix(a,vec3(.82,.5,.14),step(.955,k));c=mix(a,vec3(.72,.7,.64),l*.6);r=.25+.5*l;}
 else if(t==13){k=vn(q*60.)*.6+vn(q*140.)*.4;c*=.7+.55*k;r=.95;}
 else if(t==14){k=vn(q*38.);c*=.93+.1*step(.62,k)-.06*step(k,.3);c*=.94+.09*vn(q*.6);r=.32+.2*vn(q*2.);}
 else if(t==15){float s=step(.5,fract(q.x/.3));c*=1.-.09*s;vec2 g=fract(vec2(q.x/.3+.25,q.y/.3+.5*mod(floor(q.x/.3+.25),2.)))-.5;c*=1.-.18*(1.-smoothstep(.06,.09,abs(g.x)+abs(g.y)))*near;r=.85;}
 else if(t==16){float g=vn(P.xy*5.+uTime*vec2(.2,1.1))*.5+vn(P.xy*13.+uTime*vec2(-.3,2.))*.3;em+=vec3(2.6,.72,.13)*(.35+g*.9)*uOven;}
 else if(t==17){k=vn(q*.8)*.6+vn(q*5.)*.4;c*=.84+.26*k;r=.6+.3*k;}
 else if(t==18){vec2 u=q/.012;c*=.78+.3*mix(.5,h21(floor(u)),near)+.12*vn(q*7.);r=.95;}
 else if(t==20){vec2 u=q/.6;vec2 f=abs(fract(u)-.5);float e=max(f.x,f.y),d=length(fract(u)-.5);c*=1.-.25*smoothstep(.44,.48,e)*near;c*=1.+(.14*(1.-smoothstep(0.,.05,abs(d-.3)))-.16*(1.-smoothstep(0.,.05,abs(d-.25))))*near;c*=.95+.08*h21(floor(u));}
 else if(t==21){vec2 u=q/.4,i=floor(u);float s=mod(i.x+i.y,2.);vec2 f=fwidth(u);float soft=1.-smoothstep(.4,1.2,max(f.x,f.y));c=mix(c,vec3(.075,.085,.095),s*soft+.5*(1.-soft));l=max(sL(u.x,.012),sL(u.y,.012));c*=1.-.3*l;c+=.05*smoothstep(.6,.8,vn(q*vec2(2.,7.)))*s;r=mix(.16+.12*vn(q*3.),.8,l);}
 else if(t==22){vec2 u=q/.045;u.y*=1.155;u.x+=.5*mod(floor(u.y),2.);vec2 i=floor(u);float d=length(fract(u)-.5);k=h21(i);vec2 b=mod(i,vec2(18.));float g=step(abs(b.x-9.)+abs(b.y-9.),3.);l=smoothstep(.4,.47,d)*near;c=mix(c,vec3(.1,.2,.2),g);c*=.9+.15*k;c=mix(c,vec3(.6,.57,.5),l*.7);r=.25+.5*l;}
 else if(t==23){vec2 u=q/.085;vec2 i=floor(u);vec2 o=vec2(h21(i),h21(i+3.3));float d=length(fract(u)-.25-.5*o);k=h21(i+8.);float a=(1.-smoothstep(.16+.2*k,.2+.2*k,d))*near;vec3 h=k<.25?vec3(.85,.42,.36):k<.5?vec3(.2,.45,.55):k<.72?vec3(.93,.72,.3):vec3(.97,.95,.9);c=mix(c,h,a*.8);r=.2+.15*k;l=max(sL(q.x/2.4,.003),sL(q.y/2.4,.003));c=mix(c,vec3(.75,.55,.2),l*.8);}
 else if(t==24){vec2 u=q/vec2(1.1,.8);vec2 i=floor(u);k=h21(i+floor(uTime*.23+h21(i)*9.));float a=vn(q*vec2(6.,9.)+vec2(uTime*.7*(k-.5),k*40.));vec3 h=.5+.5*cos(6.283*(k*1.7+a*.35+vec3(0.,.33,.6)));h=mix(h,vec3(.9,.8,.6),step(.62,vn(q*4.+k*20.+uTime*.2))*.6);h*=.75+.25*sin(q.y*420.)*near;c=vec3(.02);em+=h*h*1.15;r=.12;}
 else if(t==25){vec2 u=q/.12;float w=mod(floor(u.x)+floor(u.y),8.);float hz=step(w,3.5);vec2 a=hz>.5?u:u.yx;k=h21(hz>.5?vec2(floor((u.x-w)*.5+.5),floor(u.y)):vec2(floor(u.x),floor((u.y-w)*.5+9.5)));float g=vn(vec2(a.x*.7+k*30.,a.y*11.));c*=.78+.26*k+.2*(g-.5)*near;l=sL(a.y,.03);c*=1.-.35*l;r=.34+.2*g;}
 else if(t==26){float b=q.x/.09;l=sL(b,.05);float e=abs(fract(b)-.5);c*=(1.-.3*l)*(1.-.08*smoothstep(.3,.45,e));r=.45;}
 else if(t==27){vec2 u=q/.42;u.x+=.5*mod(floor(u.y),2.);vec2 g=fract(u)-.5;float a=atan(g.y,g.x+1e-5),d=length(g);k=h21(floor(u));float p=.2+.07*cos(a*5.+k*6.);vec3 h=k<.5?vec3(.82,.42,.38):vec3(.9,.72,.4);c=mix(c,h,(1.-smoothstep(p-.02,p,d))*near*.85);c=mix(c,vec3(.95,.85,.5),(1.-smoothstep(.06,.075,d))*near);float lf=(1.-smoothstep(.03,.05,abs(g.x-.12*sin(g.y*9.))))*step(.2,abs(g.y));c=mix(c,c*vec3(.55,.75,.55),lf*near*.7);r=.9;}
 else if(t==28){vec2 u=q/.36;u.x+=.5*mod(floor(u.y),2.);vec2 g=vec2(fract(u.x)-.5,fract(u.y));float d=length(g)*7.;l=smoothstep(.62,.7,abs(fract(d)-.5)*2.)*step(d,5.2)*near;c=mix(c,vec3(.85,.66,.3),l*.75);r=mix(.8,.35,l);}
 else if(t==29){vec2 g=fract(q/.05)-.5;c*=1.-.6*(1.-smoothstep(.09,.13,length(g)))*(1.-smoothstep(.01,.03,fw));r=.75;}
 else if(t==30){float b=q.x/.032,i=floor(b);k=h21(vec2(i,floor(q.y/.3)));vec3 h=k<.2?vec3(.45,.12,.1):k<.4?vec3(.12,.25,.32):k<.55?vec3(.75,.6,.38):k<.7?vec3(.16,.3,.2):k<.85?vec3(.8,.75,.65):vec3(.3,.2,.32);c=h*(.7+.5*h21(vec2(i,4.)));float y=fract(q.y/.3);c*=step(y,.68+.26*h21(vec2(i,2.)))*.9+.1;c=mix(c,vec3(.8,.65,.3),step(abs(y-.5),.02)*step(.5,k));c*=1.-.5*sL(b,.08);r=.7;}
 else if(t==31){em+=c*1.5;}
 else if(t==19){c*=.9+.14*vn(vec2(q.x*70.,q.y*5.))*near+.06*vn(q*2.);r=.42+.15*vn(q*9.);}
}`;
export const LOCAL = { uOven: { value: 1 }, uShut: { value: 1 } /* how bright everything that shines is: a closed shop has its lamps off */ }, UNI = { ...LAMPS, ...LOCAL };
/* with the roof off the sun stands in the room: floors and tables must not mirror it */
const PATCH = { key: 'shop', uniforms: UNI, fdecl: 'uniform float uOven;uniform float uShut;' + DECL, frag: 'if(vTag>.5)shopPat(int(vTag+.5),vWP,vON,diffuseColor.rgb,kR,kE);if(uLampDay<.45&&vON.y>.9)kR=max(kR,.84);', emis: LAMP_EMIS + 'totalEmissiveRadiance-=diffuseColor.rgb*vPbr.z*mix(.35,1.,uNight)*(1.-uShut);' };
// walls are taken off above CUT (metres, world) while one looks down into the shop
// SIDE: heights of the four outside walls (south, north, west, east), BOX: x0, x1, z0, z1 of the opened building: the wall towards the camera sinks
export const CUT = { value: 999 }, SIDE = { value: new THREE.Vector4(999, 999, 999, 999) }, BOX = { value: new THREE.Vector4() };
const CUTG = 'uniform float uCutY;uniform vec4 uSide,uBox;float cutAt(vec3 p){float h=uCutY;if(p.z>uBox.w-.36)h=min(h,uSide.x);if(p.z<uBox.z+.36)h=min(h,uSide.y);if(p.x<uBox.x+.36)h=min(h,uSide.z);if(p.x>uBox.y-.36)h=min(h,uSide.w);return h;}\n', CUTU = { uCutY: CUT, uSide: SIDE, uBox: BOX };
const wallDepth = () => { const d = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }); d.onBeforeCompile = sh => { Object.assign(sh.uniforms, CUTU); sh.vertexShader = 'varying vec3 vY;\n' + sh.vertexShader.replace('#include <project_vertex>', '#include <project_vertex>\nvY=(modelMatrix*vec4(transformed,1.)).xyz;'); sh.fragmentShader = 'varying vec3 vY;' + CUTG + sh.fragmentShader.replace('void main() {', 'void main() {if(vY.y>cutAt(vY))discard;'); }; return d; };
// the shop patterns in a material of one's own (far.js)
export const FAR = (o = {}) => ({ ...PATCH, ...o, uniforms: { ...UNI, ...o.uniforms }, fdecl: (o.fdecl || '') + PATCH.fdecl, frag: (o.frag || '') + PATCH.frag });
let M = null; export const mats = () => M ||= { opaque: makeOpaque(PATCH), depth: wallDepth(), wall: makeOpaque({ ...PATCH, key: 'shopwall', params: { side: THREE.DoubleSide }, uniforms: { ...UNI, ...CUTU }, fdecl: CUTG + PATCH.fdecl, frag: 'if(vWP.y>cutAt(vWP))discard;' + PATCH.frag + 'if(!gl_FrontFacing&&uCutY<900.){diffuseColor.rgb=vec3(.3,.27,.23);kR=.95;}' }), glass: makeGlass({ key: 'shop', uniforms: LAMPS, fdecl: GLSL_LAMPS, emis: 'totalEmissiveRadiance+=diffuseColor.rgb*.25*lampLight(vWP,vON,uNight);', params: { roughness: .05 } }) };
// what everything is made of
export const P = {
  oak: m('#c0905a', { r: .5, t: S.cab }), oakD: m('#8d6238', { r: .5, t: S.cab }), pine: m('#dcb77e', { r: .6, t: S.cab }), walnut: m('#5f3f28', { r: .42, t: S.cab }), crate: m('#cfa468', { r: .85, t: S.wear }), crateD: m('#a97b44', { r: .85, t: S.wear }), ply: m('#d9bd8d', { r: .7, t: S.wear }),
  iron: m('#23423a', { r: .45, m: .25 }), ironD: m('#23292c', { r: .5, m: .4 }), brass: m('#d3a548', { r: .24, m: .85 }), copper: m('#c9774a', { r: .25, m: .85 }), steel: m('#c4cacc', { r: .26, m: .8 }), steelD: m('#80888c', { r: .35, m: .75 }), chrome: m('#e4e8ea', { r: .1, m: .95 }), zinc: m('#a9b0b3', { r: .5, m: .6 }),
  white: m('#f1efe8', { r: .4 }), cream: m('#efe4cb', { r: .6 }), black: m('#1c1f22', { r: .5 }), rubber: m('#2a2c2e', { r: .9 }), paper: m('#f6f1e4', { r: .9 }), card: m('#bf9560', { r: .92 }), cardD: m('#9c7545', { r: .92 }), chalk: m('#25302d', { r: .85 }),
  green: m('#2f6b52', { r: .5 }), marigold: m('#eaa125', { r: .55 }), red: m('#bf3b2f', { r: .5 }), blue: m('#2f6694', { r: .5 }), teal: m('#2a7d78', { r: .45 }), pink: m('#e79aa8', { r: .6 }), mint: m('#a9d3bd', { r: .5 }), sky: m('#9cc7dd', { r: .5 }), plum: m('#6c3f5e', { r: .5 }),
  leaf: m('#4f8f45', { r: .7 }), leafD: m('#2f6a3b', { r: .7 }), soil: m('#4a3526', { r: .95 }), terra: m('#b9633f', { r: .8 }), linen: m('#e6d9bd', { r: .95, t: S.burlap }), burlap: m('#b8935f', { r: .95, t: S.burlap }), denim: m('#3f5f7f', { r: .95, t: S.burlap }),
  glass: m('#dcecee', { g: 1, a: .16, r: .04 }), glassD: m('#9fc0c4', { g: 1, a: .3, r: .04 }), frost: m('#eef8fc', { g: 1, a: .2, r: .18 }), amber: m('#d8923a', { g: 1, a: .5, r: .08 }), greenGlass: m('#3f7a4e', { g: 1, a: .55, r: .06 }),
  lampW: m('#ffe2ae', { e: 3.2, r: .4 }), lampC: m('#e9f6ff', { e: 2.4, r: .4 }), lampR: m('#ff8a4a', { e: 2.6, r: .4 }), screen: m('#8fd6c4', { e: 1.2, r: .3 }), ice: m('#dcecf4', { r: .2, t: S.ice }), oven: m('#2a1510', { r: .8, t: S.oven }),
};
export { m };
