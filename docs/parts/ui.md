# The interface from the inside
Files: `index.html`, `src/main.js`, `src/ui/*`, `src/sound.js`, tests `tools/uitest.cjs`, `tools/menutest.cjs`. For somebody who has never seen the code.

**Look**: white enamel sign plates with a dark rim, blue-black ink, one accent (signal yellow), Overpass. International signal flags stand for places and pages. Ships, boxes and parcels wear their own colour with stencilled lettering (`stencil()`). Main menu: *choosing* on painted containers, *reading* on a waybill (green head for the hub), the name hangs in a spreader. Nothing under 13 px, no glass.

## Who does what
| File | What |
|---|---|
| `main.js` | opens the engine, hoists L I N N E T while loading, opens the menu (not with `?test=1` unless `&menu=1`) |
| `dom.js` | `live(fn)`: section that rewrites itself when its HTML changed, never while a finger is down (the tap would be lost); `pic(draw)`: sharp canvas; `data-sel="box:12"` on any element leads to that thing |
| `shell.js` | `UI` = `E.ui`: clock, speeds, news, dock, panels, sheet, marker, follow, standing inside (`stepIn`), `center()` shifts the camera beside panels |
| `menu.js`, `menu.css` | the FRAME of the main menu. Knows nothing about ports |
| `guide.js` | the CONTENT of the menu: `PLACE` = name, live facts, choices, tutorial `how`, `moments`, camera shots. A cafe would bring its own object and call `new Menu(ui, CAFE)` |
| `pictos.js`, `flags.js` | pictograms of the menu, bar code; signal flags and line icons |
| `cards.js` | one function per kind of thing in `K`; `any()` shows `facts(sel)` or `title, text` of a view for all others |
| `place.js` | **every place is a hub**: the five doors (watch, inside, people, links, play) for port, hub, shops, homes from a plain description; needs, diary and things of residents |
| `places.js` | viewpoints, `cabin()`, `bridge()` |
| `control.js`, `pages/*` | control room; `ctl.data('gate')` = `sim.gate.ui()`, at most four times a second |
| `draw.js`, `bayplan.js`, `charts.js`, `record.js` | yard, berth and hub maps; ship sections; charts; a recorder for what parts do not remember |
| `wall.js`, `screens.js` | `E.ui.screen(name, w, h)` for the big screens in rooms |
| `film.js` | director (`shots()` with scores) and time-lapse of a ship |
| `booth.js` | portraits: renders one small object into a canvas (`shoot()` also works for goods) |

## How to add
- **A choice in the menu**: entry in `PLACE.choices`: `{go: page}` or `{act: name}` (then a branch in `Menu.act`), `pic`, `color`, `name`, `line`, `need(ui)` = when it is shown.
- **A tutorial page**: entry in `PLACE.how`: `t, p, s: [[pictogram, text]]`, `shot(ui)`, `fields(ui)` = up to three true figures of this moment (empty ones vanish), `hub: true` = green head and roof off, `bars: true` = clock and speeds stay visible.
- **A moment**: entry in `PLACE.moments`: `m` (minute of the day), or `until(ui)`, or neither (now); `shot(ui)`; `need(ui)`. Up to 45 minutes ahead the clock is wound on in view; further away the page opens again at that hour (handed over in `window.name`, read in `main.js`).
- **A camera shot**: `{at, d, yaw, pitch}`; `track() -> [x, y, z]` stays with something that moves; `sel` gets the marker.
- **A card**: a function in `K` of `cards.js` returning `{title(), sub(), parts: [live(..)], acts(), gone(), close()}`, colour or flag. New kinds need a distance in `goTo()` and a marker height in `frame()` (both shell.js).
- **A place** (new business, ship, school): an entry in `BOOK` of `place.js`: `{name, sub, color, ink, sentence(), look, enter(), leave(), watch: [{name, line, go()}], inside() -> html, people() -> [{name, sub, sel | go}], links() -> [{text, sub, sel | go}], play: game => true}`. A door with nothing behind it is not shown. Businesses that follow docs/TOWN.md section 3 need no entry of their own. Open it with `ui.openPlace('shop', 'grocery', 'inside')` or a selection `{kind: 'shop' | 'home', id}`.
- **A control page**: object `{id, name, flag, make(ui, C) -> [elements with update()]}` in `pages/`, add it to `pages/index.js`; a tile for it in `overview` (port.js, `T(..)` and `FL`).
- **Games**: docs/GAMES.md; the pages `play`, `mood`, `game` of `menu.js` build themselves from `src/play/reg.js`.

