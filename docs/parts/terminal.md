# terminal: how the port's brain works
**State: runs in the page and in node.** Interface: docs/INTERFACES.md "terminal". Test: `tools/tt.sh hours seed [minute] [all]` (short lines; `all` = with every other part; without it goods, weather, harbour and a stand-in for the road). `src/sim/terminal/check.js` does the box accounts every clock hour and must stay silent.

## Files
| File | What |
|---|---|
| `src/shared/termplan.js` | lanes of the cranes, where ships lie (`LIE`), places for covers, depot, lay-bys |
| `terminal/index.js` | puts the parts together (`T` = shared by the modules), hands of the cranes (lock, grab, release, ready), one step for all machines |
| `machine.js` | motion of quay, yard and mobile crane: acceleration, trolley over obstacles, sway, slow landing |
| `yard.js` | stacks, choice of slot (`reserve`), the visit of a truck, digging, tidying at night, 12 yard cranes |
| `depot.js` | empties: way of the trucks in and out, 3 handlers |
| `stow.js` | stowage as stacks: `keep` stays on board, `goal` height when loaded, `on` = loading; what may be done next |
| `quay.js` | which bay next, one box off, one box on, covers, booms, neighbours make room |
| `fleet.js` | 36 tractors, tickets at the cranes, dispatcher (every .5 s), errands, lay-bys |
| `calls.js` | berth plan, a call from sea to sea, unlashing and lashing, which box goes on board next, the opening state |
| `office.js` | `sim.terminal`: ready, wanted, serve, trainIn, bring, faults, figures, `ui()` |
| `tools/cranewatch.mjs`, `tools/jam.mjs`, `tools/claimtest.mjs` | time of the cranes and reasons for waiting; who blocks whom; games taking over jobs |
| `standin.js` | road trucks as long as `sim.gate` is missing (only in tests) |

## Rules that keep it running
- A box is bound to its cell on board only when the crane lifts it: the order of trucks never blocks.
- First in the lane is served. A loaded truck that is too early drives round (`turn`), a surplus one goes to another crane or back to the yard (`away`). A crane that holds an import always gets an empty tractor (`hang`).
- Every yard bay keeps 3 free slots (reservations count), so digging works inside the bay.
- **A crane that breaks down sends its queue away** (`F.clear(c)`, called from `office.js`): trucks waiting under it or on the way get `k.park`, drive to a lay-by (`aside`) and come back when the fault is over. Before that they stood on the quay for up to 600 s. Left alone: a truck a player drives, a box just being set down, a truck still loading in the yard.
- **Front row for the ships**: `Y.reserve` sends what leaves by ship to the export blocks first (transship blocks +18, others +44), so that the yard beside the ships is not the emptiest. Import may go to transship blocks (+9).
- Nobody stops on a road without work: lay-by, or keep driving. Nobody waits in the short links of the aisles: the tail stands in a junction.
- Trucks set out for the depot only when a stop or the waiting place there will be free.
- A big ship is emptied first: loading starts when two thirds are off or a crane finds nothing more to take off (`loads`, `w.loadOk` in quay.js).
- Cranes on one ship work in different truck lanes (`laneOf`).
- Boxes change hands only in `pick()` and `put()` of a move M (quay.js, yard.js), for the simulation and for games.
- Nothing is put on a flat rack; a stack with one on top counts as finished.
- A crane at rest is skipped (`rest(c)` in machine.js): whoever changes its goal outside `to()` or `lift()` must also set `c.at = false`. New number fields of a crane go into `makeCrane` and the list `FR`.
- `v.free` and `v.stop` belong to traffic / cranes: never use these names for other things.

## Numbers
| | |
|---|---|
| 48 h with every part, seed 7 from 07:00 and seed 11 from 16:07 | 1435 and 1489 quay moves, 0 errors, box accounts clean every hour |
| crane time a move, with waiting, covers, moving along and change of operator | 60 to 61 s with every part, 56 to 58 s without crew and road (24 h, seeds 7 and 12) |
| a big ship being worked | 96 to 97 % of the time |
| cranes on a big ship | mostly 2, often 3, now and then 4, 1 at the end |
| digging | about one lift in eight (without the opening figures) |
| box out of line with the crane | 15 cm at most |

## Mistakes worth remembering
- `yield () => test` with a test that is true at once does not cost a tick: `for (;;) { ...; continue; }` around it hangs the page. Put a `yield .1` in.
- A line comment in the middle of a long line killed the rest of it once more: use `/* */`.
- Do not change files while tests wait in the queue: they load whatever is there when their turn comes.
- A yard crane that waits with a box over the lane for a truck that is still coming must look out for others who stop before it, and put the box back (`coming` in yard.js).
- A truck that turns into a lane just before its stop stands askew: up to 2.6 m off. It has to come straight through the junction (`atCrane`).
- A ticket at a crane must never outlive its box (`k.u`): a job played by a game once stowed the same box twice, found by `claimtest` with seed 11. Run it with several seeds.
- Trucks for the next bay must not be sent early: their queue closes the lane for the bay in work.
- Limits on trucks per crane must never forbid the empty truck a crane is waiting for.

With all other parts (12 h by day, 11 h by night): about 31 to 39 quay moves an hour, no errors, accounts clean, 1.3 to 1.7 ms a tick for everybody together. Longer runs with all parts were not made yet.

## The opening
Ocean ship at B1 half worked, B2 just arrived, feeder at F1 with two boxes to go (sails after about two hours; harbour wished 60 to 90 min). `past()` in office.js writes the 24 hours before: moves of the open calls lie between their arrival and now, one earlier (invented) ship per berth fills the rest. Hours, moves per crane since midnight and the counters of the calls add up. `hours[].clock` is the beginning of the hour, the last row is still running; cranes start from 0 at midnight.

## Weak points
- Ships load less than planned when trucks and trains bring too few exports (115 of 158 once in 48 h). Landside was asked for 260 to 280 visits a day.
- When both big ships load at once the 36 tractors are the limit: up to 5 % of crane time waiting for the first loaded truck.
- The last bay of a call has one crane; Q2 can be without work in the opening.
- Empties leave the depot at about 8 an hour.
- Trailers at depot stops 2 and 3 may stand a few degrees askew: not measured.
- `empty.move` is not in stages yet. A crane fault by chance is rare; forced faults and the wind stop were tested before the last changes.
- Not watched live at speed 16: only as pictures three hours apart, by day and into the night.

## Next
1. More exports with landside, then ships full. 2. Two handlers for one busy depot stop. 3. `empty.move` in stages. 4. Longer runs (a week).
