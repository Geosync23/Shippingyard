# The first street from outside (src/view/town, src/shared/town/fronts.js)
Owner: facades. Contract: docs/TOWN.md. What others can call: INTERFACES.md, "town, openings of the outside walls" and "town, picture".

## Files
| File | What |
|---|---|
| `shared/town/fronts.js` | windows and doors of all walls, colours of every house (`FACE`), which home lies behind a window |
| `index.js` | puts everything together: far and near version, panes, doors, opening of floors, picking |
| `mats.js` | materials. Tags 20 to 36 = clapboard, shingles, brick, granite, slates, pavements, asphalt, lawn, lamps, canvas, bark. The cut (`townCut`) is in all of them |
| `pieces.js` | parts of a front: walls with holes, casings, bays, cornices, shop fronts, displays, awnings, doors, fire escapes, hanging signs. `Plain` = far builder, `Fine` = near builder, `Nil` = nothing |
| `facades.js`, `roofs.js`, `yards.js` | the twenty houses, their roofs, their yards and gardens |
| `streets.js`, `outside.js`, `trees.js` | ground, kerbs, markings, furniture, green, arch, sheds, orchard; goods in front of shops; trees with leaves |
| `makers.js` | who builds the rooms of an opened floor |

## How it works
- **Two passes.** Every house is a function `build(b, X)`. At the start it is drawn with `Plain` (only what is seen from afar, all houses in one mesh) and writes down panes, doors, signs, trees and pools of light. When the camera comes near (115 m) the same function runs again with `Fine`, one house at a time, and fades in over the plain one. So a change to a house is made once.
- **X** is the pencil case: `b` and `d` (small things, no shadow, not in the far version), `show` (displays behind glass), `side('F'|'B'|'L'|'R', fn)` sets the frame of a wall: x to the right, y up, z out to the street, 0 = outer face.
- **Panes**: one draw call. Behind each pane the shader draws a small room (walls, furniture, lamp, curtains, a plant, now and then a cat). `aL` = light: `town.folk.light(home)`, for shops their opening hours.
- **Doors** are instances with hinges. They open when somebody is within 1.5 m; shop doors stay open in fine weather.
- **Opening**: `open(bId, floor)` moves a cut down to 2.6 m above the floor; the walls towards the camera sink to 1.05 m. Rooms come from `makers.js`, one building site a frame; three floors are kept. While the camera itself stands in a room nothing is cut.
- **A house in the way** of the view (nearer than 90 m) is cut down to where one can look over it (`uTB2`, `uTC2`). `inside.js` then lays out the storey one looks into: rooms, low inner walls, furniture and shelves from the plans, goods as blocks in the numbers of that moment. Made in portions of 3 ms, thrown away after 40 s.
- **Near version in portions**: `Slow` (pieces.js) only notes what `build` asks for and draws it in slices of a few milliseconds. New houses and street pieces need no thought about that.
- **Light at night** comes from `TOWN_LAMPS` in hublights.js; everything that calls `hubLight()` gets it, people and cars too.
- **Ground**: `SITES.town` in worldplan.js is a hole in the land; `ground()` fills it with a grid made of all rectangles of the plans. Carriageways lie at 0, everything else at `KERB`.
- **Trees**: grown one by one, sprigs cut out in the shader, from 96 m on the crowns of the wide world.

## Costs
Built in about .25 s at the start (this machine, quiet), a house near by 10 to 40 ms. Triangles near: 9,000 to 49,000 a house, street 150,000 in squares of 38 m. Far version of everything: 46,000.

**What is drawn when** (`levels` in index.js): further than 165 m, or from above with nothing near, the whole town is one mesh. Near versions within 115 m, small things of houses within 56 m, of the street within 38 m, displays behind shop windows within 80 m. The landscape round about: `src/view/close.js` draws large meshes in squares, leaves out the sea when none is in the picture, and the containers with their shadows when none stand in the picture or in the lit square.
`src/view/sight.js` helps it: `Pools` (all groups of trees in the picture become one call for each shape), `Joined` (far houses in one call), `plain()` (port and hub from the town: made once at the start from everything larger than a metre, 40,000 instead of 260,000 triangles) and `Skyline`: for whoever stands in the street it knows for every half degree how high the houses reach; what lies lower behind them is not drawn. `unseen` things go to layer 9, nobody's `visible` is touched. New static parts of the port that are only shown near by must go through `V.near(..)`, or they stay in the plain form.

