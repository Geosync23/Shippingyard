# Hub, simulation side (hubsim)
Registered in `src/sim/parts.js`, runs whole days. Every parcel is one record with one place; `tools/hubtest.mjs` counts them.

## Files
| File | What |
|---|---|
| `src/shared/hubplan.js` | the plan: `LOOP`, `LINES`, `OUTS`, `SMALL`, doors, racks, rooms, `THINGS` (furniture, partly by hubview), yard |
| `src/shared/addressbook.js` | 34 routes x 44 stops; routes 0 to 5 are the town with real doors; 10 long roads (`REGIONS`) |
| `src/sim/hub/parcels.js` | arrays and records, `shape` (what a parcel is), `address`, `Packer` (walls in trailers), `Heap` (cages) |
| `src/sim/hub/belts.js` | lines, induction, loop, chutes, tilt trays, flights, jams |
| `src/sim/hub/index.js` | puts it together: walking grids `hub`, `hubm`, `fork`; hands, gear, sort plan, reading, bags, exceptions, `ui()`, `report()`, `fillBelts()` (belts filled when the page opens) |
| `src/sim/hub/yard.js` | trailers, doors, yard tractors, road trucks, vans, containers, shop lorries, state at the start |
| `src/sim/hub/work.js` | one generator per task; each does a short piece and returns true, or false when there is nothing to do |
| `src/sim/hub/staff.js` | jobs, shifts, breaks, staff bus, drivers, desks, forklifts, shunting vans |
| `tools/hubtest.mjs` | `[hours] [start minute] [seed] [q]`, `WITH=crew,terminal,..` adds parts. Reports lost and double parcels, hanging people, belts, trailers |
| `tools/hubbelts.mjs` | belts alone |

## How it works
- **Belts**: a line is a path with parcels in a row. Belts move as a whole, rollers, chutes and the singulator parcel by parcel. `attach` keeps a parcel's place in the world when it changes line (`lat, dy, ang` settle), so nothing jumps. Inducts reserve a free carrier and arrive with it; whoever has waited 9 s longer goes first (`hungry`), or the last feeding line starves. After three laps a parcel for a full door goes to the hold.
- **People** try the tasks of their job in order (`JOBS.does`) and wait at their place when all return false. A parcel is claimed with `who` before it is lifted.
- **Trailers** are one object handed on by hitch and unhitch; `t.hub` holds kind, state, load, packer. Kinds: in, out, empty, box, shop. Loads are frames: parcels keep local coordinates.
- **Doors west of x 503** have no room for the usual approach: the truck pulls forward off the lane first.
- **Vans**: park, load, closing, away, home, unload, toPark. On leaving through the portal the parcels leave the arrays; their records are delivered stop by stop.
- **Shops**: three lorries with 7 pallets each, staged in the evening, event `shop.delivery`.

## Numbers (measured, about 9,500 parcels a day)
Sorter limit 800 an hour of the clock. Busiest: 02:30 to 05:30 (600 to 820 an hour), 15:00 to 21:30 (600 to 750), 11:00 (650 to 720). Quietest: 22:00 to 01:00 and 07:30 to 09:00 (380 to 480). Vans leave 07:30 to 08:06, come home 15:55 to 19:00. About 63 to 80 people, 150 at shift changes. Hub, its traffic and people: 0.2 to 0.35 ms a tick on this machine.

## Mistakes worth remembering
- Two people at one chute took the same parcel: claim before the first yield. The same for yard tractors: reserve before driving.
- Vans docking with `careful` on and walkers in the lane waited for each other: manoeuvres use `careful: false`.
- Washing queue waited on the road: decide before leaving the dock.
- A shared scratch object (`W`) must be copied before the next yield.

## Weak points, next steps
1. Night: the hold gets full about midnight when many parcels wait (cages about 12 parcels each). Watch `HD0`, `HD1` in the test.
2. Not built: returns desk, customers at the counter, leaking parcel, wrong van, late trailer held by a decision. `missort` is always 0.
3. Forklift turns are on the spot; staged goods and nested cages are not obstacles for walkers.
4. The pick orders come from nowhere: later from the town.
5. Robots under the shelves: `rackPos` and `forklift` are the place to start.
