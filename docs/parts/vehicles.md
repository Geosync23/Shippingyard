# Vehicles and trains, from the inside
Contract with the simulation: docs/INTERFACES.md, "vehicles". Numbers shared with it: `src/shared/vehicles.js` (sizes, inside measures, liveries, wagons), deck heights in `cranegeo.js`.

## Files (all in `src/view`)
- `vehicles_kit.js`: the one material and the builder `VB` (extends `Builder`). Every vertex carries a part (`PART`: wheel, steered wheel, sliding door, hinge, mast, boom ..) with pivot, a paint slot (1, 2 = colours of the instance, 3 clothes, 4 skin), a lamp (`LAMP`), a place in the atlas. Every instance has 20 floats (`STRIDE`). `vpose()` in the vertex shader moves the parts; `shell()` makes curved bodies from a side profile.
- `vehicles_art.js`: one 2048 atlas: 16 liveries (side and door), digits, signs, plates, stripes.
- `vehicles_road.js`, `vehicles_yard.js`, `trains_geo.js`: the models. A builder is called with level 0 near, 1 middle, 2 far.
- `vehicles_fleet.js`: instance buffers per model and level. The middle mesh also throws the shadow of near vehicles. At most one detailed model is built per frame.
- `vehicles.js`, `trains.js`: reading the simulation, springs, levels, `pick`, `pos`, `eye(id, who)`, `vehicleModel(kind, look)`. `vehicles_fx.js`: light pools at night, exhaust, dust.
- `tools/vehicles/showroom.mjs`: pictures of single models without the port.

## Numbers
Near models 4,600 to 10,300 triangles each (truck about 10,000, chassis 7,200). Stub port, 30 tractors with carts: 23,000 triangles in the overview including shadows, 4 model layers; create() took 158 ms here. NOT measured: 200 mixed vehicles, a phone.

## Decisions
- King pin sits under the box: box centre 5.5 m behind the coupling, trailers end at 11.9 m.
- Lettering cuts out with `discard` (alpha < .4) in the shared material; plain blending left white squares on coloured panels.
- A dummy driver is drawn only while no real person sits there (`people.P[v.driver].veh === v`).

## Looked at / not looked at
Seen by day: four truck cabs, chassis with box, van, small van, crew bus, tractor, jockey, saloon car, reach stacker, empty handler, locomotive, Magpie trailer (from a distance); tractor with cart in the shared page.
Never looked at: night (lamps, light pools), doors open, masts and booms moving, fifth wheel, levels 1 and 2 close to the switch, curtain and cooled trailer, lorry, service, bucket, fire, ambulance, customs, police, bus, other cars, moto, bike, forklift, pallet, picker, sweeper, shunter, wagons, trains in the port, roofs off at the hub, puffs, real drivers in the seats, upright phone view, picking.

## Next steps, in this order
1. Showroom sheet of every model near, by day, then night (`minute: 1320`), then open doors, `h`, `out`, `up`; fix what is wrong.
2. Correct `SEATS` in `src/sim/people.js` from the `seats` each builder returns (crew asked for it).
3. 200 mixed vehicles in one overview: triangles, draw calls, script time. Goal under 500,000.
4. Known to improve: door marks on truck cabs are small; roof number of the step van sits on a white panel; the grey wash on lower panels at `vOP.y` also hits decks; magpie mark on doors; trains with `sim.rail`.
5. Tick the boxes in PLAN.md only after 1 to 3.
