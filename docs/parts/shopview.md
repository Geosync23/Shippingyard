# Insides of the businesses (`src/view/town/shops/`)
Seventeen businesses, each its own small world. Plans come from trade (`src/shared/town/shops/`), goods from `src/goods/shelf.js`; this part draws rooms, furniture, machines, light and everything that makes a place somebody's.

## How it is put together
| File | What |
|---|---|
| `index.js` | `make(E, id or plan, state)`, `planOf(id)`, `has(id)` |
| `shop.js` | class `Shop`: floors, walls with openings, inner doors, shelves, machines, tills, price tags, goods; all in steps of 7 ms a frame |
| `live.js` | what moves: pallets, cages, trolleys and their load, cartons in the racks, goods on the belts, till lamps, spills |
| `fixtures.js` | shelves by kind (`DRAW`), parasol, crate, plant, pot, hanging lamp |
| `things.js` | machines and furniture of the grocery (`THINGS`), chairs, cups, trolley, till |
| `small.js` | shelves, machines and helpers of the nine small shops |
| `mats.js` | one material for all, patterns by tag (`S.hex`, `S.metro`, `S.plank`, ..), colours `P` |
| `light.js` | lamp light: one map of the whole street, .25 m a point |
| `acts.js` | what hands do: goods fly into baskets and onto shelves, doors and lids open, oven boards, mixers, steam, sums on the tills |
| `scenes.js` | one small scene for each shop: sparrow, cuckoo clock, cat on the sweeper, mouse, tube post, woodpecker, tin robot, duck, bear |
| `tags.js` | price tags, one drawing call, painted when an item first appears |
| `aloft.js` | what hangs overhead (beams, clouds, cloth, washing, `mobiles`, garlands, ropes), `pictures` on walls, `trail` on floors, `board` = words that follow the simulation |
| `mirror.js` | mirrors that reflect: the shop and its people are drawn a second time from behind the glass, 560 points at the longer side, every second picture, only from inside, within 16 m and in front of it. One picture for all mirrors of one wall |
| `bits.js` | `pieces({sofa, wood, dark, a, b})`: some forty pieces of furniture in the colours of a shop |
| `fx.js`, `reel.js` | flames, mist, aquarium, many small things; the films |
| `<shop>.js` | the shop's own look: `look`, `rooms`, `shelfLook`, `art` (drawn signs), `things`, `shelves`, `dress(K)` |

## Rules that keep it together
- No half-empty rooms: look at eye level at 412x915, where ceiling and floor fill two thirds of the picture. Ceilings get boards, beams and something that hangs; floors get furniture through the plan (`P.th(.., {use: []})`, so that nobody walks through it) and rugs. Check with `tools/shopgrid.mjs`.
- A shelf is drawn from its record alone (`w, d, h, slots`): a shelf that moves in the plan moves in the picture. Slots count from the back edge; `mid()` turns them round the middle.
- `K` in `dress(K)` is the shop: `K.B(x, z, kind)` builder for that part of the hall (`'floor'` no shadow, `'wall'` cut at `cut`, `'up'` and `'wallart'` only from inside), `K.put(u, v, dir, f)` in the frame of a small shop (u from the west wall, v from the street), `K.text`, `K.lamp`, `K.glow`, `K.move`.
- A new shop: plan from trade, a file with these exports, one line in `index.js`.
- Invented words only; jokes small and few.
- `yield` in `dress` after every 5 ms of work. Hanging things go into `K.B(x, z, 'high')`.

## Looking at it
`tools/shopview/shot.mjs` shows shops alone with made-up stock, in seconds; one page load, many pictures: `shop('books')` changes the shop, `pose`, `eye(x, z, h, toX, toZ, toY)`, `uv(u, v, h, toU, toV, toY)`, `at(minute)`.

## Cost, and what keeps it down
- **Split** (`shop.js`): every builder is two. What is thinner than 5 cm or smaller than 17 cm goes into a mesh of its own, drawn within 24 m (13 m from inside), without shadow. Edges are only broken on bodies thicker than 13 cm.
- **Shadows** come from plain boxes inside the furniture (`castOf`, `cast`), not from the furniture; walls, roof and pieces on stages throw their own.
- Goods choose their detail by distance; `plan.fine` (set in `goods()`) says for each kind of shelf how much further than usual, one value from above and one from inside. Racks begin as blocks, so that no shelf ever stands bare.
- Trolleys and cages have a plain form beyond 15 m. Lamps, flags and hanging signs (`'high'`, `'wallart'`) are drawn only from inside. Their light stays.
- **Opening**: floor, walls and shelves are shown at once (`preview`), goods next, then lamps, signs and small things; steps of a few milliseconds.

