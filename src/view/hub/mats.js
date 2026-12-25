// MATERIALS OF THE HUB. The shell can be cut open: the roof fades away in a fine pattern, walls sink down to uWall (south, north, west, east; metres above ground).
import * as THREE from 'three';
import { makeOpaque, makeGlass, U } from '../../kit.js'; import { HUB } from '../../shared/layout.js';
export const uWall = { value: new THREE.Vector4(30, 30, 30, 30) };
export const EAVE = 10.4; // everything of the shell above this height is roof
const f = v => v.toFixed(2);
export const CUT_GLSL = `uniform vec4 uWall;float hubCut(vec3 w){float H=40.;if(w.z>${f(HUB.z1 - .62)})H=min(H,uWall.x);if(w.z<${f(HUB.z0 + .62)})H=min(H,uWall.y);if(w.x<${f(HUB.x0 + .62)})H=min(H,uWall.z);if(w.x>${f(HUB.x1 - .62)})H=min(H,uWall.w);return H;}`;
const DIS = `if(vWP.y>hubCut(vWP))discard;if(uCut.x>.001&&vWP.y>${f(EAVE)}&&fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))<uCut.x)discard;`;
// extra patterns: 16 = ribbed metal panels, 17 = solar cells, 18 = hazard stripes, 19 = roll door slats, 20 = window glass, lit at night, 21 = polished concrete, 22 = wire mesh (glass material)
const PATS = `int hp=int(vPbr.w+.5);if(hp>15){vec3 an=abs(vON);vec2 q=an.x>an.z?vWP.zy:vWP.xy;float fw=max(fwidth(q.x),fwidth(q.y)),nr=1.-smoothstep(.04,.16,fw),nr2=1.-smoothstep(.2,.8,fw);
if(hp==16){float s=abs(fract(q.x/.3)-.5);diffuseColor.rgb*=1.-.13*smoothstep(.3,.42,s)*nr;vec2 g=vec2(q.x/4.6,q.y/2.4);vec2 a=abs(fract(g)-.5);float l=max(smoothstep(.5-fwidth(g.x)*1.3-.004,.5,a.x),smoothstep(.5-fwidth(g.y)*1.3-.006,.5,a.y));diffuseColor.rgb*=1.-.2*l*(1.-smoothstep(.2,.6,fw));diffuseColor.rgb*=.965+.07*vn(vec2(q.x*.8,q.y*.12));}
else if(hp==17){vec2 p=vWP.xz;vec2 a=abs(fract(p/vec2(1.05,1.72))-.5);float w1=fwidth(p.x)/1.05;float l=max(smoothstep(.47-w1,.49,a.x),smoothstep(.48-w1,.495,a.y))*(1.-smoothstep(.25,.7,w1));vec2 c=abs(fract(p/vec2(.175,.172))-.5);float c1=max(smoothstep(.44,.5,c.x),smoothstep(.44,.5,c.y))*(1.-smoothstep(.02,.1,fwidth(p.x)));diffuseColor.rgb*=.85+.3*h21(floor(p/vec2(1.05,1.72)));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.55,.6,.66),l*.85);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.3,.36,.46),c1*.4);kR=mix(kR,.5,l);}
else if(hp==18){vec2 z=an.y>.6?vWP.xz:(an.x>an.z?vWP.zy:vWP.xy);float k=fract((z.x+z.y)/.42);float w=fwidth(k);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.03,.03,.035),smoothstep(.5-w,.5+w,k)*(1.-smoothstep(.95-w,1.,k)));}
else if(hp==19){float s=fract(q.y/.5);diffuseColor.rgb*=1.-.3*smoothstep(.9,.97,s)*nr;}
else if(hp==20){vec2 g=q/vec2(1.53,1.4);float k=h21(floor(g));vec2 a=abs(fract(g)-.5);float bar=max(smoothstep(.47-fwidth(g.x),.49,a.x),0.)*(1.-smoothstep(.3,.8,fwidth(g.x)));diffuseColor.rgb*=.8+.5*k;kE=vec3(1.,.83,.56)*(.35+.35*k)*uNight*(1.-bar);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.75,.78,.78),bar);kR=mix(.08,.5,bar);}
else if(hp==21){vec2 z=vWP.xz;diffuseColor.rgb*=.93+.09*vn(z*.35)+.05*vn(z*2.1);float j=gridL(z/6.,.0016);diffuseColor.rgb*=1.-.3*j;kR=.26+.22*vn(z*.8);float sc=smoothstep(.72,.9,vn(vec2(z.x*.5,z.y*3.)))*nr2;diffuseColor.rgb*=1.-.08*sc;}
}`;
// light in the yard comes from the shader too, see kit.js
export const shellMat = () => makeOpaque({ key: 'hubshell', outdoor: true, uniforms: { uWall }, fdecl: CUT_GLSL, params: { side: THREE.DoubleSide },
  frag: `${DIS}${PATS}`, emis: `if(!gl_FrontFacing&&uCut.x>.01){diffuseColor.rgb=vec3(.012,.05,.055);totalEmissiveRadiance=vec3(.006,.03,.034);}` });
export const shellGlass = () => makeGlass({ key: 'hubshellg', uniforms: { uWall }, fdecl: CUT_GLSL, frag: DIS });
export const plainMat = (o = {}) => makeOpaque({ key: 'hubplain' + (o.outdoor ? 'o' : ''), outdoor: o.outdoor, frag: PATS, params: o.params });
export const insideGlass = () => makeGlass({ key: 'hubin', frag: `if(vPbr.w>21.5){vec2 q=abs(vON.x)>abs(vON.z)?vWP.zy:vWP.xy;vec2 g=abs(fract(q/.1)-.5);float fw=fwidth(q.x+q.y)/.1;float l=smoothstep(.42-fw,.46,max(g.x,g.y));diffuseColor.a=mix(l*.9,.3,smoothstep(.25,.9,fw));}` });
export function cutSigns(signs, params) { const m = signs.material(params), old = m.onBeforeCompile; m.onBeforeCompile = sh => { old(sh); sh.uniforms.uWall = uWall; sh.uniforms.uCut = U.uCut; sh.fragmentShader = sh.fragmentShader.replace('varying float vGlow;', `varying float vGlow;uniform vec4 uCut;${CUT_GLSL}`).replace('#include <map_fragment>', `if(vWP.y>hubCut(vWP)||(uCut.x>.5&&vWP.y>${f(EAVE)}))discard;\n#include <map_fragment>`); }; m.customProgramCacheKey = () => 'hubsign'; return m; }
export const C = { teal: '#0d5c63', teal2: '#127a80', dark: '#0a3439', yellow: '#ffc629', white: '#f3f5f2', steel: '#9aa5ab', dsteel: '#4a545b', black: '#1c2125', rubber: '#23272a', concrete: '#c4c5c0', wood: '#c89a63', red: '#d8402f', green: '#39a85a', orange: '#f08a24', blue: '#2f7fd0', violet: '#8a62c9' };
