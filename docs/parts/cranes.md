# Cranes and containers, picture side
Files: `src/shared/cranegeo.js` (measures, `boxH`, `DECK`, `loadAt`, `seatAt`, climbs) · `src/view/boxes.js` (instances, neighbours, near set, finger) · `boxes_mat.js` (the paint shader) · `boxes_geo.js` (shapes) · `boxes_art.js` (lettering atlas) · `src/view/cranes.js` (placing, ropes, lights, finger, `cabinView`) · `cranes_geo.js` (shapes) · `cranes_signs.js`. What others may use: docs/INTERFACES.md, "Cranes and boxes".

## Containers
- One material for all. Per instance 20 numbers in one buffer: place, tilt, ship slot, flags, length, type, line, height, seed, number, style, colour, age. The shader makes corrugation (as slopes), castings, doors, name, number with check digit, papers, rust, dirt and dents from the place on the box.
- Sets: `rest` (12 triangles each, rewritten only when `ver` or a neighbour changes), `move` (every frame), `near` 72 and `nearR` 24 (real corrugation, frame, door leaves with rods; within 75 m, chosen five times a second; boxes with open doors up to 300 m), `tank`, `flat` (load variant: excavator, boat, coils).
- A 20 ft box is the 40 ft shape with its middle folded away; high cubes are stretched above y = 1. A pair is two instances, doors outwards.
- Ships: slot frames are shader uniforms (x, y, z, ry and roll, pitch), so a moving ship costs nothing. Order: roll about x, pitch about z, ry, shift. `world()` in boxes.js does the same for the finger; both must stay equal.
- Hidden sides of stacked boxes are folded away in the shader (sides only beyond 150 m, the gap between yard rows can be looked into). Boxes in a hold whose cover is shut are not drawn (`under()`, reads `ship.lids[bay][cover]`, true, 1 or `{on}`).
- `unit.doors` 0..1, `unit.fill` 0..1 (cartons that are drawn; 0 = none, the hub draws its own), `unit.dg`, `unit.plugged`, `unit.load`.

## Cranes
- Every moving part is an instanced set with a near (210 m) and a far shape: frame, boom, trolley, cabin, spreader, two telescoping ends, flippers, wheels, tyres, cable reel. The colour of a crane is an instance attribute (tag 1). Tags 2..6: beacon, floodlight, aircraft light, room lamp, landing lamps.
- The spreader is placed from the box that hangs in it, so it cannot miss. Without a box it hangs from `hoist`, `trolley`, `sway`.
- Ropes, festoon and drum cable are camera-facing ribbons, at least .6 pixel wide, paler instead of thinner. Forestays are two links that fold when the boom rises.
- Cabins are empty on purpose: crew draws the operators at `seatAt(c)`.
- Night: floodlights glow, light pools on the ground, `uCr` lights boxes on ship and quay below quay cranes.

## Numbers (stand-in port, 2,900 boxes, 20 cranes)
Overview about 125,000 triangles in all, shadows counted. Quay crane frame 13,200 near and 2,200 far, yard gantry 4,700 and 640, box 2,200 near.

## Looking at it alone
`bash tools/cranes/look.sh name 1200x720 "t=640&run=5" "pose(..)" ..` builds a private copy with stand-in motion (`tools/cranes/fake.js`) and only these two parts. Useful whenever the shared page is broken.

## Not looked at yet
Rolling ships, boxes on real chassis and wagons, real crane motion, holds with covers, cartons behind open doors, snow and rain, 412x915. Never tested on a real phone.

## Weak points and next steps, in this order
1. Run against the real terminal motion: box in the spreader, on the chassis, in its cell; the change of frame while the ship heaves.
2. Shut covers: check the shape of `ship.lids` with harbour, then `under()`.
3. `cabinView`: the spreader fills the view when the hoist is high (test with `hoist` 25). Move the eyes forward or look further down.
4. Cartons through open doors: look close; the inside may be too dark. One frame of `doors` = 1 loses 1 percent (stored as a fraction).
5. Night at sea side: hulls and stacks away from cranes are nearly black; try more ambient light in `EMIS`.
6. Yard gantry far shape and the rail gantry are plain; the mobile crane boom hides its cabin from the sea side.
7. Twistlocks in the 13 cm gaps between low boxes on ships; lashing is crew's.
8. The trucks' lamps under the crane, snow on tarpaulins, a second look at rust on white boxes.

## Mistakes worth remembering
- Numbers printed into shader text must be bracketed when negative: `p.z--200.0` broke every kit material at once.
- A dark atlas rule for one type (reefers) must be limited to the name cells, or it repaints diamonds and papers too.
