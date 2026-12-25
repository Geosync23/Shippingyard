# World: everything outside the fence
Files: `src/shared/worldplan.js` (plan), `src/sim/weather.js`, `src/view/world/*`. Contract: INTERFACES.md, "world". First complete version stands: a New England harbour town, coast, hills, weather. From now on harbour looks after the shore, hubview after town and land.

## What is where
| File | Contents |
|---|---|
| `worldplan.js` | coast line `COAST0`, `height`, `depth`, `shore`, `near`, hills (`HILLS`, `RIDGES`), flat places (`FLATS`), breakwater, tunnels, places of the old harbour. No three.js |
| `index.js` | runs all builders, merges, updates every frame. `E.view.world.C.info` = time and triangles |
| `areas.js` | list of the builders, in order. Order matters: who comes first gets the room |
| `mats.js` | materials and helpers (`ribbon`, `along`, `plateXZ`, `pane`, `poly`), light on the ground (`Pools`) |
| `ground.js` | the land mesh; `C.gy(x, z)` = drawn ground |
| `houses.js` | `house` (near, detailed), `cottage` (cheap, 100 to 250 triangles), awnings, parasols, benches, cars |
| `plants.js` | `Trees` (near and far shape per map cell), hedges, flowers |
| `roads.js` | public roads, lamps, bus stops, tunnel mouths, west railway |
| `oldport.js` | granite quays, tower, pilots, market, lobster shacks, boatyard, bandstand, cruise hall, ferry, shops, brick mills |
| `hilltown.js` | `street`, `rows`, `steps`, church, hill railway |
| `north.js` `west.js` `east.js` | town edge, school, farm, football, allotments, solar farm, woods · silos, tanks, marsh · beach, hotel, pier |
| `coast.js` | breakwater, lighthouse islet, rocks, piers, marina |
| `life.js` | flags, smoke, beacons, beam, rain, gulls, turbines, clock hands |

## How to add things
A builder is `f(C)`; put it into `areas.js`.
- `const { b, d } = C.area('name', x, z, radius)`: `b` is always drawn, `d` (small things) only from less than radius + 330 m. Both are kit Builders and **share one `push`/`pop` frame**.
- A house: `H.cottage(C, b, x, z, ry, width, depth, floors, colour, {k: 'front'|'hip', porch: 1|2})`; it finds the ground itself. Shop: `H.house(C, b, d, {x, y, z, ry, w, d, fl, c, shop: {name}, porch, bay, k})`. Local +z is the front.
- A street with houses: `const s = street(C, 'name', points, width, {lamps: 30}); rows(C, s, {back: 7})`.
- Room: `C.free(x, z, r)` asks, `C.take(x, z, r)` reserves. Always do both, otherwise trees grow through roofs.
- A plant: `C.trees.add('maple', x, C.gy(x, z), z, size)`. Kinds: oak linden maple fire birch poplar apple spruce pine cypress bush reed wood rock block. A new kind: near and far shape in `KIND`, broad-leaved ones also a line in `CROWN`.
- Light by `aTag`: `lit(colour, 2)` cafe, `3` street lamp, `4` signal, `5` office; windows carry a number 0..1 that decides their hours. `C.pools.add` puts light on the ground.
- Never invent a height: `C.gy`. Quays need a plate, because the land dips to -4.2 next to them.

## Cost (software renderer, whole page with everybody's parts)
Building this part 1.5 to 2 s here. About 330 k triangles merged, plus instanced plants. Opening view upright: 135 calls, 1.02 million triangles. Everything from 1700 m: 320 calls, 1.8 million. The budget of 600 k and 80 calls for this part alone was **not measured separately**.

## Looked at
Day, dusk, night, rain, fog; opening view, old harbour, hill town, north, west, beach, marina, breakwater gap, 412x915. Not tested: a real phone. Not looked at closely: the lettering on the brick mills (moved last, not seen since), the bird hide, the inside of the tunnels, the hill railway in motion.

## Open, in this order
1. People: `src/sim/promenade.js`, 64 of them on `WALKS`, home at night through front doors (0.02 to 0.08 ms a tick). They do not sit on the benches yet and the shops have no customers.
2. Shore: marina yachts lie still at `WATER`, they should ride on harbour's waves; surf at rocks and beach; light water at the slipway at night.
3. Measure this part alone; fewer calls: most come from plant cells (`Trees`, size 260) and from areas in the shadow pass.
4. Done: the camera stays above the ground (`rig.floor` = `gy`). A hill between camera and target still hides the target.
5. `U.uWet`: hub and other buildings do not get wet yet (kit.js).
6. Done: the plate under the hub is gone.
7. Snow and autumn: land and roofs know `uSnow`, leaves do not.
8. When the real town comes (CITY.md), `north.js` streets and `ridge2` give way to it.

## Shadows from far
Beyond 450 m houses throw the shadow of a plain block (`C.blocks`, never seen itself), trees and small things none. Whole page, port from 900 m: 1.28 million triangles.

## Mistakes worth remembering
- `d` had its own frame at first: small things of pushed houses landed at the middle of the port.
- `areas.js` imported files that did not exist yet and broke the page for everybody: save empty functions first.
- Kinds of shore must blend by distance, or the ground gets steps.

## Houses on slopes (gardens.js)
`sit()` finds the floor height of a house on the hill: sills stay above the ground behind it, the front stands on a granite cellar storey. `lot()` lays the plot: terrace with cap stone and railing, stair along the wall, path, fence that follows the hill, shed, beds, washing or woodpile. `rows()` uses both everywhere; `lots: 1` gives every house its plot. The ridge north of the hub has four lanes (Signal lane, Upper Signal lane, Heron rise, Lookout lane) in place of scattered houses.
At night `SHADE` in mats.js takes the colour out of land, leaves and walls (moonlight); lit windows and lanterns keep theirs.
