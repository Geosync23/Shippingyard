# Interfaces
The owner of a part writes its section first, before the code, so that others can build against it. Keep it short and correct. Call other parts defensively (`sim.crew?.unlash`), with a plain wait instead when they are missing, so that every part runs alone.

## First agreement (lead). Owners replace these lines by the real thing
- **harbour**: `yield* sim.harbour.arrive(ship, berthId)` brings a ship from the sea to the berth, lines made fast; `yield* sim.harbour.depart(ship)`. `sim.harbour.boats[]`: `{id, kind, x, z, y, ry, px.., v, name}`.
- **terminal**: owns `sim.cranes`, the calls of ships, yard and tractors. For road trucks and the hub's trucks: `sim.terminal.ready(to, n)` gives import units that may leave (`to`: 'road', 'hub', 'rail') and books them; `yield* sim.terminal.serve(v, {drop: unit|null, pick: unit|null})` leads a truck that is past the in-gate through the yard until it is done and stands on a yard road again. For trains: `sim.terminal.toRail(unit)`, `sim.terminal.fromRail(unit)`: tractors carry between the yard and the rail lane; the rail gantry itself belongs to landside.
- **landside**: `sim.gate`, `sim.rail`, `sim.customs`, road trucks and all public traffic.
- **hub**: `yield* sim.hub.takeContainer(v, unit)`: a truck at the hub's entrance (S0) is led to a door, drops trailer and box, and leaves; empty boxes go back with `sim.hub.emptyReady()`. `src/shared/hubplan.js` is the plan of belts, doors, stations; `sim.hub.parcels` the parcels as arrays.
- **crew**: `sim.crew.manned(postId) -> bool`; `yield* sim.crew.unlash(ship, bay)`, `lash(ship, bay)`, `moor(ship)`, `unmoor(ship)`; shifts, breaks, canteen, control room.

## goods (owner: goods)
All plain data, runs in node. Sizes in cm (width, height, depth), weight in kg, prices in crowns, volume in m3.
- `sim.goods.items[]`, `sim.goods.item(id)`, `sim.goods.brands{id}`, `sim.goods.cats{}` (or import `ITEMS, BY_ID, BRANDS, CATS` from `src/goods/catalog.js`).
  item = `{id, name, brand, cat, size:[w,h,d], kg, price, pack:{units, size:[l,w,h] cm, kg}, sold:['grocery'..], home:['kitchen'..], life (days, 0 = keeps), v:[{name, c:['#..','#..']}], hs, look, m:{f:'family',..}}`.
- **`sim.goods.fill(rng, type, {flow, to, from, line, hub})`** -> cargo, cheap (about 10 microseconds). `type` as in `boxes.TYPES`. Put the result into `unit.cargo`:
  `{text:'Teapots and mugs', lines:[{id, v, cartons, units}], kind:'goods'|'bulk'|'odd'|'empty', cartons, units, kg (cargo only), value, hs, shipper, consignee, origin, dest, temp|null, danger|null, docs:[{k, no, text}], odd?:'why it is special'}`. `hub:true` makes contents fit for the parcel hub (cartons and ready parcels, no bulk). `flow:'empty'` returns the empty cargo.
- **`sim.goods.parcel(rng, cargo|null)`** -> contents of one parcel, out of that cargo or (null) from anywhere in the land: `{lines:[{id, v, qty}], size:[l,w,h] cm, kg, look, text, value, marks:['fragile','up','cold','battery','heavy']}`. `look` is an index into `LOOKS`.
- **`src/goods/packaging.js`**: `LOOKS[k] = {id, shape:'box'|'mailer'|'tube'|'flat'|'carton'|'odd', base:'#..', tape:'#..'|null, print:null|{brand, ink, mark}, weight}`; `CLASSES` = size classes S, M, L, XL and mailer with real sizes. `sim.goods.look(k)`.
- `sim.goods.name(line)` -> 'Heron teapot, sea green'; `sim.goods.why(cargo)` -> one sentence for a card.
- Picture: `src/goods/models.js`: `build(id, v, {far, box}) -> {geo, tris, size}` (kit geometry in metres, standing on y = 0, front to +z), `src/goods/unbox.js` and `src/goods/heap.js` when they are in.

