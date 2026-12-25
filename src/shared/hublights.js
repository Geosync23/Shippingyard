// LIGHT AROUND AND INSIDE THE HUB, as plain numbers: kit.js, the crowd and the parcels all read the same shader text, so that everything in the hall is lit alike without real lights.
import { HUB } from './layout.js';
export const HUB_MASTS = { xs: [474, 526, 578, 630, 682], zs: [-148.3, -324.6], h: 14 }; // lamp posts in the yards
const f = v => v < 0 ? `(${v.toFixed(2)})` : v.toFixed(2), g = a => a.map(f).join();
// hubLight(world position, normal, night) -> colour to add, times the colour of the thing
export const GLSL_HUB = `const float HMX[5]=float[5](${g(HUB_MASTS.xs)});const float HMZ[2]=float[2](${g(HUB_MASTS.zs)});
vec3 hubLight(vec3 p,vec3 n,float night){if(p.x<424.||p.x>706.||p.z<-350.||p.z>-106.||p.y>32.)return vec3(0.);
if(p.x>${f(HUB.x0)}&&p.x<${f(HUB.x1)}&&p.z>${f(HUB.z0)}&&p.z<${f(HUB.z1)}){if(p.y>10.38)return vec3(1.,.82,.58)*night*.06;return vec3(1.,.965,.9)*(.13+.5*night)*(.7+.3*n.y)*(.92+.24*sin(p.x*.5818)*sin(p.z*.6283));}
float a=1e9,b=1e9;for(int i=0;i<5;i++)a=min(a,abs(p.x-HMX[i]));for(int i=0;i<2;i++)b=min(b,abs(p.z-HMZ[i]));float d=min(max(p.z-${f(HUB.z1)},0.)+max(${f(HUB.z0)}-p.z,0.),60.);if(p.z>${f(HUB.z0)}&&p.z<${f(HUB.z1)})d=30.;
return vec3(1.,.84,.6)*night*(.07+.5*exp(-(a*a+b*b)*.0028)+.55*exp(-d*.16)*step(${f(HUB.x0)},p.x)*step(p.x,${f(HUB.x1)}))*(.55+.45*clamp(n.y,0.,1.));}
`;
