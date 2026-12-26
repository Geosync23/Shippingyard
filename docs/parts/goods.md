# Goods, unboxing and the story of the package, from the inside
Files `src/goods/*`, `src/story/*`. Contract: INTERFACES.md, "goods" and "story". The interface has its own page: `ui.md`.

## The catalogue (plain data, runs in node)
- `list1.js` .. `list4.js`: one line per item, format at the top of list1. `catalog.js` turns lines into objects, works out packed size and carton, `COL` = colour names, `nameOf`, `many` ("Padlocks"). 624 items (`list5.js` = what a street eats and runs out of), 21 categories, 41 makers (`brands.js`), 16 one-of-a-kind items; `places.js` ports, buyers, names.
- `packaging.js`: 39 looks; the index is a parcel's `look`.
- `index.js`: `fill()` contents and papers of a container, `parcel()`, `reason()`, `why()`. Mean parcel from the mail about .025 m3, from containers about .034; a quarter are mailers.

## Goods in the street
- `daily()` in `catalog.js` gives every item `dept, how, eat, use, uses, life, open, keep, at, local, made` (meaning: INTERFACES). Older lines get theirs from the table `OLD`.
- `rack.js` (node) is the only place that knows how many fit and where each stands; trade counts with it, `shelf.js` draws with it. Pieces leave in a fixed order, so the same number always looks the same.
- `lod.js` makes small versions (levels 0 to 3), `shelf.js` joins them: one buffer for each shelf, a part of it for each slot. Counts of indices must be multiples of three, or everything behind turns into splinters. Models are made one by one within `st.ms` a frame.
- `m_fresh.js`: fruit, bread, cakes, cheese, meat, fish, flowers, small packs.
- `athome.js`: the box on a resident's table. `story/lot.js`: a jar from shelf to kitchen, and back to its ship.

## The models (three.js, only loaded when something is looked at)
- `mk.js` tools: work in **centimetres** on y = 0, front to +z. `Kit`: `B` box (y = its foot), `L` lathe, `cyl`, `S` soft body, `T` limb, `Y` rod, `E` outline, `R` ring, `puff` bag, `lab` lettering (flat, round a cylinder `r`, or on any surface `f(u, v)`), `C(i)` colour i of the variant, `F(i)` cloth.
- One function per family (`m.f` in the lists): `m_home` homes, `m_table` food, kitchen, bathroom, `m_tech` machines, tools, office, books, art, `m_play` garden, toys, `m_wear` clothes, pets, `m_sound` sport, music, odd. `prints.js` framed pictures, dials, book covers; `art.js` makers' marks, labels, the canvas atlas `Art`.
- `models.js`: `build`, `mesh(id, v, {art, detail, far, box})`, `paint` / `icon` (draws a model into a 2D canvas without WebGL: card pictures, retail boxes). 200 to 7,500 triangles, mean about 2,000. **Simple version** for shelves and heaps: `far: true` melts the real model down to about 300 triangles (`want` = how many); lettering stays. Thin things (bicycle, fan) get holes: from a distance only.
- Look at them: `tools/slot.sh node tools/goodssheet.cjs out.png "kitchen,teapot:*" '{"cols":9,"w":200}'` (category, item:variant, item:*, `none` = without a model). It prints what is far from its size in the list; many differ on purpose (open lids, things beside it).

## The real cargo (`stow.js`, runs in node)
`stow(cargo, type)` puts every carton of every line in its place, from the nose to the doors, always the same for the same cargo; `ours(cargo, type, item)` is the carton of our thing. X-ray and opened containers both draw this, nothing else. Bulk goods have pieces with a weight (`PIECE`). If it is tight the cartons are pressed together a little (worst case a fifth, rare); none is left out.
The followed thing is one item in one colour from ship to unpacking: `sim.story.wish(unit)` tells the hub, which packs it as every 24th parcel of that container (yard.js, `unpack`), for a route with a same-day round.
`opened.js`: the container with its doors open: `ui.unbox({doors: true, unit, line, close})`.

## Unboxing (`unbox.js`)
`ui.unbox({parcel | unit, item, close})`. Uses the port's renderer; the port is not drawn meanwhile (`E.noDraw`). Kinds: box (tape, flaps, paper), bag (strip), crate (sides fall outwards). Table up to 72 cm, floor above. Everything is a function of `t` in `frame()`, so "Again" is `t = 0`.

