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
- **From the hub** (`supply.hubTrip`, `hub/yard.lane`, `hub/work.shoppick`): an order becomes pallet lists; pickers fill pallets from the racks (what is not there counts as coming out of a container opened that day), a forklift loads the lorry at doors S19, S21, S23, it drives to the dock. Fresh goods (`item.local` and fresh departments) come with a second lorry from the motorway.
- **By van** (books, pharmacy, post, electronics): up to 14 parcels a day, packed at the hub, brought by the courier, `trade.receive`.
- **Bread and cakes**: baked from flour in the stock, put out in small amounts (`full`), leftovers given away after closing (`leftover`).
- **Counters** of small shops are served only while somebody is there (`desk`). `craft` = the special table (wrapping, prescriptions, paint, repairs), `errands` = counter work without goods.
- **Furniture** too big to carry waits in `trade.later` and comes home the next morning (`home.parcel`). Parcels with a card wait in `trade.waiting[home]` at the post office.
- **Troubles**: broken fridge (`breakdown`), something falls (`spots`), complaint (`angry`).
- **Residents** fill the posts; whoever is missing 15 minutes after the start is replaced by a stand-in.

## Numbers (measured)
About 540 customers a day in the grocery (residents and visitors), 5,600 pieces, 230 kinds ordered in the morning, 7 to 11 pallets. Other shops 25 to 230 customers. Cost about .05 ms a tick for all ten without streets.

## Mistakes worth remembering
- Something handed over in a variable that another generator picks up later is missing from the count for that moment: the seller puts it into the bag himself.
- A method and a job with the same name (`canteen` in the hub) replace each other silently.
- Shelf caps are those of a real shop: judge fill by cartons missing, not by percent, or nothing is ever filled.

## Weak points, next steps
1. Goods not in the hub's racks are created at the picking place, not carried out of a visible container. Containers ordered for what is short would close the circle.
2. Furniture is delivered without a lorry in sight. The upper floor of the furniture house is empty.
3. The grocery's office upstairs is not used. No theft, no weekly offers, no stocktaking.
4. Shop jobs are ready for games (`biz.jobs`), none is written yet.
