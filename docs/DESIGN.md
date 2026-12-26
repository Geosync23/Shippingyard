# Design: what is wanted, and what was decided
A summary in our own words. Newest wishes win.

## The idea
The third big model after an airport and a railway station: an operational hub that runs by itself, watched like a model railway, and used as a platform to plug very different games into (jobs, management, stories, moods). Nothing has to be built by the player; it already exists and works.
Two operations on top of each other: a **container port** and a **parcel hub** (belts, sorting, trucks, vans). Later a **town** where the parcels are delivered and opened. All three are linked by **the story of the package**: one item, from the ship to the shelf or the living room.
It should lean towards real enterprise software: real plans, queues, documents, targets and exceptions, not decoration.

## Firm
- Accurate: look up how it is really done, then shorten. Compress distances and times, never logic.
- Ships carry a spectacular number of boxes, scaled down from reality but still far too many to count.
- Watching has to be a joy, especially speeded up: ships emptying and filling, gangs at work, belts running.
- Bright, clear, beautiful colours. Rich detail, layer on layer. Not a dock in the middle of nowhere: a larger harbour with civilian ships, a cruise ship, a waterfront, hills.
- Only crew here, no public. Everybody is somebody: name, job, shift, break.
- Boxes are opened in view and the goods are real objects. A large and growing catalogue of goods.
- Phone first, one finger turns, two move, pinch zooms, tap anything.
- Taste carried over: seeing everything happen at once, small beautiful animations, warm dry humour. Disliked: things bolted on, abrupt edges, half-empty areas, novelty that breaks realism, things that warp.

## Decisions
- Names: Port Linnet; the hub is **Magpie Parcels**. Easy to change.
- Clock: one second of motion is an eighth of a clock minute (`CLOCK`). A day is 192 minutes at speed 1 and 12 at speed 16. Machines and people move at believable speed at speed 1; a crane cycle is shortened to 45 to 60 s. Speeds 1, 4, 16, 40.
- Cranes, trucks and people are real size. Ships are a smaller class (128 to 236 m) with every box drawn.
- A lift is one 40 ft box or a pair of 20 ft boxes that stay together.
- Robots that carry shelves: kept as a later upgrade of the hub, see docs/CITY.md, "Later".
- **Every place is a hub**: clicking any business, home, person or thing in the town opens the same range of experiences as the big simulations, scaled to what it is: watch it, understand it, follow its connections, play it (docs/CITY.md, "The guiding idea").
- **Main menu**: modelled on the one of the finished station, above all its tutorial; dressed for port and parcel hub (docs/MENU.md). The rest of the interface keeps its course and should feel related.
- **Growth**: when nothing else is open, the town grows by one business or house at a time, each finished before the next (docs/TOWN.md, section 9). It never takes precedence over open points.
- **Interiors**: very detailed, beautiful and intricate, in the town and already now in the port (hub hall, control room, canteen, crane cabins, workshop).
- **Town**: size, phases and a New England harbour look are agreed, homewares and furniture follow the grocery; the first two blocks are being built, in the port's quality (docs/TOWN.md). The port's surroundings should already belong to that town.
- **Water**: it has to feel alive: real moving waves on a finely divided surface, beautiful to look at, and vessels that answer to them according to their size. Gentle harbour weather only: **no storms**. One wave function for picture and simulation (`src/shared/waves.js`): small boats bob clearly, big ships breathe slowly and hardly move at the quay.
- **Documentation is part of the work**: thorough handoff notes and design documents, renewed at milestones rather than constantly.

## Open points for the owner
- Are the names Port Linnet and Magpie Parcels right?
- When should the shelf-carrying robots come?
