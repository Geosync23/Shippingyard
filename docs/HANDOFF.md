# Handing over, or picking up after a break
Read this first if you are new here, in another session, or if your memory has just been shortened. It says where things stand and points to the rest. Keep it short and true: a wrong handoff is worse than none.

## Where things stand (25 December, 12:00 UTC)
**Port and hub run together for whole days; a first private preview exists** (commit `8fc8806`; the owner has the link, it is left out here because this repository is public). Seven helpers are at work; who owns what is in docs/PLAN.md, "Smaller team".

| Part | State | Weak or open |
|---|---|---|
| terminal | 48 h with all parts, two seeds: every box accounted for; about 60 s a move; jobs can be claimed and handed back | ships sometimes sail short of exports |
| landside | 24 h with all parts, two seeds: nobody stuck for good | evening queue at the gate exit, crew bus bay |
| harbour | water rebuilt with visible waves and soft reflections; ships and boats respond | lighter shader for phones, boats that overlap when setting out |
| hub | 48 h, no parcel lost, opens in the middle of its day | van side empty by day, exceptions |
| hub hall, port buildings, town | furnished, by day and night | hall and quay still partly bare; heavy near the racks |
| crew | shifts, buses, gangs, lashers on their bridges | see parts/crew.md |
| goods, story, interface | all 405 item models, unboxing, "Follow a package" from ship to van, menu with tutorial | closing view, real cargo in the X-ray |
| speed | 1.3 to 1.7 ms a tick on the busy machine | goal 1 ms; never measured on a phone |
| Town to come | planned, **paused on purpose** | |

**Making a preview**: build with `--min` from a clean copy of the last commit, open it once without `?test`, then publish `index.html` and `app.js` together.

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
