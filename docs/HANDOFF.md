# Handing over, or picking up after a break
Read this first if you are new here, in another session, or if your memory has just been shortened. It says where things stand and points to the rest. Keep it short and true: a wrong handoff is worse than none.

## Where things stand (26 December, 15:10 UTC)
**Stopped on purpose at the end of a long round.** Everybody finished cleanly: everything is saved and pushed, the page builds and opens, nothing is half done. Exact next steps per part stand in `docs/parts/` (trade, facades, shopview, homes, play, ui, games-port, games-town, roads, folk, goods, hubview).

**What there is**
- **Port and hub**: complete, run for days without errors; the hub has a lounge, corners and pools of light since this round.
- **Main Street**: four blocks from the hub to the hotel. 24 businesses, all with staff, goods, customers and their own page (Watch, Inside, People, Links, mostly Play). Blocks A to C stand in `townplan.js` and `townplan_c.js`, block D west of Harbour Road in `townplan_d.js` (hairdresser, school, pub, fire station, florist, vet, hotel; `READY_D` holds what is joined).
- **The story of the package**: ship to use in 4:45 to 7 minutes, with "Go on to the next hand"; walked by touch to the end (docs/parts/goods.md).
- **Games**: 37 or so in the menu, by mood and by house; list with state in `docs/parts/play.md`. All played to the end by simulated touch, none by a person.
- **Town talk**: other stories at every visit; about twenty-four kinds.

**The last preview is commit `4e19a5d`** (built from a clean copy with `--min`; the owner has the link, it is left out here because this repository is public). Checks on it: phone format by day and evening without errors, 24 h of everything with seed 4242. In the hours before: 48 h with seeds 11, 29, 41, 44 h with 57, 24 h with 2727 and 3030, all clean at the end.

**First things next time**
1. What the owner reports from the phone. Nobody here has ever tested a real phone or heard the sound.
2. `docs/REVIEW-TOWN.md`, "Second visit": what is not marked as done. Above all the notes that cover what they explain (`src/play/kit.js`), The last reel (too much at once), Who first (say where a case goes).
3. Following somebody indoors: the camera does not yet turn to a free side when an inner wall is in the way (`aside()` in `src/ui/shell.js` works outdoors only).
4. Difficulty of the new games after a person has played them: all numbers stand in `src/play/town/levels.js`.
5. A pallet followed from the ship to the shelves of the market; a game for the hotel.
6. Growing on, one place at a time: `docs/TOWN.md`, section 9 (bicycle repair shop, church hall, more homes).
7. On the list with the owner: shelf-carrying robots in the hub; linking port, airport and station (docs/ROADMAP.md).

**Known and open**
| Part | Weak or open |
|---|---|
| landside | waits of up to 390 s at the junctions near the gate on some days |
| terminal | a move takes up to 64 s in some runs; ships sometimes sail short of exports |
| street | view at (470, -512) a little over 300 calls; first zoom into the street can hitch once |
| hub | canteen, office and dispatch got nothing new in this round |
| story | a crane leg or lamp post can cross the picture |
| evening games | piano, gym, film show and the market week wind the clock to their hour first |
| tool | the dock button misses a tap upright in `tools/uitest.cjs`; by hand it works |

**Making a preview**: `git archive` of the last commit into an empty folder, link `node_modules`, `node tools/build.mjs --min --out=dist`, `node tools/simtest.mjs 1`, open it once without `?test` (a build that works does not prove that the page opens: `tools/opens.cjs`), a day with `tools/landside/day.mjs`, look at the pictures, then publish `index.html` and `app.js` together.

## Is it healthy? Five minutes
```
npm install
git log --oneline | head -30                 # what really happened last
node tools/simtest.mjs 1                     # one hour of the port: must END with a line that says "errors 0"
node tools/build.mjs --out=dist-me           # must say "built ...KB"
DIST=dist-me tools/slot.sh node tools/shots.cjs shots/me/a_ 1100x620 "t=600&run=300" "1"
```
If the working folder fails, test the saved state: `git archive HEAD | tar x -C <empty folder>`, run simtest there. If that passes, somebody is in the middle of a change.

## Where to find what
| Question | Document |
|---|---|
| What is wanted, what was decided, what was rejected? | `DESIGN.md` |
| Where is this going after the port? | `ROADMAP.md`, `CITY.md` |
| How will games plug in? | `GAMES.md` |
| What should the main menu be like? | `MENU.md` |
| Who owns what, what is open? | `PLAN.md` |
| How do the pieces fit, coordinates, clock? | `ARCHITECTURE.md` |
| What does each part offer the others, exact shapes? | `INTERFACES.md` |
| How does one part work inside, what is weak, what is next? | `parts/<name>.md`, written by its owner |
| Which file does what? | `FILES.md` (made by `node tools/files.mjs`) |
| Which mistakes were made already? | `HISTORY.md` |
| How do I test, what cannot be tested here? | `TESTING.md` |
| How do real terminals and hubs do it? | `research/` |

## When to write things down
- Interface or behaviour changed: its document in the same commit.
- A part reaches a milestone, or its owner stops: `parts/<name>.md`.
- A decision by the owner: `DESIGN.md` at once. A bug that cost more than half an hour: `HISTORY.md`.
- This page: at every milestone and before a long pause, not for every commit. Change the date in the heading.
- Unsaved work does not survive the machine. Save with `tools/save.sh`.
