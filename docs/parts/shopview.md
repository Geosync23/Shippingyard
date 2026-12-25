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
| `tags.js` | price tags, one drawing call, painted when an item first appears |
| `<shop>.js` | the shop's own look: `look`, `rooms`, `shelfLook`, `art` (drawn signs), `things`, `shelves`, `dress(K)` |

## Rules that keep it together
- A shelf is drawn from its record alone (`w, d, h, slots`): a shelf that moves in the plan moves in the picture. Slots count from the back edge; `mid()` turns them round the middle.
- `K` in `dress(K)` is the shop: `K.B(x, z, kind)` builder for that part of the hall (`'floor'` no shadow, `'wall'` cut at `cut`, `'up'` and `'wallart'` only from inside), `K.put(u, v, dir, f)` in the frame of a small shop (u from the west wall, v from the street), `K.text`, `K.lamp`, `K.glow`, `K.move`.
- A new shop: plan from trade, a file with these exports, one line in `index.js`.
- Invented words only; jokes small and few.
- `yield` in `dress` after every 5 ms of work.

## Looking at it
`tools/shopview/shot.mjs` shows shops alone with made-up stock, in seconds; one page load, many pictures: `shop('books')` changes the shop, `pose`, `eye(x, z, h, toX, toZ, toY)`, `uv(u, v, h, toU, toV, toY)`, `at(minute)`.
