# Landside: traffic, gate, road trucks, customs, rail, public road
Interface for others: docs/INTERFACES.md, "landside". This page: how it works and what to know when changing it.
## Files
- `src/sim/traffic.js` lanes, junctions, following, reversing, trailers, boxes on trailers. `src/shared/layout.js` the road plan. `src/shared/railplan.js` tracks.
- `src/sim/landside/*` gate, customs, rail, road (to be written).
- `tools/trafficsoak.mjs tractors trucks seconds hub public seed`: roads alone; prints trips, stuck, helped, touching bodies, cost.
## How traffic works
- Front bumper follows the lane; body and trailer are pulled behind it (pursuit), so trailers cut corners like real ones. Reversing: the tail follows a curve, the coupling angle comes from its curvature.
- Following is the IDM formula. A junction is booked before entering: the curve plus room for the whole length behind it. Curves exclude each other only until the rear has passed the crossing (`hit`).
- A vehicle that has already booked its way out of a lane does not count as filling it (`_through`): this one rule doubled the flow of the short aisle links.
- Longest waiting goes first, also for room in the lane behind (`w.full`), otherwise side roads starve.
- `v.stuck` counts only standing without a good reason; `_root` follows "who waits for whom" to a truck being served, a barrier or a stop order. From 90 s: replan, clean bookings, at last squeeze in; counted in `report()`.
## Mistakes worth remembering
- `yield () => room(p); enter(v, p)` lets two tasks enter at once: use `yield* traffic.arrive(v, p)`.
- A replanned route restarts at index 0: loops over the old route must follow.
- Two junction boxes closer than a truck length make long chains of bookings; keep 20 m between them.
- A vehicle must not book a junction while somebody in front of it has not booked (`open` in `_drive`, the same test for the short links in `_ask`): otherwise both wait for each other. This was the last cause of jams.
## Numbers (soak, 3000 s of motion, bare roads, random trips; not yet with the real terminal)
- 45 tractors, 15 trucks, 15 hub, 30 public: 694 yard trips, nobody stuck, 0 helped. 45/30/30/40: 659 trips, 41 helped (nearly all at the exit G4>H1), 0 squeezed, 0 stuck at the end.
- 0.2 to 0.3 ms a tick with 105 to 145 vehicles, measured while other helpers used the machine. Touching bodies: a few seconds in all, mostly N2>N0 against N0>N1 (tight hub loop) and entries of the test itself.
## The parts (`src/sim/landside`), all registered
- **gate.js**: `planner` makes appointments a quarter of an hour ahead from `RATE` (about 265 a day, over 300 came in on two test days), `visit()` is the life of one truck from tunnel to tunnel, `passIn`/`passOut` are used by drays too. At most `MAX_IN` = 28 trucks at once, later ones wait outside the map. 5 in 100 go to the trouble parking, the driver walks to the clerk's cabin. Without `sim.terminal` a small `fakeTerminal` stands in.
- **customs.js**: paper holds on boxes in the yard, `wants(u)` decides on the way out (a yes must be followed by `inspect`), scanner lane holds two trucks, else waved through. `block` shuts C0>Q4 while a truck backs into the shed or comes out.
- **rail.js**: four trains a day (`TIMES`), `roll()` moves cars along `trackZ`, mutexes `west` and `east` for the two fans, `round()` the locomotive. Wagons stand at x 153 to -29, so that G1 (west of x = 62) and G2 (east) are served from two different lanes and the way to the empties depot (Y41>Y40) stays free; `way()` keeps the gantries 21 m apart. A box for the train goes to the nearest empty wagon, else into the buffer rows, from where the gantry loads it later. Trucks cannot stop in the junction at x 62: served at 44 or 78, the gantry carries it over. `room()` tells the terminal when to send another tractor.
- **road.js**: passers-by by the hour (`FLOW`; none starts while more than 4 stand on its approach, 5 on H3>H4 or 8 on both approaches of Harbour Road, `full()`), town bus with lay-bys, couriers, sweeper at 03:40, drays between port and hub. Staff cars, staff coach and crew buses are crew's (`src/sim/crew/bus.js`).
- **drivers.js**: names, hauliers, mood.
- **The day so far**: `past()` in gate and customs and the `here` branch in rail fill in what happened before the page was opened (figures by hour, troubles, released boxes, wagons already done, trucks under way on the road). `gate.ui().in/out` count since midnight from `hours`; `waiting` only trucks at the gate, `coming` also those on the way. `rail.ui()` gives `track` from 0; the pages add 1.
## Seen and tested (25 December, afternoon)
- `tools/landside/manoeuvres.mjs`: docks, hitching, merging, customs bay, stopping under cranes.
- `tools/landside/day.mjs`: whole days with all parts, 24 h, seeds 31, 42, 99, 5 and 303: no errors, nobody squeezed through or driven through (`passed` empty). Usual longest wait 150 to 270 s of motion, always behind a truck that is being served; once 587 s in the lane of block 4C (seed 5). About 200 trucks, 62 boxes off and on the trains, 8 drays, 1,000 passers-by.
- Speed: roads alone .2 -> .1 ms a tick. Whole simulation 1.7 -> 1.2 ms processor time at the same state of the code; 1.5 since crew, hub and harbour have grown. `tools/bench.mjs`, `tools/prof.sh`.
- Pictures: gate, train under the gantry, scanner, examination shed, Harbour Road with two lanes, car, truck, tractor, forklift, bus with drivers, lights at night, spray in the rain, parcels on van shelves.
## How the clockwork was made quicker (`core.js`)
- Waiting `yield 3` goes into a wheel of ticks instead of a heap: tasks of the same tick run first come first served (a seed gives another day than before, but always the same one).
- `yield other()` instead of `yield* other()` for something that asks for every tick (`people.line`, `traffic.follow`): the clockwork wakes the innermost one directly. Errors still go up to the caller's `try`.
- `traffic.drive` waits for a signal, not a poll. All vehicles have every field from the start (`make`): add new fields there.
- Vehicles with nothing near them look every second tick, standing ones every third to fifth.
## Weak
- Lanes under cranes are single: who has to go to a later bay waits behind the truck being served. `shy` in `_cost` sends through traffic elsewhere.
- A ring of about 30 vehicles round the van yard (N0, N1, N2) locks up; the hub never sends that many at once.
- Trucks need 40 to 60 clock minutes, a few 140, nearly all of it waiting for the yard crane.
- With the larger number of trucks (seeds 5 and 61, 24 h, no errors) the longest wait is 400 to 670 s once or twice a day: Quay crane 4 (lane 2 before junction Q2), block 4C, block 1C.
- Not seen: trouble parking with the driver on foot, locomotive running round, sweeper, dust close up; exhaust hardly shows in still pictures.
## Next
1. Pictures of what is not seen. 2. Vehicle models: docs/parts/vehicles.md, "Open points". 3. The harbour's share of the tick (9 %), people (10 %), belts (7 %) with their owners.
## More mistakes worth remembering
- Never stop a vehicle less than its own length behind a junction (crew bus, depot): its tail shuts the junction, sooner or later in a ring.
- A vehicle aimed at a lane that is `shut` found no way and stood for the rest of the day: `drive` now takes the lane beside it after 10 s.
- The long crew bus needs 32 m to pull in with its tail (`BUSBAYS`, `BUSWAY` in layout.js).
- "First come first served" at every junction halves the flow: on public roads those who follow each other go as a group for 12 s. With 25 s it locked up.
- Two gantries can want the place of the other: one must step back (`way`).
- A side road that fills up (staff park with ten coaches) closes the main road within minutes: limit what is under way, not what is inside.
- People put themselves into `blockers`; call `people.offRoad(p)` before dropping one. Who keeps standing there is passed at walking pace after 12 s.