## With the real simulation, still without the port
`T0=640 tools/slot.sh node tools/shopview/shot.mjs grocery ...` runs the whole simulation from minute 640 with its people; `G.run(n)` lets n frames of .05 s pass, `SIM` is the simulation, `SH` the shop.

## Measured (26 December, port page, 900x560, everything with shadows)
| View | Triangles | Calls |
|---|---|---|
| Grocery, whole hall from above | 588,000 | 268 |
| Grocery, over the market, 28 m | 800,000 | 251 |
| Grocery, right over the fruit, 11 m | 927,000 | 219 |
| Grocery inside, in the aisle | 850,000 | 258 |
| Small shops, from above and inside, day and night | 330,000 to 840,000 | 192 to 279 |

Longest script of the town in one frame while opening (busy machine, picture switched off): first frame 244 ms (camera jumped there in the same frame), then 62; second time 25; Mole End upstairs 33; a floor with homes 43.
Tapping from above: a tap on the middle of a visible place on a shelf finds goods or furniture of the shop, or a person in front; never the building.

## Block C: restaurant, picture house, clinic, library, clothes, gym, offices
- **Plans** by shopview: `src/shared/town/shops/diner.js`, `cinema.js`, `blockc.js` (five in one file, seat lists explained at the top). Trade runs them. Check with `node --import ./tools/blockc.mjs tools/shopgrid.mjs <shop>`; only lying down in the three sick beds "cannot be reached" (walk to `from`).
- **Several floors**: things, shelves, posts carry `f` and `lv` (same number). `plan.levels[i]` = {f, y, y0, from, rect, hole, stairs}. `steps2()` draws the stairs that go up from the open floor, or the hole with its railing. Stock and cages are drawn on the ground floor only.
- **Hole in a floor**: `room.hole = [x0, z0, x1, z1]`, drawn by `ring()` in shop.js. The library is open from the hall to the dome: hole in the slabs (facades.js), in the flat roof (`parapet(.., {hole})`) and the drum without lids (blockc.js). From the gallery the hall below is a simple copy with the real tables, without people.
- `fx.js`: `flames`, `mist`, `tank` (aquarium), `many(K, build, n)` = many equal small things in one call.
- **The film**: `reel.js` paints adverts, twelve films and credits into a small canvas about twelve times a second and returns the colour of its light. `U.uFilm` (rgb, darkness), `U.uHall` (rectangle), `U.uFilmP` (screen) carry it into every material through `hallLight()` in kit.js, people included, without a lamp of three.js. From above the hall is never darker than half. `dispose()` puts the light out.
- What follows the simulation: diner `meals`, `slips`, `fire`; cinema `show`, `popcorn`, people on seats (the seat folds down); curtains of the fitting rooms; machines in the gym; the birthday cake (`meeting.cake`). Also: waiting patients on the board over the reception, the story of the hour, umbrellas left behind (22 fit), returned books on the cart, open files as folders on the towers beside the desks (half on each office floor, eight always lie there), the gym's class, the meeting on the easel.
- Small things to find: gull and mice (diner); cat in the last row, moth at the ghost light, mouse on the organ, cardboard monster (cinema); snail on duty, waving skeleton, walking teeth, bear (clinic); bookworm, pages that fly, a book that turns its pages in the evening (library); doll that moves when nobody looks, moth in a jumper (clothes); tortoise on the treadmill, hamster among the cups, ball (gym); pigeon of the internal mail, paper plane, cat on the copier (offices).
- **Season**: `SEASON` in planogram.js names the goods on the shelf ends of the market.

| Port page, with shadows | Triangles | Calls |
|---|---|---|
| Picture house during a film, from the front row | 781,000 | 217 |
| The same from above | 650,000 | 284 |
| The Slow Gull, evening | 689,000 to 752,000 | 207 to 217 |
| Clinic, library, clothes, gym, offices | 379,000 to 659,000 | 134 to 200 |

Opening, eleven floors, processor time of the longest step: 15 ms (library gallery), the others 7 to 12.

## Split Ends (block D, first house)
Outside in `blockd.js` and `joys_d.js` (striped pole that turns, a sparrow on the long lock), inside `hair.js`; the day is described in trade.md. `EARLY=d1` in front of a build or test opens it (tools/early.mjs). To find: heads that listen, the cat on the warm hood, twelve haircuts nobody dared, the board of things heard, a tug as a seat for children.

