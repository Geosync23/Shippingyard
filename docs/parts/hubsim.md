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

- **Day on the van side**: every third route (12 vans) comes back from 09:30, is loaded again and leaves at 13:15 to 13:33. Ten vans collect from shops (08:25 to 18:30) and use docks whose own van is out (`freeDock`; `V.dock` is the door, `V.r` the route). Four of the twelve (routes 3, 6, 9, 12) make an evening round from 17:26 to 17:35, back about 19:20 (`V.leg`: 0 morning, 1 midday, 2 evening). From 19:30 the vans go back to their docks, so evening parcels go straight in.
- **Exceptions** (`hub.ex`, `core.say('hub', ..)`, all with a cause): no read, damage, jam, leak (`leak()`: the line stops, technician, drum), mis-sort (`slip()`: a carrier fires late; 85 % are noticed at the chute, the rest found on the road), wrong van (loader takes the neighbour; the driver finds it, it comes back), late trailer (`lateness()`: at 07:08 the desk holds waves 3 and 4 or lets them go; job `hub.decide`), returns (back into stock or to the sender), customers at the counter (`customer()`, `serve()`).
- **Followed parcels** (`p.follow`, trailer `h.follow`): their box is opened first, their cage is tipped as soon as their van loads, and after one lap their chute lets nobody else in (`hub.first`).
- **Opening the page**: people whose bus has already run are in the building (`Staff.start`), belts and boards show the last hours (`fillBelts`, `pastHours`). Check a start between bus and start of shift after every change of hours.
- **Breaks**: canteen, rest corner in the hall, picnic tables in dry weather (`rest`, places in `REST`, `GARDEN`, `LEADS`).
- **Speed**: paths are tables with a row every 10 cm (`Path.table()`), settled parcels take the short way in `place()`; whoever turns a parcel by hand calls `belts.unwind(i)`.
- **History**: every entry `{clock, code, text, place, who, name}`. `who` is a person index and may be reused later, `name` stays right. Codes in order: OPN or PUP, ARR, UNL, IND, SRT, LOD, OFD, DLV; besides NRD, KEY, BAG, HLD, RWP, LEK, WET, DRM, FND, MIS, ATT, CTR, HND, RTN, CUS, DEP.

## Numbers (measured, about 14,000 parcels a day)
Sorter limit about 900 an hour of the clock. Busy: 11:00 to 24:00 (600 to 900 an hour), 03:00 to 05:00 (600 to 720). Quiet: 05:30 to 08:30 and 00:30 to 02:00 (200 to 480). Waves 07:20 to 08:20 and 13:15 to 13:33. 75 to 145 people, 170 at shift changes. Parcels alive up to 10,000 of `MAX` 12,288. Hub, its traffic and people: 0.2 to 0.3 ms a tick on this machine.

## Mistakes worth remembering
- Two people at one chute took the same parcel: claim before the first yield. The same for yard tractors: reserve before driving.
- Vans docking with `careful` on and walkers in the lane waited for each other: manoeuvres use `careful: false`.
- The washing queue and the staff bus stood in the lane: decide before leaving the dock, stop in the lay-by.
- A shared scratch object (`W`) must be copied before the next yield.
- A side belt with strict right of way starves on a full main belt: after 4 s it goes in any gap that fits.

## Weak points, next steps
1. The sorter is full from 16:00 to 19:00: more flow then only makes the drivers and packers wait.
2. Forklifts turn on the spot; staged goods are not obstacles for walkers.
3. Pick orders come from nowhere: later from the town. The parcel numbers of customers' orders neither.
4. Robots under the shelves: `rackPos` and `forklift` are the place to start.
