# The town: proposal
Status: **T1 is being built since 25 December, 19:30 UTC**: two blocks of Main Street, contract in docs/TOWN.md. The rest is the way ahead.

## What it is for
The port and the hub end at a road to the north. The town is where the story of the package ends: van, doorstep or loading bay, box cut open, object on the shelf, wall or table. Later it becomes a complete simulated town: every building, floor and room enterable, somebody living behind every door.

## The guiding idea: every business is a hub of its own
Click any business and it opens as a complete little world, in the same spirit as the port, the airport and the railway station, **scaled to what that business is**. A cafe is not a decorated box with an "enter" button; it is a small airport for coffee.

What opens, for every place in town:
| Layer | Large hub (port) | Grocery | Cafe |
|---|---|---|---|
| **Watch** | whole port, roof off, follow anybody | hall, bakery, cold store, loading bay | counter, kitchen, six tables |
| **Understand** | control room, bay plans, figures | stock, deliveries, rota, tills, waste | orders, beans and milk, the day's takings |
| **People** | name, job, shift, what they do now and next | the same | the same |
| **Connections** | ships, trains, vans | which van, which box, which ship; who bought it and where it is now | who supplies it, who sits there and where they came from |
| **Play** | many jobs, management, stories | several jobs, a manager's week, stories | one or two jobs, a morning rush, one good story |

What follows from it:
- **One shared frame, own content.** Every place offers the same handful of doors (watch, understand, people, connections, play), so a player who knows one knows all. What lies behind them is made for that business, with its own rhythm, own troubles and own look. Never a form filled in with other words.
- **Depth follows size.** A kiosk may have one screen and one job; that is right as long as it is real. No empty menus: an option that has nothing behind it is not shown.
- **Interiors are a main attraction**: very detailed, beautiful and intricate, like the best doll's houses and museum models. Layers in every room: the building (mouldings, beams, tiles, worn thresholds), the furnishing, the working things (really used by somebody), the goods (each one real), and the traces of life (a note on the fridge, a coat over a chair, a plant by the window). Light of its own: window light that wanders, warm lamps, glowing displays. No two flats alike; a home shows who lives there. Judged by pictures taken from half a metre as well as from above.
- **How that stays affordable**: only the opened building carries full detail, so nearly the whole budget can go into it; neighbours show lit windows with a hint of a room.
- **Not only businesses.** Homes, vans, a bench, a parcel, a person: everything can be clicked and offers what makes sense for it.
- **Connections are a way to travel.** From the vase on the shelf to the van, the hub, the crane and the ship, and back. Every link leads to the real thing, wherever it is now.
- **Technically**: each business is a module that registers itself (plan of its rooms, processes, staff roles, goods in and out, figures, jobs through `core.job`, stories). Town, interface and games know only that contract. The hub at the port is the first and largest example; the grocery, T1's first business, turns its pattern into the general contract.

## How big
Compact rather than wide: about 480 x 420 m, 25 to 30 blocks, 80 to 90 buildings, 600 to 800 residents. That is the size of the earlier open-world experiment, but with everybody and every room real. Bigger would be emptier. A town feels large through height differences, winding streets and views, not through hectares.

## How everything can be enterable and still run on a phone
Three depths, always consistent with each other:
1. **The book** (always, for everybody): home, job, plan of the day, purse, cupboards, shelves, orders as records. Cheap: thousands of people and hundreds of thousands of goods.
2. **The body** (whenever they are outdoors, or in a building that is open): walking, queuing, carrying, sitting.
3. **The room** (only where the camera is): furniture, goods on shelves, pictures on walls, built when a building is opened, from its floor plan and from the book. Close it and open it again: the vase bought on Tuesday still stands there.
Buildings are made from room kits (a kitchen has 30 variations, not one model per flat), shops and landmarks are made by hand. The rule: closing a building may never change what happens in it.

