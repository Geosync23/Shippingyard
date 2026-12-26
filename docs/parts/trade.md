# Trade: the ten businesses (trade, formerly hubsim)
`sim.town.trade`, `sim.town.biz[id]`. Contract: docs/TOWN.md 2 and 3, exact fields: docs/INTERFACES.md "town, trade".

## Files
| File | What |
|---|---|
| `src/shared/town/shops/kit.js` | `Plan` with `room, wall, door, thing, shelf`; `gondola`. Doors come from `fronts.js` |
| `src/shared/town/shops/grocery.js`, `main.js` | the plans: the grocery, and the nine smaller ones (`Small` in kit.js: own frame, u from the west wall, v from the street); `node src/shared/town/shops/ascii.mjs <id>` prints it |
| `src/sim/town/trade/lots.js` | lots, the balance (`made - gone = there`), history |
| `.../planogram.js` | which item stands in which slot (by `item.dept`), how many fit (`goods/rack.js`) |
| `.../shop.js` | one business: stock, orders, staff tasks, tills, customers, opening hours, `ui()` |
| `.../rules.js` | what is special about each: range, posts with hours, tasks of each post, order times, visitors |
| `.../supply.js` | order -> pallets out of the hub's racks -> lorry -> dock |
| `.../visitors.js` | customers from other streets, stand-ins for missing staff |
| `tools/tradetest.mjs` | `[hours] [minute] [seed] [shop shown]`, `WITH=hub,road,gate,town`, `ALL=1` details of every shop. Counts everything each hour |
| `tools/tradejobs.mjs` | takes over every kind of shop job, does it, delays it, gives up |

## How it works
- **Goods** are only moved as `{lot, n}` between lists: `slot.list`, `biz.back`, `prop.load`, `customer.bag`, `customer.belt`, lorry. Every list belongs to a holder registered with `lots.holder`. Take out and put in within one step, never across a `yield`.
- **Staff**: one generator per person (`work`), tries the tasks of the post in order (`rules.does`), each does one piece and returns true or false. A slot, pallet or oven is claimed with `res` before the first yield.
- **Seen or not**: people walk only on the floor that is open in the picture (`town.look`). Otherwise the walk is a waiting time of the same length and nobody is drawn. All decisions are the same.
- **Orders**: aim = shelf full plus part of a carton; what keeps less than a week aims lower, or half of it ends in the bin.
- **From the hub** (`supply.hubTrip`, `hub/yard.lane`, `hub/work.shoppick`): an order becomes pallet lists; pickers fill pallets from the racks (what is not there waits for a container), a forklift loads the lorry at doors S19, S21, S23, it drives to the dock. Fresh goods (`item.local` and fresh departments) come with a second lorry from the motorway.
- **Out of the port** (`hub/stock.js`): the hub learns what the town takes (`learn`), lists what is short (`wants`), the terminal's arriving hub containers are filled with it (`goods.fill({want})`, `stock.sent`), stripped and put into the racks (`opened`). At the start every kind the town sells has one pallet in the racks. Nothing is made at the picking place.
- **By van** (books, pharmacy, post, electronics): up to 14 parcels a day, packed at the hub, brought by the courier, `trade.receive`.
- **Bread and cakes**: baked from flour in the stock, put out in small amounts (`full`), leftovers given away after closing (`leftover`).
- **Counters** of small shops are served only while somebody is there (`desk`). `craft` = the special table (wrapping, prescriptions, paint, repairs), `errands` = counter work without goods.
- **Furniture** too big to carry comes to the shop by lorry, waits in `trade.later` and goes home on the shop's own van (`supply.ownVan`, `round`). Upstairs bedrooms are set up; the grocery's office upstairs is in use. Levels: `plan.levels`, things with `lv: 1`, grids `t:n5:1`, `t:s4:m`.
- **Guests** (`visitors.js`): a controller aims at the numbers in `rules.guests` [quiet, rush] with the curves of the hour (`aim`, `lack`, `call`); it counts who is inside and on the way. Shops and pavement are already peopled when the page opens (`street`). Up to three visitors each with a dog or a child (roads moves both).
- **Homes** are furnished with lots little by little (`warmHomes`).
- **Money**: `town.money` (folk) gets `sale` when somebody has paid and `goods` at a delivery; a shop below zero orders only its best-selling 70 % of kinds. Parcels with a card wait in `trade.waiting[home]` at the post office.
- **Troubles**: broken fridge (`breakdown`), something falls (`spots`), complaint (`angry`).
- **Residents** fill the posts; whoever is missing 15 minutes after the start is replaced by a stand-in.

