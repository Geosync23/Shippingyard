# hubview: the picture of Magpie Parcels
Written for somebody who does not know this code. Files in `src/view/hub/`:

| File | What |
|---|---|
| `index.js` | puts it together, opens the roof, `update`, `places`, `opened` |
| `mats.js` | materials, the shader that cuts the building open, extra patterns 16 to 22 (metal panels, solar cells, stripes, roll door, lit window, polished floor, wire mesh) |
| `shell.js` | building from outside, the bird (`magpie`), the word mark (`word`) |
| `inside.js` | floor paint, rooms, mezzanine, racks, signs, posters, cable trays, bridges |
| `furniture.js` | one small builder per kind in hubplan's `THINGS`, helpers `mug`, `papers`, `gun`, `mon` |
| `props.js`, `wear.js`, `ceiling.js`, `lod.js` | equipment on the floor, worn places, roof from below, near and plain versions |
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

- **Filling the floor**: equipment is a block at the end of hubplan's `THINGS`, drawn in `props.js`. It was placed from maps of where people, trucks and cages went in 19 simulated hours. `wear.js` holds the same map: the floor is worn where they really go. After bigger changes of ways make both again (sum positions of `sim.people` and `sim.traffic` per square metre).
- **Two versions** (`lod.js`): a `Dual` is a Builder that collects a plain version at the same time; `LodField` shows the fine one nearer than 28 m, square by square. Also used by the yard and by the port's gear.
- **Standing inside**: when the camera itself is in the hall the roof closes and `ceiling.js` appears; sunlight still comes in.
- **Screens on desks**: `mon()` notes its place in `MONS`, `inside.js` paints pictures on them (fixed pictures, not live). `SEATS` does the same for chairs and tells the crowd.

## Numbers (25 December, shadows included)
Whole page over the open hub from 270 m: 0.92 million triangles, 247 calls. Hub, people and vehicles alone at the racks from 45 m: 0.51 million (was 0.97). Inside 475 k near, 237 k plain. Making it: 1.7 s on a machine with load 9.

## Looked at
Day and night, 412x915, from 420 m to 1.6 m, from inside under the roof. Not looked at: rain, snow, touch on a real phone, morning rush with the new equipment.

## Weak points, next
1. The bridges over the low belts are not known to the simulation: nobody uses them, somebody may walk through their feet.
2. The desks of the shift leads, the rest corner and the practice trailer have no people yet (hubsim).
3. Pictures on desk screens stand still; the wall screens are live.
4. Hold area: many empty cages by day, that is how the day runs.
5. Fine and plain version change at 28 m at once; small things pop.

## Own test page
`scratchpad/hubview/` (not in git): `shot.sh name WxH columns "query" js...` builds the hub, its simulation, crew and vehicles alone, by an esbuild plugin that swaps the parts lists. Much faster than the whole page.

## Mistakes made
- Negative numbers pasted into shader text (`p.z--200.`) broke every kit material: put them in brackets.
- An empty site: world leaves a hole, so the hub stood in open water for a while.
- Raised roll doors still threw shadows after the wall over them was cut away: no shadow for them.

## Fading, cost (newest)
- `LodField` no longer pops: fine pieces fade in over a third of a second in a fine dot pattern while the plain ones stay below. The port's gear uses the same.
- Parcels outside the picture (five metres of margin for shadows) are not sent to the graphics card; the place of each trailer or cage is worked out once per picture, not once per parcel.

## Changed by shopview while facades paused
- `src/view/town/trees.js`: the trees of a cell grow in small portions (`*make`, `*grow`, at most 4 ms a picture, nearest cell first). One whole cell at once was the long first picture of the street. The plain crowns of a cell whose near trees stand use a second material (`ring`) that leaves out everything nearer than the fade; before, smooth crowns stood inside the leaves.
- `src/view/town/index.js`: `V.pick` and `V.pos` ask the open room first; a shop that was left from inside gives port and landscape back.

## Homely, and the night (26 December, afternoon)
- `homely.js`: what the people have brought along. Kinds (`HOMELY`), drawings for the boards (`PICTURES`), cards (`CARDS`), flags and notes (`decor`). Places: block HOMELY in hubplan's `THINGS`, on ground where nobody walked in 19 hours. A lounge at x 640, z -279 (ping-pong, sofa of pallets, coffee cart, a magpie of cartons, a cat in a box), corners at the small sort, the packers' window and between the chutes, a birthday under the big loop.
- Breaks: `pause()` in `sim/hub/staff.js` also sends people to these seats (`LOUNGE`) and to the table (`PONG`).
- Light: `HUB_WARM` in `hublights.js` = warm lamps `[x, z, how far]`; by night the general light of the hall is lower and stands in pools under the ceiling lamps. The gate has its own light there too (`GLSL_GATE`: canopies and warm places).
- The first sheet of lettering was full, so the boards in the hall had been blank. Everything from `props.js` and `homely.js` writes on a second one (`signsHome`).
- At night, with the roof open, nothing in the hall throws moon shadows: overview 1.31 -> 0.63 million triangles.
- Measured: overview by day 195 calls and .77 million; phone at night 124 to 230 calls, up to .98 million (the gate).

