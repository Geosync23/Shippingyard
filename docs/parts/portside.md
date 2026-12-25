# Portside: everything inside the fence that does not drive
Written for somebody who does not know this code. Handed over to hubview on 25 December.

## Files
| File | What |
|---|---|
| `src/shared/portplan.js` | All positions, plain data, also read by the simulation (crew walks and sits by it). Change plan and picture together |
| `src/view/port/index.js` | Puts it together: order, `near`, opening of workshop and customs, `pick`, `pos` |
| `mats.js` | Materials: `C` colours, `mat(cut, {inside, glass})`, `add(group, builder, cut, {inside})`, `cutSigns` |
| `ground.js` | Paving and all paint | 
| `quay.js`, `yard.js` | Quay edge; masts, signs, reefer racks, tracks, fences, corner in the north-east, shelters |
| `bits.js` | Parts for outdoors: `wall` with openings, `gable` roof, `fence`, `lampPost`, `bench`, `planter`, `tree`, `spreader`, `Lamps` (lights that change, one draw call) |
| `furn.js` | Furniture: desks, chairs, monitors, shelves, lockers, sofas, kitchenette, plants .. |
| `gate.js` | Canopies, kiosks, barriers, portal, gate office, coffee van, turnstile, crew bus shelter |
| `gear.js` | Gear behind the quay (`STRIP`, laid out by `src/shared/gearplan.js` round what stands there), pump house, bicycles, flowers, notice board, goals, cat, anchor, wind sock, weather mast, puddles |
| `ops.js`, `opsdeco.js` | Operations building; what hangs and lies about in it |
| `halls.js` | Workshop and customs, dog, cartons |
| `dress.js` | What lies about in both halls (`shed` in world metres, `garage` from the workshop's north-west corner) |

## How a room is furnished
Kit: `Builder` (`kit.js`) merges boxes, cylinders, tubes; `push(x, y, z, ry)` / `pop()` set a frame. Everything ends in a few meshes per floor.
Operations building: `b` is in the plan's metres, u east 0..44, w south 0..22, y = 0 on that floor.
1. **Rooms, doors, seats, solid furniture**: `OPS_PLAN`, `SEATS`, `STANDS`, `FURN` in portplan.js. New solid furniture needs a line there (`fu(floor, kind, u, w, a, b)`), otherwise people walk through it.
2. **How a kind looks**: `furnish()` at the end of `ops.js`, one `case` per kind. It turns the piece to the nearest seat.
3. **Traces of life**: `deco()` in `opsdeco.js`, one block per floor: posters, mugs, a birthday cake, the cat's sister. Free to add, nothing in the simulation knows them. Keep walking space clear.
A piece in `furn.js` stands on y = 0, its user is at +z and looks to -z. `turn(face)` gives the `ry` for a person's `face`. `rnd(a, b, ..)` is the only source of chance (same picture every time).

## Opening
`U.uCut.value`: `.y` height in metres above which the operations building is left out (99 = closed; the crowd obeys it too), `.z` 0..1 workshop roof, `.w` 0..1 roofs of customs and gate office. The shader discards; `customDepthMaterial` does the same for shadows; cut walls show a dark section.
Automatic: camera closer than 82 m, looking down, aimed at the building: control room, or the floor of the person that is followed. `E.view.port.level = 0..3` forces a floor, 4 keeps it closed, null is automatic.
Insides are drawn only when near (`V.near`, or in `ops.js` 125 m closed and 190 m open); farther away warm cards stand behind the windows.

## Ground
One flat sheet. A map of distances (.5 m a pixel; asphalt, concrete, grass, ballast in four channels) is made at the start from the traffic lanes and the lists `CONC`, `ASPH`, `GRASS`, `BALLAST`; the shader mixes the materials, so edges stay sharp. New area: add a rectangle. Paint (`Paint`), tyre tracks and lettering are separate see-through meshes.

## What it reads
`sim.gate.lanes[]`, `sim.gate.flash`, `sim.customs.scanner / picture / exam / dog`, `sim.rail.signals`, `E.ui.screen(name, w, h)`. Without them: barriers open for any vehicle near by, the dog sits in its basket, signals are red. **With the real gate and customs none of this has run yet.**

## Numbers
Triangles inside the operations building, floors 0 to 3: 70,000, 78,000, 191,000, 78,000. Making the whole part took 3 s; now 1.15 s on a busy machine (`E.view.port.times` lists the pieces): the kit's Builder and `tile` got faster, and the floors of the operations building are made when the camera first comes near or 5 s after the start (`build(f)` in ops.js, each floor with its own lettering). Whole page near the workshop: 2.0 million triangles, 197 draw calls, all parts and shadows.

## Looked at, not looked at
Looked at by day: gate, gate office, control room, canteen, planning, parts of mustering hall, lockers and kitchen, workshop, customs. One night view from far. **Not looked at**: rain, snow, dusk, night inside and under the quay cranes; toilets, first aid, drying room, manager, archive, terrace, stairs close up; picking and `places` by hand; the lift.

## Open, in this order
1. Night on the quay: the masts stand at z = -60, the lanes at -12 to -27. The lead asks whether it is too dark; talk to cranes about lamps on the portals.
2. Making time: next are ground (350 ms, map of distances), halls and tile (250 each).
3. The dark patch at the west fence was not seen again by day (25 December).
4. People on floors that are cut away still throw shadows into the open floor: crew has been asked.
5. Lettering: anything wider than its atlas is cut off; the console says `sign atlas full` when one overflows (last run: not reported).
6. Not built: trees on the lawns. Puddles do not grow with rain yet. The place of the hatch covers (z -54 to -38) stays empty on purpose.
7. Triangles of floor 2: the many binders on the shelves; draw rows of them more simply.

## Interiors that deserve more
The shed and the workshop are furnished since 25 December (seen by day and night); still plain: scanner hall (officers' room), locker rooms, corridors, stairs, kitchen, the shelters and the trouble desk.

## Mistakes worth remembering
Long files sent in one command are lost when a message arrives first: one file at a time. A label's `px` times its width to height ratio must stay below the atlas size.

## Desks, cuts, rain (newest)
- `desks.js`: `personal(b, k, role, o)` puts one person's things on and round a workplace (lamp, photo, plant, headset, model crane, knitting, jacket on the chair). Same `k`, same things. Used in the control room, planning office, gate office, customs and at the hub's shift leads. `o.ok(x, z)` drops whatever would not stand on the desk.
- Cut edges of walls are smoothed by multisampling (`alphaToCoverage`, `EDGE` in mats.js). Shadows use the hard cut `HARD`.
- Customs and workshop open up to 170 and 190 m, because the camera stands further away on a narrow phone.
- The middle of the examination shed is furnished from `EXAM_GEAR` in portplan.js; those boxes are obstacles for people too.
- Puddles and the rings of the raindrops are part of the ground's shader (`RAIN`, `uWet`). Lawn trees: end of gear.js.
