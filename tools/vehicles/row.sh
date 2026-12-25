# tools/vehicles/row.sh prefix columns "js"..: showroom pictures and a sheet s.png
cd /home/user/Shippingyard; P=$1; C=$2; shift 2
S='const row=(ks,o={})=>show(ks.map((k,i)=>({z:i*(o.gap||4.4),L:o.L||0,...(typeof k=="string"?{k}:k)})),{at:[o.x??-3,o.y??1.3,o.z??(ks.length-1)*(o.gap||4.4)/2],d:o.d||34,yaw:o.yaw??32,pitch:o.pitch??16},{minute:o.m,time:.4,cut:o.cut});'
A=(); F=(); i=0; for j in "$@"; do A+=("$S $j"); F+=(shots/vehicles/$P$i.png); i=$((i+1)); done
tools/slot.sh node tools/vehicles/showroom.mjs shots/vehicles/$P ${SZ:-1100x620} "${A[@]}" 2>&1 | cut -c1-300; python3 tools/sheet.py shots/vehicles/s.png $C "${F[@]}"
