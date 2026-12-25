# hubview: the picture of Magpie Parcels
Files in `src/view/hub/`: `index.js` (puts it together, opens the roof, update), `mats.js` (materials, cut-open shader, extra patterns 16 to 22), `shell.js` (building from outside, the bird, the word mark), `machines.js` (belts, loop, chutes, booms, tunnels, small sort), `inside.js` (floor, rooms, furniture, signs), `parcels.js` (thousands of parcels, one shader), `site.js` (yards, planting, fence). Light: `src/shared/hublights.js`, pasted into kit.js, parcels, belts.
- **Plan**: every position comes from `src/shared/hubplan.js`, every movement from `sim.hub`. Nothing is invented here.
- **Roof**: `cut` 0..1 follows the camera (target over the building and nearer than 235 m). The roof dissolves in a pattern, walls towards the camera sink to `uWall`. Cut faces are the back sides of the walls in one dark colour.
- **Belts**: all running surfaces are one mesh; the shader shifts the marks by the metres each line has run (`uB[line]`: shift, boom length, state, fill).
- **Parcels** (not connected yet): `add()` fills instance arrays every frame; near version (bevels, dents) under 26 m, else plain.
- **Own test page**: hub alone, without the other parts, by an esbuild plugin that swaps the parts lists (see git-ignored scratchpad/hubview).

## State at the pause
In the shared page: building from outside, roof that opens, all belts, loop, chutes, spirals, booms, tunnels, small-sort ring (they run by themselves while `sim.hub` is missing). About 37 thousand triangles outside, 103 thousand fixed inside plus moving copies.
Written but **never run**: `parcels.js` (not connected; its shader has not been compiled once). The entrance steps and staff door in `shell.js` were seen only from afar.
`site.js` is only a plain plate (asphalt, concrete, grass edges).
Missing: `inside.js` (named above, does not exist yet), doors that move, lights at the doors, gear, `pick`, `pos`, `facts`, `places`, `opened`, screens.

## Next steps, in this order
1. `furniture.js` and `inside.js`: floor (pattern 21 in mats.js is ready; leave holes for the steps at STAFFDOOR and SHOPDOOR), zone tints in ZONE colours, lanes from AISLES, big door numbers and room names lying on the floor, ROOMS walls (solid, glass, mesh = pattern 22 with `insideGlass()`, line), MEZZANINE slab with two stair wells, RACKS, one builder for each kind in THINGS, signs over OUTS, posters, clocks, plants, shift board. `index.js` already has the Builders `b`, `up` (mezzanine, hidden by `level = 0`) and `paint`; lettering goes into a `Signs` of its own.
2. Connect parcels: `new Parcels(bands)`, each frame `begin`, `add` for all with `alive == 1` (interpolate when `moving`, apply `frame`), `end`. Rotation order is Ry * Rz * Rx, as hubsim asks. Carried ones: `E.crowd.hand(i, out)` for people with `carry[i] >= 0`.
3. Doors: instanced roll doors (pattern 19), leveller, red and green lamps from `sim.hub.doorsS/N`; gear (cages, carts, pallets, trolleys), sacks on the small sort.
4. `site.js`, the real one: finer paving, hub roads, PARK, VANPARK with chargers, WASH, BUS, VISITORS, lamp posts at `HUB_MASTS`, garden with picnic tables, smoking shelter, guard house, fence. Outside it is world's.
5. pick, pos, facts, places, `E.ui.screen` (hub, sorter, vans, kpi). Then dusk, night, 412x915, triangles and draw calls.

## Agreed with others
- vehicles: `INSIDE` and `SHELF` in `src/shared/vehicles.js`; doors read `.open`; roofs vanish when `uCut.x > .5`. Container floor 1.36, bridge about .35 m with the lip.
- hubsim: parcels in trailers are real ones in the trailer's `frame`; no painted walls of parcels.
- crew: cages are pushed at 1.05 m height, .55 m before the body.
- goods: `PACKAGING` rows, index = `look`.
## To raise with hubsim
Canteen tables at x 467.3 (third row) and x 473.1 come within the stair wells of MEZZANINE, and the canteen's south wall (z -276) crosses both wells: leave gaps there.
## Mistakes made
Negative numbers pasted into shader text (`p.z--200.`) broke every kit material: put them in brackets.
Leaving the site empty: world leaves a hole there, so the hub stood in open water in the shared page.
