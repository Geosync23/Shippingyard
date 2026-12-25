# tools/vehicles/inport.sh prefix WxH "t=600&run=400" "js".. : the real port (build to dist-vehicles first). see(filter, dist, yaw, pitch, height) looks at the first vehicle that fits
cd /home/user/Shippingyard; P=$1; SZ=$2; Q=$3; shift 3
F='window.see=(f,d,yaw,pitch,h=1.5)=>{const v=G.sim.traffic.list.find(f);if(!v)return "none";const p=G.view.vehicles.pos({kind:"vehicle",id:v.id});pose(p.x,h,p.z,d,yaw,pitch);return [v.id,v.kind,v.job,v.driver];};'
DIST=dist-vehicles tools/slot.sh node tools/shots.cjs shots/vehicles/$P $SZ "$Q" "$F;const c={};for(const v of G.sim.traffic.list){const k=v.model||v.kind;c[k]=(c[k]||0)+1;}pose(330,0,-150,130,60,24);return c" "$@" 2>&1 | cut -c1-500
