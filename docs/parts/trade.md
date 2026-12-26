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

## Paused here (26 December, second time): next steps in this order
Done since the first pause: `week:day` played to the end by the autopilot (2 stars, .74), `queue:milk` too (2 stars, .80). New: a shop's own manager looks at every group each morning and moves price and quantity a little (`think()` in manage.js, 4 per cent a day at most, not when the player's ways are kept). It has run for one day only (seed 3), nothing wrong seen.
1. Real touches: `tools/play/touch.cjs eggs:small 412x915 ...` stopped with "Cannot read properties of undefined (reading 'split')"; cause not looked for yet. The bridge is `touched()` in `stage.js`. Then `oldest:dates`, `dawn:two`, `queue:first`, `week:day`.
2. Every town game with skill=.4 and quit=30, upright and sideways (`tools/play.cjs`), many in one page load with `tools/playmany.cjs`.
3. `think()` over four days and a Sunday (stocktaking), all shops.
4. 48 hours with port, hub and town, two seeds, one after the other: `WITH=weather,harbour,crew,terminal,gate,customs,rail,road,hub,story,promenade,town tools/slot.sh node tools/tradetest.mjs 48 420 301` (then `48 900 302`). The runs before the first pause were stopped, there is no result for this code.
5. Manager: `three` and `week` with `tools/play/weektest.mjs`; the marks in `rate()` come from two seeds and two days.
6. Pictures of the offer and its price (shopview knows).
