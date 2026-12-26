// LIGHT AROUND AND INSIDE THE HUB, as plain numbers: kit.js, the crowd and the parcels all read the same shader text, so that everything in the hall is lit alike without real lights.
import { HUB, GATE } from './layout.js'; import { COFFEE, TOILETS, HALT, TURNSTILE, TROUBLE, GATE_OFFICE } from './portplan.js'; import { OPEN_D } from './townplan_d.js';
export const HUB_MASTS = { xs: [474, 526, 578, 630, 682], zs: [-148.3, -324.6], h: 14 }; // lamp posts in the yards
// warm lamps in the hall: corners where people sit [x, z, how far]
export const HUB_WARM = [[640, -279, 5.5], [502.4, -265.8, 3.6], [524, -244.8, 3.4], [458, -246.6, 3.4], [545, -235.4, 3.6], [607, -246, 3.8], [473.4, -286.4, 3.6], [459.4, -269, 4], [566.2, -275.6, 2.8], [497.4, -229.8, 3]];
const f = v => v < 0 ? `(${v.toFixed(2)})` : v.toFixed(2), g = a => a.map(f).join();
// street lamps of Main Street and its side streets (docs/TOWN.md): rows along x and along z, plus the lamps of the green
export const TOWN_LAMPS = { main: { x0: OPEN_D ? 325 : 427, step: 17, n: OPEN_D ? 22 : 16, zs: [-516.7, -503.3] }, side: { xs: [...(OPEN_D ? [327.6] : []), 499.7, 510.3, 594.7, 605.3, 692.3, 702.7], zs: [-447, -468, -484, -498.6, -521.4, -540, -556] }, orchard: { x0: 436, step: 22, n: 12, z: -568.1 }, green: [[471, -494], [490, -494], [471, -471], [490, -471]] };
const TL = TOWN_LAMPS, near = (o, v) => `abs(${v}-(${f(o.x0)}+${f(o.step)}*clamp(floor((${v}-${f(o.x0)})/${f(o.step)}+.5),0.,${f(o.n - 1)})))`, mn = L => L.length == 1 ? L[0] : `min(${L[0]},${mn(L.slice(1))})`;
const GLSL_TOWN = `vec3 townLight(vec3 p,vec3 n,float night){if(night<.01)return vec3(0.);float dy=max(p.y-3.6,0.);dy*=dy*1.3;float a=${near(TL.main, 'p.x')},b=${mn(TL.main.zs.map(z => `abs(p.z-${f(z)})`))};float l=.62*exp(-(a*a+b*b+dy)*.017);
a=${mn(TL.side.xs.map(x => `abs(p.x-${f(x)})`))};b=${mn(TL.side.zs.map(z => `abs(p.z-${f(z)})`))};l+=.55*exp(-(a*a+b*b+dy)*.02);a=${near(TL.orchard, 'p.x')};b=p.z-${f(TL.orchard.z)};l+=.45*exp(-(a*a+b*b+dy)*.022);
${TL.green.map(([x, z]) => `a=p.x-${f(x)};b=p.z-${f(z)};l+=.42*exp(-(a*a+b*b+dy)*.024);`).join('')}
l*=smoothstep(0.,.06,night-.08-.55*clamp((p.x-415.)*.0033,0.,1.));float m=abs(p.z+510.);l+=.16*exp(-max(m-9.,0.)*.22)*exp(-dy*.02)*step(${OPEN_D ? '318.' : '418.'},p.x);return vec3(1.,.76,.48)*night*(.035+l)*(.66+.34*n.y);}
`;
// the gate at night: white light under both canopies, warm lamps where people stand and wait [x, z, how far]
const GI = [312, 332.5, GATE.inZ - 13.2, GATE.inZ + 13.2], GO = [331, 346.4, GATE.outZ - 10.2, GATE.outZ + 10.2], GW = [[COFFEE.x + .5, COFFEE.z + 2, 5], [COFFEE.tables[0].x, COFFEE.tables[0].z, 5.5], [322.5, GATE_OFFICE.z1 + 1.4, 4.4], [330.5, GATE_OFFICE.z1 + 1.4, 4], [(TOILETS.x0 + TOILETS.x1) / 2, TOILETS.z1 + 1, 3.4], [HALT.shelter.x, HALT.shelter.z, 4.4], [TURNSTILE.x, TURNSTILE.z, 3.6], [TROUBLE.cabin.x, TROUBLE.cabin.z + 2.4, 4.4]];
const rect = r => `length(max(max(vec2(${f(r[0])},${f(r[2])})-p.xz,p.xz-vec2(${f(r[1])},${f(r[3])})),0.))`;
const GLSL_GATE = `const vec3 GWM[${GW.length}]=vec3[${GW.length}](${GW.map(([x, z, r]) => `vec3(${f(x)},${f(z)},${(1 / (r * r)).toFixed(4)})`).join()});
vec3 gateLight(vec3 p,vec3 n,float night){if(night<.02)return vec3(0.);vec3 w=vec3(0.);if(p.y<5.)for(int i=0;i<${GW.length};i++){vec2 d=p.xz-GWM[i].xy;float q=dot(d,d)*GWM[i].z;if(q<6.)w+=vec3(1.,.62,.3)*exp(-q)*.75;}float a=exp(-${rect(GI)}*.34),b=exp(-${rect(GO)}*.34),u=1.-smoothstep(5.9,6.3,p.y);return night*(w+vec3(1.,.95,.84)*(a+b)*u*(.38+.16*cos(p.x*1.848)*cos(p.z*1.047)))*(.6+.4*max(n.y,0.));}
`;
// hubLight(world position, normal, night) -> colour to add, times the colour of the thing
export const GLSL_HUB = `${GLSL_TOWN}${GLSL_GATE}const vec3 HWM[${HUB_WARM.length}]=vec3[${HUB_WARM.length}](${HUB_WARM.map(([x, z, r]) => `vec3(${f(x)},${f(z)},${(1 / (r * r)).toFixed(4)})`).join()});
const float HMX[5]=float[5](${g(HUB_MASTS.xs)});const float HMZ[2]=float[2](${g(HUB_MASTS.zs)});
vec3 hubLight(vec3 p,vec3 n,float night){if(p.z<-432.&&p.z>-602.&&p.x>${OPEN_D ? '310.' : '405.'}&&p.x<722.)return townLight(p,n,night);if(p.x>290.&&p.x<402.&&p.z>-222.&&p.z<-100.)return gateLight(p,n,night);if(p.x<424.||p.x>706.||p.z<-350.||p.z>-106.||p.y>32.)return vec3(0.);
if(p.x>${f(HUB.x0)}&&p.x<${f(HUB.x1)}&&p.z>${f(HUB.z0)}&&p.z<${f(HUB.z1)}){if(p.y>10.38)return vec3(1.,.82,.58)*night*.06;vec3 w=vec3(0.);if(p.y<5.6)for(int i=0;i<${HUB_WARM.length};i++){vec2 d=p.xz-HWM[i].xy;float q=dot(d,d)*HWM[i].z;if(q<6.)w+=vec3(1.,.6,.27)*exp(-q)*(.14+.5*night);}float lp=sin(p.x*.5818)*sin(p.z*.6283);return vec3(1.,.955,.875)*(.13+.2*night)*(.7+.3*n.y)*(.9+(.2+.75*night)*max(0.,lp)+.12*sin(p.x*.11)*sin(p.z*.17))+w*(.6+.4*n.y);}
float a=1e9,b=1e9;for(int i=0;i<5;i++)a=min(a,abs(p.x-HMX[i]));for(int i=0;i<2;i++)b=min(b,abs(p.z-HMZ[i]));float d=min(max(p.z-${f(HUB.z1)},0.)+max(${f(HUB.z0)}-p.z,0.),60.);if(p.z>${f(HUB.z0)}&&p.z<${f(HUB.z1)})d=30.;
return vec3(1.,.84,.6)*night*(.07+.5*exp(-(a*a+b*b)*.0028)+.55*exp(-d*.16)*step(${f(HUB.x0)},p.x)*step(p.x,${f(HUB.x1)}))*(.55+.45*clamp(n.y,0.,1.));}
`;
