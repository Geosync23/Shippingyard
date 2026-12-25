# tools/cranes/look.sh name 1200x720 "t=640&run=5" "js" ..: pictures of boxes and cranes alone, with the stand-in motion of fake.js, whatever the other parts are doing. Into shots/cranes/
N=$1; S=$2; Q=$3; shift 3; cd "$(dirname "$0")/../.."; bash tools/cranes/snap.sh; mkdir -p shots/cranes
DIST=scratchpad/cranes/dist timeout 150 tools/slot.sh node tools/shots.cjs shots/cranes/$N $S "$Q" "document.querySelectorAll('body>*:not(#c)').forEach(e=>e.style.display='none');" "$@" 2>&1 | cut -c1-900
