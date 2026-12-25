# Harbour: ships, boats, water
State at the first pause. **The simulation side runs in the shared simulation. The picture side is not in the page yet**: no water, no hulls, no boats are drawn; only the ship geometry exists, unregistered, and nobody has looked at it.

## What exists
| File | What |
|---|---|
| `src/shared/harbourplan.js` | bollards, fenders, piers, home berths, buoys, lanes, hatch cover measures, mooring line plan, walkways on deck (some numbers were matched to the coast by world) |
| `src/shared/hull.js` | hull lines: `half(kind, x, y)`, stem, stern, deck height, bridge. Used by simulation and picture |
| `src/shared/boatplan.js` | sizes, speeds, names of all boats, and where their people stand (deck heights the models must match) |
| `src/sim/harbour/motion.js` | splines, headings with a lead (the stern swings out), smoothing, `Track` with inertia and speed limits, `place` |
| `src/sim/harbour/index.js` | ships, hatch covers, ship's crew, traffic control, arrive and depart, pilots, tugs, lookout, tick, `ui`, `report` |
| `src/sim/harbour/lives.js` | fishing, ferry, cruise ship, bunker barge, launch, patrol, tanker, dredger, yachts |
| `src/view/sea/shipgeo.js` | three classes near (`base` 18 to 26 thousand triangles, `fine` 7 to 23), far (about 750), hatch cover, gangway, pilot ladder. Only checked in node: builds, no NaN |
| `tools/harboursoak.mjs [hours] [minute] [day]` | harbour alone with three berths busy: times, touching outlines, jumps, running aground, NaN. `WATCH=bunker` traces one boat |

## How it works
- A vessel runs along a `Track` of poses. `arm` turns turning into metres, so a swing takes time. `hold` stops it at a point, `cap` limits its speed.
- Traffic control has phases: `in`, `basin`, `off`, `out`, `x` (alone). In: nobody in the channel. Off: nobody in channel or basin. Leaving ships go first. Ships outside wait in `line`, 340 m apart. No ship passes the outer buoys before two tugs are ready.
- Tugs and pilot boat use `attend`: catch up with a `slot` beside a ship, lock on, then the slot itself moves (alongside, square push, pull on a line). `order()` cancels the old task of a boat; use it for whatever may be interrupted.
- Small craft use `LANES` on the east side of the gap and wait while a big ship is in it.
- `rise` follows the number of boxes on board. Lines, gangway and rods have the shapes agreed with crew.

## Numbers
Alone, an ocean ship needs 1321 s from sea to gangway and 1163 s from the first order to out of sight (measured at B1). With three busy berths 1500 to 2300 s, at worst 4985 s. Planning figure given to terminal: 8 to 10 calls a day, an estimate. Cost .02 ms a tick. About 80 people.

## Weak
- Boats still touch: tugs 1 and 2 when they turn off the pier or wait inside the gap, tug 3 against tug 1 at a departing ship, pilot boat against returning tugs, yachts among themselves. Each lasts seconds. No ship touched a ship in the last runs, but tug 1 grazed a leaving ship.
- Ships at the berths at start: asked of terminal (`newShip({at})`).
- Ship crew's walk through the forecastle step and bay 0 has not been seen.

## Mistakes made
- A track made outside `go()` had no `off`: NaN spread through the lookout to other boats. `off` now starts in `add()`.
- After waiting for control the world has changed: ask again whether the ship is still at the berth (the barge once followed a leaving ship).
- Two tasks steering one boat made it jump: always `order()`.

## Next, in this order
1. `src/view/sea/`: ships in the page (base, `fine` under about 260 m, far beyond about 900 m). Shader by tag: 1 hull with boot topping by `vOP.y`, 2 funnel, 3 accent, 4.xx window, 5 lamp. Instanced covers (stretch z to `lidW`), rods, gangway, ladder, radar, flags. Name, home port and line's mark as decals that follow `half()`. Then look, hard.
2. `src/shared/waves.js`: one height function as JS and as GLSL text, 4 to 6 Gerstner waves, time from `core.t`, strength and direction from `sim.weather`, damped by breakwater and `depth()` of worldplan.
3. Water: displaced camera-centred grid, snapped, no cracks, under about 150 thousand triangles. Colour from a baked grid of `depth` and `shore`; fresnel with `E.S.skyU`; glitter; foam at walls, hulls and crests; ships' boxes mirrored by a ray against each hull's box; mast and town lights as streaks. Set `E.has.water`; debug.js draws its blue slab under `E.has.land`, so that line must be split. Wakes, bow waves and tug wash as one ribbon mesh.
4. Mooring lines, tow lines (`b.tow`), fuel hose (`b.hose`) as one mesh; bollards at `bx, bz`.
5. Boat models by `BOATS`, cruise ship, buoys and lights (IALA region A), `pick`, `pos`, `facts`.
6. Response to waves. **Not switched on, ships still only have x, y, z, ry.** cranes already draws boxes with `roll, pitch, proll, ppitch` (radians) and heave in `y`. Order: roll about local x, pitch about local z, ry about y, shift: `y1 = y cos r - z sin r, z1 = y sin r + z cos r; X = x cos p - y1 sin p, Y = x sin p + y1 cos p`. Still to agree with crew (people on board) and terminal (`Boxes.toWorld`, lifts), then write it into INTERFACES. Big ships: under 1 degree under way, a few centimetres alongside. Boats have no such limit.
7. Give way better between small boats.
