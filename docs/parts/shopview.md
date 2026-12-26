# Insides of the businesses (`src/view/town/shops/`)
Ten shops, each its own small world. Plans come from trade (`src/shared/town/shops/`), goods from `src/goods/shelf.js`; this part draws rooms, furniture, machines, light and everything that makes a place somebody's.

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
| `<shop>.js` | the shop's own look: `look`, `rooms`, `shelfLook`, `art` (drawn signs), `things`, `shelves`, `dress(K)` |

## Rules that keep it together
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

## Next steps
1. Measure the whole port page again with the grocery open from above (market close up, whole hall) and the laundry and book shop: last figures there are 850,000 and 600,000 triangles, 257 and 356 calls (plan: 900,000 and 260), taken before the last changes.
2. Look in the port page at: tapping goods and machines, price tags of the day and offers, prices on the rim of the freezers, colour of the loaves. All of it builds, none of it was looked at there.
3. **Splitting `Stock.update` (src/goods/shelf.js), in hand of this part while goods is paused. Nothing of it is written yet.** Measured in node on a busy machine: the time does not go into the big buffers (at most 17 ms a rack) but into two single things: `sprite()` (paints the front of a thing out of its full model: up to 128 ms) and `model()` (`piece()` melts one model: up to 155 ms). Plan:
   - `models.js`: `paint` becomes a generator that rests after the model, after every few hundred triangles, and draws into a small canvas of its own; for the fronts the model with `detail` .45.
   - `lod.js`: `melt` tries the grids by halving instead of one after the other (at most 4 passes instead of 10), numbers instead of words as keys, rests after every pass; copy the labels out of the art sheet before the first rest.
   - `shelf.js`: one unfinished job at a time, `warm()` goes on with it until the time is up; a shelf keeps its simpler form until everything is there. Also for shelves whose goods change (`dirty`), and for `Loose`: a thing in a hand begins in the simplest form.
   - Goal: nothing above 10 ms at once on a quiet machine. Then a note in docs/parts/goods.md.
4. The other shops at night in the port page; so far only in the viewer.
5. A white burning spot was seen once in the post office, cause unknown; `render.js` now stops such a pixel from glowing.

## Open
- Goods in the bag after the till are not drawn one by one.
- Not tested: a real phone.
