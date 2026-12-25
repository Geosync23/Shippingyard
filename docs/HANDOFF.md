# Handing over, or picking up after a break
Read this first if you are new here, in another session, or if your memory has just been shortened. It says where things stand and points to the rest. Keep it short and true: a wrong handoff is worse than none.

## Where things stand (25 December, 10:45 UTC)
**Phase 1 (port and hub) goes on since 10:45 with all twelve parts at work.** The table shows the state at the start of this round. Nothing is playable or published. All parts are saved. The saved state was checked as a whole: one hour of simtest with 0 errors, the page builds and opens. In the page the cargo work is still done by stand-ins (`src/sim/stub.js`).

| Part | Runs | Written, never run or seen | Missing |
|---|---|---|---|
| terminal | nothing | cranes, yard, depot, stowage, quay, tractors | `index.js`, `calls.js`, opening ships and yard, interface for others |
| landside | traffic: 105 vehicles, 3000 s, nobody stuck; 145: waits over 90 s at the gate exit, all cleared | reversing, merging, hitching, box carrying | gate, customs, rail, drays, public traffic |
| harbour | ships in and out, tugs, mooring, boats (simulation) | ship models | water, waves and response, boats in the picture |
| hubsim | belts alone: 1,440 parcels, none lost | `hub/index.js` | yard, work, staff, start state, long test |
| hubview | building, opening roof, machines (by day) | `parcels.js` | floor, rooms, racks, doors, yard, cards |
| cranes | all boxes and four crane kinds (stand-in motion) | on trucks, wagons, rolling ships | cabin view free of the spreader |
| vehicles | tractor and cart in the page | trains and about 20 models | night lights, cost with 200 vehicles |
| crew | walking, clothes, poses, riding, boarding | | shifts, buses, gangs, mooring by people |
| portside | ground, markings, quay edge, yard fittings | | gate, operations building, customs, workshop |
| world | land, coast, roads, railway, breakwater, islet, marina, weather | house code (not New England yet) | houses, hill town, old harbour, cruise quay, woods |
| goods | 405 goods, contents, papers, 39 parcel looks | labels, modelling tools | item models, unboxing, **the story** |
| ui | shell, cards, bay plans, control room, film, sound | most pages with real data; sound never heard | unboxing view |
| Town | planned (docs/CITY.md), **paused on purpose** | | |

**To resume**: health check below, read `docs/parts/<name>.md`, then the owners in this order: terminal (everybody waits for it), hubsim, harbour (water and waves), landside, crew; then the picture side.

**Next, in this order**
1. Every part registered in `src/sim/parts.js` and `src/view/parts.js`; then remove `stub.js` and `debug.js`.
2. Whole days in the simulation: 48 h with several seeds, nothing stuck, no errors, plausible figures.
3. Look at everything: far, near, inside; upright 412x915 and sideways 915x412; day, dusk, night. Send weak parts back.
4. Cost: triangles, draw calls, milliseconds a tick.
5. Review by somebody who built none of it; fix; publish the page for the owner.
6. Ask the owner about the open points in docs/DESIGN.md, and remind them of the shelf-carrying robots.

**Watch out for**
- Night light on the quay: the masts moved behind the hatch covers (z = -60), the lanes under the cranes may be too dark.
- `hubLight()` runs for every pixel of the port: keep it cheap.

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