## story (owner: goods)
- `sim.story.follow({kind:'box'|'parcel', id})`, `sim.story.stop()`, `sim.story.next()` (pick a good one), `sim.story.now` = `{unit, parcel, item, beats, state}`; `sim.story.timeline(sel)` -> `[{clock, code, text, who, place, done}]` for any box or parcel, also not followed.
- **Priority flag**: a followed unit has `unit.follow = true`, a followed parcel `p.follow = true`. Please let it go first wherever you choose (next lift, next truck, next door, next off the wall, next van); never break physical order.
- **Who**: `boxes.note(u, code, text, who)`: if you know the person (index in `sim.people.P`) add `who` to the entry of the history. Parcels: `p.hist.push({clock, code, text, who})`.
- **From box to parcel**: when the hub makes a parcel out of a container: `p.unit = u.no[0]`, `p.from = u.hist` (keep the reference, so that the journey survives the box) and `core.emit('parcel.born', p)`.

## hubview (`src/view/hub/*`): `E.view.hub`
Draws the parcel hub from `src/shared/hubplan.js` and `sim.hub`. Sets `E.has.hub`. Ground of the site: x 424..706, z -350..-106 (y 0).
- `cut` 0..1 roof off (also written to `U.uCut.value.x`): follows the camera by itself; `force = 0 | 1 | null` overrides it for games, film and ui.
- `pick(ray)`: `{kind: 'parcel', id}` (index in `sim.hub.parcels`), `{kind: 'machine', id, title, text}` (`'sorter'`, `'belt:<id>'`, `'chute:<k>'`, `'door:S12'`, `'tunnel:<k>'`, `'room:<id>'` ..), `{kind: 'building', id: 'hub'}` with the roof on. `pos(sel)` for all of them; `opened(sel, on)` takes the roof off.
- `facts(sel) -> {title, sub, rows: [[label, value]]}` for cards.
- Screens in control room and hall come from `E.ui.screen`. `places` as agreed with ui.

