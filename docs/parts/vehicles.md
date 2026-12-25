# Vehicles and trains, from the inside
For whoever takes this over without knowing the code. What the simulation must deliver: docs/INTERFACES.md, "vehicles". Plain numbers for everybody (sizes, seats, liveries, shelves, wagons, which body a vehicle has): `src/shared/vehicles.js`.

## Files in `src/view`
| File | What |
|---|---|
| `vehicles_kit.js` | the one material with its vertex shader `vpose()`, and the builder `VB` |
| `vehicles_art.js` | one 2048 atlas drawn at start: 16 liveries, digits, signs, plates, stripes (`ART[name]` = place). Nearly full: it warns in the console |
| `vehicles_road.js`, `vehicles_yard.js`, `trains_geo.js` | the models, one function each |
| `vehicles_things.js` | cabin things, van interior: only in the arm's-length model |
| `vehicles_fleet.js` | instance buffers per model and level |
| `vehicles.js`, `trains.js` | read the simulation, springs, levels, `pick`, `pos`, `eye`, `vehicleModel()`; `DEFS` = list of all models |
| `vehicles_fx.js` | light on the road at night, exhaust, dust |

## How it works
- Every vertex knows its part with a pivot (`PART`), its paint slot (0 own colour, 1 and 2 the colours of the instance, 3 clothes, 4 skin), its lamp (`LAMP`) and its place in the atlas. Every instance has 20 numbers (`STRIDE`): pose; steer, roll, pitch, lean; two colours, livery, bits (`BIT`); four moving numbers D; number, seed + 1000 x wear, heave, pitch centre. The shader turns wheels and doors, lifts masts, lights lamps, adds dirt and chips. What the four D mean for each machine: `moves()` in `vehicles.js`.
- Levels: 3 at arm's length (at most 5 at a time), 0 near, 1 middle, 2 far. Level 1 also throws the shadow of the near ones. One detailed model is built per frame; a coarser one stands in until then.
- `discard` cuts out lettering, because blending left white squares on coloured panels.
- King pin under the box: box centre 5.5 m behind the coupling, trailers end at 11.9 m.
- A driver figure of my own appears only when `v.driver` is not a number >= 0; otherwise the crowd draws the person on `seatsOf(v)`.

## Adding or changing a model
1. Write `export const thing = b => { .. return { eye } }`: front bumper x = 0, body to -x, +z right, y = 0 ground. `b.shell()` makes bodies from a side profile (look at `car` or `van`), `b.bx`, `b.cyl`, `b.wheel`, `b.driver`, `b.decal(mode, ..)` the rest. Wrap detail: `b.mid()` not in the far model, `b.near()` only near, `b.hero()` only at arm's length, `b.some(k, ..)` every fourth vehicle.
2. Moving parts: `b.part('hinge', ..pivot, () => ..)`. Parts do not nest: a lamp or number on a door must be built inside the door's part.
3. Add it to `DEFS`, its size to `MODELS`, its seat to `SEATS`, its colours to `FP`; the traffic needs it in `KINDS`.
4. Look at it at all levels.

## Scripts
- `tools/vehicles/row.sh prefix columns "row(['truck1',{k:'van',L:3,look:{open:1}}],{d:20,yaw:40,pitch:12,m:1320})" ..`: models without the port, sheet in `shots/vehicles/s.png`. L = level, m = minute of the day.
- `tools/vehicles/inport.sh`: the real port, with `see(filter, dist, yaw, pitch)`. `tools/vehicles/crowd.sh`: 200 mixed vehicles for measuring.

## Numbers
Near models 2,500 to 10,600 triangles, middle 700 to 2,300, far 200 to 700, arm's length up to 15,000. 200 mixed vehicles asked for, 178 in view in the overview, all far: 155,000 triangles including shadows, 25 model layers (each draws once, and once more for the shadow), .8 ms of script per frame on this machine. Close up in the port with two arm's-length models: 101,000. With five of them: not measured.

## Seen
Every model near by day; middle and far levels of nearly all; lamps, siren, blinkers at night; masts, booms, forks, tail doors, sliding door; 47 of 47 vehicles tapped from above; real drivers in truck, tractor, van, car, workshop van and motorbike; a real train with boxes; port at 1100x620 and 412x915.

Later: seats in car, truck, tractor and forklift; lights at night; spray in the rain (new: `Puffs`, kind 2); parcels on van shelves.

## Not seen
Seat of the motorbike; a real person going up with the order picker (`S.lift` in `people.ride`); side stripes of customs van and ambulance after the last change; roofs off at the hub; trailer with real parcels inside; tail lift moving; unhitched trailers with legs down in the port; exhaust and dust close up; snow on vehicles; a real phone.

## Open points, in order
1. Go through "Not seen".
2. (done: the hub puts parcels on the van shelves with `shelfAt`)
3. Measure draw calls and triangles with five arm's-length models; if too much, lower the 5 in `lodOf()`.
4. Car fronts are all alike; give the shapes different lamps and grilles.
5. Cabins of forklift, sweeper, bus and locomotive have no personal things yet.
