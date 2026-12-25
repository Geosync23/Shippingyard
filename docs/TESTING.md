# Testing
- `node tools/build.mjs --out=dist-you` · `--min` for release.
- `tools/slot.sh <cmd>`: every browser run goes through this (four at a time on this machine).
- `DIST=dist-you node tools/shots.cjs shots/you/name_ 1100x620 "t=600&run=300" "js1" "js2"`: one page load, a picture after each piece of JS. `G` is the engine, `pose(x, y, z, dist, yaw, pitch)` moves the camera. `t` minute of the day, `day`, `run` seconds simulated before the first picture. A returned value is printed. Look at 412x915 (phone) too.
- `python3 tools/sheet.py out.png columns files...`: contact sheet.
- `node tools/trafficsoak.mjs 40 25 6000`: roads alone.
- `node tools/simtest.mjs [hours]`: the whole simulation in node: throughput, stuck people and vehicles, errors.
Every picture is drawn in software here: never judge smoothness from it. Count triangles and draw calls (`G.S.r.info.render`) and time the script instead.
Cannot be tested here: a real phone, sound.
