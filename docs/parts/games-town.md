# The town's jobs (trade)
Five games in the menu group `town`, `src/play/town/*`, on ui's kit (docs/GAMES.md). Each has rules that run in node, a scene, a game, an autopilot that uses the real screen.

| Game | Id | Without the theme | Hands | Real work it takes, and what stays |
|---|---|---|---|---|
| The morning queue (Three Loaves) | `queue` | remember who wanted what while two machines run at different speeds | drag cups, stop in time, hold steady, pour to a line | `shop.bar`: the guests who paid and wait beside the counter. They drink what you made, and a resident writes it into the diary |
| Eggs last (till, Marigold Market) | `eggs` | blocks with weight and strength, two bags | drag and place | `shop.till`: only what this customer has on the belt. What breaks is broken |
| Oldest in front (shelf filler) | `oldest` | sorting stacks with two or three places to put something down | tap from, tap to | `shop.night`: real places of the cold shelves, the real cage. The lists of the shop follow every move; customers take from the front |
| Before dawn (baker) | `dawn` | many things ripen at different speeds, judged by colour, every look costs heat | slide in and out | `shop.bake`: this morning's dough. `lot.q` stays with the bread: dark things stay lying, burnt ones go to the bin and the shelf is empty |
| The keys to the market (manager) | `week` | order under uncertainty, too few hands for too many places | knobs, three switches, answers | `shop.order`, `shop.mercy`, `shop.complaint`, and the knobs of `trade/manage.js`. The real day runs, the books are counted from it. At the end the shop keeps your ways or takes its own again |

What a player made is followed until closing time (`biz.follow`, `biz.evening`): the news says how much of it was sold.

## Files
`rules/{cafe,bag,shelf,oven,week}.js` no page, no three.js · `levels.js` all levels · `stage.js` the worktop: a drawing surface over the lower part of the picture, goods painted from their real models (`S.goods`), faces, words that rise, `inside()` opens the shop, `real()` waits for a customer · `barista, till, shelf, baker, week .js` · `week.css`.
`node tools/play/townrules.mjs` plays every level 60 times with four grades of skill: careful should be above .84 or near it, middling .5 to .8, careless below. `node tools/play/weektest.mjs days seeds own,1,.5,.2` plays the manager in the real shop (own = nobody decides). Run it after every change of a rule.

## Notes
- Three stars need .84 (kit). The bots in the rules test are not perfect players: a level where the careful one gets .8 on average can be won.
- Leaving half way: the kit hands the open job back and the staff does the rest (`shop.bake`: only trays that are not done; `shop.night`: what is left on the cage goes back into the stock). While a game waits it may ask for more guests (`biz.rush`), a wish on their lists (`biz.wish`), more trays (`biz.batch`) or lanes (`biz.nightN`); `finally` clears all of them.
- A finger hides what it holds: things in the hand are drawn 26 to 34 px above it, not for the autopilot.

## How they were tested
Real touches (`tools/play/touch.cjs`, helper `touched()` in stage.js), one page load for games of the same time of day. A game that starts earlier in the day than the clock reloads the page and ends the run: dawn first, then oldest, queue; eggs, week in a second run. Quit through the break sheet and clumsy players sideways: nothing left over.

## Weak, next
1. The manager's score rests on five marks (money, found, waste, queue, team) whose limits in `rate()` come from a few test days; watch them when the shop changes.
2. A game day of the manager takes about four minutes here, longer on a slow phone.
3. No sound of its own for steam, oven and belt.
