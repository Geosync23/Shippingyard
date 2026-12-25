# Homes: 123 flats and cottages from the inside, halls, stairs, lifts
**Files.** `src/shared/town/homes.js` plans (node). `src/view/town/homes/`: `index.js` a flat (`make`), `common.js` hall, corridor, stairs, lift, `wet.js` kitchen and bath pieces, `dry.js` everything else, `bits.js` small things, `dress.js` curtains, rugs, lamps, pictures, mess, cat, `mats.js` wallpapers, floors, tastes, lamp light. General furniture comes from `src/view/port/furn.js`.
**Look and test.** `node tools/homestest.mjs [id]`: every place of use is reached from the house door; with an id it draws the home in letters. `tools/slot.sh node tools/homeroom.mjs out.png "n1.1.2" "all:13:80:50" "living:7:60:35" [night]`: pictures of one home alone (or `c:n4:0` = common part of house n4, floor 0) with invented goods, building time and triangles.

## The plan
Everything is worked out in u (along the street, from the side of the stairs) and v (from the street inwards), then turned into world metres (`frame`). Houses have a corridor in the middle and two rows of flats. Shop houses: stairs in a strip 2.5 m wide at one side wall; n4 and s5: hall, stairs and lift in the middle (`MID`). `EAST` = stairs at the east wall. Every second flat is a mirror image. Walls between rooms are pushed to where facades has no window (`between`).
`furnish` puts pieces against walls: all possible places get a price, the cheapest that leaves doors, windows, ways and the free space in front of every piece alone is taken (`put`, `free`). New kind of furniture: a line in `PIECES` (size, free space, uses), a `put` in `furnish`, a function in `wet.js` or `dry.js`.
`household(id)`: who fits in (kind, number, children, hobby, taste, tidiness, cat). It decides beds, hobby pieces, colours and mess, and does not depend on the seed.

## The picture
One mesh for each room, one for all glass. Building is a generator: about 18 ms at once, then 7 ms a frame; a flat has 40,000 to 50,000 triangles and took about 140 ms here.
Pattern = tag of the vertex (`m(colour, {t: PAPER.leaves})`), drawn by the shader in world metres. Lamp light: up to 12 rooms as rectangles in the shader, each with one lamp in the middle.
Outer walls belong to facades. Mine are sheets 1 cm in front of them; the part above 1.1 m is a mesh of its own and disappears when the camera looks in from that side.
Moving: front door, fridge door, television, shower, taps, bath water, steam, washing machine, pendulum clock, lift. They look whether somebody stands at the thing's `use` spot.
Goods: every board of a fridge, pantry, shelf or bathroom is a `place` of goods/shelf.js, filled from `home.store` and `home.placed` once in .8 s. One `Stock` for each open house.

## Weak or missing
- Seen by day and alone: n1.1.2 and n4.2.0. Not yet seen: the others, night, inside the port page, with residents, with real goods.
- Large things that people buy (`placed` over 42 cm: chairs, lamps, rugs) are not shown yet.
- No roof garden and laundry line yet. The lift moves for the eye only unless `sim.town.lift[b].y` exists.
