# Streets of the town
Contract and exact shapes: docs/INTERFACES.md, "town, streets". This page: how it works and what to know when changing it.
## Files
- `src/shared/layout.js`: junctions M0..M2, O0..O2, D0..D2, W0, W1 and their roads. `WHOLE` = the long public roads under their old names; `traffic.start/end/pieces` understand them, so nobody who starts at a portal had to change.
- `src/shared/town/streetplan.js`: kerbs, pavements, crossings, bays, docks (from the goods doors in `fronts.js`), ways on foot into the town.
- `src/sim/town/roads.js`: walking grid `town`, parking, cars of residents, leave and back, visitors, bus stop, lorries at the docks. `src/sim/town/courier.js`: the rounds.
## Decisions
- Orchard Lane is one way westwards, Dray Lane one way eastwards: they are too narrow for two lanes and a row of parked cars.
- Dray Lane has no junction on Harbour Road: it would lie 30 m from H4, and links shorter than a lorry must be booked together with the next junction, which would slow the port's trucks. Its way in is a driveway (`go()` drives it: drive, follow, join).
- Lanes of kind `town` cost extra (`CLOSED.town`), so that nobody drives through who has nothing to do there.
- Yellow bays are visited in the order `TOUR`, which needs no turning round; every van starts at another one.
- Up to three small parcels are carried at once, one on the other: only the lowest is in the hand for the hub's code, the others are placed on it by `Couriers.step`.
- Inside a house with flats the courier is not drawn (alive 2) and the climb is a waiting time. When homes has stairs, this becomes a real walk.
## Mistakes
- A parked car reaches within .3 m of the only free row of cells on the pavement of Orchard Lane: people squeezed round it into the road and stood there for ever. `v.parked` cars do not matter to somebody on the pavement (crew/ways.js).
- Whoever gets out of a car stands on the road beside it: first round the back of the car (`round`), with `p.mine` = the car, only then an ordinary walk.
- A row of bays shorter than 6.4 m leaves no room to steer out.
## Numbers
40 parcels: 6 clock hours, 29 walks, 22 delivered, 18 cards (tested alone, one seed, before the courier walked faster). By car or on foot into the town 14 to 16 clock minutes, by bus up to 30.
## Open
Street sweeper and refuse lorry in the town, bicycles, benches (`roads.bench()` is asked for by folk), tail lift and rolling pallets with trade, drivers giving way at zebras, whole days on several seeds.
