# tools/cranes/real.sh name 1200x720 "t=640&run=5" "js" ..: the working folder as it is, but only the views named in VIEWS (default: boxes cranes port vehicles debug), so that somebody's half-written part does not matter
N=$1; S=$2; Q=$3; shift 3; cd "$(dirname "$0")/../.."; W=scratchpad/cranes/r; mkdir -p $W shots/cranes; rm -rf $W/src; cp -r src index.html $W/; ln -sfn $PWD/node_modules $W/node_modules; mkdir -p $W/tools; cp tools/build.mjs $W/tools/
python3 - $W/src/view/parts.js ${VIEWS:-boxes cranes port vehicles debug} <<'P'
import re,sys
p=sys.argv[1];keep=sys.argv[2:];s=open(p).read().split('\n')
open(p,'w').write('\n'.join(l for l in s if not ((m:=re.match(r"import \* as (\w+)",l)) and m[1] not in keep) and not ((m:=re.match(r"\s*\['(\w+)'",l)) and m[1] not in keep)))
P
(cd $W && node tools/build.mjs --out=dist 2>&1 | head -5); [ -n "$NOSHOT" ] && exit
DIST=$W/dist tools/slot.sh timeout 90 node tools/shots.cjs shots/cranes/$N $S "$Q" "document.querySelectorAll('body>*:not(#c)').forEach(e=>e.style.display='none');" "$@" 2>&1 | cut -c1-900