Whole page, 900x560, shadows included, thousands of triangles / calls (26 December, no shop open):
| View | At the beginning | Now |
|---|---|---|
| Bell Lane to the north | 1588 / 269 | 721 / 195 |
| Orchard Lane | 669 / 201 | 641 / 186 |
| From behind the orchard | 1572 / 336 | 796 / 209 |
| Past Hobb's to the west | 1683 / 342 | 761 / 236 |
| Over the market to the north | 1215 / 305 | 685 / 213 |
| From the green to Mole End | 1725 / 306 | 836 / 233 |
| Goods yard of the market | 1071 / 276 | 601 / 213 |
| Over the roofs, Main Street | 1364 / 384 | 752 / 234 |
| From above, Mole End | 719 / 204 | 650 / 188 |
| Whole town from 240 m | 1009 / 367 | 548 / 212 |
| Standing in Main Street | 1930 / 467 | 1107 / 289 |
| Orchard Lane at night | 1844 / 310 | 964 / 220 |
| From the hill over town and port | 2166 / 689 | 1209 / 440 |
| Main Street to the east | 1274 / 463 (not the first state) | 1178 / 320 |

Longest steps by the clock of the thread itself (a busy machine does not falsify it, scratchpad/cpu.mjs): street 14 to 19 ms a picture; opening homes 12 to 21; opening the market 21 to 34 and 20 to 32 just after (one or two pictures, different ones each time, partly the clearing of memory). Four runs each.

## Pitfalls
- Hashes in the pane shader need `flat` varyings, or windows flicker in dots.
- An instance with a mirrored scale turns its light around: turn it by 180 degrees instead.
- Do not name a file `parts.js`: the solo pages of the helpers replace files of that name.

## Also there
- `treasures.js`: the one special thing of every house. `life.js`: sparrows, cats, soap bubbles, steam when it is colder than 10 degrees, bakery vent, thermometer with the real temperature. `neighbours.js`: the old houses within sight of Main Street; `world/hilltown.js` hands them over in `C.fine`, trees in `C.fineTrees`.
- Houses near by are built in steps (`steps(b, X)`), some milliseconds a picture. While a floor is open the street takes its plain form, water and ships are not drawn, and rooms rise from the floor, nearest first.
- Test without a browser: a scene in node builds everything, opens six floors and prints the longest steps (scratchpad/hubview/nodetown.mjs, not in the repository).

## Small scenes
`joys.js`, twelve of them: hens, a bear on the swing, the swing behind the laundry, a frog, the snail race (one lap a day, another winner each day), a cat under a book, a hedgehog on the lawn robot (evenings), a paper boat (rain), a lost balloon, a duck and her five, a squirrel, the gnome with a bite. One entry = place, radius, parts, step(o, dt, t, near). `V.joys.L` for pictures. They are ornaments: the simulation does not know them. A tap does not find them yet (`find(x, z)` is ready).

## Yards
`YARDS` in yards.js has one entry for each house: hens behind the bakery, a glasshouse, a reading garden with a hammock, the shared garden of Linnet Court, a basket behind the furniture house and the sardine works, a pond with herbs, a bicycle shelter at the post office, washing and swings, a saw bench, table tennis. `V` = {a, c: free strip in x, at(v): metres from the back wall, len, flat(material, x0, x1, v0, v1)}. The strip of the lorry stays free.

## Next steps
1. From the green or a yard towards the south (over hedges and hub to the port) a standing person still sees 400 to 440 calls.
2. The hub's plain form keeps its ground in the old pieces (about 70 calls from the hill).
3. A tap on one of the small scenes could tell its name.
4. The meadow east of the arch is bare: it waits for block C.