## The story
- `story/sim.js` (node): what is followed (`now`), stations (`WAYS`), `where()` reads the station off the real place, `facts()` the sentences, `pace()` the speed of time, `next()` chooses a good box about to be lifted. `unit.follow` / `p.follow` = first in every queue. When the container is opened, `hub.unpacked` lets the story choose its parcel (route in the town, near the doors, same goods).
- `story/view.js`: waybill, camera (`shot()` per station), picture bubble, "meanwhile" views while it waits (`ELSE`), closing card. Turning the camera by hand holds it for 7 s. Opening a card hides the story, closing it goes on. `xray.js`: outline and ghost cartons, ours lit (the cartons are a drawing, not the real stowage).
- Length: started at 09:20, six and a half to seven and a half minutes to the kitchen table (seeds 3, 7, 11; at most 60 times real time). While a parcel is followed, somebody of that home stays in (`H.expects`). When nobody is in all the same, it waits at the post office and it takes longer (seen once). A thing from a shelf: one to three minutes. A slow phone needs longer, because the engine limits the simulation to 14 ms a frame.
- The end: with the courier up the stairs, the box is opened, the thing has a place. For other routes 'away' begins among the houses and the camera goes with the van to the tunnel.
- Test without a picture: a loop that calls `story.next()` and advances by `story.pace()` (seeds 3, 5, 7, 11 went as far as the van; in the page, upright and sideways, to the closing card).

## Weak points
- A container shows its cartons (often a thousand), but the hub makes at most 340 parcels out of it.
- The bundle carries all models (about 0.9 MB before minifying).

## Mistakes worth remembering
A command over about 130 KB does not start: write big files with the Write tool, one at a time. The box's history goes on after it was emptied: cut it where the parcel begins. Surfaces built from u, v face the wrong way when one direction is reversed: v must run downwards.

## Packages with a history (`story/histories.js`)
- 24 small histories. `S.next()` chooses one, puts one more carton with that thing into the cargo of a box that is still closed, and picks a resident it fits (`fit`: likes of folk, or a child in the home) who is at home in the evening. `N.tale = {h, r, port, item}`.
- `S.wish` then gives one address and `one: true`: the hub packs exactly one such parcel (`yard.js`, k == 251, near the doors). `parcel.mine` = who opens it, `parcel.after` = what they do then (`days.js`, `openBox`).
- Told at sea (a), in the yard (b), in the van and on the round (c), at the opening (note), at home (end). The text must not contradict the simulation, and residents are never he or she.
- `S.next(like, id)` begins a certain one.

## Nobody waits seven hours (`hub/yard.js`, `hub/work.js`)
- The van of a street is out from the morning on. A followed parcel (`N.along`, set by the view in `enter`; games do not set it) therefore goes with one of the ten vans that collect from shops: these come back, are emptied and go out again. `yard.star()` = the parcel, `early()` calls the first of them home a little sooner, its driver looks for the parcel (`work.along`), puts it into the van, and `byTheWay()` drives by way of Main Street with an ordinary courier round of one parcel. 08:20 to 18:10; at other times the old way.
- `van(p)` in `story/sim.js` is the van a parcel really lies in, not the one of its route.
- **Go on to the next hand**: offered whenever `pace()` is 50 or more for over a second. `flyOn()` lets time run as fast as the machine can (`E.simMs` 34 ms a frame instead of 14) until `S.hand(N)` changes; meanwhile a wider view and numbers of this minute (`S.meanwhile`). Nothing is left out.

## What businesses order for themselves (`story/orders.js`, `goods/list7.js`, `m_work.js`)
- 23 things that no shop sells (`sold=none`, `for=` the business), 13 orders with their texts. About every third story of `S.next()` is one of these, if the business is open when it will arrive (`suitsNow`). `N.tale = {h, biz, r, port, item}`, way `work`.
- The courier hands it in (`shop.parcel`), it waits in `biz.ownQ`; somebody of the staff (`who`) opens it in the ordinary loop of `Shop.work` (`unpack`): box, slip, the thing set down where `put` says. It then stands in `biz.inUse` (at most six) and is drawn by `athome.js`. When everybody has gone home, the story ends truthfully and the parcel is opened in the morning.
- Also without anybody following: every other container opened at the hub brings one (`byTheWay`).