## ui (interface, cards, control room, film, sound)
**What I offer**
- `E.ui.select(sel, {fly, card})`, `E.ui.say(text)`. A `sel` is `{kind, id}`. Kinds with a card: `person` (index), `box` (unit index), `vehicle` (id), `crane` (id), `ship` (slot), `boat` (id), `train` (id), `parcel` (id), `building` (id: `ops, customs, workshop, gate, hub, cruise, lighthouse` or anything with a title), `machine` (id, hub: `sorter`, `belt:3`, `door:S12`..).
- `pick(ray)` of a view part returns such a `sel` plus `d` (distance) and, if you like, `title` and `text` (two plain sentences): enough for a card of things I know nothing about. `pos(sel) -> {x, y, z, w}` puts the marker over it and lets the camera follow.
- Big screens in rooms: `const s = E.ui?.screen(name, w, h)` gives `{canvas, draw()}`; make a `CanvasTexture` of `canvas`, call `draw()` about once a second while the screen is near (returns true when something changed, then set `needsUpdate`). Ask for it lazily in `update()`, never in `create()` (the interface is made after the picture). Names: `yard, berths, cranes, gate, rail, alarms, hub, sorter, vans, kpi`. Any size, 16:9 looks best.
- A view part may offer `places: [{id, name, look: {at:[x,y,z], d, yaw, pitch}}]` for the places menu, and `opened(sel, on)` when a card opens something (doors of a box, roof of the hub).
**What I read** (each part: a function `ui()` returning plain fresh objects, asked at most four times a second; all fields optional, a missing one is simply not shown). Times are `core.clock` minutes.
- `sim.terminal.ui()`: `{calls: [{name, kind, line, berth, slot (or null while at sea), eta, etb, etd, state, dis: [done, total], load: [done, total], cranes: [id]}], tractors: {busy, idle, total}, alarms: [{clock, level: 'info|warn|bad', text, sel}], hours: [{clock, moves, gmph, yard, dwell}]}` (one row per clock hour, the last 24).
- `sim.cranes[]`: besides the motion `state, moves, cycle (last, s), avg, operator (person index), ship (slot), bay, queue: [vehicle id], next: [{unit: i, dir: 'in|out'}]`.
- a unit's `at` in the yard `{k:'yard', block, bay, row, tier}`, on board `{k:'ship', ship: slot, bay, row, tier}`: yard map and bay plan are drawn straight from that. Reefers: `u.temp, u.set, u.plug, u.alarm`. Next step: `u.to` (words) and `u.papers: [{name, ok, text}]`.
- `sim.gate.ui()`: `{lanes: [{id, dir, vehicle, text}], in, out, waiting, turn (min), hours: [{clock, in, out, turn}]}` · `sim.rail.ui()`: `{trains: [{id, name, track, state, eta, etd, wagons: [{i, units: [box index]}], done, total}]}` · `sim.customs.ui()`: `{list: [{unit, why, state, clock}], done, hold}`.
- `sim.hub.ui()`: `{hours: [{clock, in, out}], doors: [{id, side: 'S|N', state, vehicle, done, total, text}], waves: [{name, at, vans, loaded, state}], exceptions: [{clock, text, sel}], staff: [{area, on, need}], sorter: {rate, load (0..1), recirc}, belts: [{id, pts: [[x, z]..], load, state}]}`.
- `sim.crew.ui()`: `{shift, next, on, break, gangs: [{name, n, where, doing}]}` · `sim.harbour.ui()`: `{boats: [{id, name, kind, doing}], tide}` · a vehicle's `driver` is a person index, plus `v.job` in plain words.

