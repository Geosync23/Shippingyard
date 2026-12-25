# Harbour: water, ships, boats (and since the smaller team: shore, cranes, boxes in the picture)
Everything here is registered and runs in the shared page. Cranes and boxes have their own notes: `cranes.md`; the shore is described in `world.md`.

## Which file to open
| I want to change | File |
|---|---|
| waves: length, direction, strength, shelter | `src/shared/waves.js` (JS and GLSL are made from the same table) |
| colour, foam, reflections, surf, night on the water | `src/view/sea/water.js`, fragment shader |
| wakes, bow waves, tug wash | `src/view/sea/wakes.js` |
| buoys, their rhythms, marina yachts | `src/view/sea/marks.js` |
| shape of a ship | `src/shared/hull.js` (lines), `src/view/sea/shipgeo.js` (everything on them) |
| paint, rust, names, night light of vessels | `src/view/sea/shipmat.js` |
| covers, rods, gangway, mooring lines, lanterns, cards | `src/view/ships.js` |
| boats, cruise ship | `src/view/sea/fleet.js` (models), `vessels.js` (placing, names, lights, cards), `src/shared/boatplan.js` (sizes, speeds, where people stand) |
| ropes, flags, points of light | `src/view/sea/bits.js` |
| arrival, departure, pilots, tugs, traffic control | `src/sim/harbour/index.js` |
| daily life of boats | `src/sim/harbour/lives.js` |
| places on the water: berths, lanes, buoys, bollards, covers | `src/shared/harbourplan.js` |

## How it works
- **Waves**: two swells and five chop waves of fixed direction; the wind only weighs them. Swell is stopped by the breakwater, some comes through the gap. `sim.harbour.wt` is their clock.
- **Water mesh**: a fan of 150 x 300 cells (90,000 triangles) from the foot of the camera to 7 km, finer near by. Waves shorter than a cell are left out of the shape, but the shading is computed per pixel, so nothing swims. Looking steeply down it becomes a full circle.
- **Ripples**: `ripples.js` makes one tile of real wavelets (sea spectrum, Fourier transform, pointed crests, .7 s). The shader lays it down in three sizes (27, 11, 4 m), turned against each other. What is finer than a pixel is not drawn but counted as roughness (`sig`): the far water gets calm and pale instead of streaky. Near the camera the biggest size also lifts the mesh (picture only, a few centimetres).
- **Reflections**: a softened normal (full along the line of sight, less across it) is mirrored; hulls, quay wall and hills are met with wide smooth edges that grow with distance. Never decide hit or miss per pixel: that gave oil stains.
- **Response** (`respond`): damped springs for heave, pitch and roll, fed with wave heights under the hull. Period 1.2 + .6 * root of the length. Boats also lift the bow at speed, lean in turns; yachts heel to the wind.
- **Vessels run on `Track`s** of poses with speed limits and inertia; `arm` turns turning into metres. Tugs and pilot boat use `attend`: catch up with a slot beside a ship, lock on, then the slot moves. `order()` cancels the old task of a boat.
- **Traffic control**: phases `in`, `basin`, `off`, `out`, `x`. Leaving ships first. Ships outside wait in `line`, 340 m apart. No ship passes the outer buoys before two tugs are ready.
- **Anchorage**: a ship whose berth is still taken anchors east of the fairway (two places, `spots`) and comes in when it is free.
- **Small boats** push each other aside (`spread`), slow down for what is ahead (`lookout`) and wait while a big ship is in the gap (`inGap`).
- **Two versions of the water** (`#define LITE`): the light one runs when ambient occlusion is off (quality 'light', or a phone that was too slow) and on phones below `dpr` 2; `E.S.q.water = 'lite' | 'full'` forces one. Texture reads per pixel, without shadows: at first 12, now 3 to 11 (full) and 2 to 8 (light), depending on what is near; noise: 3 per hull at first, now 1 per hull by day (full), 0 (light); shadow: one read in the light one. What costs most is anisotropic filtering: 16 at first, now 4 and 2. A ripple size too fine for the place is not read at all. Reads inside branches need `textureGrad`.
- **Wild life** (`wild.js`): porpoises for four minutes in every fifteen, seals on the skerries, one in the old harbour; all from the clock. `kind: 'wild'` in pick, pos, facts.
- **Wheelhouse** (`bridgeroom.js`): drawn only while the camera is within 9 m.
- **Out of the picture**: ships, boats and cranes skip their whole update when they are not in view (script in the sorting hall: ships .5 ms, cranes .1, boxes .3).
- **Glitter** (water.js): an envelope of how much of the water leans towards the sun, cut into sparks. Their size is worked out from the size of a pixel (`want`); a fixed size looked fine from a boat and like scraps of white paper from above.
- **Far away**: tanks, flat racks, covers have simple shapes (boxes_geo.js, 230 m; shipgeo.js); beyond 460 m ships cast the shadow of their simple shape (`ghost`); from more than 150 m up the water uses every second line of its mesh.
- `sim.harbour.moving()`: everything big under way, best first (menu, film). A grain coaster is just coming in when the simulation starts and calls several times a day.
- **Tags** in the ship material: 1 hull, 2 funnel colour, 3 accent, 4.xx window (lit when xx > .46), 5 lamp.
- Distance: rails, rods and stays under 460 m, simple ships beyond 1900 m; cruise ship without people beyond 620 m.

