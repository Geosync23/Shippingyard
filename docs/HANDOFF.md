# Handing over, or picking up after a break
Read this first if you are new here, in another session, or if your memory has just been shortened. It says where things stand and points to the rest. Keep it short and true: a wrong handoff is worse than none.

## Where things stand (25 December, 14:10 UTC)
**Going on since 26 December, 04:38 UTC.** Size of the team: five (trade: runs the pub, then the fire station; shopview: lighter flats above shops, then the florist; facades: evening views, then Engine 7; folk: residents of the new places; ui: town in the interface, games by touch); all others pick up later from their notes. Phase 3 (jobs and the first street) is in its second round. This time everybody stopped cleanly: everything is saved, the page builds, exact next steps stand in `docs/parts/` (trade, facades, shopview, homes, play, games-port, roads, folk, goods).

- **The ninth preview is live: commit `9b33909`: port, hub, four blocks of Main Street with 19 businesses, Split Ends (hairdresser) and Bell School open west of Harbour Road, building sites on the other plots, 21 games, Town talk** (24 h of everything with seed 1212 clean, 25 h with seeds 7 and 23). Block D (docs/TOWN.md 9) grows on: The Loose Halyard is built and needs staff and guests, Engine 7 and the florist are in work, then the vet. About the third, `c1c3419`: Checked on it: opened like a phone (menu, Play, street, grocery, flat: no errors, 0.5 to 1.0 million triangles, 460 MB script memory), an hour of simtest; 24 h of everything on `cac69fd` clean. Newer than the preview: camera of the package story, floors opening in smaller portions.
- **First things next time**: what the owner reports; every game by REAL touches in both shapes (automatic players skip the teaching sheets and hid a freeze); difficulty with lazy, clumsy and good players; tug (the ship hardly moved in the touch test); courier level 4; handing over by touch; 48 h of everything; script memory (the town's geometry could be let go like the port's, see `drop` in engine.js); houses, yards and roofs up close at dusk and in rain.
- **Then** customs officer and shift leader out of hiding, friendships and stories of the residents, block C (docs/TOWN.md, x 609 to 690).
- Measured before the pause: .7 to .8 ms a tick with port, hub and town; 48 h with two seeds clean.

The second preview (port and hub only) is still what the owner has. The table below is the state of port and hub before phase 3.

**Port and hub are complete enough to be played with; the second private preview shows commit `b3e53fc`.** The owner has the link; it is left out here because this repository is public. All seven helpers have finished their lists and rest; nothing is half done. The next round should start from what the owner says about the preview.

Checked on (nearly) this version: three whole days with all parts (seeds 1001, 7, 77): no errors, every queue cleared by itself. One hour on the final commit: no errors, .58 ms a tick on a quiet machine. Opened once without `?test` in phone format: menu and start of the story. Script memory 225 MB.

| Part | Weak or open |
|---|---|
| terminal | a move takes up to 64 s in some runs; ships sometimes sail short of exports |
| landside | rush hour behind the gate about 09:00: single trucks stand up to 350 s; a morning jam on Harbour Road was seen by hubsim and never reproduced |
| harbour | trucks and open boxes close up; the glitter fix (white patches seen from above) is newer than the second preview |
| hub | a parcel that circled for hours was seen once and never reproduced; 340 parcels at most from one container |
| hall, buildings, town | open hall .98 million triangles; rain at the hub and snow never looked at |
| crew | last tractor drivers are relieved late at a change of shift |
| goods, story, interface | wall screens, lapping sound; late afternoon starts of the story can run into the night |
| never tested | a real phone, sound by ear, 48 h on the last version |
| Town to come | planned and agreed (docs/CITY.md), **paused on purpose** |

**Making a preview**: build with `--min` from a clean copy of the last commit, open it once without `?test`, then publish `index.html` and `app.js` together.

**Next, in this order**
1. What the owner reports from a real phone: speed, loading time, what disturbs.
2. The open points above, most disturbing first; docs/REVIEW.md for what is not ticked.
3. A first game as proof that jobs can be taken over (docs/GAMES.md), or the first street of the town (docs/CITY.md, T1): the owner decides.
4. Remind the owner of the shelf-carrying robots.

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
