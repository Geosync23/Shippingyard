# terminal: state of the work
**Paused half way. Nothing is registered in `src/sim/parts.js`; `stub.js` still stands in.** All files below parse and import; NONE of the terminal code has been run in the simulation yet. Expect bugs.

## Files
| File | What | State |
|---|---|---|
| `src/shared/termplan.js` | lanes of the cranes, places for covers, depot, lay-bys | done, agreed with portside and cranes |
| `terminal/machine.js` | motion of sts, rtg, mhc: `makeCrane, step, hang, to, lift, H` | written |
| `terminal/yard.js` | stacks, `reserve`, truck visits, digging, tidying, 12 yard cranes | written |
| `terminal/depot.js` | empties, 3 handlers, way of the trucks in and out | written |
| `terminal/stow.js` | stacks on board, `planWork, planLoad, nextOff, nextOn, lidToOpen, lidToClose, trim, obstacles` | written |
| `terminal/quay.js` | crane split, moves, hatch covers, booms | written |
| `terminal/fleet.js` | 32 tractors, tickets at the cranes, dispatcher, lay-bys, `T.place, quay, drive, rest, stow, fetch` | written |
| `terminal/calls.js`, `terminal/index.js`, `terminal/check.js` | see below | **missing** |

## How it fits
`T` (= `sim.terminal`) is one object that all modules share. A stack on board has `keep` (stays), `goal` (height when loaded), `on` (true = loading). A truck at a quay crane is a ticket in `crane.tks`; first in the lane is served; a loaded truck that comes too early drives round (`turn`), a surplus one goes elsewhere (`away`). A box is bound to its cell only when the crane lifts it, so the order of trucks cannot block. Bays in the yard keep 3 free slots, so digging always works inside the bay.
Quay lanes 0 and 3 of `Q3>Q2` are shut: the mobile crane and its cover pile (z -34, it reaches only 34 m) stand there.

## Next steps, in order
1. `index.js`: make `T`, `sim.cranes = []`, then yard, depot, quay, fleet, calls; one core step that calls `step(c)` for my cranes, moves `c.load` (box: `boxes.move(u, x, hoist - H, z, 0, tilt)`; cover: set lid x, y, z) and `depot.step`. Still to write and used by the modules: `T.boxOn, load, unload` (traffic's, with a stand-in), `T.lock(c, s), grab(c, u), release(c), ready(c)` (fault, wind, `crew.manned / due / relieve`), `T.count(c, s), T.plug(u, on), T.alarm(level, text, sel), T.blockName(b)`.
2. `calls.js`: `T.calls.next(call, crane)` -> `{u, x, z}` best box in the yard (few digs, quiet block, heavy low, reefers near the house), `{u: null}` = any empty, null = none left; `ship.call = {id, open, dis: [done, total], load: [..]}`; rolling calls (big one about every 17 to 20 h, alternating B1 and B2, a feeder a day; harbour needs about 700 s each way). After `harbour.newShip`: `layStacks`, set `work[i].lids[c]` from `ship.lids`, `planWork`, fill, `arrive`, `planLoad`, unlash ahead of the cranes, lash finished bays, `quay.clearOf(ship)`, `depart`, drop boxes, `remove`.
3. Start: yard 55 to 65 % full, depot about half, ships by `newShip({at})` at B1 (half worked), B2 and F1, boxes with histories. Use `goods.fill`.
4. API for landside and hub as in INTERFACES: `ready, unbook, waiting, wanted, serve, trainIn, bring, send, release`, then `ui()` and `report()`.
5. Ships heave, roll and pitch: `Boxes.toWorld`, setting down and `stow.worldOf` need the full transform. Order: roll r about local x (y1 = y cos r - z sin r, z1 = y sin r + z cos r), pitch p about local z (X = x cos p - y1 sin p, Y = x sin p + y1 cos p), then ry, then x, y, z. The spreader must follow the cell until it lets go: x and z too, today only y does (`yf`).
6. `check.js` (each box in exactly one place, no gaps, no overlaps, nothing floating) and a run of 48 h with several seeds; tune cycles to 45 to 60 s; tick below 1.5 ms. Then register, remove the stub line, look at pictures.
7. Faults: crane fault, reefer alarm, wrong box, damaged box. Only the stuck twistlock is written. Storms no longer come by themselves; keep the wind stop for games.

## To watch
- Ship bays beside Q1 and Q2: trucks stop inside the junction lane and hold it for about a minute.
- Trailers may still stand a few degrees askew at depot stops 2 and 3 (computed on paper, not seen).
- High cubes are drawn 2.70 high; ship cells are 2.72.
- `TRACTOR_PARK` of portside is not used; idle tractors go to `LAYBYS`.
