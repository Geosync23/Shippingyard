# Cranes and containers, picture side
For somebody who does not know the code. What other parts may use: docs/INTERFACES.md, "Cranes and boxes". Measures shared with the motion: `src/shared/cranegeo.js` (never repeat a number from it).

## Which file to open
| I want to change | File |
|---|---|
| paint, corrugation, doors, rust, where lettering sits on a box | `src/view/boxes_mat.js`: `FRAG`, one branch per face (4 and 5 sides, 0 front, 1 doors, 2 roof) |
| names, marks, papers, reefer end | `boxes_art.js`: one 2048 canvas, `rect(key, ..)` names each cell |
| real shapes close up, tank, flat rack loads | `boxes_geo.js` |
| which boxes are drawn where, neighbours, near set, finger | `boxes.js` |
| shapes of the cranes | `cranes_geo.js`, function per moving part, `d` = close version |
| cabin, machinery house | `cranes_inside.js` |
| placing, ropes, beacons, light, `cabinView`, finger | `cranes.js` |
| lettering and the live screens in the cabin | `cranes_signs.js` |
| light under the quay cranes | `src/shared/worklight.js` (pasted into kit.js; strengths are set in `cranes.js`, `U.uWork`) |

## How boxes are drawn
- One material. Each instance has 20 numbers: place, tilt, ship slot, flags, length, type, line, height, seed, number, style, colour, age. All detail is computed from the place on the box.
- Sets in `boxes.js`: `rest` (12 triangles, rewritten only when `ver` or a neighbour changes), `move` (each frame), `near` 72 and `nearR` 24 (real corrugation and doors, within 75 m; open boxes to 300 m), `tank`, `flat`.
- 20 ft = the 40 ft shape with its middle folded away. High cubes stretch above y = 1. A pair is two instances, doors outwards.
- Ships: slot frames are uniforms, a moving ship costs nothing. Order: roll about x, pitch about z, ry, shift. It exists twice, `SHIP` in the shader and `world()` in `boxes.js`: change both.
- Sides hidden by neighbours fold away (`maskOf`, keys for yard, depot and ship). Boxes in a hold are drawn only when a cover of that bay is off (`hatchShut`).

## How cranes are drawn
- `Part` = instances of one shape, near (210 m) and far. The paint is an instance colour (tag 1). Tags 2..6: beacon, floodlight, aircraft light, room lamp, landing lamps. 11..14: personal things, one of four per cabin. 20..24: roof and walls of the machinery house, which dissolve within 62 m or after `opened(sel, true)`.
- The spreader is placed from the box that hangs in it. Empty, or with a hatch cover, it follows `hoist, trolley, sway, ox, oz`.
- Ropes are ribbons, at least .6 pixel wide, paler instead of thinner. Forestays are two folding links. The rope drums turn with hoist, trolley and boom.
- Cabins are empty: crew draws the operators at `seatAt(c)`. The two screens show real figures, for the nearest cabin only.

## Tools
- `node tools/cranes/fit.mjs 300`: real simulation, no picture. Distance between box and spreader, jumps when a box changes hands.
- `bash tools/cranes/real.sh name 1200x720 "t=640" "G.sim.advance(200)" "pose(..)"`: the working folder, only the views in `VIEWS`.
- `bash tools/cranes/look.sh ..`: boxes and cranes alone with stand-in motion (`fake.js`). Both write to `shots/cranes/`; they queue for a slot, so allow minutes.

## Checked
Real terminal: no jumps; box and spreader within centimetres in height. Seen: lifts on ship and quay, yard, depot, tractors, mobile crane, cabins, machinery house, quay at night. Stand-in overview about 125,000 triangles before the interiors were added.

## Open, in this order
1. Yard cranes pull boxes up to 4.2 m sideways (`c.ox`, terminal has been told): ropes hang at a slant.
2. Ships that roll and pitch: drawn, never seen moving. Run `fit.mjs` again when harbour switches it on.
3. A hatch cover in the spreader, holds with covers off: not seen, the covers have no picture yet.
4. Cartons behind open doors (`doors`, `fill`), wagons, road trucks close up: not looked at.
5. Snow, rain, 412x915, cost of everything with interiors. Never run on a real phone.
6. Plain: rail gantry, power house and foot of the mobile crane, electrical room on the sill of the quay cranes.
7. Low boxes on ships stand 13 cm apart in height; twistlocks would fill the gap.

## Mistakes worth remembering
- Negative numbers printed into shader text need brackets: `p.z--200.0` broke every kit material at once.
- `crane.load` can be a hatch cover (no `no`, no `i`).
