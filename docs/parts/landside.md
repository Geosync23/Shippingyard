# Landside: traffic, gate, road trucks, customs, rail, public road
Interface for others: docs/INTERFACES.md, "landside". This page: how it works and what to know when changing it.
## Files
- `src/sim/traffic.js` lanes, junctions, following, reversing, trailers, boxes on trailers. `src/shared/layout.js` the road plan. `src/shared/railplan.js` tracks.
- `src/sim/landside/*` gate, customs, rail, road (in work).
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
