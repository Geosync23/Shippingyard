# Streets of the town
Contract and exact shapes: docs/INTERFACES.md, "town, streets". This page: how it works and what to know when changing it.
## Files
- `src/shared/layout.js`: junctions M0..M3, O0..O3, D0..D3, W0..W2 and their roads (those with a 3, and W2, belong to block C and Mill Lane). `WHOLE` = the long public roads under their old names; `traffic.start/end/pieces` understand them, so nobody who starts at a portal had to change.
- `src/shared/town/streetplan.js`: kerbs, pavements, crossings, bays, docks (from the goods doors in `fronts.js`), ways on foot into the town.
- `src/view/couriers.js`: draws the parcels in the hands of couriers and on the shelves of their vans; the hub draws its parcels only while its hall is open.
- `src/sim/town/roads.js`: walking grid `town`, parking, cars of residents, leave and back, visitors, bus stop, lorries at the docks. `src/sim/town/courier.js`: the rounds.
## Decisions
- Orchard Lane is one way westwards, Dray Lane one way eastwards: they are too narrow for two lanes and a row of parked cars.
- Dray Lane has no junction on Harbour Road: it would lie 30 m from H4, and links shorter than a lorry must be booked together with the next junction, which would slow the port's trucks. Its way in is a driveway (`go()` drives it: drive, follow, join).
- Lanes of kind `town` cost extra (`CLOSED.town`), so that nobody drives through who has nothing to do there.
- Yellow bays are visited in the order `TOUR`, which needs no turning round; every van starts at another one, or at the bay of a parcel that somebody follows. A van leaves its bay only when the next one is reserved for it (`free`), otherwise it would wait in the lane.
- Up to three small parcels are carried at once, one on the other: only the lowest is in the hand for the hub's code, the others are placed on it by `Couriers.step`.
- Inside a house the courier walks on folk's floors (`floors.js`) with a small record of their own (`me.guest`): real steps on a floor somebody looks at, else a waiting time of the same length. The lift belongs to the courier alone; residents take the stairs. `town.lift[b].y` is the height of the cab.
- `folk.answer(home)` fetches a resident to the door; letter boxes are served on the way out.
- Work that a game may take over: `courier.drive {me, v, bay}` (ends with the van in its bay, `intoBay` manages that from any state), `courier.trip {me, house, parcels, kind}` (one walk), `courier.door` (one visit). `me.hand` = who holds the parcels instead of the courier, `me.houses` = walks at a stop before the van moves on.
- **Block C and its switch.** Roads, pavements, crossings, bays and stops of block C are always in the plan; `OPEN_C` in `src/shared/townplan_c.js` says whether anybody uses them. Shut: lanes closed, bays taken, grid ends at x 616, buses pass the stop "Picture house", the arch lies at x 614. Open: all of it lives at once, the houses of block C are solid, the arch lies at (714, -521) east of Mill Lane, some cars and walkers only pass through (`passing`). Set it when the picture has the streets, not before: otherwise they drive through the old background.
- Mill Lane lies at x 697.5: its western pavement needs 3.5 m before the houses that end at x 689. D3 and W2 are low boxes, so that a van fits between them.
- Two stops on the bus line in the town: who boards takes the nearer one, who arrives gets off at the one nearer to their door (`far` in `atStop`).
- **Route 3.** `MAIN_ROUTES` in addressbook.js counts the routes that are Main Street: 3 today, 4 as soon as townplan.js holds the homes and shops of block C (27 + 7, then 10 invented addresses elsewhere). They come last in the list, so no older address changes. The hub asks `MAIN_ROUTES`, never the number 3.
## Mistakes
- A parked car reaches within .3 m of the only free row of cells on the pavement of Orchard Lane: people squeezed round it into the road and stood there for ever. `v.parked` cars do not matter to somebody on the pavement (crew/ways.js).
- Whoever gets out of a car stands on the road beside it: first round the back of the car (`round`), with `p.mine` = the car, only then an ordinary walk.
- A row of bays shorter than 6.4 m leaves no room to steer out.
- A `//` comment in the middle of a long line switched off the start of the game; it still built. Start a game once before saving it, a build is no proof.
- A body was put inside the house by `see()` before it had walked through the door (jump of 1.8 m): first the step, then `me.guest`.
- Shop yards lie as high as the pavement (.15). Lorries used to stay at road height there: wheels in the paving, the lowered tail lift below it and invisible. Now `level()` lifts them axle by axle, and pallets in the lorry lie at its floor. Whatever drives onto a pavement or yard needs its `v.y`.
## Speed
Vehicles that stand in a bay and have not moved leave the loops of every tick (`traffic.act`, `_doze`); whatever moves a vehicle must go through `put, leave, enter, join, follow` or call `wake`. Grid `town` never changes and remembers the ways asked for (`G.memo`). Who walks more than a metre from a road looks for traffic every third tick. The town as a whole (190 more people, 48 more vehicles) then cost about .37 ms a tick more than the port alone (.88 and 1.25 ms processor time in turn on the same machine), before that .6.
## The game (`src/play/town/courier.js`, "Three floors up")
Pedal, shelf, way, bell plate, stairs, door. Everything is real: van, parcels, names on the plate, who opens, dogs (`src/sim/town/dogs.js`: 27 homes have one). A walk is planned from its length, floors and parcels (`par`); points for time against the plan, minus mistakes. `kitOf(K, level)` holds the parts; scene `courier_door` plays the door alone. The street bell calls everybody of the armful at once, otherwise one waits half a minute at every flat. The game takes the fullest van with enough parcels for the whole round.
Played by real touches at 412x915: menu, shelf, walking, pedal and bay, bell plate, stairs, lift or stairs, door, handing over, letter box, leaving by the pause button while driving (clean). At 915x412 by touch: shelf, bell plate with initials for namesakes, stairs, two handovers in one house, the next house, leaving by the pause button. Autopilot: "Back by twelve" with skill .9 in 275 s, .88 = just three stars, no mistakes.
## Numbers
Four whole days with all parts (seeds 5 and 61 from 05:00, 303 and 42 from 07:00 with the later rule for bays): no errors, nobody driven through, 300 trucks a day in the port as before; 113 parcels delivered on Main Street a day, 47 to 59 of them by way of the post office after a card. Longest waits 500 and 400 s, at the quay cranes, not in the town. A round takes 5 to 6 clock hours. Bicycles: 19, in seven racks; owners ride to work unless it rains. Bins: 24, tipped on Tuesdays and Fridays from 06:20. Into the town by car or on foot 14 to 16 clock minutes, by bus up to 30. Cost of roads.js and courier.js together under .01 ms a tick; what the additional vehicles cost in traffic.js is not measured apart.
At an artificial overload (tools/trafficsoak.mjs with 60 public cars) the old bottleneck H0, P0, H1 on Harbour Road jams somewhat more easily than before (up to 10 stuck at the end, before 1).
## Open
Block C: route 3 is prepared and its addresses are checked, but no courier has driven it: the joined plan does not start before the insides exist.
seen in pictures: courier on the stairs and at the door of a flat, bins being rolled and tipped, sweeper by night, courier with two parcels on the crossing, van open at the yellow bay, markings against the bays, bus at the stop with a passenger, a car reversing into its bay, lorry in a yard; tail lift down on the paving close up; not seen: pallets being fetched over it, people getting on the bus from the pavement side, dogs, a phone. The bus stop and the bay in front of it were changed after the last whole day.
## Next steps
1. Pallets on their way over the tail lift: not seen yet. Boarding the bus: seen from the street side only.
2. Scene `courier_door` ran once alone (nobody home); tell ui after a run in which somebody opens.
3. "Arms full" after its plan was tightened (.82) with a weak player; "First morning": .4 = one star (.56), .9 = three.
Proven: 24 h with bicycles of visitors, dogs and children, seed 77 from 07:00: no errors, longest wait 313 s. Seen: dogs on the lead and sitting, pigeons, Main Street at night.
