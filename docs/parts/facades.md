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
- **A house in the way** of the view (nearer than 90 m) is cut down to where one can look over it (`uTB2`, `uTC2`).
- **Light at night** comes from `TOWN_LAMPS` in hublights.js; everything that calls `hubLight()` gets it, people and cars too.
- **Ground**: `SITES.town` in worldplan.js is a hole in the land; `ground()` fills it with a grid made of all rectangles of the plans. Carriageways lie at 0, everything else at `KERB`.
- **Trees**: grown one by one, sprigs cut out in the shader, from 96 m on the crowns of the wide world.

## Costs
Built in about .25 s at the start (this machine, quiet), a house near by 10 to 40 ms. Triangles near: 9,000 to 49,000 a house, street 150,000 in squares of 38 m. Far version of everything: 46,000.

## Pitfalls
- Hashes in the pane shader need `flat` varyings, or windows flicker in dots.
- An instance with a mirrored scale turns its light around: turn it by 180 degrees instead.
- Do not name a file `parts.js`: the solo pages of the helpers replace files of that name.

## Also there
- `treasures.js`: the one special thing of every house. `life.js`: sparrows, cats, soap bubbles, steam when it is colder than 10 degrees, bakery vent, thermometer with the real temperature. `neighbours.js`: the old houses within sight of Main Street; `world/hilltown.js` hands them over in `C.fine`, trees in `C.fineTrees`.
- Houses near by are built in steps (`steps(b, X)`), some milliseconds a picture. While a floor is open the street takes its plain form, water and ships are not drawn, and rooms rise from the floor, nearest first.
- Test without a browser: a scene in node builds everything, opens six floors and prints the longest steps (scratchpad/hubview/nodetown.mjs, not in the repository).

## Next steps (stopped here)
1. Look at pictures nobody has seen yet: back yards, roofs, the eight cottages from Orchard Lane, side walls, the join at Harbour Road and east of the arch, dusk and rain (scratchpad/hubview/round.sh makes thirty in one run).
2. Seen but open: thin bright edges of cornices still look dotted from 40 m. The shop names of Hobb's Hardware and Bell Lane Pharmacy were moved to the left of the bays; not looked at since.
3. Measure again in the browser: steps while a floor opens (shops and homes were changed after the last measurement), triangles with goods complete.
4. The meadow east of the arch is bare: it waits for block C.