## Cranes and boxes, picture side (cranes)
**Measures: `src/shared/cranegeo.js`** (`STS`, `RTG`, `RMG`, `MHC`, `DECK`, `boxH(type)`, `loadAt(crane)`), read by motion and picture. Stack boxes in the yard with `boxH`, ship cells keep their 2.72.
What the picture reads from `sim.cranes[]` (anything missing is guessed kindly; owners of the motion: terminal for sts, rtg, mhc, landside for rmg):
- `id` ('Q1'..'Q5', 'M1', 'R1'..'R12', 'G1', 'G2'), `kind` 'sts'|'rtg'|'rmg'|'mhc', `x` centre along the quay or block, `z` (sts 0; rtg southern wheel line = `block.zs`; rmg 0; mhc `MHC.z`), `ry` only for an rtg that turns its wheels to change the block row (0 otherwise).
- `trolley` WORLD z of the load, `hoist` world height of the top of the hanging box, `boom` 0 lying .. 1 up (sts), `spread` 0 = 20 ft .. 1 = 40 ft, `sway` metres the load is out of plumb in z, `slew` + `radius` (mhc: heading like `ry`, metres from the slewing axis).
- `px, pz, ptrolley, phoist, pboom, psway, pslew, pradius`: the values of the tick before, copied at the start of each tick.
- `flip` 0 flippers up .. 1 down, `locked` 0/1, `load` the unit hanging in it or null, `lid` true while a hatch cover hangs in it (the cover itself is drawn with the ships), `op` id of the operator or null (then the cabin is empty), `state` 'work'|'idle'|'move'|'boom'|'broken'.
- A hanging box: `boxes.lift(u, {k:'crane', c})`, then each tick `boxes.move(u, x, hoist - boxH(u.type), trolley + sway, 0, tilt)`, tilt about `sway * .02` (turning about the box's long axis). The spreader is drawn from the box, so it always fits.
Boxes: `sim.boxes` as it is. Extra fields the picture knows on a unit: `doors` 0 shut .. 1 open (customs, hub; the door end is local -x), `plugged` (reefer: fan and lamp run; default: runs unless cargo is empty), `temp`, `load` 'machine'|'boat'|'coil' on a flat rack.
View: `E.view.boxes.pick/pos`, `E.view.cranes.pick/pos` give `{kind:'box', id: i}` and `{kind:'crane', id}`. `cabinView(id)` from `src/view/cranes.js` -> `{pos, target}` of the operator's eyes (three.js vectors). `boxInside(i)` of `src/view/boxes.js`: matrix of the inside floor of an open box, for goods.

## vehicles (`src/view/vehicles*.js`, `src/view/trains*.js`, numbers in `src/shared/vehicles.js`)
Draws every entry of `sim.traffic.list`, its `trailer`, loose trailers in `sim.traffic.loose` and trains. Containers and parcels are drawn by others at the agreed places. Sizes, inside measures, shelves, wagons, liveries: `src/shared/vehicles.js`. Containers on a chassis: `DECK` of `cranegeo.js` (underside 1.2, **centre `DECK.back` = 5.5 m behind the coupling**). All trailers end 11.9 m behind the coupling (`KINDS.tl`).
**What I read from a vehicle** (only `kind, x, z, ry, px, pz, pry, v, steer, brake, blink` are needed; all the rest is optional, 0..1 unless said otherwise; change it gradually, the picture shows it as it is):
- `model`: a name of `MODELS` when it differs from `kind` (`kind: 'service', model: 'fire'`). `livery`: index in `LIVERIES` (else by id). `no`: fleet number 0..9999 on doors and roof. `shape`: car or cab shape (else by id). `y`: height of the floor it stands on (forklift in the hub: 1.2).
- `driver`: person index or true = somebody in the seat; -1 or false = empty seat, lights off; undefined counts as driven.
- `open` rear doors (van, lorry), `side` sliding door of a van, `tail` tail lift 0 up .. 1 on the ground, `hazard`, `beacon` (undefined = on for yard machines while driven), `siren` (blue lights), `fifth` lifting fifth wheel of tractor and jockey.
- `h`: metres. Reach stacker and empty handler: height of the underside of the spreader above the ground (= top of the box it holds; box bottom = h - boxH). Forklift and picker: height of the forks. `out`: metres from v.x, z forward to the centre line of the held box; the box lies ACROSS. Reach: 1.6 to 6, undefined = 2. Empty handler: always 1.4. The held box is at `x + cos(ry) * out, z - sin(ry) * out`, turned `ry + PI / 2`.
- `pallet`: 0 none, 1..4 = a loaded pallet on the forks (look), `up`: boom of the bucket truck, `sweep`: brushes turn.
**Trailers** `v.trailer` and `sim.traffic.loose[]`: `{x, z, ry, px, pz, pry, type: 'bomb'|'chassis'|'semi'|'curtain'|'reefer', livery, no, open (rear doors, leaves fold round to the sides), legs (landing legs, 1 = down; undefined = down when loose)}`. Default type: tractor bomb, truck chassis, jockey semi. Unhitching: move the object from `v.trailer` to `loose`, set `v.trailer = null`.
**Trains** `sim.rail.trains[]`: `{id, name, cars: [{kind: 'loco'|'shunter'|'flat'|'well'|'tail', x, z, ry, px, pz, pry, no}], v, lights}`; x, z is the middle of the car, +x its front, lengths in `CARS`. A container stands with its underside at `RAILTOP + CARS[kind].deck` (flat: `DECK.wagon`), in the middle of the car.
**What I offer**: `E.view.vehicles.pick/pos` (`{kind: 'vehicle', id}`, `{kind: 'trailer', id}`), `E.view.trains` (`{kind: 'train', id}`); roofs of vans and trailers in the hub's yards vanish with the roof of the hub (`U.uCut.x > .5`). `vehicleModel(kind, look) -> {group, set(state), size, eye: {driver, passenger}}` from `src/view/vehicles.js` for games, film and town.
