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
| `fleet.js` | 32 tractors, tickets at the cranes, dispatcher (every .5 s), errands, lay-bys |
| `calls.js` | berth plan, a call from sea to sea, unlashing and lashing, which box goes on board next, the opening state |
| `office.js` | `sim.terminal`: ready, wanted, serve, trainIn, bring, faults, figures, `ui()` |
| `standin.js` | road trucks as long as `sim.gate` is missing (only in tests) |

## Rules that keep it running
- A box is bound to its cell on board only when the crane lifts it: the order of trucks never blocks.
- First in the lane is served. A loaded truck that is too early drives round (`turn`), a surplus one goes to another crane or back to the yard (`away`). A crane that holds an import always gets an empty tractor (`hang`).
- Every yard bay keeps 3 free slots (reservations count), so digging works inside the bay.
- Nobody stops on a road without work: lay-by, or keep driving. Nobody waits in the short links of the aisles: the tail stands in a junction.
- Trucks set out for the depot only when a stop or the waiting place there will be free.
- Nothing is put on a flat rack; a stack with one on top counts as finished.
- `v.free` and `v.stop` belong to traffic / cranes: never use these names for other things.

## Numbers (48 h, seeds 7 to 12 and 23, without the other parts)
550 to 780 quay moves a day, crane cycle 50 to 85 s including waits, .2 to .3 ms a tick for the whole test, 0 errors, no box lost. Big calls 12 to 24 h, one about every 17 h, berths in turns, feeder about once a day. Yard 57 % falling to 52 % in two days.

## Mistakes worth remembering
- `yield () => test` with a test that is true at once does not cost a tick: `for (;;) { ...; continue; }` around it hangs the page. Put a `yield .1` in.
- A line comment in the middle of a long line killed the rest of it once more: use `/* */`.
- Do not change files while tests wait in the queue: they load whatever is there when their turn comes.
- Limits on trucks per crane must never forbid the empty truck a crane is waiting for.

With all other parts (12 h by day, 11 h by night): about 31 to 39 quay moves an hour, no errors, accounts clean, 1.3 to 1.7 ms a tick for everybody together. Longer runs with all parts were not made yet.

## Weak points
- One rehandle for about 20 lifts: real yards have 4 to 8. Weights in `calls.next` and `office.ready` (`digsFor`) set it.
- The last ten boxes of a call go slowly: few bays left, empties come one by one from the depot (about 8 an hour).
- After about 28 h two or three hours can pass with only the feeder at work.
- Quay crane Q2 often has nothing to do in the opening: the bays left are too close to Q1 and Q3.
- Crane cycle with waits is 50 to 85 s; the motion alone fits 45 to 60 s.
- The mobile crane needs lanes 0 and 3 of Q3>Q2 closed.
- Trailers may stand a few degrees askew at depot stops 2 and 3: not measured.
- `core.job` wrappers exist, but no game has claimed one yet: untested. Wrong box, damage, reefer alarm and stuck twistlock came up by themselves in 30 h (seed 21); crane fault and wind stop were forced in a test: cranes hold still, then go on, accounts clean. A crane fault by chance is rare (none in those 30 h).

## Next
1. 48 h with all parts and three seeds. 2. Watch a whole call at speed 16 in pictures, by day and night. 3. Two handlers for one busy stop of the depot. 4. Fourth crane for a late ship. 5. A test with claimed jobs.