## Waits for others
- **Story** and **unboxing** run (docs/parts/goods.md): `ui.story`, `ui.unbox`; cards have "Follow its story", "Unpack one", "Open it".
- **Hub**: page `pages/hub.js`, parcel card and tutorial pages 3 and 4 open with real data (belts, doors, waves, one parcel card seen, by day only). Not checked: the bar "Loaded" of the waves stays empty for waves that are gone, contents and address of parcels, tapping doors, the night.

## Open points, in order
1. Hub page and parcel card in the busy hours (night, 05:00 to 08:00).
2. "A ship on the move" now uses `sim.harbour.moving()`; it is offered whenever something big is under way.
3. Hour charts are empty in the first hour after opening: parts could start with yesterday's figures.
4. `crane.queue` and `next` were still empty: the crane card and the vessel page show them when they come.
5. Lapping water in `sound.js` runs on its own rhythm; take strength from `src/shared/waves.js`.
6. The wall screens (`wall.js`) have not been looked at in their rooms. Film: only a few shots were seen; check all for cameras inside things.
7. Cost of maps, portraits and cards on a phone.

## Tested, not tested
Real taps by `uitest.cjs` (panels, words, overlaps) and the way of a player with winding and reopening by `menutest.cjs`, in software rendering. Sound starts without errors; nobody has heard it. Never on a real phone; whether reopening works inside the frame of a published page is unknown (fallback: it opens the normal menu).

## Mistakes made
main.js imported files that did not exist and stopped everybody's build: write first, import last. A panel opened by a tap must fill itself although the finger counts as down. Contact sheets of old pictures look like new ones: delete them before a run.

