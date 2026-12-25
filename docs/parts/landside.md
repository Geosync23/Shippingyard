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
- **gate.js**: `planner` makes appointments a quarter of an hour ahead from `RATE` (about 195 a day), `visit()` is the life of one truck from tunnel to tunnel, `passIn`/`passOut` are used by drays too. At most `MAX_IN` = 24 trucks at once, later ones wait outside the map. 5 in 100 go to the trouble parking, the driver walks to the clerk's cabin. Without `sim.terminal` a small `fakeTerminal` stands in.
- **customs.js**: paper holds on boxes in the yard, `wants(u)` decides on the way out (a yes must be followed by `inspect`), scanner lane holds two trucks, else waved through. `block` shuts C0>Q4 while a truck backs into the shed or comes out.
- **rail.js**: four trains a day (`TIMES`), `roll()` moves cars along `trackZ`, mutexes `west` and `east` for the two fans, `round()` the locomotive. Wagons stand at x 153 to -29, so that G1 (west of x = 62) and G2 (east) are served from two different lanes and the way to the empties depot (Y41>Y40) stays free; `way()` keeps the gantries 21 m apart. A box for the train goes to the nearest empty wagon, else into the buffer rows, from where the gantry loads it later. Trucks cannot stop in the junction at x 62: served at 44 or 78, the gantry carries it over. `room()` tells the terminal when to send another tractor.
- **road.js**: passers-by by the hour (`FLOW`), town bus with lay-bys, couriers, sweeper at 03:40, drays between port and hub. Staff cars, staff coach and crew buses are crew's (`src/sim/crew/bus.js`).
- **drivers.js**: names, hauliers, mood.
## Seen and tested (25 December)
- `tools/landside/manoeuvres.mjs`: docks, hitching, merging, customs bay, stopping under cranes.
- `tools/landside/day.mjs`: **whole days with all parts, 24 h, seeds 7 and 11**: no errors, nobody squeezed through, longest wait 263 s of motion (behind trucks being served, or in the evening peak at the gate exit and the staff park). About 200 trucks, 62 boxes off and 62 on the trains, 9 drays, 1,000 passers-by. Seed 23 ran clean until 20:00 when last looked at.
- Pictures by day: gate, train under the gantry, scanner, examination shed, Harbour Road, car, truck, forklift, bus with drivers.
- Cost: traffic about 17 % of the whole tick (was 24 %).
## Weak
- Lanes under cranes are single: who has to go to a later bay waits behind the truck being served. `shy` in `_cost` sends through traffic elsewhere.
- H1>H2 has room for one truck: around 18:00 trucks and staff cars wait two to four minutes of motion there. Cure: two northbound lanes on Harbour Road (layout, world draws it).
- After 60 s behind something parked in the way a vehicle passes it, possibly through a corner (`passed`, about 4 a day, all at a crew bus standing beside quay lane 3).
- Trucks need 40 to 60 clock minutes, some 130.
- Not seen: night, trouble parking with the driver on foot, locomotive running round, sweeper, dray with an empty box.
## Next
1. The two causes above. 2. Pictures of what is not seen. 3. Vehicle models: docs/parts/vehicles.md, "Not seen" and "Open points" (real parcels on van shelves are already placed by the hub).
## More mistakes worth remembering
- Never stop a vehicle less than its own length behind a junction (crew bus, depot): its tail shuts the junction, sooner or later in a ring.
- A side road that fills up (staff park with ten coaches) closes the main road within minutes: limit what is under way, not what is inside.
- People put themselves into `blockers`; call `people.offRoad(p)` before dropping one.
