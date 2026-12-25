# Streets of the town
Contract and exact shapes: docs/INTERFACES.md, "town, streets". This page: how it works and what to know when changing it.
## Files
- `src/shared/layout.js`: junctions M0..M2, O0..O2, D0..D2, W0, W1 and their roads. `WHOLE` = the long public roads under their old names; `traffic.start/end/pieces` understand them, so nobody who starts at a portal had to change.
- `src/shared/town/streetplan.js`: kerbs, pavements, crossings, bays, docks (from the goods doors in `fronts.js`), ways on foot into the town.
- `src/view/couriers.js`: draws the parcels in the hands of couriers and on the shelves of their vans; the hub draws its parcels only while its hall is open.
- `src/sim/town/roads.js`: walking grid `town`, parking, cars of residents, leave and back, visitors, bus stop, lorries at the docks. `src/sim/town/courier.js`: the rounds.
## Decisions
- Orchard Lane is one way westwards, Dray Lane one way eastwards: they are too narrow for two lanes and a row of parked cars.
- Dray Lane has no junction on Harbour Road: it would lie 30 m from H4, and links shorter than a lorry must be booked together with the next junction, which would slow the port's trucks. Its way in is a driveway (`go()` drives it: drive, follow, join).
- Lanes of kind `town` cost extra (`CLOSED.town`), so that nobody drives through who has nothing to do there.
- Yellow bays are visited in the order `TOUR`, which needs no turning round; every van starts at another one, or at the bay of a parcel that somebody follows. A van leaves its bay only when the next one is reserved for it (`free`), otherwise it would wait in the lane.
- Up to three small parcels are carried at once, one on the other: only the lowest is in the hand for the hub's code, the others are placed on it by `Couriers.step`.
- Inside a house with flats the courier is not drawn (alive 2) and the climb is a waiting time. When homes has stairs, this becomes a real walk.
## Mistakes
- A parked car reaches within .3 m of the only free row of cells on the pavement of Orchard Lane: people squeezed round it into the road and stood there for ever. `v.parked` cars do not matter to somebody on the pavement (crew/ways.js).
- Whoever gets out of a car stands on the road beside it: first round the back of the car (`round`), with `p.mine` = the car, only then an ordinary walk.
- A row of bays shorter than 6.4 m leaves no room to steer out.
## Numbers
Four whole days with all parts (seeds 5 and 61 from 05:00, 303 and 42 from 07:00 with the later rule for bays): no errors, nobody driven through, 300 trucks a day in the port as before; 113 parcels delivered on Main Street a day, 47 to 59 of them by way of the post office after a card. Longest waits 500 and 400 s, at the quay cranes, not in the town. A round takes 5 to 6 clock hours. Into the town by car or on foot 14 to 16 clock minutes, by bus up to 30. Cost of roads.js and courier.js together under .01 ms a tick; what the additional vehicles cost in traffic.js is not measured apart.
At an artificial overload (tools/trafficsoak.mjs with 60 public cars) the old bottleneck H0, P0, H1 on Harbour Road jams somewhat more easily than before (up to 10 stuck at the end, before 1).
## Open
Bicycles; tail lift and rolling pallets at the dock with trade; real stairs for couriers once homes has them; seen in pictures: courier with two parcels on the crossing, van open at the yellow bay, markings against the bays, bus at the stop with a passenger, a car reversing into its bay, lorry in a yard; not seen: tail lift and pallets, sweeper, bin lorry, people getting on, night. The bus stop and the bay in front of it were changed after the last whole day.