## Town talk (`src/ui/talk.js`)
A board with the stories of Main Street (folk: `sim.town.folk.days.stories`), button "Town" in the dock. Letters show the last step and how much is new since the last look (`read`: steps seen by thread, only for this visit); a tap opens the thread with its people as buttons, "What everybody waits for" and "Follow this story". Followed threads are kept in local storage (`pl.talk`, folk's `pack()`), handed back 1.5 s after loading (`resume()`), and send a line to the news. Selections: `talk:<id>`, `resident:<k>`, `lot:<id>`. Test: `tools/talktest.cjs`.

## Cards of the town
Shelf (`slot`), machine, till or furniture (`fixture`, words in `src/ui/fixtures.js`), resident (at home, visiting or outside; the floor is opened first). "See its journey" and "Follow something from the shelf" open goods' story of one thing. Tests with real taps: `tools/cardtest.cjs`, `tools/journeytest.cjs`.

**Every business is a place.** `shell.js` puts each entry of `town.biz` into Places (`biz:<id>`). The card (`place.js`, `shop`) has a way up for `shopFloors`, a street view from the side the house faces, the homes of its people, and, when it is closed, who works there and what they do now. Play shows games with `place: '<shop id>'` (`'home'` for homes) in their `game({...})`; the page of such a game opens the shop behind it (`Menu.house`). A parked car says whose it is; a tap on the ground names street, green or yard (`areaName`).

**First look into a business** (by shopview): `firstLook(ui, b, at)` in place.js picks the floor and the corner with the most people (back rooms do not count); `BEST` is where to look when nobody is there. Used by the card's `look`, `enter` and "Look inside".

## Every business and home from the inside (26 December)
- `src/ui/bizpage.js`: the door "Inside". `bizPage(ui, b)` = figures, floor plan, one picture of its own (`OWN[id]`: tables and card, programme and seats, waiting room, beds and fever curves, loans by due day, machines, files, drums, ovens, parcels to fetch), tills, shelves by department, the day (`dayStrip`: customers by the hour, plan, who works when), what runs low, what happened. Data: `b.ui()` (`lists.plan`, `rota`, `links` from trade) and plain fields. A new business works without a line here; its own picture is one function in `OWN`.
- `src/ui/plan.js`: `planMap(o)`, the live floor plan (rooms, shelves by how full, machines that run, tables, seats, everybody as a dot, floors as buttons, the street always at the bottom). A tap leads to the person or the thing. Homes use the same (`homeMap`).
- `src/ui/moments.js`: hours at which a business or a home is at its best (`m`, optional floor and spot). They stand behind Watch; those with `main: true` also in the menu under Watch the port. The camera looks for the people itself (`firstLook` in place.js).
- `src/ui/pages/town.js`: control room pages Main Street (street from above, what comes next, all businesses, couriers, customers by the hour) and Homes (every window a home, lit when somebody is in).
- Film goes to town as well: `Film.street()`; shots with `inside` open a floor behind the curtain and wait until it is furnished.
- News says where it comes from when it is not the port ("Main Street:", "Parcel hub:"); town news without a thing of its own leads to Town talk.
- Tests: `tools/doorstest.cjs` (five doors of all businesses with real taps, `long=1` = whole page in one picture).

- **Sound in town** (`src/sound_town.js`): an opened house plays what goes on in it (voices by the number of guests, pans, drums, projector, pages, keys, thumps in the gym, till beeps, the bell over a small door), the pavement steps, sparrows, the clock of the post office on the hour and whoever plays on the green. The street outside is turned down while a house is open; parked cars are silent. `tools/soundlevel.cjs` measures how loud every place is (quay about -19 dB, street -21, inside about -28): it finds silence and noise, nobody has listened.

## New houses (block D)
What the interface needs for a new business, all in `src/ui`: a picture of its own in `OWN` (`bizpage.js`; without one the general page with plan, day, shelves and rota still works), a line per kind of thing (`fixtures.js`; `'hair:dryer'` when a word means something else in one house), moments (`moments.js`; they show only when the house is open). Done: hairdresser, school (open), pub (waits for READY_D, tried with `EARLY=d2`). Fire station: only the words for its things. Florist and vet: nothing yet.
The map on the page Main Street cuts itself into strips between houses; a house away from the street gets its own strip with its name.
`uitest` reports `cannot tap #film .end`: that is the tool waiting for the button to stand still on a slow machine. A direct tap ends the film (tried 26 December).

**The port's houses are places too** (`src/ui/portparts.js`, kind `part`): quay, yard, reefers, gate, rail, customs, workshop, ops. One description each from `ctl.data(...)` and the crew (jobs in `JOBS`). `ui.go` of such a place opens the card.

**Following a person** (`shell.js`): `fold()` makes the card a strip (`ui.slim`; a `sub()` may show what somebody does), `indoors()` opens the house on their floor and closes it again, `aside()` turns the view when a house stands in between. **Taps**: `near()` in engine.js looks up to 18 px round about the finger when it meets nothing; a tap on land from more than 260 m flies there.

## Afternoon of 26 December
Pictures of their own (`OWN`) for hairdresser, school, pub, fire station, vet, florist and hotel; the hotel's has not been seen in the page. A game can belong to two houses (`also: ['homewares']` beside `place`). Play has a list "By house"; "Pick one for me" offers a short game of this hour for the first four (list EASY in `menu.js`).
Following: `E.posOf` takes people from the simulation, not from the crowd. The crowd only knows whom it draws, so whoever was in a closed house was looked for at the middle of the port.
The pause button acts on pointerdown: while another finger holds something the browser sends no click.