## Numbers
Ocean ship 25,700 triangles plus 23,500 fine ones; boats 1,900 to 7,800; cruise ship 116,000 near, 56,000 further off. Whole page: 0.94 to 0.99 million triangles and 91 to 129 calls upright (412x915), 1.66 million in frames that draw shadows, 0.96 in the others, in a wide view from 900 m (was 2.43 and 1.34); what is left is mostly town and port. Simulation about .06 ms a tick. An arrival takes about 1320 s alone, 1500 to 5500 s in traffic (waiting for the fairway). Measured roll: ocean ship under 1 degree, feeder 1.1, tugs up to 7 in hard turns.

## Tools
`node tools/harboursoak.mjs [hours] [minute] [day]`: harbour alone, three busy berths: times, roll, touching outlines, running aground, jumps, NaN. **Also read the list of arrivals: a standstill shows no errors, only few ships.** `WATCH=bunker` traces a boat, `PAIR=Wolverine/To` prints a pair that touches.

## Checked and not checked
Seen: arrival, swing, berthing, ships alongside, open hold, covers on the quay, all boats, cruise ship, marina, beach, buoy; departure with tugs, fuel hose, pilot boat alongside; day, dusk, night, rain, fog, wind 9; 1100x620 and 412x915. a hatch cover in the spreader, boxes on wagons, water from boat height with the sun ahead. the pilot on the ladder, gulls behind a fishing boat, porpoises, seals, the cruise ship leaving at night. Not seen: mooring lines being handled close up. Not tested: a real phone, frame rate.

## Weak, and next
1. The things not seen above; then the open list in `cranes.md`.
2. Still touching: two yachts now and then, the pilot boat and the incoming cruise ship by half a metre (seconds; soak 40 h overloaded and 48 h normal).
3. Two ships of the same class look alike except for paint and rust.
4. Slipway light at night, people on the promenade (world.md).

## Mistakes worth remembering
- A condition "the other tug has left the pier" that looked at one place only was never true again once that tug had arrived elsewhere: the whole port stood still without an error.
- After waiting for permission the world has changed: ask again whether the ship is still there.
- Two tasks steering one boat made it jump; a track made outside `go()` lacked a field and NaN spread through the lookout.
- Two that asked traffic control in the same tick both got permission, because the grant came after the question: grant inside the polled function.
- `lock` left over from the last job made a boat believe it was made fast.
- Foam at night took the purple of the night sky and glowed: light colours need their own night value.
