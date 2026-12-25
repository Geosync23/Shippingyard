# World: everything outside the fence
Owner: helper world. Contract with the others: INTERFACES.md, "world". Paused at the first milestone: land, coast and roads stand; **no houses, old harbour buildings or people yet**.

## What exists
| File | What | State |
|---|---|---|
| `src/shared/worldplan.js` | coast line, `height`, `depth`, `shore`, `near`, hills, flat places, moles, tunnels, places of the old harbour, walks | done; places may move while building |
| `src/sim/weather.js` | forecast of spells, wind, gusts, wet ground; `sky`, `mist`, `rain` are the smooth values for the picture | done, run for 8 days in node: no storm |
| `src/view/world/index.js` | puts areas together (`C.area(name, x, z, r)` -> `b` base, `d` small things near by), updates | done |
| `mats.js` | materials (`townMat` tags: window, cafe, lamp..; `landMat`; `leafMat`), ribbons, plates, `Pools` | done |
| `ground.js` | one land mesh, `gy(x, z)` = drawn height: place things on that | done |
| `plants.js` | trees, rocks, blocks; near and far shape per map cell | done; maple missing |
| `roads.js` | public roads, kerbs, lamps, bus stops, signs, tunnel mouths, railway to the west | carriageways, crossings, lamps, stops look right by day; tunnels have the fault below |
| `coast.js` | breakwater, islet with lighthouse and fort, rocks, piers, marina, tank jetty | islet looked at, the rest not |
| `houses.js` | `house` (shop fronts, dormers), `cottage`, awnings, parasols, benches, cars, crates | written, **never run on screen** except its small helpers |
| `life.js` | flags, smoke, beacons, beam, rain, gulls, turbines | islet smoke and gulls seen; rain, beam, night not |
| `oldport.js`, `areas.js` | paved quays only; `areas.js` lists the builders | begin here |

## Numbers
Create about .5 s here. Land and buildings 99 k triangles; whole page 252 k and 50 calls from 1700 m (software renderer). Budget for this part: 600 k, 80 calls. `height()` about 4 microseconds.

## Known faults
- The land is cut hard at x = 380: fields west, plain grass east (`farm` in ground.js). Must blend.
- Fields end right at the port fence; the belt north of the port is empty. Hills have no woods yet (`forest()` in ground.js only colours them).
- Terrain is not cut away inside the tunnels: discard it in `landMat` inside `TUNNELS`, seen on picture: green hill fills the mouth of the coast tunnel.
- Grass shows as muddy brown and stretched rock stripes on flat and gentle ground (`landMat`: the shore band `sh` and `rock`): restrict `sh` to land near the water.
- The far view is pale: fog begins at 700 m (render.js). Fog also jumps when the weather changes: let render.js use `weather.sky` and `weather.mist`.
- `U.uWet` is set, but only my material reads it; kit.js could do the same for the port.
- A plain plate lies under the hub at y -.05 until hubview paves its site. Remove it then (index.js, `plate`).
- The camera can go into the hills: `gy` is offered for a floor in rig.js.

## Next steps, in this order
1. Fix the faults above; look at roads, tunnels, breakwater, marina from near, at dusk, at night, in rain, at 412x915.
2. Turn `houses.js` to the decided **New England** look (CITY.md, "Decided"): clapboard (`PAT.wood`) and grey shingle walls (`PAT.roof`), white trim, dark steep roofs, porches, bay windows; colours barn red, navy, sage, butter yellow, white. Add maples.
3. `oldport.js`: harbour master's tower on the mole, pilot station, fish market, boatyard with slipway, steam crane, promenade, row of shops z -74 north of Coast Road, brick warehouses x 652..796 made into lofts, cruise hall, ferry landing. All places are in `OLD`, `CRUISE_HALL`, `FERRY`.
4. Hill town x 716..985, z -110..-400: crooked streets along the slope, white steeple near (985, -235), stairs, funicular.
5. West: silos with a mural, tank farm, marsh with reeds. North: back gardens, allotments, football field, solar farm, edge of the town towards the TOWN tunnel. East: beach, hotels, huts.
6. Surf and moving waterline from `src/shared/waves.js` (harbour writes it). 60 simulated people: `src/sim/promenade.js` along `WALKS`.

## Lessons
- Kinds of shore must blend by distance, otherwise the ground has steps where the nearest kind changes.
- The land mesh dips to y -4.2 near quays and is covered by a plate; anything on a quay needs that plate below it.
