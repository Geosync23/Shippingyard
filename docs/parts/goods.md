# Goods, unboxing and the story of the package, from the inside
Files `src/goods/*`, `src/story/*`. Contract: INTERFACES.md, "goods" and "story". The interface has its own page: `ui.md`.

## The catalogue (plain data, runs in node)
- `list1.js` .. `list4.js`: one line per item, format at the top of list1. `catalog.js` turns lines into objects, works out packed size and carton, `COL` = colour names, `nameOf`, `many` ("Padlocks"). 405 items, 21 categories, 41 makers (`brands.js`), 16 one-of-a-kind items; `places.js` ports, buyers, names.
- `packaging.js`: 39 looks; the index is a parcel's `look`.
- `index.js`: `fill()` contents and papers of a container, `parcel()`, `reason()`, `why()`. Mean parcel from the mail about .025 m3, from containers about .034; a quarter are mailers.

## The models (three.js, only loaded when something is looked at)
- `mk.js` tools: work in **centimetres** on y = 0, front to +z. `Kit`: `B` box (y = its foot), `L` lathe, `cyl`, `S` soft body, `T` limb, `Y` rod, `E` outline, `R` ring, `puff` bag, `lab` lettering (flat, round a cylinder `r`, or on any surface `f(u, v)`), `C(i)` colour i of the variant, `F(i)` cloth.
- One function per family (`m.f` in the lists): `m_home` homes, `m_table` food, kitchen, bathroom, `m_tech` machines, tools, office, books, art, `m_play` garden, toys, `m_wear` clothes, pets, `m_sound` sport, music, odd. `prints.js` framed pictures, dials, book covers; `art.js` makers' marks, labels, the canvas atlas `Art`.
- `models.js`: `build`, `mesh(id, v, {art, detail, far, box})`, `paint` / `icon` (draws a model into a 2D canvas without WebGL: card pictures, retail boxes). 200 to 7,500 triangles, mean about 2,000. For shelves full of things use `detail: .5` or `far: true` (far = plain body).
- Look at them: `tools/slot.sh node tools/goodssheet.cjs out.png "kitchen,teapot:*" '{"cols":9,"w":200}'` (category, item:variant, item:*, `none` = without a model). It prints what is far from its size in the list; many differ on purpose (open lids, things beside it).

## Unboxing (`unbox.js`)
`ui.unbox({parcel | unit, item, close})`. Uses the port's renderer; the port is not drawn meanwhile (`E.noDraw`). Kinds: box (tape, flaps, paper), bag (strip), crate (sides fall outwards). Table up to 72 cm, floor above. Everything is a function of `t` in `frame()`, so "Again" is `t = 0`.

## The story
- `story/sim.js` (node): what is followed (`now`), stations (`WAYS`), `where()` reads the station off the real place, `facts()` the sentences, `pace()` the speed of time, `next()` chooses a good box about to be lifted. `unit.follow` / `p.follow` = first in every queue. When the container is opened, `hub.unpacked` lets the story choose its parcel (route in the town, near the doors, same goods).
- `story/view.js`: waybill, camera (`shot()` per station), picture bubble, "meanwhile" views while it waits (`ELSE`), closing card. Turning the camera by hand holds it for 7 s. Opening a card hides the story, closing it goes on. `xray.js`: outline and ghost cartons, ours lit (the cartons are a drawing, not the real stowage).
- Length: about 6 minutes from the ship to the cage, 2 to 3 for the night, 3 for the morning. A box followed in the afternoon waits in the yard until 07:00.
- Test without a picture: a loop that calls `story.next()` and advances by `story.pace()` (seeds 7, 11, 5 went as far as the van; seed 7 in the page to the closing card).

## Weak points
- X-ray cartons are invented; the hub's parcels and the thing in the X-ray carton need not be the same variant.
- Several items deserve a second look: dungarees, wrist watch, bananas. Retail boxes (`box: true`) were never looked at.
- The bundle carries all models (about 0.9 MB before minifying).

## Mistakes worth remembering
A command over about 130 KB does not start: write big files with the Write tool, one at a time. The box's history goes on after it was emptied: cut it where the parcel begins. Surfaces built from u, v face the wrong way when one direction is reversed: v must run downwards.
