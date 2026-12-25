# Trade: the ten businesses (trade, formerly hubsim)
`sim.town.trade`, `sim.town.biz[id]`. Contract: docs/TOWN.md 2 and 3, exact fields: docs/INTERFACES.md "town, trade".

## Files
| File | What |
|---|---|
| `src/shared/town/shops/kit.js` | `Plan` with `room, wall, door, thing, shelf`; `gondola`. Doors come from `fronts.js` |
| `src/shared/town/shops/<id>.js` | one plan each; `node src/shared/town/shops/ascii.mjs <id>` prints it |
| `src/sim/town/trade/lots.js` | lots, the balance (`made - gone = there`), history |
| `.../planogram.js` | which item stands in which slot (by `item.dept`), how many fit (`goods/rack.js`) |
| `.../shop.js` | one business: stock, orders, staff tasks, tills, customers, opening hours, `ui()` |
| `.../rules.js` | what is special about each: range, posts with hours, tasks of each post, order times, visitors |
| `.../supply.js` | order -> pallets out of the hub's racks -> lorry -> dock |
| `.../visitors.js` | customers from other streets, stand-ins for missing staff |
| `tools/tradetest.mjs` | `[hours] [minute] [seed] [shop shown]`, `WITH=hub,road,gate,town` |

## How it works
- **Goods** are only moved as `{lot, n}` between lists: `slot.list`, `biz.back`, `prop.load`, `customer.bag`, `customer.belt`, lorry. Every list belongs to a holder registered with `lots.holder`. Take out and put in within one step, never across a `yield`.
- **Staff**: one generator per person (`work`), tries the tasks of the post in order (`rules.does`), each does one piece and returns true or false. A slot, pallet or oven is claimed with `res` before the first yield.
- **Seen or not**: people walk only on the floor that is open in the picture (`town.look`). Otherwise the walk is a waiting time of the same length and nobody is drawn. All decisions are the same.
- **Orders**: aim = shelf full plus part of a carton.
- **Residents** fill the posts; whoever is missing 15 minutes after the start is replaced by a stand-in.