## A jar from the shelf ends in use
- `H.tryOut = {r, lot}`: whoever bought the followed thing opens it the same day (`days.js`, `tryOut`): takes it out, cooks with it if it is that kind, eats. Fresh things come by road (`trade.byLand`), so their journey has no ship; the story prefers things that came by sea.

## Afterwards
- The last card: Open it, Stay with .. (follows the person), Next one, Journey.
- `tools/storywalk.cjs` walks the whole way with real touches, one picture for each station. `sim.story.only = id` asks for a certain history or order.

## The camera sees it (`story/clear.js`)
- `Sight.look(target, wish, o)` tests the line from the thing to the camera against shapes the simulation knows: containers (also on ships), ships, houses, the hub, shelves of the open shop, the parked van. If something is in the way it takes the nearest free direction, or comes nearer. 0.7 ms, three times a second.
- Also: beams and legs of the quay cranes, maples of Main Street, the solar roof over the vans. Not known to it: yard cranes, lamp posts, people, belts and chutes. Over belts the camera therefore looks down steeply. In a home it stands on the room's side of the thing (`roomYaw`).
- A long way (over 110 m) is a cut, never a flight. While it waits one looks in on the person it is for (`visit`), if they are at home.
- To check it: pictures at every change of station and every 12 s, not only at chosen moments.

## Seen and measured last
- Followed to the closing card in pictures: seeds 3, 5, 7, 12, 14, 21, 23, 28, 33, 35 from 07:00 to 17:00, about half upright, half sideways. In node also 31 to 37 from 03:00 to 21:00: 289 to 477 s of real time.
- The evening round waits until 18:30 for a followed parcel (`V.waits`). Later ones go with the morning round.
- From a shelf: 45 to 75 s. The end comes 45 minutes after it was put away, or earlier when somebody uses it.

## Still weak
- Crane legs and lamp posts may cross the picture for a moment. In the entrance of Linnet Court the canopy can hide the courier.
- What goes into a pantry or cupboard is behind a door: the bubble marks it, the thing itself is not seen.
- Season's goods stand in homewares, books, hardware and on three shelf ends of the market (`SEASON` in planogram.js).
- A game that begins with `S.next(like)` gets no history; `S.next(null, id)` begins a certain one.

## Things of the season (`list6.js`)
- Autumn and the first of midwinter, and things nobody needs. `say=` = a word about an ordinary thing, told on the way.

## Work in small portions (written by shopview while goods paused)
- `Stock.update(dt, eye)` never makes a whole model or picture at once. `go(key, start)` keeps **one** unfinished job (`st.job`), a generator: `making()` in lod.js (model of level 1 or 2) or `painting()` in models.js (front for the painted level). It is continued until `st.end` (`ms` after the start of the frame).
- `warm()` of a rack asks for everything its next level needs. Until all is there, a new rack shows its simplest form, every other rack stays as it is, also when its goods have changed.
- Things in hands (`Loose`) begin as what exists already and get the fine form later.
- `melt()` finds the finest grid by halving; fronts are painted from the model with half the detail. `piece()` and `paint()` still work at once, for whoever needs that.
- Measured in node on a machine three times overloaded, grocery: longest frame from 160 ms down to about 25 to 50 (`scratchpad/stk.mjs`, not in the repository).
- `mass()`: from far above all racks in their simplest form (`lv` -1) are copied into one mesh, one drawing call for a whole shop. A change there waits up to a second; a rack that comes near leaves at once. `r.massed` = its own mesh is hidden.
- `rows()` in rack.js may turn a thing by 90 degrees when it only fits that way (by trade).
- Things longer than 60 cm keep 2,400 triangles in the finest shelf form (`large` in `making()`), so that chairs keep their legs.
- The joint mesh of all far shelves (`mass`) waits for a picture with time to spare. A shelf that comes near folds up its triangles in it; before, everything was copied anew each time.
- Whole fish are one body in three strips of colour (belly, bright line, back), no longer two bodies pushed into each other, whose edge was ragged.
