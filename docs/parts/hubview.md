# hubview: the picture of Magpie Parcels
Written for somebody who does not know this code. Files in `src/view/hub/`:

| File | What |
|---|---|
| `index.js` | puts it together, opens the roof, `update`, `places`, `opened` |
| `mats.js` | materials, the shader that cuts the building open, extra patterns 16 to 22 (metal panels, solar cells, stripes, roll door, lit window, polished floor, wire mesh) |
| `shell.js` | building from outside, the bird (`magpie`), the word mark (`word`) |
| `inside.js` | floor paint, rooms, mezzanine, racks, signs, posters, cable trays, bridges |
| `furniture.js` | one small builder per kind in hubplan's `THINGS`, helpers `mug`, `papers`, `gun`, `mon` |
| `machines.js` | belts, loop, chutes, spirals, booms, tunnels, small sort. `sweep` pulls a profile along a path |
| `moving.js` | roll doors, dock plates, lamps, cages, carts, pallets, sacks, all parcels |
| `parcels.js` | thousands of parcels: three shapes, near and far, one shader (tape, label with colour band, brand, marks) |
| `site.js` | yards, bays, chargers, wash, front garden, break garden, fence, trees |
| `info.js` | `pick`, `pos`, `facts` and the texts of the cards |
| `screens.js` | four wall screens painted by the interface |
Light for the whole site: `GLSL_HUB` in `src/shared/hublights.js`, used by the kit, parcels and belts.

## How it works
- **Plan**: every position comes from `src/shared/hubplan.js`, every movement from `sim.hub`. New solid furniture needs a line in `THINGS` (hubsim), otherwise people walk through it. A kind without a picture is reported in the console.
- **Roof**: `cut` 0..1 follows the camera (target over the building, nearer than 290 m, closes at 320 m). The roof dissolves, walls towards the camera sink to `uWall`; what hangs on walls uses the same material (Builder `wl`) and sinks too. `level = 0` hides the mezzanine, `force` 0/1 overrides.
- **Belts**: one mesh; the shader shifts the marks by the metres each line has run (`uB[line]`: shift, boom length, state, fill).
- **Parcels**: `add()` fills instance arrays every frame. Label bands: 1 to 6 vans, 7 to 12 trailers (`bandOf`).

## Numbers
Triangles: outside 37 k, inside 240 k, yard 31 k, plus moving copies. Hub, vehicles and people alone, shadows included: 610 k from above, 950 k close to the racks with many cartons; 106 to 118 draw calls. `update` 1.2 ms with 1,640 parcels (software machine). Making it takes 0.65 s.

## Looked at
Day, night, 412x915, from 420 m to 5 m, with the real `sim.hub` at 5:00, 5:30 and 21:40. The wall screens and the card of a picked parcel were checked in the whole page. Not looked at: rain, snow, a full stock of parcels at the busiest minute, touch on a real phone.
Whole page over the open hub, everybody's parts and shadows: 1.43 million triangles, 162 draw calls.

## Weak points, next
1. The 950 k near the racks: draw cartons in the middle of racks more simply.
2. `sofa` area and the west end of the mezzanine are roomy; the ground floor between the inbound lines is large and bare when nobody works there.
3. The bridges over the low belts (`inside.js`) are not known to the simulation: nobody walks over them, somebody may walk through their feet.
4. Glass of the porch and rooms has no reflection of its own.

## Own test page
`scratchpad/hubview/` (not in git): `shot.sh name WxH columns "query" js...` builds the hub, its simulation, crew and vehicles alone, by an esbuild plugin that swaps the parts lists. Much faster than the whole page.

## Mistakes made
- Negative numbers pasted into shader text (`p.z--200.`) broke every kit material: put them in brackets.
- An empty site: world leaves a hole, so the hub stood in open water for a while.
- Raised roll doors still threw shadows after the wall over them was cut away: no shadow for them.
