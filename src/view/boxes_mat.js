// THE PAINT OF A CONTAINER: one material for every container of every type, near and far. Corrugation, castings, doors, lettering, wear are computed from the place on the box.
// Per instance (one interleaved buffer, 20 numbers): aP x y z ry · aQ tilt frame flags length · aR type line height seed · aN number (first three digits, last three, check digit), style + door angle · aC colour, age
// Per vertex: aV kind (see KIND), face (0 +x front, 1 -x doors, 2 top, 3 bottom, 4 +z, 5 -z), door leaf (-1, 0, 1) or variant, corrugation is real (1); aK own colour
import * as THREE from 'three';
import { patch, U } from '../kit.js';
export const KIND = { paint: 0, frame: 1, cast: 2, rod: 3, rubber: 4, inside: 5, floor: 6, hole: 7, tarp: 8, unit: 9, own: 10, lamp: 11, fan: 12, steel: 13 };
export const FLAG = { X1: 1, X0: 2, TOP: 4, BOT: 8, Z1: 16, Z0: 32, RUN: 64, DG: 128, NEAR: 256, SOFT: 512 }; // hidden faces, reefer runs, dangerous goods, drawn by the near set instead, hidden sides count only from afar
export const uF = { value: Array.from({ length: 8 }, () => new THREE.Vector4()) }, uFr = { value: Array.from({ length: 8 }, () => new THREE.Vector2()) }, uCr = { value: Array.from({ length: 6 }, () => new THREE.Vector4(0, 0, 0, 0)) };
const VERT = `
attribute vec4 aP,aQ,aR,aN,aC,aV;attribute vec3 aK;uniform vec4 uF[8];uniform vec2 uFr[8];
flat varying vec4 fR,fN,fC;flat varying vec3 fQ;varying vec4 vV;varying vec3 vL,vK,vX,vY,vZ;
vec3 boxN;vec3 bax,bay,baz;
vec3 boxV(vec3 p,vec3 n){
 float L=aQ.w,H=aR.z,d=(12.19-L)*.5;int fl=int(aQ.z+.5);
 if(d>.01)p.x=sign(p.x)*max(abs(p.x)-d,0.);
 if(p.y>1.)p.y+=H-2.59;
 vL=p;vV=aV;vK=aK;fR=aR;fN=aN;fC=aC;fQ=vec3(aQ.z,L,H);
 if(abs(aV.z)>.5&&aV.x<9.5){float a=fract(aN.w)*4.65*aV.z;vec3 h=vec3(-L*.5+.03,0.,-aV.z*1.17);vec3 q=p-h;float c=cos(a),s=sin(a);p=h+vec3(q.x*c-q.z*s,q.y,q.x*s+q.z*c);n=vec3(n.x*c-n.z*s,n.y,n.x*s+n.z*c);}
 float t=aQ.x,ct=cos(t),st=sin(t),cr=cos(aP.w),sr=sin(aP.w);
 #define TURN(v) v=vec3(v.x,v.y*ct-v.z*st,v.y*st+v.z*ct);v=vec3(v.x*cr+v.z*sr,v.y,v.z*cr-v.x*sr);
 bax=vec3(1,0,0);bay=vec3(0,1,0);baz=vec3(0,0,1);TURN(p) TURN(n) TURN(bax) TURN(bay) TURN(baz)
 p+=aP.xyz;int k=int(aQ.y+.5);
 if(aQ.y>-.5){vec4 f=uF[k];vec2 r=uFr[k];float cx=cos(r.x),sx=sin(r.x),cz=cos(r.y),sz=sin(r.y),cf=cos(f.w),sf=sin(f.w);
 #define SHIP(v) v=vec3(v.x,v.y*cx-v.z*sx,v.y*sx+v.z*cx);v=vec3(v.x*cz-v.y*sz,v.x*sz+v.y*cz,v.z);v=vec3(v.x*cf+v.z*sf,v.y,v.z*cf-v.x*sf);
 SHIP(p) SHIP(n) SHIP(bax) SHIP(bay) SHIP(baz) p+=f.xyz;}
 int face=int(aV.y+.5);bool hide=(fl&256)!=0;
 #ifndef BOX_DEPTH
 if((fl>>face&1)!=0&&aV.w<.5&&((fl&512)==0||face==2||distance(p,cameraPosition)>150.))hide=true;
 #endif
 if(aV.x>9.5&&aV.x<10.5&&aV.z>.5&&abs(aV.z-aN.x)>.5&&int(aR.x+.5)==4)hide=true;
 if(hide)p=vec3(0.,-900.,0.);
 boxN=n;return p;}
`;
const DEPTHV = VERT.replace('vec3 boxN;', '#define BOX_DEPTH\nvec3 boxN;');
const vec4s = (n, a) => `const vec4 ${n}[${a.length}]=vec4[${a.length}](${a.map(r => `vec4(${r.map(v => v.toFixed(6)).join()})`).join()});\n`, floats = (n, a) => `const float ${n}[${a.length}]=float[${a.length}](${a.map(v => v.toFixed(1)).join()});\n`;
const fdecl = R => `
flat varying vec4 fR,fN,fC;flat varying vec3 fQ;varying vec4 vV;varying vec3 vL,vK,vX,vY,vZ;uniform sampler2D uArt;uniform vec4 uCr[6];
${vec4s('RNAME', R.name)}${vec4s('RLEASE', R.lease)}${vec4s('RCODE', R.code)}${vec4s('RDIG', R.digit)}${vec4s('RSIZE', R.size)}${vec4s('RDATA', R.data)}${vec4s('RDIA', R.diamond)}
const vec4 RPLATE=vec4(${R.plate[0].map(v => v.toFixed(6))}),RHIGH=vec4(${R.high[0].map(v => v.toFixed(6))}),RREEF=vec4(${R.reefer[0].map(v => v.toFixed(6))});
${vec4s('INKV', R.ink)}${floats('DARK', R.dark)}${floats('DARKL', R.darkLease)}
vec2 bN;float bOcc;
// place a cell of the atlas on the rectangle o (left, top) with size s; coordinates run right and DOWN. Returns true when q lies in it
bool put(vec2 t,vec2 o,vec2 s,vec4 r,inout vec4 A,inout vec2 sc){vec2 q=(t-o)/s;if(q.x<0.||q.y<0.||q.x>1.||q.y>1.)return false;A=vec4(r.xy+q*r.zw,0.,1.);sc=r.zw/s;return true;}
// the number as real boxes carry it: prefix, six digits, check digit in a frame. w = height of the letters
bool number(vec2 t,vec2 o,float w,int dk,inout vec4 A,inout vec2 sc,inout float ink){vec2 q=(t-o)/w;if(q.y<0.||q.y>1.||q.x<0.||q.x>7.4)return false;
 if(q.x<2.5)return put(q,vec2(0),vec2(2.5,1),RCODE[int(fR.y+.5)+dk*12],A,sc)&&((sc/=w).x>0.);
 float k=(q.x-2.68)/.62;if(k>=0.&&k<6.){float i=floor(k);float g=i<3.?fN.x:fN.y,j=i<3.?i:i-3.;float dg=mod(floor(g/pow(10.,2.-j)+.001),10.);return put(vec2(fract(k),q.y),vec2(0),vec2(1),RDIG[int(dg+.5)+dk*10],A,sc)&&((sc/=vec2(.62*w,w)).x>0.);}
 float c=(q.x-6.62)/.72;if(c>=0.&&c<1.){vec2 e=min(vec2(c,q.y),1.-vec2(c,q.y));if(min(e.x*.72,e.y)<.07){ink=1.;return false;}return put(vec2(c,q.y),vec2(.1),vec2(.8),RDIG[int(fN.z+.5)+dk*10],A,sc)&&((sc/=vec2(.72*w,w)).x>0.);}
 return false;}
// trapezoid relief of period P: bN gets the slope along the axis a, bOcc the darkening in the grooves
float win(float h,float a,float b,float e){return smoothstep(a-e,a+e,h)*(1.-smoothstep(b-e,b+e,h));}
float relief(float t,float P,float d){float f=fwidth(t/P),fade=1.-smoothstep(.22,.55,f),h=fract(t/P),e=.03+f;bOcc*=mix(.93,1.-.17*win(h,.4,.86,.1),fade);return (win(h,.76,.98,e)-win(h,.26,.5,e))*d*fade;}
float ln(float x,float w){float f=fwidth(x);return 1.-smoothstep(w,w+f*1.3,abs(x));}
`;
const FRAG = `
{
 int kind=int(vV.x+.5),face=int(vV.y+.5),type=int(fR.x+.5),line=int(fR.y+.5),fl=int(fQ.x+.5);float L=fQ.y,H=fQ.z,W=2.438,seed=fR.w,age=fC.w,style=floor(fN.w+.001);bool lease=style>7.5;int dk=type==2?1:lease?int(DARKL[int(style)-8]+.5):int(DARK[line]+.5);bool real=vV.w>.5;
 vec2 t=face==4?vec2(vL.x+L*.5,H-vL.y):face==5?vec2(L*.5-vL.x,H-vL.y):face==0?vec2(W*.5-vL.z,H-vL.y):face==1?vec2(W*.5+vL.z,H-vL.y):vec2(vL.x+L*.5,W*.5+vL.z);
 vec2 dm=face<2?vec2(W,H):face<4?vec2(L,W):vec2(L,H);float px=max(length(dFdx(t)),length(dFdy(t)));vec2 gx=dFdx(t),gy=dFdy(t);float close=1.-smoothstep(.02,.09,px);
 vec3 base=fC.rgb,c=base;float r=.52;bN=vec2(0.);bOcc=1.;vec4 A=vec4(0.);vec2 sc=vec2(1.);float ink=0.;float steel=0.;float rustK=1.;vec3 inkC=dk==1?vec3(.012,.02,.03):vec3(.92,.92,.88);
 vec2 e2=min(t,dm-t);float bw=.14; // frame width
 if(kind==0){
  bool side=face>3,body;
  if(side){float bot=.16,top=.1;body=e2.x>bw&&t.y>top&&t.y<H-bot;
   if(type==2){ /* reefer: smooth, thin seams */ if(body){float s=fract(t.x/1.01);bOcc*=1.-.12*ln(s-.5,.004)*close;if(!real)bN.x+=.03*sin(t.x*26.)*close;}}
   else if(body&&!real)bN.x=relief(t.x-bw,.28,.62);else if(body)bOcc*=1.-.0*t.x;
   if(!body){bOcc*=.97;bN.y+=(ln(t.y-top,.012)-ln(t.y-(H-bot),.012))*.5*close;c*=.94;if(L>7.&&type!=2&&t.y>H-bot+.03&&abs(abs(t.x-L*.5)-1.02)<.18&&L<7.)c*=.1;}
   // lettering
   if(L>7.){if(style==1.){put(t,vec2(.62,.42),vec2(1.62),vec4(RNAME[line].xy,RNAME[line].w,RNAME[line].w),A,sc)||put(t,vec2(3.2,.84),vec2(5.4,1.05),vec4(RNAME[line].x+.084,RNAME[line].y,RNAME[line].z-.084,RNAME[line].w),A,sc);}
    else if(lease)put(t,vec2(.5,.36),vec2(2.7,.52),RLEASE[int(style)-8],A,sc);
    else if(style==2.)put(t,vec2(L-7.5,H*.5-.32),vec2(6.7,1.09),RNAME[line],A,sc);
    else put(t,vec2(L*.5-4.1,.56),vec2(8.2,1.33),RNAME[line],A,sc);}
   else if(lease)put(t,vec2(.35,.5),vec2(2.4,.46),RLEASE[int(style)-8],A,sc);else put(t,vec2(.4,.8),vec2(4.5,.73),RNAME[line],A,sc);
   if(A.w<.5){number(t,vec2(L-1.72,.2),.17,dk,A,sc,ink)||put(t,vec2(L-.78,.42),vec2(.4,.17),RSIZE[(L<7.?6:min(type,5))+dk*7],A,sc)||((fl&128)!=0&&put(t,vec2(L-1.5,H-.92),vec2(.42),RDIA[int(seed*3.99)],A,sc))||put(t,vec2(.2,H-.36),vec2(.12,.15),RPLATE,A,sc);}
   if(type==1||type==2){ /* high cube: striped marks at the upper corners */ if(t.y<.1&&e2.x>.2&&e2.x<.62){float s=step(.5,fract((t.x+t.y)*8.));c=mix(vec3(.92,.66,.02),vec3(.02),s);rustK=.3;}}
  }else if(face==0){body=e2.x>bw&&t.y>.12&&t.y<H-.16;
   if(type==2){put(t,vec2(0.),dm,RREEF,A,sc);c=vec3(.8);vec2 fq=t-vec2(.815,1.71);float rr=length(fq);if(rr<.5){float an=atan(fq.y,fq.x)+((fl&64)!=0?-uTime*9.:.4);float bl=smoothstep(.1,.35,abs(fract(an/6.2832*5.)-.5)*2.);float g=ln(fract(rr*11.)-.5,.12)*close;A.w=0.;c=mix(vec3(.02),vec3(.2,.22,.23),bl*step(rr,.44));c=mix(c,vec3(.55),max(g,ln(rr-.47,.02))*.8);}
    if(t.x>1.5&&t.x<2.1&&t.y>1.2&&t.y<1.46&&(fl&64)!=0)kE+=vec3(.05,.9,.25)*step(abs(t.x-2.0),.03)*step(abs(t.y-1.25),.03)*2.;rustK=.25;}
   else{if(body&&!real)bN.x=relief(t.x-bw,.28,.62);number(t,vec2(.72,.3),.15,dk,A,sc,ink)||put(t,vec2(1.62,.5),vec2(.38,.16),RSIZE[(L<7.?6:min(type,5))+dk*7],A,sc);if(!body)c*=.95;}
  }else if(face==1){ /* the doors: two leaves, four lock rods with cams, handles, papers */
   body=e2.x>.1&&t.y>.11&&t.y<H-.13;if(body){float m=abs(t.x-W*.5);if(!real){float gap=ln(m,.012);bOcc*=1.-.75*gap;float hy=t.y-.2;bN.y=.35*(ln(fract((t.y+.05)/.52)-.5,.05)*(step(fract((t.y+.05)/.52),.5)*2.-1.))*close;
     float rx=min(abs(m-.27),abs(m-.86));float rod=1.-smoothstep(.018,.018+px,rx);c=mix(c,vec3(.55,.57,.58),rod*.9);bOcc*=1.-.35*(1.-smoothstep(.0,.05+px,abs(rx-.03)))*(1.-rod);float cam=step(rx,.07)*max(step(t.y,.2),step(H-.24,t.y));c=mix(c,vec3(.4),cam);
     float hd=step(abs(t.y-1.62),.022+px*.3)*step(m,.86)*step(.27,m);c=mix(c,vec3(.6),hd*.85);float hin=step(W*.5-.13,m)*step(abs(fract(t.y/.6)-.5),.07);c=mix(c,c*.7,hin);}
     if(t.x>W*.5){number(t,vec2(W*.5+.33,.34),.105,dk,A,sc,ink)||put(t,vec2(W*.5+.45,.5),vec2(.3,.13),RSIZE[(L<7.?6:min(type,5))+dk*7],A,sc)||put(t,vec2(W*.5+.32,.74),vec2(.48),RDATA[dk],A,sc);}
     else{put(t,vec2(.4,H-.78),vec2(.26,.32),RPLATE,A,sc)||((type==1)&&put(t,vec2(.38,.36),vec2(.46,.12),RHIGH,A,sc))||((fl&128)!=0&&put(t,vec2(.42,.72),vec2(.34),RDIA[int(seed*3.99)],A,sc))||(!lease&&put(t,vec2(.42,1.16),vec2(.4),vec4(RNAME[line].xy,RNAME[line].w,RNAME[line].w),A,sc));}
   }else c*=.93;if(type==2)rustK=.3;
  }else if(face==2){body=e2.x>.12&&e2.y>.07;
   if(type==3){ /* tarpaulin over bows, laced at the rail */ if(e2.y>.05&&e2.x>.1){vec3 tc=seed<.4?vec3(.03,.12,.28):seed<.7?vec3(.25,.27,.28):vec3(.05,.2,.13);float w=cos(t.x*6.2832/1.0);c=tc*(.86+.14*w+.12*vn(t*vec2(2.,7.)+seed*50.));bN.x=.28*sin(t.x*6.2832)*(.6+.4*close);bN.y=.12*(vn(t*vec2(3.,9.))-.5);r=.42;rustK=0.;float lace=step(e2.y,.12)*step(.5,fract(t.x*4.));c=mix(c,vec3(.75),lace*.7*close);}}
   else if(type==2){bN.x=.02*sin(t.x*8.);}
   else if(body&&!real)bN.x=relief(t.x-.1,.28*1.0,.3);
   if(type!=3){number(t,vec2(L-2.7,.95),.3,dk,A,sc,ink);c=mix(c,vec3(.42,.41,.38),.16+.1*age);if(type==1&&e2.x<.5&&e2.y<.3&&e2.x>.19){float s=step(.5,fract((t.x+t.y)*4.));c=mix(vec3(.9,.62,.02),vec3(.02),s);A.w=0.;ink=0.;}}
  }else{c*=.25;if(abs(fract(t.x/.34)-.5)<.12)c*=1.8;rustK=.6;}
  // corner castings at all eight corners
  if(!real){vec2 cs=face<2?vec2(.162,.118):face<4?vec2(.178,.162):vec2(.178,.118);if(e2.x<cs.x&&e2.y<cs.y){A.w=0.;ink=0.;vec2 h=(e2-cs*vec2(.56,.52))/vec2(face<2?.035:.04,face<4&&face>1?.06:.028);c=mix(base*.62,vec3(.26,.25,.24),.45);float ho=1.-smoothstep(.8,1.2+px*14.,length(h));c=mix(c,vec3(.012),ho*step(px,.12));bOcc*=1.-.3*ln(min(cs.x-e2.x,cs.y-e2.y),.006)*close;bN=vec2(0.);}
   else if(face!=2&&face!=3&&e2.x<bw){bN=vec2(ln(e2.x-bw,.01)*.6*close*(t.x<dm.x*.5?1.:-1.),0.);}}
  // paint that has seen the world: a repaired patch, faded sun side, letters worn off
  if(face>3&&age>.55&&fract(seed*7.3)>.55){vec2 o=vec2(fract(seed*13.7)*(L-3.)+.8,fract(seed*5.1)*1.+.5);if(t.x>o.x&&t.y>o.y&&t.x<o.x+.6+fract(seed*31.)*1.4&&t.y<o.y+.7){c=mix(c,base*mix(.72,1.35,fract(seed*47.)),.7);A.w*=step(.75,fract(seed*3.1));}}
  if(A.w>.5){vec4 tx=textureGrad(uArt,A.xy,gx*sc,gy*sc);if(type==2&&face!=0&&!lease&&(style==0.))tx.rgb=INKV[line].rgb*tx.a;float wear=1.-age*.55*smoothstep(.45,.75,vn(t*5.+seed*70.))*(.4+.6*close);c=c*(1.-tx.a*wear)+tx.rgb*wear;}else if(ink>.5)c=mix(c,inkC,.85);
 }
 else if(kind==1){c*=.93;}else if(kind==2){c=mix(base*.6,vec3(.25,.24,.23),.45);}else if(kind==3){c=vec3(.52,.54,.55);r=.38;rustK=.7;}else if(kind==4){c=vec3(.018);r=.8;rustK=0.;}
 else if(kind==5){c=mix(vec3(.55,.56,.54),base,.12)*(.35+.65*smoothstep(L*.5+.3,-L*.5,vL.x));r=.7;rustK=.3;if(face>3)bN.x=relief(t.x-bw,.28,.5);}
 else if(kind==6){c=vec3(.23,.12,.055)*(.7+.5*h21(floor(vec2(vL.z/.3,vL.x/2.4))))*(.35+.65*smoothstep(L*.5+.3,-L*.5,vL.x));r=.75;rustK=0.;}
 else if(kind==7){c=vec3(.012);rustK=0.;}else if(kind==8){c=vec3(.04,.12,.25);rustK=0.;}else if(kind==9){c=vec3(.62,.65,.66);r=.45;rustK=.2;}else if(kind==10){c=vK;rustK=.35;r=.5;}else if(kind==11){c=vK;kE+=vK*((fl&64)!=0?2.5:.0);rustK=0.;}
 else if(kind==13){c=vK*(.95+.08*vn(vL.xy*3.));r=.3;rustK=.15;}
 c*=bOcc;
 // dirt runs down, rust starts at seams, castings and the lower rail
 if(kind!=7){vec2 q=t+seed*37.;float n1=vn(q*vec2(7.,.7)),n2=vn(q*1.7),n3=vn(q*vec2(17.,11.));float up=clamp(t.y/dm.y,0.,1.);
  c*=1.-(.07+.24*age)*(face>3||face<2?mix(.35,1.,up)*n1:n2*.8)*(face==2?.8:1.);
  float ed=1.-smoothstep(0.,.3,min(e2.x*1.2,e2.y));float rs=age*age*.72*rustK;float ru=smoothstep(1.05-rs*.62,1.2-rs*.5,n1*.42+n2*.36+n3*.2+ed*.34);vec3 rc=mix(vec3(.21,.075,.025),vec3(.36,.15,.05),n3);c=mix(c,rc,ru*.88);r=mix(r,.92,ru);
  c=mix(c,vec3(dot(c,vec3(.3,.5,.2)))*1.12+.02,age*.2);
  if(px<.05&&kind==0&&type!=2){float d=vn(q*1.1+9.);bN+=(vec2(vn(q*1.1+vec2(.25,0.)+9.),vn(q*1.1+vec2(0.,.25)+9.))-d)*age*.55*(1.-smoothstep(.02,.05,px));}
 }
 r=mix(r,r*.45,uWet*.8);c*=1.-uWet*.16;
 if(uSnow>.01&&vON.y>.5&&kind!=5&&kind!=6){float sn=smoothstep(1.02-uSnow,1.25-uSnow,.35+vn(vWP.xz*.12)*.5+vn(vWP.xz*1.3)*.25);c=mix(c,vec3(.86,.9,.96),sn);r=mix(r,.8,sn);bN*=1.-sn;}
 diffuseColor.rgb=c;kR=r;
}`;
const NORM = `#include <normal_fragment_maps>
{int f=int(vV.y+.5);vec3 au=f==4||f==2||f==3?vX:f==5?-vX:f==0?-vZ:vZ,av=f==2||f==3?vZ:-vY;normal=normalize(normal+(au*bN.x+av*bN.y)*(gl_FrontFacing?1.:-1.));}`;
// quay cranes throw light on ship and quay under them at night
const EMIS = `{float a=0.;for(int i=0;i<6;i++){vec4 k=uCr[i];vec2 d=(vWP.xz-k.xy)/vec2(15.,34.);a+=k.w*exp(-dot(d,d));}totalEmissiveRadiance+=diffuseColor.rgb*uGlow*uNight*(min(a,1.2)*.62+.045)*(.4+.6*clamp(vON.y*.6+.5,0.,1.));}`;
export function makeBoxMaterial(art) {
  const uniforms = { uF, uFr, uCr, uArt: { value: art.tex } }, mat = patch(new THREE.MeshStandardMaterial({ envMapIntensity: .9 }), { key: 'box', uniforms, vdecl: VERT, vert: 'transformed=boxP;vON=boxN;vX=mat3(viewMatrix)*bax;vY=mat3(viewMatrix)*bay;vZ=mat3(viewMatrix)*baz;', fdecl: fdecl({ ...art.R, dark: art.dark, darkLease: art.darkLease, ink: art.ink }), frag: FRAG, emis: EMIS }), f = mat.onBeforeCompile;
  mat.onBeforeCompile = (sh, r) => { f(sh, r); sh.vertexShader = sh.vertexShader.replace('#include <beginnormal_vertex>', 'vec3 boxP=boxV(position,normal);vec3 objectNormal=boxN;'); sh.fragmentShader = sh.fragmentShader.replace('#include <normal_fragment_maps>', NORM); };
  const depth = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }); depth.onBeforeCompile = sh => { Object.assign(sh.uniforms, { uF, uFr }); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + DEPTHV).replace('#include <begin_vertex>', 'vec3 transformed=boxV(position,vec3(0.,1.,0.));'); }; depth.customProgramCacheKey = () => 'boxdepth';
  return { mat, depth };
}
export { U };
