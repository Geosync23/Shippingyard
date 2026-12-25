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
## State
Done: traffic, layout changes (customs loop, trouble loop, staff park loop, bus lay-bys), `railplan.js`, interface section. `src/sim/landside/*` is NOT written yet and nothing of it is in `parts.js`: gate, customs, rail and road exist only as an agreement in INTERFACES.md.
Not tested: reversing (`follow` with reverse), `merge`, `hitch`/`unhitch`, `load`/`unload`, and nothing looked at in pictures.
## Next steps, in this order
1. Test reversing, merge, hitch and box carrying in node (trailer angle, tail position error at the dock), look at a truck in pictures.
2. `landside/gate.js`: appointments (about 200 visits a day, peaks morning and afternoon, few at night), trucks by `arrive` inside the tunnels TOWN (beyond z -606) and MWAY (beyond x 968), portal, kiosk, barrier (`gate` function or stop at the booth), trouble loop G2>T0>T1>G1 (such trucks take in-lanes 0 or 1), `terminal.ready/unbook/wanted/serve`, out-lanes, receipt. `sim.goods.fill` for every export. Prefer `unit.follow`.
3. `landside/customs.js`: G3>C0 drives south through the scanner at x 305; at most two trucks in that lane, otherwise wave through. Bad picture: stop on C0>Q4 at about (317, -40), shut that turn with `gate`, reverse north into the bay (x 320, tail z -96), open `unit.doors`, unpack, new seal, back over Q4, Q3, Y13 to the gate. portside draws dog and cartons.
4. `landside/rail.js`: trains on `PATH` (one 40 ft unit per flat wagon, 12 to 14 wagons, cars as in `shared/vehicles.js` CARS), arrival, run round over the headshunt and a free track, brake test, gantries G1 and G2 (`RMG` in cranegeo, kind 'rmg'), `trainIn`, `serve`, `offs`, `wants`.
5. Drays with hubsim (agreed: wantContainers, takeContainer, emptyReady, giveEmpty; tractor ends on S3>S0; about 4 a day).
6. `landside/road.js`: cars, buses at `STOPS`, delivery vans, sweeper; staff cars and staff bus belong to crew. Then troubles, `ui()`, `report()`, 48 h over several seeds.
People needed from crew (posts): gate.clerk1, gate.clerk2, gate.out, gate.trouble, customs.1, customs.2, customs.dog, rail.foreman, rail.1, rail.2.
