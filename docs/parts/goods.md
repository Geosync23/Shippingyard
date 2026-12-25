# Goods and the story of the package, from the inside
Owner: goods. Files `src/goods/*`, `src/story/*` (empty so far). Contract: INTERFACES.md, "goods" and "story".

## In and working (runs in node, registered first in `src/sim/parts.js`)
- `list1.js` .. `list4.js`: the catalogue, one line per item (format at the top of list1). `catalog.js` parses it, works out packed size and carton, and holds the colour names (`COL`). About 400 items, 21 categories (16 one-of-a-kind items in `odd`), 41 makers in `brands.js`, ports, buyers and names in `places.js`.
- `packaging.js`: 39 looks of parcels; the index is a parcel's `look`. hubview and hubsim use it.
- `index.js`: `fill()` (contents and papers of a container; bulk, reefer, tank, flat and removals too), `parcel()`, `address()`, `reason()`, `why()`. About 5 microseconds each.

## Written, never run, not registered
- `art.js`: the makers' marks, label layouts, `Art` (canvas atlas with quads and curved labels).
- `mk.js`: modelling tools. Work in centimetres on y = 0, front to +z. `Kit`: `B` box, `L` lathe, `cyl`, `S` soft body, `T` limb, `Y` rod, `E` outline, `R` ring, `lab` label, `wheel`, `C(i)` material from the variant. Only a syntax check has been done: winding of lathe, soft and limb surfaces must be looked at first.

## Not there yet
No model of any item, no contact sheet, no unboxing, no story code. INTERFACES already promises `models.js`, `unbox.js`, `heap.js` and `sim.story`: these do not exist.

## Next, in this order
1. `m_table.js` (food, kitchen, bathroom): one function per family name in the lists (`m.f`), signature `family(k)` with k a `Kit`. A first draft was composed but never saved; write it again. Then `m_home.js` (textiles, furniture, lamps, pictures: extra care, the owner wants homewares and furniture to be seen again in homes), `m_tech.js` (appliances, electronics, tools, office), `m_play.js` (toys, sport, music, pets, clothes, garden, odd).
2. `models.js`: `build(id, v, {far, box, art})`, centimetres to metres, opaque + glass + label mesh; retail box with a picture of the item (plan: paint the model's triangles into the 2D canvas, sorted by depth; the same gives icons for ui).
3. Contact sheet page and tool, all items with names. Look and correct.
4. `src/story/sim.js`: `follow, stop, next, now, timeline` from `box.hist` and `parcel.hist`; sets `unit.follow` / `p.follow`. terminal, landside and hubsim were asked to honour the flag; hubsim confirmed.
5. `unbox.js`, then the story view (camera, X-ray box, closing card) with ui.

## Facts from the others
hubsim: `sim.hub.parcels.P[i]` record, `p.i` index in the arrays (-1 when delivered, then `p.gone`), `parcels.world(i, out)`, `parcels.find(no)`, `p.unit`, `p.from` (history of the container), event `parcel.born`. Stock cartons become pallets (`gear.item`, `gear.from`).

## Weak points
Mean parcel volume from `parcel()` is .055 m3 (measured before list4), the research plans .032: vans and trailers fill sooner. Mailers are only about a tenth of parcels, the research says 40 % small items. Tune `EASY` in `index.js`.

## Mistakes worth remembering
A message arriving can cancel a tool call: save big files one at a time and check that they exist.