## Numbers (measured)
About 540 customers a day in the grocery (residents and visitors), 5,600 pieces, 230 kinds ordered in the morning, 7 to 11 pallets. Other shops 25 to 230 customers. Cost about .05 ms a tick for all ten without streets.

## Mistakes worth remembering
- Something handed over in a variable that another generator picks up later is missing from the count for that moment: the seller puts it into the bag himself.
- A method and a job with the same name (`canteen` in the hub) replace each other silently.
- Shelf caps are those of a real shop: judge fill by cartons missing, not by percent, or nothing is ever filled.

## Newer parts
- `hands.js`: the bar (`biz.bar.q`, drinks in `src/shared/town/drinks.js`), quality of bread (`lot.q`), a cage at night, rolls by bicycle (a baker, between seven and eight, about nine homes), `fame` .6 to 1.4 (moves the number of guests, forgets 15 % a day).
- `manage.js`: `run` = {aim, price for four groups, offer}, `tune`, `help`, `focus` (till, fill, rest), `tired`, half price, neighbours' table, dealer, parties, offer of the week (Monday, on the shelf heads), shoplifting (`shop.mercy`, three kind ways out), stocktaking on Sunday evening, `books()`.
- Quick goods are ordered by what was sold (`sku.avg`). Weekdays differ (`WEEKDAY`).

## Weak points, next steps
1. The picture does not show the price of the offer by itself (`biz.price(lot)`, `biz.run.offer`).
2. A shop's own manager never changes prices.

## Large things and shelves
`fits()` in planogram.js: a thing stands only where it fits (1.1 wide and high, 1.2 deep, sides may change places). Large pieces have a place on the floor (`big()` in shops/main.js, kind `stage`).

## Mistakes worth remembering, second part
- The average number of people at the tills says nothing: when tills work faster, more guests come. Measure the waiting time (`day.ws / day.wn`).
- A made thing (bread) on a shelf without `bread: true` is never refilled. The flag now follows from the goods.
- Quick goods were ordered by what was sold last: sold out means it would have been more, and Saturday is not Sunday. `sku.avg` is counted for an ordinary weekday, 1.3 times when the shelf was empty at closing.

