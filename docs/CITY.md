# The town: proposal
Status: proposal, waiting for the owner. Nothing here is built yet except the seeds named under "Already growing".

## What it is for
The port and the hub end at a road to the north. The town is where the story of the package ends: van, doorstep or loading bay, box cut open, object on the shelf, wall or table. Later it becomes a complete simulated town: every building, floor and room enterable, somebody living behind every door.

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
2. Homewares and hardware · 3. Toys and books · 4. Clothes · 5. Pharmacy · 6. Cafe and bakery · 7. Office house with a post room · 8. Parcel point and corner shop · 9. Homes: three apartment houses and a row of small houses.
Later: school, clinic, restaurant, hotel, gym, cinema, library, town hall, police and fire, garage, church, market.

## Phases
- **T1, one street, whole truth.** One street with the grocery, five shops, a cafe, an office floor, one apartment house, eight small houses; about 150 residents. Magpie vans really deliver, people really buy, the shelf really empties, the order really goes back to the port. The story of the package is complete here. This is the test of everything.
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

## Questions for the owner
1. Town of this size and density, or smaller and even deeper?
2. Look: Mediterranean hill town, northern harbour town, or a mix? (The port's surroundings hint at a colourful northern harbour town.)
3. Which shop matters most after the grocery?
