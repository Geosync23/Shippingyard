# private copy: base files from the foundation commit, shared measures and my own files from the working folder
Y=$(cd "$(dirname "$0")/../.." && pwd); SN=$Y/scratchpad/cranes; mkdir -p $SN; cd $Y
if [ ! -d $SN/w ]; then mkdir -p $SN/w; git archive 609645d | tar x -C $SN/w; ln -sfn $Y/node_modules $SN/w/node_modules; fi
cp src/kit.js $SN/w/src/; cp src/shared/*.js $SN/w/src/shared/; cp src/sim/boxes.js $SN/w/src/sim/; cp src/view/boxes*.js src/view/cranes*.js $SN/w/src/view/ 2>/dev/null
cp $Y/tools/cranes/fake.js $SN/w/src/sim/fake.js
cat > $SN/w/src/view/parts.js <<'P'
import * as debug from './debug.js'; import * as boxes from './boxes.js'; import * as cranes from './cranes.js';
export const parts = [['boxes', 'b', boxes], ['cranes', 'c', cranes], ['debug', 'd', debug]];
P
cat > $SN/w/src/sim/parts.js <<'P'
import { stub } from './stub.js'; import { fake } from './fake.js';
export const parts = [['stub', stub], ['fakeCranes', fake]];
P
cd $SN/w && node tools/build.mjs --out=$SN/dist
