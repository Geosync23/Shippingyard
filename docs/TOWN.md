# The first street: contract
Two blocks of Main Street, directly north of the hub: 20 buildings, 123 homes, 10 businesses, about 200 residents. **Everything is real and can be watched**: goods come from the port and the hub, stand on shelves, are bought, carried home, used up. Plan: `src/shared/townplan.js` (lead). Why and where to: CITY.md. Every place is a hub of its own, scaled to what it is.

**The bar**: these two blocks are as finely made as the port, inside and out. The streets round about stay background. The grocery is the showpiece: as interesting to watch as the yard.

## Who
| Helper | Owns | Builds |
|---|---|---|
| lead | `src/shared/townplan.js`, this document | plan, contract, looking at everything |
| folk (crew) | `src/sim/town/{index,folk,needs,days}.js` | residents: households, needs, days, jobs, money, shopping lists, living in their homes |
| trade (hubsim) | `src/sim/town/trade/*`, `src/shared/town/shops/*` plans with shopview | the business core; grocery first, then the others: stock, orders, deliveries, shelves, tills, staff tasks |
| roads (landside) | `src/sim/town/roads.js`, road part of `layout.js`, `src/sim/town/courier.js` | streets and junctions, parking, vans that stop at doors, couriers who carry parcels up, pallet lorry at the docks, residents' cars, crossings |
| facades (hubview) | `src/view/town/{index,streets,facades,*}.js` | the outside in high quality, street furniture, trees, the green, opening buildings floor by floor, light by day and night |
| shopview (harbour) | `src/view/town/shops/*` | insides of the grocery and the other businesses |
| homes (portside) | `src/shared/town/homes.js`, `src/view/town/homes/*` | plans and furnishing of all 123 homes, halls, stairs, lifts |
| goods | `src/goods/*`, `src/story/*` | goods on shelves, in baskets, fridges and rooms; many more groceries; unboxing at home; the story to its real end |
| ui | `src/ui/*`, `src/play/*` | cards and the place frame, play kit, hub jobs |
| games (terminal) | `src/play/port/*` | the port's jobs |

First hour as always: write your section of INTERFACES.md, a simple version of everything registered, then depth. Tell each other in two sentences (addresses: scratchpad/team.txt). Everything heavy goes through `tools/slot.sh`.