## One of each, done properly
First delivered to, and first simulated, in this order:
1. **Grocery** (the big one): loading bay, cold store, bakery oven, produce hall, fish on ice, end-of-aisle displays, tastings, tills, trolleys, staff rota, shelf filling at night. Pallets from the port's reefers arrive by truck.
2. Homewares and hardware · 3. **Furniture store** (rooms set up as if lived in, warehouse behind) · 4. Toys and books · 5. Clothes · 6. Cafe and bakery · 7. Pharmacy · 8. Office house with a post room · 9. Parcel point and corner shop · 10. Homes: three apartment houses and a row of small houses.
Later: school, clinic, restaurant, hotel, gym, cinema, library, town hall, police and fire, garage, church, market.

## Phases
- **T1, one street, whole truth.** One street with the grocery, five shops (homewares and furniture first), a cafe, an office floor, one apartment house, eight small houses; about 150 residents. Magpie vans really deliver, people really buy, the shelf really empties, the order really goes back to the port. The story of the package is complete here. This is the test of everything.
- **T2, the town.** The other blocks, 600 to 800 residents, traffic, buses, parks, school, clinic; all rooms enterable.
- **T3, the economy.** Money, wages, rents, prices, shortages: when a ship is late, a shelf is empty, a recipe changes, somebody complains, a shop loses a customer.
- **T4, games.** Courier first, because it needs nothing new; then shop, cafe, resident, mayor, mystery. As in the sister projects: every one is a job or a story inside the one simulation.
- **T5, the other hubs.** Airport and railway station join (below).

## How the worlds connect
Not one seamless map. Each world runs by itself, and they exchange **travel documents**: whoever or whatever leaves through a portal becomes a small record `{when, who or what, from, to, contents, history}`; the other world lets it in at the matching gate at the right time. Port and town share one clock and can live in one page: both simulations run (the one not looked at in the background, without a picture), and the camera change is a ride along the road in the van, so the seam feels like a journey. The airport and the station can join in the same way later: a resident with a suitcase leaves on the 09:14 and comes back on Friday with a story and a sunburn; express parcels go by air freight. They need a common clock and an adapter each, not a rewrite.

## Already growing in the port project
- Catalogue of goods with models, prices, packaging, shop department and place in a home (`src/goods`).
- Address book of the town: streets, houses, names (`src/sim/hub`), used for every parcel today.
- Histories of boxes and parcels, the story of the package (`src/story`).
- Portals at the edge of the road network (`PORTALS` in `layout.js`), people, traffic and shift logic without three.js.

## Later, for the hub
Robots that drive under shelves and bring them to the packer (kept in mind on the owner's wish): one zone of the rack hall could be converted, as a visible before and after and as a decision in a manager game.

## Decided
- **Size**: as above, about 480 x 420 m, 80 to 90 buildings, 600 to 800 residents. Not smaller.
- **Phases**: T1 to T5 as above.
- **Look** (confirmed): a New England style harbour town in cheerful colours: painted clapboard and weathered shingle houses with porches and bay windows, brick warehouses and mill buildings turned into shops and lofts, a white steeple, a lighthouse, granite kerbs and sea walls, a hill with crooked streets, pines and maples, real autumns and snowy winters.
- **Addresses**: the hub delivers to 1,496 addresses on 34 van routes. The town that can be entered is the first district, `town: 'Port Linnet'` in `addressbook.js`: routes 0 to 5, 264 addresses, all shops among them, most of them flats in shared houses. The other districts lie beyond the portals: their vans leave and come back, their doors are not built.
- **Shops after the grocery**: homewares **and a furniture store** come next, because their goods are seen again in people's homes. Furniture also gives the vans two-person deliveries, assembly in the room, and old pieces carried out.

- **First step**: two blocks with everything in them (all homes, all floors, ten businesses, about 200 residents), of the port's quality; the other streets stay background for now. Goods arrive by van and, for large orders, on pallets by lorry.
- **Needs**: residents act from simple needs (food, rest, washing, fun, company, an orderly home) that can be seen on their cards.
- **Fallback**: if it becomes too heavy, town and port become separate pages and the journey between them is bridged by calculation (docs/TOWN.md, end).

## Open
- Seasons: one season at a time, or a running year?
