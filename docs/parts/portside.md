# Portside: everything inside the fence that does not drive
**Files.** `src/shared/portplan.js` (all positions, plain data, also the operations building with rooms, seats and walking grids). `src/view/port/`: `index.js` (puts it together), `mats.js` (materials, cutting open), `ground.js` (paving and paint), `quay.js`, `yard.js` and the files named there.
**Ground.** One flat sheet. A map of distances (.5 m a pixel; asphalt, concrete, grass, ballast in the four channels) is worked out at the start from the traffic lanes and lists of areas; the shader mixes the materials, so edges stay sharp at any zoom and nothing flickers. New area: add a rectangle to `CONC`, `ASPH`, `GRASS` or `BALLAST`. Paint and tyre tracks are separate see-through meshes (`Paint`), lettering lies in a `Signs` atlas.
**Cutting open.** `U.uCut.y` = height in metres above which the operations building is left out, `.z` workshop roof, `.w` customs roof; shadows leave out the same parts (`customDepthMaterial`).
**Yard** (`yard.js`, small parts in `bits.js`): masts from `MAST_LIST`, lit block cubes, reefer racks, tracks (sleepers are a strip with gaps in the shader), fences with wire drawn in the shader, dangerous goods pad, tractor ranks with chargers, washing place, substation, fire water tank, shelters, lashing gear, spare spreaders. `S2` signal follows `sim.rail.signals`.

## State at the pause
Looked at by day only: ground, markings, quay edge, yard fittings. View from the north-east corner: 62 draw calls, 340,000 triangles for all parts together; making it takes about .6 s here. Not looked at yet: dusk, night, rain, snow, 412x915.
`E.has.port` and `E.has.roads` are set, `E.has.buildings` is **not**: OPS, customs and workshop are still the plain blocks of `view/debug.js`. The interface section already promises `E.view.port.level`, `pick`, places and the reading of `sim.gate` and `sim.customs`: none of that is built. `mats.js` has the materials for cutting open, but nothing uses them yet.

## Next steps, in this order
1. `gate.js`: canopies with lit signs (in x 312..332, out x 331..346), camera portal, kiosks and barrier arms from `GATES` + `sim.gate.lanes[].bar / light`, weighbridges, office, toilets, coffee van, trouble cabin, turnstile, crew bus shelter (`HALT`).
2. `ops.js`: building from `OPS_PLAN`, `opsWalls`, `FURN`, `STAIRS`; glass control room, 1.6 m overhang; `SCREENS` with `E.ui.screen(name, w, h)` fetched lazily in `update`; cut height by camera, `level` or the floor of the followed person.
3. `shop.js` (`SHOP`), `customs.js` (`SCANNER`, `EXAM`; also the dog and plain cartons of `sim.customs.exam.out`, promised to landside), then set `E.has.buildings`.
4. `life.js`: staff park lamps and bicycles, `FLOWERS`, `CAT`, `PITCH`, `NOTICE`, brick `PUMPHOUSE` with the faded name, anchors, wind sock, weather mast; trees on the lawns (`tree`, `planter`, `bench` are ready in `bits.js`).
5. `pick`, `pos`, `places`; night picture of the quay: the lead asks whether it is too dark under the cranes since the first mast row moved to z = -60. Canopies and wall lamps must stand where the shader has light pools without a mast.

## Known faults
A darker see-through patch over the tracks at the west fence (x about -450, z -258), perhaps an overlap with the world's ground. The green paint of the walkways wears in patches that look too large near by. The mast row at z = -231.3 leaves the walkway there narrow.
## Mistakes worth remembering
Long files sent in one command are lost when a message arrives first: write one file at a time.
