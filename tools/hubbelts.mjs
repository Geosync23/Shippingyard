// node tools/hubbelts.mjs: belts and sorter alone, without people: balance, jumps, cost
import { createSim } from '../src/sim/index.js'; import { Parcels, shape, address } from '../src/sim/hub/parcels.js'; import { Belts } from '../src/sim/hub/belts.js';
const sim=createSim({only:['goods']}),core=sim.core,R=core.rng; const H={core,sim,frames:[],running:()=>true,groups:new Proxy({},{get:()=>({on:1})}),jamChance:0,onto(){},jammed(){},lap(){},inducted(){},mayOut:()=>true,slip:()=>null,sorted(){},read(i){const p=H.parcels.P[i];B.out[i]=B.outBy[p.route>=0?'V'+(p.route>>1):'L'+p.line].i;return true}};
H.parcels=new Parcels(core,sim,[]);const B=H.belts=new Belts(H),Q=H.parcels;core.add(dt=>B.step(dt));
let put=0,off=0,jump=0,worst=[],ms=0;const N=9000;for(let t=0;t<N;t++){ if(t<7500)for(const id of ['BI11','BI12','BI14','BI16','BI6'])if(t%14==0){const o=shape(sim,R,null);if(o.kind=='long')continue;const l=B.by[id];if(!B.room(l,9,o.l/2+.1))continue;const p=Q.make(o);address(p,R,R.chance(.7));const q=l.path.at(9,{});Q.set(p.i,q.x,q.y+.2,q.z,q.ry);B.attach(p.i,l,9);put++}
 const a=performance.now();sim.core.tickOnce();ms+=performance.now()-a;
 for(let i=0;i<Q.n;i++)if(Q.alive[i]&&Q.line[i]!=-1){const d=Math.hypot(Q.x[i]-Q.px[i],Q.y[i]-Q.py[i],Q.z[i]-Q.pz[i]);if(d>.42){jump++;if(worst.length<6)worst.push([Q.line[i]<0?'loop':B.L[Q.line[i]].id,d.toFixed(2),t])}}
 if(t%8==0)for(const l of B.L)if((l.slide&&!l.to||l.d.dir=='out')&&l.items.length){const i=l.items[0];if(Q.lv[i]<.05&&Q.s[i]>l.end-1){B.detach(i);Q.drop(Q.P[i]);off++}}
 if(t%1500==1499)console.log(t/10+'s put',put,'off',off,'alive',Q.count,'loop',B.stats.on,'laps',B.stats.laps,'ms/tick',(ms/(t+1)).toFixed(3))}
console.log('balance',put-off-Q.count,'jumps',jump,JSON.stringify(worst),'errors',core.errors.length)
