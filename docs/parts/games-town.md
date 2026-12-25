# The town's jobs (trade)
Five games in the menu group `town`, `src/play/town/*`, on ui's kit (docs/GAMES.md). Each has rules that run in node, a scene, a game, an autopilot that uses the real screen.

| Game | Id | Without the theme | Hands | Real work it takes |
|---|---|---|---|---|
| The morning queue (barista, Three Loaves) | `queue` | remember who wanted what while two machines run at different speeds | drag cups, stop in time, hold steady, pour to a line | `shop.serve` |
| Eggs last (till, Marigold Market) | `eggs` | blocks with weight and strength, two bags, only the first three can be taken | drag and place | `shop.till`: real customer, real things from the belt |
| Oldest in front (shelf filler) | `oldest` | sorting stacks with three places to put something down, against the clock | tap from, tap to | `shop.shelf` |
| Before dawn (baker) | `dawn` | many things ripen at different speeds, judged by colour only, every look costs heat | slide in and out | `shop.bake` |
| A week at the market (manager) | `week` | order under uncertainty, seven rounds | knobs | start from the shop's real sales; the week itself is a small calculation, the real shop is not changed |

## Files
`rules/{cafe,bag,shelf,oven,week}.js` no page, no three.js · `levels.js` all levels · `stage.js` the worktop: a drawing surface over the lower part of the picture, goods painted from their real models (`S.goods`), faces, words that rise, `inside()` opens the shop, `real()` waits for a customer · `barista, till, shelf, baker, week .js` · `week.css`.
`node tools/play/townrules.mjs` plays every level 60 times with four grades of skill: careful should be above .84 or near it, middling .5 to .8, careless below. Run it after every change of a rule.

## Notes
- Three stars need .84 (kit). The bots in the rules test are not perfect players: a level where the careful one gets .8 on average can be won.
- Work taken from the simulation is given back in `finally` by the kit; the shop goes on around the player. Shelf, oven and bar hand their one job back to the staff at the end (`j.hand()`), the till finishes it (`j.done()`).
- A finger hides what it holds: things in the hand are drawn 26 to 34 px above it, not for the autopilot.

## Weak, next
1. Shelf, oven and bar show the player's own shelf, oven and guests; what is made there does not go into the real shop yet.
2. No sound of its own for steam, oven and belt.
