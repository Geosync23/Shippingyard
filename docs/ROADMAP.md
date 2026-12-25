# Where this is going
The order matters more than the dates. Each stage must be good by itself before the next one starts.

1. **Port and hub** (now). Runs by itself, is a joy to watch, survives whole days, can be opened anywhere: bay plan, control room, roof off, card for everybody.
2. **The story of the package**. Pick any box or parcel and follow it: ship, crane, yard, gate, hub, belt, van. Until the town exists it ends with the van leaving; opened boxes can already be seen in the hub (damage, customs, repacking).
3. **First games in the port** (docs/GAMES.md). They prove that the simulation can really hand work over.
4. **The town, first street** (docs/CITY.md, T1). The story now ends on a shelf or in a home, and an empty shelf sends an order back to the port.
5. **The whole town** (T2), **its economy** (T3), **its games** (T4).
6. **The worlds connected**: airport and railway station as further portals. Separate places, one stream of people and goods. The means is the travel document described in docs/CITY.md.

## What must stay true all the way, so that later stages fit
- Every place offers the same doors: watch, understand, people, connections, play, scaled to its size (docs/CITY.md). What the interface builds for port and hub (cards, places, control room) has to be reusable for a cafe.
- The simulation runs without a picture and without a page, so that several worlds can run side by side.
- Things have identity and history: a box, a parcel and a single article keep their number and their list of what happened to them.
- Everything enters and leaves through portals with a record of who, what, from, to and when.
- Real work goes through `core.job`, so that a game can take it over and give it back.
- Addresses in `src/shared/addressbook.js` are promises: the town turns those of its own district (routes 0 to 5) into real doors.
- Goods in `src/goods` carry what the town needs: price, shop department, place in a home, shelf life.

## Kept in mind
- Robots that drive under shelves and carry them to the packer: one zone of the hub, shown before and after, or as a manager's decision.
- One clock and one calendar for all worlds. The port's day is 192 minutes at speed 1; the other worlds have their own pace, so an adapter must translate.
