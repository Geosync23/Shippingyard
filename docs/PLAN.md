# Plan
Status: [ ] open · [~] in work · [x] done and looked at

## Phase 1: port and hub (now)
| Helper | Owns | Builds |
|---|---|---|
| lead | `layout.js`, `shipplans.js`, `core.js`, `engine.js`, `kit.js`, `render.js`, docs | contracts, looking at everything, publishing |
| terminal | `src/sim/terminal/*`, `src/sim/boxes.js` | [~] ship calls, stowage, quay cranes, tractors, yard planning, yard cranes, empties, reefers, performance figures: run; long test with all parts open |
| landside | `src/sim/traffic.js`, `src/sim/landside/*` | [ ] smooth traffic, gate, road trucks, customs, trains and rail gantry, public traffic |
| harbour | `src/sim/harbour/*`, `src/view/{water,ships,boats}.js` | [x] pilots, tugs, mooring, other boats; the water; ship and boat models · [ ] cover in the spreader, tugs still brush each other |
| cranes | `src/view/{cranes,boxes}.js` | [~] all cranes and containers, close up and by the thousand: both drawn; still to check against real motion |
| vehicles | `src/view/{vehicles,trains}.js` | [ ] tractors, trucks, vans, handlers, forklifts, cars, trains |
| crew | `src/sim/{people,nav}.js`, `src/sim/crew/*`, `src/people.js`, `src/people/*` | [x] shifts, gangs, breaks; work clothes and work movements |
| portside (now hubview) | `src/shared/portplan.js`, `src/view/port/*` | [x] paving, markings, quay edge, masts, gate · [~] operations building, workshop, customs (stand, by day) · [ ] small life, night and rain, deeper interiors |
| world | `src/view/world/*` | [x] town edge, hills, breakwater, lighthouse, marina, cruise quay, roads, plants, birds, weather |
| hubsim | `src/shared/hubplan.js`, `src/sim/hub/*` | [x] (runs; notes: docs/parts/hubsim.md) receiving, belts, sorter, small sort, vans, trailers, shifts |
| hubview | `src/view/hub/*` | [x] building, roof, inside, machines, parcels |
| goods | `src/goods/*`, `src/story/*` | [x] catalogue of goods, packaging, models, unboxing; the story of the package |
| ui | `src/main.js`, `index.html`, `src/ui/*`, `src/sound.js` | [ ] interface, cards, control-room screens, film, sound |

### Smaller team (from 25 December, 11:00)
Seven helpers instead of twelve. Five finish their piece, write their notes for a stranger and hand over. Until a file's owner has ended, it stays theirs.

| Stays | Takes over from | Then responsible for |
|---|---|---|
| terminal | | ship calls, cranes, yard, long runs |
| landside | vehicles | everything that rolls: simulation and models |
| harbour | cranes; shore from world | everything at the water: ships, water, waves, cranes and boxes in the picture |
| crew | | the port's people |
| hubsim | | the hub's simulation and its people |
| hubview | portside; town and land from world | everything built: hub, port buildings, interiors, houses |
| goods | ui | goods, unboxing, the story, menu and interface |

## Phase 2: hard looks
[ ] whole days without anything stuck · [ ] every view upright and sideways · [ ] cost on a phone · [ ] independent review · [ ] page published

## Phase 3a: jobs (from 25 December, 19:30 UTC)
Kit and hub jobs: ui (`src/play/kit.js`). Port jobs: terminal (`src/play/port/*`). List and rules in docs/GAMES.md.
[x] kit, Play menu · [x] quay crane · [x] tug · [x] stowage planner · [x] tractor · [x] customs · [x] shift leader · [x] label reader · [x] van loader · [x] jam · [x] courier · [x] barista, till, shelf filler, baker, manager · [x] one ordinary day · [x] one parcel, everybody · [x] locker nineteen · [x] cook · [x] projectionist (all played by real touches of a script, by no person yet)

## Phase 3b: the first street
Owners, contract and time table in docs/TOWN.md.
[x] roads and first vans · [x] first residents · [x] grocery runs · [x] one thing from the ship to a kitchen · [x] all businesses · [x] all homes · [x] whole days counted · [~] close-up beauty · [x] town jobs · [x] block C joined · [x] insides of block C · [x] critical visit · [~] points of the second visit · [x] block D: seven places, one at a time

## Phase 3: the town (the way beyond the first street)
Starts when phase 2 is done. See docs/CITY.md; the way beyond it is in docs/ROADMAP.md.
