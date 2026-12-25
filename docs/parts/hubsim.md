# Hub, simulation side (hubsim)
Status: plan, addresses, parcels, belts and sorter work and are tested alone. Yard, people's work and shifts are NOT written yet, so **the hub is not registered in `src/sim/parts.js`** (index.js imports yard.js, work.js, staff.js, which do not exist).

## What exists
| File | State |
|---|---|
| `src/shared/hubplan.js` | Done, hubview draws from it. Keep coordinates stable. `LOOP`, `LINES`, `OUTS`, `SMALL`, `TUNNELS`, `DOORS_S/N`, `BOOM`, `RACKS`, `PACK`, `HOLD`, `IRREG`, `ROOMS`, `THINGS`, `PARK`, `VANPARK`, `WASH`, `BUS`. Lines join end to start; checked |
| `src/shared/addressbook.js` | 34 routes x 44 stops, each town shop once on routes 0 to 5, 10 long-road regions (`REGIONS`), `farAddress` |
| `src/sim/hub/parcels.js` | `Parcels` (arrays and records), `shape` (from goods), `address` (label, route, shelf), `Packer` (walls in trailers, cages) |
| `src/sim/hub/belts.js` | `Belts`: all lines, induction with reserved carriers, loop, chutes, tilt trays, flights, jams |
| `src/sim/hub/index.js` | `Hub`: grids, frames, gear, hands, sort plan, tunnel reading, bags, exceptions, figures. Syntax checked only, never run |
| `tools/hubbelts.mjs` | Belts alone, no people: 1,440 parcels in 900 s, none lost, no jump over .42 m a tick, 0.09 ms a tick |
Interface: "hub" in docs/INTERFACES.md. It describes the target; `ui()` and `report()` of the hub are still to be written.

## How the belts work
A line is a path with a list of parcels, front first. Belts move as a whole and stop when the front cannot pass on; rollers, chutes and the singulator (`each`) move parcels one by one. When a parcel changes line, `attach` keeps its place in the world as `lat, dy, ang`, which then settle: so nothing jumps, also when a person lays it down. The singulator lets one go every .62 s (a carrier passes every .6 s). An induct holds at `hold`, reserves a free carrier and arrives with it. `rem` = metres to the way out; a full chute adds a lap. Lines are stepped downstream first.

## Numbers
Loop 344 m, 287 carriers, 2 m/s, lap 172 s, 1.67 carriers a second. Target day: in 5 night trailers x 380 (85% local), 3 day and 3 evening x 330 (90% transit), 2 direct containers x 350, 2 stock containers x 120 cartons, 500 orders, 34 vans x 20 pick-ups, 40 at the counter; out 34 vans x 68, 10 trailers x 350. One person: unload 2 s, load a trailer 3 s, a van 8 s. None of this is measured yet.

## Next steps, in this order
1. **yard.js** `Yard(hub)` with `start, vans[34] {state: 'park'|'load'|'closing'|'away'|'unload'}, waves(), board(), report()`. Trailers are objects handed on by `traffic.hitch/unhitch`; put `{kind 'in'|'out'|'empty'|'box', load[], n0, plan, packer, f}` in `t.hub`. Road trucks bring and fetch in row B, two jockeys shuffle between park and doors. Docking: stop on the apron (z -176, westbound) with the tail 8 m past the door, `follow(.., {reverse: true})`. Doors west of x 505 have no room for that: pull forward south-west off the lane first. One manoeuvre at a time in 35 m, and a blocker about 10 m behind the tail keeps followers away. Vans dock from N2>N0 (tail 6 m past), park by driving through `VANPARK` from N0>N1. Then `takeContainer, giveEmpty, emptyReady, wantContainers` (agreed with landside).
2. **work.js** `Work(hub)`: one generator per task, doing one short piece and returning false when there is nothing: unload, lineload, vanload, small feed, bagging, hold cages, tipping, hand coding, rewrap, long goods by cart, strip to pallets, forklift, pick, pack, customs, jams, pick-ups. Use `hub.grab / lay / onLine`, wrap in `core.job`. Jams should clear by themselves after 200 s if nobody comes.
3. **staff.js** `Staff(hub)` with `start, present(), board()`: shifts 02:15, 08:00, 15:45, 22:15; staff bus to `BUS`; breaks in the canteen; about 200 employed. Drivers come about 06:45.
4. Starting state for any minute of the day (vans partly loaded, trailers partly full, cages, racks), then `ui()`, `report()`, registration in parts.js.
5. `tools/hubtest.mjs`: no parcel lost or double, nobody stuck, 48 clock hours, several seeds, under 1.2 ms a tick.

## Weak points and open questions
- The address book has 1,496 addresses; the decided town has 80 to 90 buildings and 600 to 800 residents. Decide which routes are the real town (0 to 5?) and which are the country round it, and put house numbers there onto real buildings. New England character for names and streets.
- Grocery (Marigold Market), homewares (Copper Pan) and furniture (Mole End Furniture) are receivers, but get one ordinary stop each, no pallets yet.
- Parcels over 1.05 m never go on the loop: they need the cart work of step 2.
- `RB` (hand coding back to the sorter), moved `PACK` benches and new row A of `PARK` came after hubview's first reading: tell them if the picture disagrees.
