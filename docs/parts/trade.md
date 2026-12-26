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


- Reported 26 December: the reach check (tools for shop plans) stops with an error in the laundry; the insurers' file towers always hold eight folders more than there are open files.