## Block C (26 December)
- `src/shared/town/fronts.js`: `ALL`, `HOUSE` = every house that stands; `G[id].more` = openings of their own kind (porch, hatch, side windows).
- `src/view/town/blockc.js`: one entry a house in `BLOCKC`: `front`, `roof`, `special`, `yard`, `open` (draws an opening itself), `ground` and `sideWall` (material), `doors: 1` = it draws its own doors. `A.MORE` = displays in the windows of the new trades.
- `src/view/town/joys_c.js`: ten small scenes (revolving door, small gull, Captain the dog, score board with the time, paper planes, tortoise, cat with blue paws, linnet, fish, ducks).
- `streets.js`: `pond`, `plots`, `millside` (neighbours' houses along Mill Lane), third `lane`, the arch at x 705.5. The site grew to x 718 (`SITES.town`, `HOLE`); three old streets in `world/north.js` went.
- Shop windows: every trade has its own room behind the glass (`SHOPLOOK` and `SHOPS_GLSL` in mats.js). Its number times 100 lies on the seed of the pane. A new trade: a number, a back wall in `shopWall`, a row of things in `shopMid`, else it gets shelves.
- New tags: 39 bulbs that run, 40 small tiles. Signs: third atlas for x > 607; pictures larger than a sign go to the big one with `big: 1`. `sign(.., {turn})` turns a sign against its wall.
- The film on the board comes from `films.js` when the page opens; the abacus of Ledger house shows the day since the start. Neither changes while the page stays open.
- Measured, whole page, 900x560, thousands of triangles / calls: Mill Lane to the west 765 / 235, block C from above 963 / 257, terrace in the evening on a phone screen 943 / 278, Main Street from the first block 930 / 245. Longest portion of work 16 ms (own time of the thread).
- Not tested: a real phone (the longer window shader above all), sound.

**Library, open to the dome** (by shopview): `slabs()` leaves a hole for s8, `parapet()` takes `hole`, the dome stands 10.2 m behind the front, over the well of the hall.

**Block D** (by shopview): `blockd.js` in the way of `blockc.js`, one entry per house; `joys_d.js` for its scenes. Comb house: a lock of hair falls from the gable through a comb to the door; the bare west wall carries a picture until d2 stands next to it.

## What makes way, what answers (26 December, after the review)
- `clear()` in index.js: from the camera run lines to the point looked at, to the street in the lower part of the picture and to both sides. Houses under them are cut as a row (`hide`, `V.hidden()`), one box with moving edges; a house that is cut stays cut a little longer (margin 1.3 m instead of .3). `insides.update(dt, ids, y)` shows the rooms of several houses.
- Leaves between eye and target: `SEE` in trees.js. Leaf shadows: only the first third of the sprigs, larger; the sprigs are mixed for that.
- `taps.js`: `Taps.L` = everything small that answers (kind `sight`), `mark()` = shade and line round the flat of the open card (`E.sel`).
- Shadows: near houses more than 31 m away throw the shadow of their plain form, all in one call (`plainShade`, third slot of `Joined`).
- Evening: windows of closed shops stay lit until 23:30, every shop window lights the pavement, small lamps round the trunks on Main Street and the eaves of the bandstand.
- Measured at 19:55, the dearest hour (low sun, long shadows), 900x560, thousands of triangles / calls: Main Street to the west 1169 / 281, block C to the west 1098 / 333, across to the market 1197 / 370, crossing to the east 1050 / 270. See below for the calls.
- **Port and hub behind the roofs** (close.js, `thin()`): from the town, pieces that would be smaller than about five points and pieces the houses hide are left out. `Skyline` now also works from above the eaves (up to 22 m); a house that is cut open hides nothing. Boxes are measured at the start (`userData.stand`), because the points later lie only on the graphics card. The small groups of town trees are drawn together again (a wrong name had kept them out of `Pools`: 45 calls). Same hour, with block D: across to the market 281 calls and 1.03 million, block C west 273 and 1.08, Main Street west 291 and 1.16, crossing south 254 and .94.
Bell School: own roof with tower; `X.clock(.., turn, fast)` = a clock that is fast; hands disappear while their house is open. The bell is a scene in `joys_d.js`, seen from 420 m.

The Loose Halyard (d2): hip roof, a slate pent roof along the whole ground floor, small panes, window look 16 (amber lamps, bottles, dark ceiling; `F.show` = colour of the cheeks behind the shop windows), a mast before the door. The halyard (seven pieces, each hung on the end of the one before), the swinging sign and a gull are scenes in `joys_d.js`. When d2 is joined it covers the combed sea on the west wall of d1.

## Engine 7 (block D)
`d4` in blockd.js. Openings of kind `gate` are left open by the wall; behind them a short bay in `X.show` and, for the engine's gate, its nose (joys_d.js), which goes when `biz.out` is set. In the gates' own logic a station without anybody who runs it opens them by itself on fine days. Inside: the engine is one piece of its own with its own lettering (`dress` in shops/fire.js), so that it can leave; `bare: true` on a thing = no shadow box.
Small things to find: the cat in the sixth helmet, another in the spare tyres, the scarf that goes from the club round the pole, a soapbox racer in the workshop, a pedal engine 7 1/2, the bear in the third bed, a duck with a helmet in the tub, a cat of iron on the tower that nobody fetches down.
The engine that drives is the vehicle kind `fire` (vehicles_road.js) with cream roof, brass seven and bell; it is simpler than the one that stands in the bay.
Measured with the station joined (`EARLY=d4`), thousands of triangles / calls: street at 19:55 1032 / 263, its front 1035 / 284, ground floor open 520 / 263, upstairs 418 / 255, night on a phone screen 544 / 223.
Shop panes: number 17.

## Whisker house: Paws and Claws (d5) and the engine on the road
- **d5** in `blockd.js`: clapboard in sage, a gable with a paw of light, bays 1 and 6 so that the name between them stays readable, seven bowls by size, a rail for dogs, a cat on the board (`CATU`; her tail, the drops into the bowls and the cat on the ridge move in `joys_d.js`), the wall of all sizes to the west, behind the house three runs (`plan.runs`), kennels, a tunnel, a hedge with a hole. The staff reaches Main Street through the passage between d5 and d4 (x 370.2 to 371.8, on the grid in `roads.js`).
- **Inside** `shops/vet.js`: moulds for every animal in `BEAST`, instanced, one call per kind that is present; pictures of what was swallowed are drawn from `biz.pics` onto one canvas. The simulation is described in `trade.md`.
- **Engine 7 on the road** (`fire` in `vehicles_road.js`) has the shape of the one in the bay: 18,800 triangles near, 2,750 in the middle, 720 far. `v.open` rolls the six shutters, `v.blue` = blue light without the horn. It leaves and comes home with open shutters, so that the change to the engine of the bay does not show.
- Measured on 26 December, 900x560, block D with d5: Main Street from the east 254 calls and .99 million triangles, from the west 296 and .86, front of the vet 255 and .83, inside open 251 to 270 and .70 to .74, evening 262 and 1.0. Phone 412x915: 142 to 238 calls.

## The Late Arrival (d7)
Closes Main Street in the west (x 289 to 308, axis z -510). Plan front 's' like every house, but the door to the street is on side `R` (`fronts.js` openings, special case like d6; `open()` in `BLOCKD.d7` draws it as a house door). When d7 is in `READY_D`: `mainW` ends at 318, pavement `mainH` in front, path `innS` to the yard, no round corner and no asphalt patch west of it (`west.js`), the old street begins at x 279 and the neighbours keep their distance (`north.js`). The railing of the veranda blocks walkers (`roads.js`). The lamp under the gable burns day and night; at dusk two moths come (`joys_d.js`).

## Fewer calls, and houses cut open (26 December, afternoon)
- **Cut-open houses** (`inside.js`): a shop is now drawn there by its own furniture functions (`shops/far.js`: `Rough` drops what is smaller than a hand, `farShop()` floors, lower walls, things, tills; `far(K, floor)` in the file of a business adds what is otherwise only in `dress`, for example the engine). One mesh of 11 to 30 thousand triangles, made in about half a second in portions of 3 ms. A row of houses is cut so that no neighbour with lower floors shows the boards of its next storey.
- **`unite()`** (`sight.js`): standing pieces of one material get one common list of points at the start; `together()` in `close.js` draws those that are seen in one call (hill town, roads, hub outside).
- **`Swarm`** (`swarm.js`): all small moving parts of the scenes in the street (tails, gates, bells, ropes) in one mesh; what moved is written anew. A scene that replaces its geometry needs `own: true`.
- Main Street from its west end (330, -512) 296 -> 192 calls, from Harbour Road to the west 254 -> 192, from the east end 281 -> 238, all with the hotel in place.
- **Gardens** behind the houses of Schoolhouse Lane and Bell Row: `garden()` in `west.js`, six kinds (swing, vegetables, shed, something to jump on, a boat, washing and a grill).

