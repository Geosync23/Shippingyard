# People and crew: from the inside
State: paused. Bodies, clothes, movements and ways are in the page. **The port's own staff (shifts, gangs, buses) does not exist yet**: `sim.crew` has the ground for walkers and plain waits in the agreed shape (docs/INTERFACES.md, "crew").

## What exists
- `src/sim/people.js`: arrays `A` (now also `hold`, `size`, `bare`: 1 = own clothes, 2 = helmet off), `ride`, `sitAt(p, fn)`, `off`, `alight`, `board`/`ashore` (world <-> ship's frame), `act`, `take`, `handAt`; `walk` (path over grids and doors, `via` points for stairs), `line` (keeps right, steps aside for others by at most 4.5 cm a tick, waits or goes round vehicles through `people.street`). `SEATS` = seats per kind of vehicle. `POSE`, `HOLD`, `ROLES`.
- `src/sim/nav.js`: A* on typed heaps, `Grid.work` spreads questions over ticks (walkers wait above 14,000 cells a tick). About 1.6 ms for a long route, 10 ms at worst.
- `src/sim/crew/ways.js`: grid `out` (2 m, shifted to z -350.9 so that cell middles fall on the painted walkways) from `portplan.js` and the traffic lanes, `road` flags, islands closed; doors and stairs of the operations building; `street()` = kerb, gaps, blockers, going round standing vehicles.
- Picture: `src/people.js` (crowd, three draw calls, `hand(i)`), `src/people/poses.js` (all movements as formulas), `clothes.js` (outfits by role), `gear.js` (helmets, radios, life jackets, tools), `bits.js` (gear bits), `geo.js`, `shader.js` (vests, silver bands that shine at night, mast light, cut of the operations building by `uCut.y`).

## Checks
`tools/slot.sh node tools/crew/walktest.mjs 6000`: 160 walkers over all floors and the whole port among 30 trucks: 0 lost, 0 jumps; 50 of about 96,000 samples stood inside a vehicle's outline (still to be cured). `node tools/crew/navtest.mjs`: 544 places reached from the control room, 0 lost. `tools/crew/sheet.sh name`: pictures of all roles and poses. Seen by day and at night, near and middle; **not yet looked at: far away, phone upright.**

## Next steps, in this order
1. `src/sim/crew/roster.js`: posts and three shifts (6, 14, 22) plus day staff (8 to 16.30); persistent staff records with home, habit, log, mood. Posts: all `sim.cranes`, `terminal.tractors`, handlers, 2 relief operators, 2 lashing gangs of 4, 2 twistlock hands a quay crane, 3 checkers, 2 foremen, 6 linesmen, 2 reefer and 4 other mechanics, 3 bus drivers, 10 control desks (`SEATS[3].post`), canteen 5, cleaners 2, guards 2, reception, first aid, offices, and for landside: gate.clerk1, gate.clerk2, gate.out, gate.trouble, customs.1, customs.2, customs.dog, rail.foreman, rail.1, rail.2 (night: one clerk, one officer, two rail).
2. `src/sim/crew/bus.js`: three crew buses (kind `crew`, 12 seats) on a ring: `HALT` > quay westwards (lay-by at z -31.2, passengers use the door on the right) > one yard row eastwards (stops in its lane) > `HALT`; requests with from and to; walk when under 150 m. Leave the halt only when junction Q4 is empty. Staff coach from TOWN into the park (`P2>P0`, aisle z -70.5), own cars into `CARPARK`, `traffic.merge` to leave.
3. Life of a shift in clock minutes before the start: coach at -32, lockers (`bare` 1 to 0), muster hall -24, buses -17, at the post by -10 to +5; everybody starts at the post when the simulation begins.
4. Operators: walk along `STS/RTG/RMG/MHC.climb` attached to the crane (`sitAt` with a function), swap with the trolley at `rest`, set `crane.op`. The riding step must then run after the cranes have moved, or the operator lags one tick. Tractor drivers swap at `v.reliefAt`.
5. Gangs: lashing (board by `harbour.board`, side deck `DECKWAY`, gap between bays, `ship.rods`), twistlocks, `moor`/`unmoor` along `ship.lines` (`k` 0, .5, 1), rests in `HUTS`. Harbour does its own mooring until `crew.moor` exists.
6. Canteen, control room, rounds, mechanics with a service truck, dog, `about(i)`, `ui()`; remove the walkers of `stub.js`.
7. Ships will heave, pitch and roll: agree the fields with harbour and add them to `poses` in `src/people.js` so that people stand on the moving deck.

## Mistakes worth remembering
- A* over walkways narrower than a cell: paint thin rectangles at least one cell wide.
- GLSL functions must stand before their use; the crowd shader is one long string, so read the line number in the error.
