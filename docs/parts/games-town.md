# The town's jobs (trade)
Eight games (and those of others) in the menu group `town`, `src/play/town/*`, on ui's kit (docs/GAMES.md). Each has rules that run in node, a scene, a game, an autopilot that uses the real screen.

| Game | Id | Without the theme | Hands | Real work it takes, and what stays |
|---|---|---|---|---|
| The morning queue (Three Loaves) | `queue` | remember who wanted what while two machines run at different speeds | drag cups, stop in time, hold steady, pour to a line | `shop.bar`: the guests who paid and wait beside the counter. They drink what you made, and a resident writes it into the diary |
| Eggs last (till, Marigold Market) | `eggs` | blocks with weight and strength, two bags | drag and place | `shop.till`: only what this customer has on the belt. What breaks is broken |
| Oldest in front (shelf filler) | `oldest` | sorting stacks with two or three places to put something down | tap from, tap to | `shop.night`: real places of the cold shelves, the real cage. The lists of the shop follow every move; customers take from the front |
| Before dawn (baker) | `dawn` | many things ripen at different speeds, judged by colour, every look costs heat | slide in and out | `shop.bake`: this morning's dough. `lot.q` stays with the bread: dark things stay lying, burnt ones go to the bin and the shelf is empty |
| The keys to the market (manager) | `week` | order under uncertainty, too few hands for too many places | knobs, three switches, answers | `shop.order`, `shop.mercy`, `shop.complaint`, and the knobs of `trade/manage.js`. The real day runs, the books are counted from it. At the end the shop keeps your ways or takes its own again |
| The pass (cook, The Slow Gull) | `pass` | several clocks of different length without numbers, what belongs together must end together | tap (begin, turn, stir), flick up, hold | `diner.pass`: one person has the whole stove (`biz.stove`), the others take only cold plates of tables that wait for nothing hot (`spare()`). `biz.begin2/out2/spoil`: larder, plates and waiters are the real ones; quality is felt at the table (`q.quality`: below .4 it comes back, above .9 it is praised and told in town). The ring: `G.ring`, `G.ringOk`, then `propose()` |
| The last reel (projectionist, Lantern) | `reel` | keep two drifting things in the middle while something else has to be ready on a mark | wheel, lever, path from roller to roller, two switches, align and hold | `cinema.booth`: `biz.booth` has both projectors. `reelEnd()` = seconds of motion until the tin ends, `changed(q)`, `tearNow = true` tears the film, `mended()`, `picture(q)` = how sharp; a blurred hour bores the hall and people tell others. The film stands still while it is broken (`S.slip`). The game runs the clock so that a tin lasts `lv.tin` real seconds |
| Lovely (Split Ends) | `lovely` | guess a hidden wish from short signals while patience runs, then follow a line that only goes one way; loose ends jump | hold up, comb down, tap to clip, cut along, hold to look | `hair.cut` (ui): `q.want, q.dye, q.quality, q.K, q.mine`; the cut and the colour stay on the head (`A.hair`), below .55 they say "lovely". Under the hood is really under a hood (`q.at`). What the customer lets slip is true (quarrel, crush, who one likes to meet); telling it on goes into `biz.hear`, the news and the tie between the two |
| By heart (pharmacy) | `byheart` | a memory game whose pairs are used again and again, with a second list to learn, and places that change before your eyes | tap to open, tap to take | `shop.craft` (ui): one job is kept while the player serves `biz.craftQ` directly (`q.by`, `q.done`); `biz.craftAll` = everybody has a prescription, `biz.rush` = more people. Things come out of the real stock into the bag and are paid; a resident who is really ill (`r.ill.rx`) asks for just that; the wrong thing is told in town |
| Behind glass (Needle and Tide, Copper Pan) | `window` | choose a set out of a mixed heap, build one peak, light it, stop before it is full; whoever does not stop says which of the four is weakest | drag in, tap for a step, slide the lamp | no claim: `biz.reslot` puts real goods from shelf and back room into the real window (`sh.show`), steps included (`slot.y`). `biz.shown {q, items, sold, name}`: more or fewer people come for a week (`draw()`), some ask for exactly that (`V.call`, `biz.callers`), and in the evening the news counts what was sold. People on the pavement are real ones who are near |
| Turnout (Engine 7) | `turnout` | five small tasks under one clock: order, one braking distance, a tiny assignment, dodging where one obstacle must not be hurried, a slow hand while somebody else needs a word | tap, hold, tap lanes, hold, drag | A call of its own, `biz.turnout({own: true, ..})`, in a real home where somebody is in. The real engine drives meanwhile; `fire.scene` is claimed, `biz.scene()` shows the crew at the door until `C.over`. Stays: diary and memory of everybody in the home, a letter on the wall of thanks, cake, the news. Four scenes = four levels: cat, pan, lift, water |

What a player made is followed until closing time (`biz.follow`, `biz.evening`): the news says how much of it was sold.

## Files
`rules/{cafe,bag,shelf,oven,week,pass,booth,alarm}.js` no page, no three.js · `levels.js` all levels · `stage.js` the worktop: a drawing surface over the lower part of the picture, goods painted from their real models (`S.goods`), faces, words that rise, `inside()` opens the shop, `real()` waits for a customer · `barista, till, shelf, baker, week .js` · `week.css`.
`node tools/play/townrules.mjs` plays every level 60 times with four grades of skill: careful should be above .84 or near it, middling .5 to .8, careless below. `node tools/play/weektest.mjs days seeds own,1,.5,.2` plays the manager in the real shop (own = nobody decides). Run it after every change of a rule.

## Notes
- Three stars need .84 (kit). The bots in the rules test are not perfect players: a level where the careful one gets .8 on average can be won.
- Leaving half way: the kit hands the open job back and the staff does the rest (`shop.bake`: only trays that are not done; `shop.night`: what is left on the cage goes back into the stock). While a game waits it may ask for more guests (`biz.rush`), a wish on their lists (`biz.wish`), more trays (`biz.batch`) or lanes (`biz.nightN`); `finally` clears all of them.
- A finger hides what it holds: things in the hand are drawn 26 to 34 px above it, not for the autopilot.

## How they were tested
Real touches (`tools/play/touch.cjs`, helper `touched()` in stage.js), one page load for games of the same time of day. A game that starts earlier in the day than the clock reloads the page and ends the run: dawn first, then oldest, queue; eggs, week in a second run. Quit through the break sheet and clumsy players sideways: nothing left over.

The pass and the last reel: played with real touches upright and sideways, clumsy to good, left half way (nothing stays behind). `node tools/housejobs.mjs hours minute seed` takes over every kind of job of the seven houses of block C (done, done late, given up) and counts afterwards.

## Weak, next
1. The manager's score rests on five marks (money, found, waste, queue, team) whose limits in `rate()` come from a few test days; watch them when the shop changes.
2. A game day of the manager takes about four minutes here, longer on a slow phone.
3. No sound of its own for steam, oven and belt.
4. The pass: the board is seldom needed, because cold plates of other tables go to the second cook. A slip shows the raw goods, not the dish.
5. The last reel: the film on the big screen of the hall does not blur with the player's picture, only the one on the worktop does.