## 1. Plans (shared, plain data, same result every time)
- **Home**: `homePlan(id)` -> `{rooms, walls, doors, windows, things}` in world coordinates (x, z; heights above the floor `floorY(b, f)`).
  `rooms [{id, kind: 'hall'|'living'|'kitchen'|'bedroom'|'bath'|'study', x0, z0, x1, z1}]`, `doors [{x, z, ry, a, b}]` (the flat's front door joins `'stair'`).
  `things [{id, k: 'sofa', room, x, z, ry, y, w, d, h, use: [{x, z, ry, pose, need, seat}], hold: n}]`: `use` = where a person stands or sits and what it is good for; `hold` = how many goods it can carry (fridge, cupboard, shelf, wall hook, table).
  Common parts of a building: `commonPlan(bId)` with stairs, landings, lift, letter boxes, laundry, roof garden.
- **Shop**: `src/shared/town/shops/<id>.js` -> the same shape, plus `shelves [{id, k: 'gondola'|'produce'|'fridge'|'freezer'|'deli'|'fish'|'end'|'stand'|'rack'|'table'|'counter', x, y, z, ry, w, d, h, dept, slots: [{x, y, z (local), w, d, h}]}]`, `tills`, `dock`, `stock` (places of the back room), `posts` (where staff stand).
- **Walking**: trade and homes make the grids from these plans: one grid per floor, id `t:<building>:<floor>`, cell .5; street grid `town` (cell 1) by roads. Doors and stairs as in `nav.js`. Shop doors join `town` at the pavement.

## 2. Goods are lots
A **lot** = goods of one kind that came together: `{id, item, v, from}`; `from` = `{unit, parcel, pallet, clock}` where known, so that a jar on a kitchen shelf can still tell its ship. Whoever moves goods moves `{lot, n}`; nothing is created or destroyed except at the port's and hub's portals, by production (bakery: flour into loaves, logged) and by use (eaten, worn out, binned). `sim.town.trade.count(item)` must always add up: a test like the port's counts everything.
`sim.town.lots`, `lot(id)`, `make(item, v, from)`, `history(lot)` (trade).

## 3. Businesses: `sim.town.biz[id]` (one contract for all, also for every later one)
```
{ id, name, plan, open, staff: [{p, post, task}], shelves: [{...plan, slots: [{lot, n, cap, face}]}], back: [{lot, n, place}], orders: [{id, item, n, state, eta, by}],
  till: {queue, takings, tickets}, needs: shortage list, log, day: {customers, takings, waste, hours[]}, ui(): {sentence, figures, lists}, jobs: [kinds for core.job] }
```
The chain, all visible: shelf low -> order -> hub picks it from the racks or the port's boxes -> **pallet lorry** (grocery, furniture, large orders) or **van** (parcels) -> loading bay or front door -> back room -> trolley or cage -> unpacked onto the shelf, empty cartons into the baler -> customer's basket or trolley -> till -> bag -> home. Boxes are opened where one sees it. The hub already packs pallets for three shops; they now drive to Main Street.
Business hours, opening and closing rituals, cleaning, delivery times, fresh goods that age (marked down, given away, binned), a rush, a complaint, a broken fridge.
Watching any of them must be a joy for ten minutes. Kiosk-size businesses are small but complete.

## 4. Residents: `sim.town.folk`
`list [{i (person index or -1 when asleep behind a closed door), name, age, home, household, job: {biz|'school'|'port'|'hub'|'away', hours}, purse, needs: {food, rest, wash, fun, company, order}, doing, next, diary, likes, wears}]`. Needs 0..1 fall by the clock and are really satisfied: cooking takes things out of the fridge, a shower takes time in the bath, a book comes from the shelf. Plans of the day come from job, needs, opening hours and lists; people change their mind.
Homes: `sim.town.home[id] = {people, store: {fridge, pantry, bath, ..: [{lot, n}]}, placed: [{lot, thing, spot}], post: [parcels waiting], bills}`. `placed` = what stands or hangs there because somebody bought it. About 200 residents to begin with; the rest of the town comes in as visitors through the streets.
Those who work away leave through the real portals (bus, car, on foot) and come back.
Cards show needs as small bars, diary, purse, and things they own with their story.

## 5. Deliveries (roads)
Routes 0 to 2 of the address book become the real doors: homes and shops of `townplan.js`; the van stops, the courier finds the door, rings, hands over, or leaves a card and the parcel goes to the post office. Lorries dock on Dray Lane. `yield* sim.town.courier.deliver(p)`; events `home.parcel {home, parcel}`, `shop.pallet {biz, gear}`, `shop.parcel {biz, parcel}`.

## 6. Picture: `E.view.town`
`open(bId, floor|null)`, `shown {b, f}`, `pick`, `pos`, `facts`, `places`. Closed: finished fronts, real shop windows with a believable shallow inside, lit windows of homes where somebody is up. Open: everything above the chosen floor is taken off, that floor is built from its plan and the state, at most three buildings kept. A floor must open in under .3 s on this machine (spread over frames).
Shopview and homes export `make(E, plan, state) -> {group, update(dt, near), dispose()}`; facades calls them. Goods on shelves and in rooms: goods offers `shelfGoods(shelf)`, `thingGoods(place)` as instanced heaps with near and far versions.
Budget near Main Street with one building open: 900,000 triangles and 260 calls for everything in view; from the port the street is a far version of at most 80,000. Simulation: .35 ms a tick for the whole town on a quiet machine.

## 7. Time table
1. Hour 1: plans, roads, first residents walking, grocery shell and one order from hub to shelf, fronts in simple form. 2. Then: one resident buys one thing, carries it home, uses it: the whole chain once. 3. Then all businesses, all homes. 4. Whole days with everything counted. 5. Beauty, close up. 6. The first town jobs (courier, grocery clerk, shelf filler, barista).

## 8. Block C (from 26 December, 07:30)
Seven more buildings east of Ropewalk, up to the new Mill Lane (x 697.5): a restaurant, a tailor and clothes shop, an office house with four floors and a post room, a clinic, a picture house, a gym, a library; 27 more homes, about 50 more residents. Plan: `src/shared/townplan_c.js`, kept apart until it stands.
Order: 1. facades: streets as picture, seven fronts and yards, the arch moved, blending. 2. roads: streets into the network, walking grid, parking, deliveries. 3. The lead joins the plans; homes, folk and the address book take the new homes; trade and shopview make the businesses one by one, restaurant and picture house first. Everything in the quality and with the contracts of blocks A and B. They bring what the first ten lack: evenings (dinner, a film), health, work at desks, borrowed things.

**What stands there now (facades), for roads and everybody who walks:**
- Carriageways, pavements, crossings, bays and stops are drawn from `streetplan.js`; benches, trees and things on the pavement from `streetplan_c.js` as well (`BENCH_C`, `TREES_C`, `OUTSIDE_C`: solid for walkers once they are joined to the lists of roads). The door places are in `DOORS`.
- Sailmakers' Arch: front at x 705.5, passage along z -521, out of sight from x 712 (`FOOT.arch`).
- The Slow Gull: open porch at the corner, x 609 to 613.6, z -524 to -520, walkable, with a painted door in its east wall. Four tables stand at x 616.9 to 625.5, z -519.1; two masts for the strings of lamps at (618.2, -518) and (627, -518). A strip for lorries is free in the yard at x 627.8. Fish is handed out through the window in the west wall, on the pavement of Ropewalk at z -527.4.
- Lantern Picture House: four double doors, ticket booth at (625, -500.5), radius .9; ropes at x 621.9 and 628.1, z -501.5 to -503.3. The canopy hangs 3.7 m above the pavement and reaches to z -503.3: nothing taller may stop on the pavement there.
- Ledger house: one revolving door, 3 m wide, at (659, -520). It turns when somebody is within 2.4 m.
- Linnet Library: seats of stone on both sides of a level way in, x 670.4 to 675.3 and 678.7 to 683.6, z -500 to -498; the two linnets at x 669.5 and 684.5.
- North of Orchard Lane: plots at x 606 to 637 (gate at x 617), pond at x 638 to 692 (gate at x 653.5). No door, no work there yet.

## 9. Growing one place at a time
**Only when nothing else is open**: review points, unfinished games and faults always come first. Then the town grows by one business or one house at a time, and each is complete before the next begins: outside, inside, people, goods, day, figures, stories, cards, one job if it suits, tested for 24 h with everything, seen by day and night on a phone's format, within the budget (1.2 million triangles, 300 calls, 25 ms a step; the whole simulation at most about 1 ms a tick on a quiet machine).

Room: the west side of Harbour Road opposite Main Street (flat ground, x 330 to 398, z -580 to -480) as block D; the meadow east of Mill Lane; upper floors and yards of what stands.

Order (what the town lacks most, and what makes new ties between people):
1. **Hairdresser** (small: gossip as a trade; feeds Town talk) · 2. **School** with a yard (the children leave town every morning; now they stay) · 3. **Fire station** (rare, but everybody looks) · 4. **Pub with a small stage** · 5. **Florist** (weddings, funerals, apologies) · 6. **Vet** (dogs, hens, Mops) · 7. **Bicycle and repair shop** · 8. **Small hotel** (sailors, cruise guests, somebody without luggage) · 9. **Church hall** (choir, chess, flea market) · 10. further apartment houses, two at a time, with the people the new places need.
Block D is drawn: `src/shared/townplan_d.js` (streets west of Harbour Road, six houses; `OPEN_D` for the streets, `READY_D` for finished houses). The streets are in use since 26 December, with six fenced plots where builders really work (docs/parts/roads.md, "Building sites"). First roads made the streets, then house by house in the order above; what is not ready is not there yet: a fenced plot with a sign says what is coming, builders and a crane at work are welcome.
Done by 26 December: 1 to 4 (hairdresser, school, fire station, pub); florist and vet are built and being joined. Next: the small hotel, The Late Arrival (d7), opposite the west end of Main Street so that it closes the view.
Each new place starts as a plan file like `townplan_c.js`, behind a switch, and is joined when it runs.

## If it gets too much
Fallback, agreed: the town becomes a page of its own. Port and hub are then replaced there by a small calculation with the real figures (what arrives when), and the ride in the van hides the change. To keep that door open: town code never reaches into port or hub internals, only through `courier`, `shop.pallet`, the portals and the lots' `from`.
