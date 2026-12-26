# How the pieces fit
ES modules, three.js 0.180 bundled by esbuild into one `app.js`. Target: high-end phone at 60 frames, and desktop.

## Coordinates
Metres. +x east, +y up, +z south. The sea is south (z > 0), land north. The quay edge is z = 0, ground is y = 0, water `WATER` = -3.2, the hub's floor 1.2. `ry` turns about y; the long axis of a thing is its local +x; heading vector = (cos ry, -sin ry) in (x, z). Everything is in `src/shared/layout.js`; never repeat a number from it.
A camera yaw of 90 looks north from the sea, 180 looks east.. (camera stands at `target + (cos yaw, sin yaw) * dist`).

## Time and tasks (`src/sim/core.js`)
Fixed ticks of .1 s. `core.t` seconds of motion, `core.minute` minute of the day, `core.day`, `core.clock` minutes in all. `CLOCK` clock minutes per second. The picture interpolates `px -> x` with `sim.alpha`.
Every process is a generator started with `core.run(gen, name)`: `yield 3`, `yield () => test` (asked every tick, cheap please), `yield signal`, `yield task`, `yield* other()`. `task.cancel()` runs `finally` blocks. Random numbers only from `core.rng` or `hash()`; same seed, same day.
`core.say(kind, text, ref)` writes the news log; `core.emit(ev, x)` / `core.on(ev, f)` for modules.
**Jobs for games:** real work that a player could do is wrapped: `yield* core.job('crane.move', subject, () => normal())`. A game claims it with `core.claim`.

## Speed: what keeps a tick below 1 ms (measured with `tools/bench.mjs`, `tools/prof.sh`, `tools/alloc.mjs`)
- **Objects of one shape.** What moves (vehicle, boat, ship, crane, person, belt) gets every field at birth, in one literal, and passes through `fractions(o, keys)` (rng.js) for the fields that hold fractions. Add new fields there. Functions that have met many shapes make a new number object for every change: that was 100 KB a tick.
- **No fractions as arguments** in what runs for every vehicle or parcel every tick: hand over the object, or use a small `Float64Array`. No closures inside such loops, no `let` numbers at module level, no `list.length = 0` on lists that fill again at once.
- **Who waits, sleeps.** Walking is done by `People.stride()` for everybody together; the task of the walker sleeps on a signal. `yield () => test` only for short waits; long ones `while (!test()) yield .5` or a signal. Things at rest cost nothing (`rest(c)` for cranes, `quiet` belts, standing vehicles).
- **Big work in pieces**: filling a trailer 24 parcels a tick, path finding shared out by `Grid.work`, maps made while loading.

## Parts
`src/sim/parts.js` lists the parts of the simulation, `src/view/parts.js` those of the picture. A sim part is `make(sim) -> object` (becomes `sim.<name>`, optional `start(o)` when all exist). A view part exports `create(E) -> {group, update(dt, alpha), pick(raycaster), pos(sel)}`.
Set `E.has.<land|roads|hub|buildings|boxes|vehicles> = true` in create() to switch off the grey stand-ins of `view/debug.js` (put your line above it in the list).

## Shared data
- **Boxes** `sim.boxes` (`src/sim/boxes.js`): arrays for position, `frame` (-1 world, k = ship slot k, coordinates in the ship's frame), `moving`, `ver`; `U[i]` is the unit: `{i, no:[..], type, line, flow, wt, cargo, at, hist}`. Position is the bottom centre. A carrier calls `lift`, then `move` every tick, then `set`. `note()` writes the box's history: this is what the story of the package is told from.
- **Vehicles** `sim.traffic` (`src/sim/traffic.js`): `list` of `{id, kind, x, z, ry, v, steer, brake, blink, trailer:{x, z, ry}, load, driver}`. `x, z` is the front centre, a trailer's is its coupling. `yield* traffic.drive(v, traffic.at('Q2>Q1', x, z))`, `yield* traffic.follow(v, points, {reverse})` for docks and parking. Vehicles book junctions in one go up to the next long lane, so nobody waits inside a junction. `gate(v)` on a turn lane can refuse entry (barriers, level crossings).
- **People** `sim.people` (`src/sim/people.js`): arrays `A` for the crowd, `P[i]` the person. `make({role, x, z, grid})`, `yield* walk(p, x, z, {grid, pose, then, ry})`, `line()` for ladders and gangways, `pose()`, `say(p, text)`. Grids: `out` (2 m, quay and yard) and whatever indoor grids the parts add with `sim.nav.grid`; `sim.nav.door` joins them.
- **Ship plans** `src/shared/shipplans.js`: cells of three ship classes; `cellPos()` gives the place in the ship's frame.
- **Ships** `sim.ships[slot]` (up to 6 slots): `{slot, kind, plan, name, line, x, y, z, ry, px.., v, state, lids, boom..}`; frame of the plan. At the berth `ry = Math.PI` (bow west, starboard side to the quay), `z = beam / 2 + 1.4`, `y = WATER`.
- **Cranes** `sim.cranes[]`: `{id, kind: 'sts'|'mhc'|'rtg'|'rmg', x, z, trolley, hoist, boom, spread, sway, load, state}`: see INTERFACES.

## Picture
`src/kit.js`: `Builder` merges boxes, cylinders, extrusions, tubes and surfaces with material data per vertex (`m('#colour', {r, m, e, p: PAT.brick})`) into one mesh with one material; `makeOpaque`, `makeGlass`, `patch`; `Signs` packs lettering into one texture. `U` are shared dials (`uNight`, `uWet`, `uSnow`, `uTime`, `uCut`). Night light on the terminal comes from the grid of light masts, in the shader: no real lights.
`src/render.js` light, sky, shadows, ambient occlusion, bloom, grade. `src/rig.js` camera. `src/tile.js` cuts big merged things into cells so that what is out of sight costs nothing. `src/people.js` the crowd: three instanced draw calls for everybody.
Memory: a `Builder` is used up by `build()`; big standing geometry of port, hub and world loses its script copy after the upload (`userData.keep` prevents it). What is built later (floors, houses, shops) loses its copy within seconds of its first drawing (`E.slim`): never read `attribute.array` of something already shown, or set `keep`. `E.rate` is the speed really reached, `E.speed` the one asked for.
Rules: merge, instance, share the material; nothing allocated per frame; cull and simplify what is far (people and machines are often looked at from 600 m); a view of the whole port should stay under about 2.5 million triangles including shadows and 350 draw calls. `renderer.info` tells. Every update must survive `dt = 0`.
Shaders must be valid on strict phone GLES: no `pow` of a negative base, no implicit int to float, at most 16 textures.