## Block C: seven houses on the same core
| House | File | What it does |
|---|---|---|
| The Slow Gull | `diner.js`, menu in `src/shared/town/menu.js` | parties (`groups`), bookings, `meals` with their way slip, stove, pass, table, sink; the menu is what the larder allows (`can`, `make`); shopping at the market by hand; hatch for fried fish |
| Lantern Picture House | `cinema.js`, films in `films.js` | `shows()` runs the day, `goer`, seats (`sold`), popcorn, tins by parcel (`filmreel`), the film may break (`snap`) |
| Quay Clinic, Linnet Library, The Second Half, Ledger and Pine | `place.js` | `visit(p, o)` of each; clinic: worst first, prescription = `res.next` to the pharmacy; library: `loans` (visitors' lots stay in it, residents carry theirs); gym: `gearL`, `course`; office: `files` go from desk to desk, some come from the port's news |
| Needle and Tide | the normal `shop.js` | `tryOn` in the fitting rooms |

`READY_C` in townplan_c.js says which are open. Hooks a house may have: `begin()` (runs its own guests, no trips from shop to shop), `call()` (what a visitor wants), `extra()` (a task of its own from the start), `line()` (for the test), `ui()`.
Tests: `node tools/housetest.mjs hours minute seed` (all seven, `WITH=all`, `LOOK=n11:2`), `ID=clinic node tools/dinertest.mjs ..` (one, with its log), `node tools/shopgrid.mjs clinic` (what cannot be reached).
Mistakes: a floor of a shop and a floor of the house had the same grid name, and a resident on the stairs wiped it (`grid.shop` now protects it). `run`, `party`, `office` are methods of every shop: do not use them as fields. A business with the id `office` took the pensions of the town: the outside account is called `townhall`.

## Next steps
1. Pictures of the offer and its price (shopview knows).
2. The manager's `week` (seven days) has only been run up to three days.
3. No sound of its own for steam, oven and belt. A person has not played yet, only the autopilot, with real touches of the browser too.

## The day so far, today's plan, ties (`trade/sofar.js`)
The page opens at any minute. `before()` runs once after `stock()`: customers by the hour, takings, pieces, seen, lent, plates and so on for the hours the shop has been open, from `SOFAR` (one real day measured per shop, a little different every time). Goods for it are made and booked as sold in the same breath, the money comes from `visitors`: both checks stay at zero. The people of the film that is running are left out, they really sit there. When the rules of a shop change much, measure again (24 h from 5:30) and renew the row.
`ui().lists` of every business also has `plan` (`agenda()`), `rota` and `links` (`ties()`: only ties that exist in the simulation, and residents who paid here, counted in `known()` by `money.sale`). `trade.soldBy(item)` = the shop that sells such a thing. Look at all of them without a page: `node tools/sofar.mjs 1000`.


- Reach check of the laundry mended (machines one pays at have no seat); the insurers' towers hold exactly the open files.

## Split Ends, the hairdresser (d1, plan and pictures by shopview, waiting for whoever runs it)
Everything is there except the business: `src/shared/town/shops/hair.js`, inside `src/view/town/shops/hair.js`, outside `src/view/town/blockd.js`. Try it with `EARLY=d1 node tools/build.mjs --out=dist-you` or `EARLY=d1 node --import ./tools/blockc.mjs <test>` (opens the house and the streets of block D without changing a file). Joined with `READY_D = ['d1']`. Without a class of its own it opens as an ordinary shop with one shelf of `bath`.

**What the plan offers.** Every seat: `{id, x, z, ry, seat, pose, from: {x, z}, thing}`.
| Field | What |
|---|---|
| `chairs` 3 | in front of the mirrors. `by` = where the hairdresser stands, `side` = trolley with scissors, `sweep` = from where the hair is swept. The third is a small tug (`child: true`, higher seat) |
| `basins` 2 | leaning back; `by` = who washes |
| `dryers` 3 | hoods; `by` = who looks under them |
| `waiting` 4 | sofa and two chairs at the old magazines |
| `tills`, posts `desk`, `chair1`, `chair2` | three at work: two cut, one at the desk, basins and broom |
| `colour`, `kettle`, `broom`, `cat` (three places), `wigs`, `mirror` | places for small doings |

**What the picture reads**, all optional; without it the room lives by itself:
`biz.chairs[i]` {p, by, k: 'cut' / 'colour' / 'child' / 'wedding', hair: '#colour'} · `biz.floorHair[i]` 0 to 1 (grows with every cut, the broom takes it back to 0) · `biz.dryers[i]` {p} · `biz.heard` [text, ..] (the last one stands on the board) · `biz.cat` 0 hood, 1 basket, 2 till.
People alone are enough for most of it: seats that turn once more when left, hoods that come down, bubbles over a basin in use, heads in the window that turn towards whoever is near.

**How I imagine the day** (09:00 to 18:30)
- *Cut*: waits with a magazine, basin 6 minutes, chair 25, pays, looks into the mirror once more, hair on the floor, broom.
- *Colour*: chair 20 (bowl from `colour`), hood 35 with a magazine, basin, chair 15. Two of these at once make the afternoon long; the cat moves to the hood.
- *A child's first cut*: the tug, a sweet from the shelf, a parent standing by, somebody holds the lock of hair. Few minutes, loud. It could go into the child's diary.
- *A wedding*: booked days before, four people from ten o'clock, all chairs, nobody else gets a place, half of the street knows by noon. Ties in with whoever moves in together (folk).
- *Regulars*: every five to eight weeks, always the same chair, "same as always". A resident's look could really change (length, colour) when folk allows it.
- *Gossip*: each chair hears something true out of `town` (who bought a bed, who argues, who won at darts), changes a small thing and passes it on: into `biz.heard`, into Town talk with "Heard at Split Ends", and to the next in the chair. After three chairs it is quite different. That is the trade here; money is made on the side.
- *Goods*: shampoo and towels from the hub by van; one shelf and the round table sell.
- *A job for players*: a cut by feeling: the customer says what they want in their own words, the mirror shows what comes of it.

## Bell School (d6, plan and pictures by shopview, waiting for whoever runs it)
Plan: `src/shared/town/shops/school.js`; inside `src/view/town/shops/school.js`; outside, tower and yard in `src/view/town/blockd.js`, bell and swing in `joys_d.js`. `EARLY=d1,d6` opens it. The house is x 276 to 306, z -418 to -400, front to the south; the yard lies east of it (306 to 325), its gate at (325, -410) towards Schoolhouse Lane. The old house in `view/world/north.js` goes when `READY_D` has d6. The foot portal `bell` (streetplan.js) lies in front of the door.

| Field | What |
|---|---|
| `classes` 3 | `little` (16 tiny chairs at round tables, `circle` 8 on the carpet), `middle` (18, desks for two), `big` (18, upstairs). Each: `teacher`, `helper`, `board`, `seats`, `door`, `lv` |
| `lab` 12, `labteacher`, `labboard` | stools at three benches, upstairs |
| `music` {piano, seats 10}, `turn` {mats 10, bench}, `library.seats` 6 | upstairs |
| `attic.rope` | where one stands to ring the bell |
| `lunch` {seats 36, queue 8, serve}, `hatch` | posts `cook`; the hatch opens between kitchen and lunch room |
| `staff` {seats 6, desk}, `books`, `sick` {bed, by}, `wash` 3, `hooks` 48, `gloves` | |
| `yard` | world coordinates, grid `town`: `hop` 9, `climb` 4, `swings` 2, `slide`, `bench` 2, `garden` 3, `bikes` 8, `line` 16 in front of the door, `ball`, `gate`, `tree` |

What the picture reads, all optional: `biz.lessons[i]` {title, line, sub} (order of `classes`, then the lab as 3) · `biz.bell` = core time of the last ring (11 s: the bell in the tower swings, the rope moves; without it at 07:55, 09:40, 10:00, 11:55, 12:40, 15:20) · `biz.gloves` · `biz.books` (up to 170 lie on the mountain) · `biz.menu` {title, line, sub} or a list.
How I imagine the day: line up on the coloured dots, bell, boots under the hooks, three lessons with a break in the yard, lunch in two sittings through the hatch, the little ones go home first. One child a week in the sick bay with nothing that a teddy cannot fix. The middle ones move the red pins on the map: it shows the ships that are really there. Every lost glove hangs on the line in the hall.
All clocks of the school are two minutes fast, inside and on the tower.

## Engine 7 (d4, plan and pictures by facades)
Plan: `src/shared/town/shops/fire.js` (every list explained at its top); inside `src/view/town/shops/fire.js`; outside, tower and yard in `src/view/town/blockd.js`, gates, nose of the engine and weather cat in `joys_d.js`. `EARLY=d4` opens it. x 372 to 396, z -500 to -480, front to the north; yard behind it to z -462.

| Field | What |
|---|---|
| `engine` {ride 4, polish 6, panel, back} | it stands in the east bay, nose to the street; `biz.out` hides it |
| `gates` 2, by `id` | 0 the engine's (x 382.05), 1 the other (x 376.15); leaves swing over the pavement |
| `turnout` 6, `pole` {top, foot}, `bell` | `biz.boots[i] === false` = boots, jacket and helmet are being worn |
| `drill` 6, `hose` {wash, tower, roll}, `bench` | west bay, trough, tower, workshop |
| `watch` {desk, visit, map}, `waiting` 2, `thanks` | radio, town map, wall of thanks |
| `seats` 10, `cook` {stove, island, sink, fridge}, `club` 3, `checkers` 2, `bunks` 6 (lie), `gym` 3, `chief` {desk, visit}, `lookout` | upstairs (`lv` 1) |
| `dog` 5 | where she lies: basket, in front of the engine, under the desk, the forbidden sofa, by the stove |
| `yard`, `sun` 2 | practice house, target and nozzle, tomatoes, grill, bench; `sun` = bench at the street front |

What the picture reads, all optional: `gates` [0..1, 0..1], `out`, `boots` [6], `alarm` {t, what, where}, `dogAt`, `hoses` 0..1, `thanks` [texts], `order` {title, line, sub} (board in the bay), `pot` {title, line} (kitchen), `call` {x, z} (lamp on the town map).

How I imagine the day (and the night)
- *Quiet*, most of it: six people, one always at the radio. Polish the engine until somebody sees their face in it. Hoses: washed in the trough, pulled up in the tower, dry after some hours, rolled. Drill at ten in the yard, with the painted fire. Soup at half past twelve at the long table, everybody sits; whoever cooked does not wash up (board on the landing).
- *Visitors*: a school class (the pedal engine, a badge each), somebody with a cake, somebody whose cat has done it again.
- *Alarm*: spoons stay where they are. Pole, boots, jackets, gate, lamp, out: two minutes from the bell to the street. The table waits with ten plates on it, the pot simmers. The dog runs to the gate and lies down in the empty bay.
- *Out there*: a cat on a roof, burnt toast, a door that fell shut, a cellar full of water, now and then something real. An hour later they are back: hoses wet, engine dirty, soup still warm, one more line on the wall of thanks and in Town talk.
- *Night*: five sleep under six quilts, one listens to the harbour choir on the radio. The scarf grows by a hand's breadth.

## Split Ends (`salon.js`) and Bell School (`school.js`), block D
**Split Ends**: `visit(p, {r, k: 'cut'|'trim'|'colour'|'child'|'wedding', dye, style})` -> `{done, k, style, colour, word, lovely, paid}`. The guest follows `q.stage` (wait, on, hood, rinse, done) and sits where `q.at` says; a hairdresser takes the next guest (`nextOne`: finished hoods first, then appointments, then who came first). A place belongs to a guest while `place.res` is set. The new head is written into `people.A.hair[i]` (`packHair`: cut in bits 24 to 26, colour below, valid with bit 27), drawn by `lookOf`; residents keep it in `r.hair`. Gossip: `talk()` uses the ties of folk, true things only; what is told again grows (`GROW`), event `town.gossip`. Weddings on some Fridays and Saturdays take the whole shop from ten to noon.
**Bell School**: `attend(p, {r, now, club})` keeps a child from the gate to the gate. `DAY` = the phases, `room(c, n)` = which class is where in which lesson (never two in one room), `spotOf` = whose chair. Teachers take their own class, the head or the helper step in when one is missing. Thursday of every other week a class walks to the port and back. The caretaker rings the bell at eight and at half past three by hand. Rain: breaks inside. `club` until 17:30.
**Tests**: `EARLY=d1,d6 node --import ./tools/blockc.mjs tools/salontest.mjs | tools/schooltest.mjs [hours] [minute] [seed]`, `WITH=all` with port and hub.
**A trap**: a task of the staff that returns true without having taken time makes `work()` go round for ever. There is a guard now (half a second), but a task should say false when there is nothing left to do.

## The Loose Halyard (d2, plan and pictures by shopview, waiting for whoever runs it)
Low, loud and warm, open 16:00 to 23:30. Plan: `src/shared/town/shops/pub.js` (head of the file lists every field). Try it before it is joined: `EARLY=d2` in front of the build or of `node --import ./tools/blockc.mjs`.
**Staff 5**: two behind the bar (`posts` bar1, bar2; `bar.by` has three places), one in the kitchen (`kitchen` oven, prep, hatch, wash), one who fetches glasses and brings pies (`tables[].serve`), one who looks after cellar, fire and stage (`cellar`, `fire.tend`, `stage.step`).
**Places**: 6 stools, 9 tables (long one for crews with 6, snug for 2, `own` belongs to Oskarina and stays free when she is away, `domino` for 4), 2 chairs by the fire, 6 places to stand, 4 to order.
**The day**
| Time | What happens |
|---|---|
| 14:30 | the van brings barrels and pie filling (goods door, x 377.8); barrels go through the trap door (`state.pub.cellar` 1 = leaves up) |
| 15:30 | fire is lit (`fire` 0 to 1), first pies in, chairs down |
| 16:00 | open. Oskarina first. The domino four at five; they do not speak |
| 16:15, 23:00 | dock crews after their shift: six at the long table, one round each |
| 18:00 to 21:00 | pies; `pies` counts down. Couples in the snug, neighbours from the flats above in slippers |
| evenings | Tuesday quiz at eight (`quiz` {on, round, n, q, lead}), Wednesday dominoes, Thursday open stage from 19:30 (`act` {name, song, p}, `curtain` 0 to 1; everybody gets clapped for; whoever plays hits the wrong key once), Friday sailors from the ships that lie at the quay (they buy one postcard for the beam), Saturday singing, Sunday leftover pies |
| 23:00 | last orders (`last` true; the board says so). 23:10 again, really this time |
| 23:30 | shut. Glasses, floor, fire low (`fire` .25), the dog goes round once |
**What the picture reads from `state.pub`** (all optional, without them the room lives by itself): `fire, curtain, act, quiz, darts {hits [[y, z] metres from the middle] up to 3, a, b}, dominoes 0..28, juke {on}, taps [5 numbers], cellar, last, tonight (words)`, and `bell` true while it rings. Nobody may ring it: who does pays for everybody.
**It asks for itself**: glasses on tables stand where somebody sits; darts fly while somebody is at `darts.throw`; the bell trembles when somebody stands below it.

## The Loose Halyard (`pub.js`) and Engine 7 (`station.js`), how they run
**Pub**: `visit(p, {r, k, G, rounds})` -> `{drinks, pie, won, sang, met: [k], late}`. One orders at the bar (`askQ`, `pull`), pays at once (`money.sale`), drinks (`sip`), and begins again; between two glasses darts, juke box (`play`). `bunch(n, {names, role, k, crew})` brings people who belong together; `day2()` is the evening by weekday (quiz `quiz()`, stage `stage(all)`, regulars, dock crews, sailors, last orders). Every glass and pie is real stock (`pour`, `pie`). Whoever is called to the stage while drinking waits in `sip` (`m.sing`). Stock lasts for about 550 glasses.
**Engine 7**: twelve people in two shifts (posts beyond 1440 = a night shift; `V.rota` knows them). `duty(s)` = what is due, else what is there; every wait goes through `hold()`, which lets go when the bell rings. `turnout(c)` is the whole alarm, `c` in the shape of `pickCall()` for games and stories: `{what, find, thanks, x, z, ry, name, home, door, inside, hose}`. Out of the gate after 10 to 25 s, back after four to six minutes of motion. Events `town.alarm`, `town.siren {v, on}`. Jobs `fire.drive`, `fire.scene`, `fire.hose`, `fire.cook`. The gates are `biz.gates[2]` (`biz.open` is the yes/no of every business). Residents whose house it was write it into the diary.
**Tests**: `ID=pub EARLY=d2 node --import ./tools/blockc.mjs tools/salontest.mjs hours minute seed` (minute + 1440 per day: quiz on day 1, stage day 3, sailors day 4, singing day 5) · `EARLY=d4 .. tools/alarmtest.mjs calls minute seed` · `tools/stafftest.mjs` = is everybody at work when the page opens.


## Paws and Claws (d5, plan, pictures and simulation by facades)
**Files**: plan `src/shared/town/shops/vet.js`, inside `src/view/town/shops/vet.js`, outside `d5` in `src/view/town/blockd.js`, moving scenes in `joys_d.js`, simulation `trade/vet.js` (class `Vet` on `Place`), residents in `habits.js` (`*vet`), rules `vet` in `rules.js`. Test: `EARLY=d5 [WITH=all] node --import ./tools/blockc.mjs tools/vettest.mjs [hours] [minute] [seed]`.
**Animals** `biz.animals` = `{id, kind 'dog'|'cat'|'hen'|'tortoise'|'hedgehog'|'rabbit'|'budgie'|'hamster', name, col, size, kg, mood 'calm'|'fear'|'fury'|'sleep'|'slow', x, y, z, ry, at 'bag'|'wait'|'scale'|'table'|'op'|'cage'|'bath'|'run', pose, dog, cone 0..3, cage, who, home, op {what, done, t}, fetch}`. `lay(a, place, at, height, pose)` puts one somewhere, `heel(a, p)` gives it back to its human, `bed(a)` puts it into a free cage. **Dogs are the dogs of the town** (`town.dogs`): while they are here `d.tied` holds them in place (also on a table, with `d.y`), so `view/dogs.js` draws them; everybody else is drawn by the view of the shop. `d.cone` is drawn on the street as well.
**A visit** `visit(p, {r, animal: {kind, name, dog, home}, ill, appt})` -> `{seen, stay, animal, cone, rx, found, paid}`: scale, waiting room (cats on the high places behind the screen), table, counter. `{fetch: a}` takes one home that stayed. Without an animal it is the ordinary visit of a shop (the shelves sell pet food).
**Work**: `examine` (the vet: worst first, appointments before others; jab, claws, bath, picture), `assist` (the nurse holds whoever does not want to), `operate` (when nobody waits, or at half past ten and half past two), `rounds` (food, later an airing in one of the runs), `watch` (one person at night; carries a hedgehog that is well to the hole in the hedge). What was swallowed goes on `biz.pics` (the wall of pictures) and into the jar. Medicine comes from the cupboard (`needs()`), ordered at 16:45, brought by the van.
**Who comes**: appointments (`diary`), walk-ins, now and then Henrietta, the hen of Three Loaves, a hedgehog somebody found; residents with a dog or a cat about once a month (`H.vetAt`), `H.ward = {a, due}` while the animal is there: the next morning somebody goes to fetch it. The names of the cats are those of the stories (`stories.cat(H)`).
**The parrot** `biz.parrot {text, t}` repeats what was said in the room (`hear`), event `town.parrot`. `biz.crawl` = how far the tortoise of the house has come.
**A trap**: `Shop` already has methods called `place`, `follow`, `treat`, `help`: a class on top of it that uses the same word for something else breaks the shop without an error message.

## Say It Twice, the florist (`florist.js`, d3; plan, business and pictures by shopview)
An ordinary shop (buckets, shelves, till, orders of seeds and pots by parcel) on `Place`. Flowers are real goods: `stage(lot)` 0 fresh, 1 tired (45 % of its days), 2 half price (75 %), 3 compost; `flowers` = how many of each; `bin` writes them off as `compost`.
- **`grower()`**: every morning at 7:16 somebody from Glasshouse Lane comes in a car, carries the crates in (four kinds each) and drives home. What is missing is worked out by `shortage()` (`part` = fresh or dry).
- **Bouquets**: `visit(p, {ask: 'sorry'|'love'|'birthday'|'well'|'thanks'|'table'|'quiet', r})`. The guest writes a card, waits, pays; `bind(s)` fetches bunches out of the buckets (`parts`, a holder of its own) and works at the long table (`table.step` 0 to 1). Job `florist.bind` {biz, person, q, name, stems}.
- **Telephone** (`phone()`): residents who really have a quarrel, and people far away. **Bicycle** (`ride`, job `florist.ride`): up to four doors a round, `give(q)` hands over as `home.parcel` with a card. It moves the tie of the two; a quarrel ends with the second bouquet (`tie.said`). Event `town.flowers` {to, from, k, card}.
- **`weddings()`**: Friday or Saturday, nine bouquets by eleven, bound since seven, fetched by a best man in a car (`wed` {name, at, n, done}, `done` = what stands in the cold).
- Small: `flies` (the plant that eats, `snap`), `bees` (by day, when dry), `compost` 0 to 1, `cactusDays`, `cards` (the last 14 people really wrote).
**Its bicycle** is a real one with a place of its own beside the door (`wheel`, `park`); the crate is drawn on it wherever it goes (`joys_d.js`).
**Measured** (`ID=florist EARLY=d3 node --import ./tools/blockc.mjs tools/salontest.mjs 60 4745 5`, and 26 h with port and hub): 60 to 74 customers, 1,550 to 1,840 crowns, 36 to 41 bouquets, 16 to 21 of them by bicycle a day; goods and money add up to nothing missing.
**Lost ways, people who stand**: `node tools/lostways.mjs hours minute seed` (`WITH=all`) prints every walk without a way and everybody who stands on the pavement for more than ten minutes. Found with it: the yards of the new houses had no way out; two people beside a parked car tried to walk round each other for ever (`people.round`, now they squeeze past after three tries: `p.slip`).

## The Late Arrival, the hotel (`hotel.js`, d7; plan, business and pictures by shopview)
Eight rooms, open day and night, on `Place`. Nothing is sold over the counter. **One stay is one task** (`stay(s, {at})`): `cast()` picks a kind (`GUESTS`: sailor from a ship that is really in port, somebody from the cruise ship, relative of a real resident, traveller in buttons, a pair, somebody who is not from the hotel guide), arrives by `roads.arrive`, stands at the desk (`desk1`, `turn`), gets a key (job `hotel.checkin`), goes up, spends the evening (The Loose Halyard and back, the parlour, or the own chair), sleeps under the blanket (`A.sit` = 150 + height of the bed), washes, has breakfast, pays, leaves. A guest who rings and finds nobody takes the key alone after 240 s.
- `rooms[i]` {no, name, lv, state 'free' | 'taken' | 'dirty', stay, lamp}. Free again only when the chambermaid has made the bed (`makeup`, job `hotel.makeup`; sheets from the linen room; now and then she finds something: `found`, `luggage` + 1).
- `lift` {mood, from, to, t, at, busy}: comes with the chance .35 + mood / 2 for each try, three tries, else the stairs; every ride costs mood, the landlady talks to it (`persuade`, job `hotel.lift`). `move(p, to)` is the only way between floors that uses it; every other walk takes the stairs by itself.
- Breakfast 6:40 to 10:25: `eat` sits down, `cookb` fills `tray`, `serveb` brings it (job `hotel.serve`), `clearb` clears (`tables[i].dirty`).
- Night porter 21:50 to 6:50 (posts beyond 1440): `doze` in the porter's chair, `round` polishes the shoes in front of the taken rooms and stops at the door without a number. `nine` = when steps were last heard behind it, event `hotel.nine`.
- `begin()`: at night the beds are full, in the morning people get up, in the forenoon beds are unmade.
**Measured** (`ID=hotel WITH=all node --import ./tools/blockc.mjs tools/salontest.mjs 26 420 23`): 5 to 8 guests a night, 350 to 500 crowns a day, nobody lost, no error.