## Bell School (block D)
Two floors, eleven rooms and an attic; the only plan with a yard in world coordinates. `chalk()` = blackboards that follow the lesson, the map of the port is painted from `sim.ships` every four seconds. To find: paper dragon that swims under the ceiling, hamster that never arrives, marble run, a mouse with a crumb between the lunch tables, a mountain of exercise books that sways, teddies with bandages, a truck on the bridge of noodles, a volcano that does what it was told (every 43 s), two arguing socks, bats in the attic (one is awake), last year's dragon.

## Next steps
1. Right over the fruit the page now draws 880,000 triangles and 215 calls (the market from 28 m: 756,000 and 244).
2. The town without an open shop: see facades.md, costs.
3. The lamp map is written in portions (`lampSteps`); `light(true)` = slowly.
4. A white burning spot was seen once in the post office, cause unknown; `render.js` stops such a pixel from glowing.

Worth knowing: `closeWorld` hides port and landscape while the camera is inside a shop. A shop that is closed from inside gets no more updates, so the street gives them back (before `opening(dt)` in `V.update`).

**Offer of the week**: `offer.js`, a board near the entrance with the article, its old price and today's (`biz.run.offer`, `biz.factor`). It looks for a free place 1.5 m behind the front, never in the way of the door; without one it hangs over the door. The furniture house has no offer (nothing there is cheap enough), nor have bakery, post and laundry.

## Open
- Not looked at closely: terrace of the diner, mice behind the booth.
- Goods in the bag after the till are not drawn one by one.
- Not tested: a real phone.

## The Loose Halyard (block D)
`shops/pub.js`. Ceiling at 3.2 m (`h` in the plan), smoked oak, bottle green, oxblood, brass; about 160,000 triangles of its own, whole page inside below 740,000 and 230 calls, longest step while opening 12 ms (node; 22 on a busy machine). Moving parts: tap handles, two halves of the sail before the stage, darts, domino stones, record and lights of the jukebox, dog, bell, trap door, eyes of the lady in the picture, one glass for everybody who sits. Discoveries: the painted key of the piano, the lit cabin of the ship in the bottle, "The dog is called Last Orders", the eyes, the bell, the ghost of the cellar.
Learned: the lining of an OUTSIDE wall is at U - .3 when the house stands free on that side (east here): hang things at u 18.17, not 18.36. `surf` shows its front only: with y growing by v, a tube wants `a = +u * 2 pi`; with y falling, `-u`. A file that calls its plan while loading needs `HOUSE.x ?`: a house not yet in READY_D has no plan and the whole page stops. ALWAYS open the page once without EARLY before saving a new house.

## Say It Twice (block D)
`shops/florist.js`: sage, whitewash, zinc. Buckets hang .15 m below the slot of the goods, so that the flowers stand out of them. 191,000 triangles of its own, whole page inside below 660,000 and 200 calls. Follows `state.table, sends, done, cards, flowers, bees, snap, compost, cactusDays`. Discoveries: cactus with a paper hat and its days, the plant that has had lunch, bees behind glass, a snail that needs the whole day for the plant table, what people wrote. Outside: buckets on the pavement only while the shop is open, a watering can that waters by itself, a climber, a glasshouse in the yard, compost in three ages. The west wall is painted and stays free until somebody builds there.

## The Late Arrival (block D, end of Main Street)
`shops/hotel.js`, three floors; the front is the EAST side, but u and v count as in every house with its front to the south. 72,000 triangles a floor and less, whole page inside below 440,000 and 135 calls, longest opening step 20 ms. Follows `state.rooms, lift, luggage, tables, turn, nine`. Things: key board with nine hooks for eight rooms (walks and walking sticks on its back), porter's chair, lift with gate and hand, clock, luggage that grows. Thing `mind` = what a room is about (`MIND`, by its number): ship's wheel and a bed that was a boat, plants, six clocks, a double bass, a table laid on the ceiling, luggage, books, the moon and 41 stars. Curtains hang at every window in the colour of the room (from `openings('d7')`). Discoveries: light under the door without a number, a moth round the lamp on the desk, the black duck, rules of the house.
**Lamp light in the west**: the lamp map (`light.js`) begins at x 284 now; a building outside its area stays dark inside.
**A closed shop** that is empty leaves one weak lamp on: `Shop.lights()` (.05) for the light map, `LOCAL.uShut` for everything that shines.
**Goods behind tall shelves** (`Shop.behind`): from the aisle the far side of a gondola cannot be seen, so its goods are not drawn (layer 9) while the eye is below 1.8 m. Compared picture by picture with settled shelves: 0.00 to 0.03 % of the points differ. Earlier comparisons showed up to 4 % because shelves were still being filled between the two pictures: no goods were missing.
