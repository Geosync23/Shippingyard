// THE LIGHT UNDER THE QUAY CRANES at night, as shader text: kit.js, containers and everybody with an own shader paste the same lines, so that quay, trucks, people and the ship under a crane are lit alike.
// uWork[i] = x of the crane, light on the quay, light over the ship (only while the boom is down), spare. Filled every frame by view/cranes.js. workLight(world position) -> 0..about 1; add diffuse * WORK_TINT * night * it
export const MAXWORK = 6, GLSL_WORK = `uniform vec4 uWork[${MAXWORK}];const vec3 WORK_TINT=vec3(1.,.93,.8);
float workLight(vec3 p){if(p.z<-62.||p.z>52.||p.y>37.)return 0.;float a=0.,s=smoothstep(-1.,5.,p.z),e=smoothstep(-62.,-44.,p.z)*(1.-smoothstep(34.,52.,p.z));for(int i=0;i<${MAXWORK};i++){float d=(p.x-uWork[i].x)*.057;a+=exp(-d*d)*mix(uWork[i].y,uWork[i].z,s);}return min(a,1.25)*e;}
`;
