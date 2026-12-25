#!/bin/bash
# tools/tt.sh hours seed [minute] [parts]: short output of termtest.mjs: errors once, one line per step
cd "$(dirname "$0")/.."; tools/slot.sh timeout 160 node tools/termtest.mjs "$@" 2>&1 | grep -v "^    at" | awk '!s[substr($0,1,60)]++' | cut -c1-${W:-520} | head -${N:-40}
