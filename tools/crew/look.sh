#!/bin/bash
# tools/crew/look.sh name WxH query js...: pictures of people at work. C = crew, at(s, d, yaw, pitch) looks at a member of staff, job(name) finds the ones at work
cd "$(dirname "$0")/../.."; N=$1; S=$2; Q=$3; shift 3; H="G.paused=true;window.C=G.sim.crew;window.A=G.sim.agents;window.job=j=>C.list.filter(s=>s.p&&s.job==j&&s.state=='on');window.at=(s,d,y,p)=>{const o=G.posOf({kind:'person',id:s.p.i});pose(o.x,o.y+1,o.z,d,y,p);return s.title+': '+s.p.doing};document.querySelectorAll('body>*:not(canvas)').forEach(e=>e.style.visibility='hidden');"
A=(); for j in "$@"; do A+=("$H$j"); done; DIST=${DIST:-dist-crew} node tools/shots.cjs shots/crew/$N $S "$Q" "${A[@]}"
