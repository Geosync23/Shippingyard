# Testing
- `node tools/build.mjs --out=dist-you` · `--min` for release.
- `tools/slot.sh <cmd>`: every browser run goes through this (four at a time on this machine).
- `DIST=dist-you node tools/shots.cjs shots/you/name_ 1100x620 "t=600&run=300" "js1" "js2"`: one page load, a picture after each piece of JS. `G` is the engine, `pose(x, y, z, dist, yaw, pitch)` moves the camera. `t` minute of the day, `day`, `run` seconds simulated before the first picture. A returned value is printed. Look at 412x915 (phone) too.
- `python3 tools/sheet.py out.png columns files...`: contact sheet.
- `node tools/trafficsoak.mjs 40 25 6000`: roads alone.
- `node tools/simtest.mjs [hours]`: the whole simulation in node: throughput, stuck people and vehicles, errors.
Every picture is drawn in software here: never judge smoothness from it. Count triangles and draw calls (`G.S.r.info.render`) and time the script instead.
Cannot be tested here: a real phone, sound.
- `DIST=dist-you tools/slot.sh node tools/uitest.cjs shots/you/t_`: every panel of the interface with real taps at 412x915, 915x412, 1280x800; lists small type, clipped words, overlapping panels, odd words (`undefined`). `SIZES=412x915 ONLY=home,ship` for a part of it. No line of complaint is not a pass: look at the pictures.
- `DIST=dist-you node tools/visit.cjs 8123`: opens the page as a visitor (no `?test`) and keeps it open; commands as JSON over HTTP (`tap`, `text`, `drag`, `pinch`, `press` / `slide` / `lift` (a finger that stays down), `run`, `size`, `shot`, `js`, `quit`). The picture stands still between commands. Used for docs/REVIEW.md.
- `DIST=dist-you tools/slot.sh node tools/menutest.cjs shots/you/w_`: opens the page as a player does, main menu, winding the clock, opening again at another hour.
- Speed of the simulation: `node tools/bench.mjs . .6` (processor time a tick, steadier than the wall clock; its fingerprint tells whether a change kept the results identical), `tools/prof.sh .5` (which functions).
- Whole days: `tools/slot.sh node tools/landside/day.mjs . 24 360 7` (six minutes): who stands long, and what is at the root of it.
- `node tools/memtest.cjs dist-you`: script memory and triangles in six views. `node tools/bench.mjs`: milliseconds a tick (goal 1). `node tools/visit.cjs`: the page as a visitor uses it.

## Games and cards, by hand of the machine
- `tools/playsmoke.cjs sizes=412x915 t=590 games=jam,label`: every game once: menu page, start, pause, leave, then the autopilot to the end. One page load; sort the games by their hour.
- `tools/play/touch.cjs`: the same with real touches of the browser, teaching sheets included. `skill=.9`, `clumsy`, `lazy`.
- `tools/playmany.cjs "van:calm" "t=318&run=10" runs=4 reload=2`: many plays without pictures for good, average, clumsy and lazy players.
- `tools/cardtest.cjs`, `tools/journeytest.cjs`, `tools/talktest.cjs`: cards, journeys and town talk with real taps.
- `tools/opens.cjs`: does the page open? Half a minute. A build can be fine and the page still dead (twice on 26 December): run it before saving anything that joins a new file.

### The long run
`tools/slot.sh node tools/longrun.mjs 48 1800 11` = port, hub and town together for 48 clock hours (8 to 10 minutes here; run it from a copy of the folder, `git archive HEAD src tools package.json`, so that nobody's edits get in). A line for every hour, and at once: errors, lost ways (who, from where, doing what), goods, money, who stands about for ten minutes. Start 6240 = Friday morning, so that the weekend is in it. 26 December, all six houses of block D: seeds 11 and 29 (Tuesday to Thursday), 41 and 57 (Friday to Sunday morning), 23 (Sunday to Monday): goods and money right at every check, 1.4 to 1.7 ms a tick on average, busiest hours 14 to 18 h with 1.9 to 2.6 ms (once 4.0 with the machine full of other work). Found and mended: the vet's round after an animal was fetched, a walk that went on leading somebody who had gone home, a mechanic sent out of the port on foot. Slow single ticks do not come back at the same hour in the same run repeated: they are the machine. The first seconds after opening are really slow (everybody makes a first plan).

