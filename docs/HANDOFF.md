# Handing over, or picking up after a break
Read this first if you are new here, in another session, or if your memory has just been shortened. It says where things stand and points to the rest. Keep it short and true: a wrong handoff is worse than none.

## Where things stand (25 December, 08:20 UTC)
**Phase 1 is in full work: the port and the hub. Nothing is playable or published yet.** The foundation stands (layout, clock, traffic, people, engine, documents); twelve helpers build the real parts at the same time, each with their own files (docs/PLAN.md).

| Part | State |
|---|---|
| Layout, clock, roads, ship plans, engine | done, carries everything else |
| Traffic | drives; earlier soak: 40 + 25 vehicles for 6000 s without gridlock, 65 + 45 stalled. Being improved, soak to be repeated |
| Harbour simulation, weather | registered and running; berths are still empty at the start |
| Terminal, crew shifts, gate and rail, hub simulation | being written; `src/sim/stub.js` stands in with boxes, trucks and walkers |
| Models: boxes, cranes, vehicles, hub, port buildings, surroundings | being written; `src/view/debug.js` draws grey stand-ins for what is missing |
| Interface | shell, cards, bay plans and control room pages exist; film and sound are stand-ins |
| Goods | catalogue of 374 goods and contents of boxes and parcels exist; models and unboxing are being made |
| Town | planned (docs/CITY.md), **paused on purpose** until port and hub are finished |

**Planned pause.** The helpers stop at a good point and leave their next steps in `docs/parts/`. To resume: health check below, read those notes, then wake the owners of the parts in this order: terminal, harbour (waves), landside, hub simulation; then the picture side.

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
