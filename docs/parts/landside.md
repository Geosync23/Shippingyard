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
- **rail.js**: four trains a day (`TIMES`), `roll()` moves cars along `trackZ`, mutexes `west` and `east` for the two fans, `round()` the locomotive. Gantry G1 west of x = -24, G2 east, `way()` keeps them 21 m apart. A box for the train goes to the nearest empty wagon, else into the buffer rows, from where the gantry loads it later. Trucks cannot stop in the junction at x 62: served at 42 or 78, the gantry carries it over. `room()` tells the terminal when to send another tractor.
- **road.js**: passers-by by the hour (`FLOW`), town bus with lay-bys, couriers, sweeper at 03:40, drays between port and hub. Staff cars, staff coach and crew buses are crew's (`src/sim/crew/bus.js`).
- **drivers.js**: names, hauliers, mood.
## Seen and tested
- Node: dock, hitching, merging, customs bay (coupling never off, trailer fold under 50 degrees). Gate, customs 48 h with two seeds; roads with gate 24 h: nobody stuck. Trains 24 h with stand-in tractors.
- Pictures: gate, train, Harbour Road by day.
## Weak
- Lanes under cranes are single: who has to go to a later bay waits behind the truck being served. `shy` in `_cost` sends through traffic elsewhere.
- Exit G4>H1 has room for one truck: with more than 30 road trucks it queues inside the gate.
- A vehicle that waits 60 s before a parked one off its lane drives past it, possibly through a corner of it (`passed` in the report counts).
