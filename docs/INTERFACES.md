# Interfaces
The owner of a part writes its section first, before the code, so that others can build against it. Keep it short and correct. Call other parts defensively (`sim.crew?.unlash`), with a plain wait instead when they are missing, so that every part runs alone.

## First agreement (lead). Owners replace these lines by the real thing
- **harbour**: `yield* sim.harbour.arrive(ship, berthId)` brings a ship from the sea to the berth, lines made fast; `yield* sim.harbour.depart(ship)`. `sim.harbour.boats[]`: `{id, kind, x, z, y, ry, px.., v, name}`.
- **terminal**: owns `sim.cranes`, the calls of ships, yard and tractors. For road trucks and the hub's trucks: `sim.terminal.ready(to, n)` gives import units that may leave (`to`: 'road', 'hub', 'rail') and books them; `yield* sim.terminal.serve(v, {drop: unit|null, pick: unit|null})` leads a truck that is past the in-gate through the yard until it is done and stands on a yard road again. For trains: `sim.terminal.toRail(unit)`, `sim.terminal.fromRail(unit)`: tractors carry between the yard and the rail lane; the rail gantry itself belongs to landside.
- **landside**: `sim.gate`, `sim.rail`, `sim.customs`, road trucks and all public traffic.
- **hub**: `yield* sim.hub.takeContainer(v, unit)`: a truck at the hub's entrance (S0) is led to a door, drops trailer and box, and leaves; empty boxes go back with `sim.hub.emptyReady()`. `src/shared/hubplan.js` is the plan of belts, doors, stations; `sim.hub.parcels` the parcels as arrays.
- **crew**: `sim.crew.manned(postId) -> bool`; `yield* sim.crew.unlash(ship, bay)`, `lash(ship, bay)`, `moor(ship)`, `unmoor(ship)`; shifts, breaks, canteen, control room.
- **goods**: `sim.goods.fill(rng, 'dry'|'reefer'|..) -> {text, lines: [{item, qty}], shipper, consignee}`; `items` catalogue; `src/goods/models.js` builds any item in three.js.
