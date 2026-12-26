# Residents of the first street (folk)
232 people behind 123 doors, simulated one by one. `src/sim/town/`: `index.js` (sim.town), `folk.js` (households, jobs, cards), `needs.js` (needs, cupboards, dishes, list, spoiling), `days.js` (decisions and everything people do), `floors.js` (places and ways indoors, lift, where a thing goes), `kids.js`, `ties.js` (who likes whom, memory, talk), `stories.js`, `money.js`, `pastimes.js`, `names.js`. The game: `src/play/town/life*`. Contract: INTERFACES.md, "town, common part and residents".

## How it works
- **Households** come from `household(id)` (homes), because beds are made for them. The seed of a person is chosen so that grey hair and size fit the age. 50 work in the ten shops, 14 are the port's own people and 12 the hub's (same person, same face).
- **The loop** (`Days.life`): `choose()` scores what is possible now, adds a little chance, takes the best and runs it to its end. Every candidate carries its reason. Duty beats everything; what no longer fits before it is not offered. `r.errand` (stories) and `r.play` (a game) join in at the same place.
- **Needs** are worked out when somebody asks. `order` belongs to the home.
- **Goods**: portions come out of real packs, empty packs go into the bin, old food is thrown away, a new thing is carried to its place. `trade.check()` must stay empty.
- **Money** (`money.js`): one `move()` for everything, `check()` must be 0. Wages come out of the till at the end of a shift (port, hub and other employers: from outside), rent on Monday, power bill on Wednesday, pension on Thursday at the post office, pocket money on Saturday. Who is short buys only the basic things, drinks no coffee outside, borrows, breaks the tin.
- **Small children** (under 8) are never alone: `gather()` in `Days.out` takes along whoever would stay behind; somebody brings them to the bus and meets them. The child hangs on the hand (`sitAt`), so it goes wherever the grown-up goes. One parent always works by day.
- **Ties**: one record for two people. Liking grows with talks and help and falls with quarrels. **Memory**: up to 26 things of the last two weeks that really happened (`remember`). A talk (`exchange`) tells the most interesting one the other does not know; the other keeps it and tells it on.
- **Cards** (`tales.js`): a tie keeps the last five things that really happened between two people (`fact`), and the card says one of them ("Sat at Theo's table yesterday and stayed longer than planned"); without a fresh fact a sentence that fits likes, work or distance, always the same for the same pair and never twice on one card. `tale(r)`: one or two sentences from story, memory, money, ties.
- **Stories**: crush, bicycle in the hall, music through the floor, a postcard in a book, one long table, loan, lost cat, bad knee, surprise party, at most five at a time, each a task that gives people errands and writes down what came of it. Presents, soup, loans in them are real. Good, friendly and cool ends.
- **Closed floors cost nothing**: a walk indoors is a waiting time of the same length, `r.pos` says where somebody is. Opened floors show people where they are.
- **The game** gets the very list the simulation chooses from, adds a few cards of its own, and pumps time itself (`sim.advance`): fast while something is done, slowly while one thinks, not at all during a small game.

## Numbers
A day: about 550 meals, 700 packs, 750 trips, 60 visits, 600 real pieces of news told, a third of them passed on. Residents alone about .1 ms a tick (`COST=1`).

## Mistakes worth knowing
- One field name for two things (`r.up`, `r.carry`) sent people back to bed after breakfast and nearly lost goods.
- While somebody backs off a road `p.grid` is 'back': the way out was searched on the wrong ground and people stood under parked cars all day. `p.from` keeps the real one.
- Whoever checks something before a `yield` has to check it again after it (music on the green had ended meanwhile).
- Households must exist before any other part of the town starts (`settle()` in `index.js`).

## Tests
`node tools/town/days.mjs hours start day [full]` with `LOOK=n4:1` (opens floors, prints jumps), `WHO="Name"`, `HUNGRY=1`, `PLACED=1`, `MONEY=1`, `STORY=1`, `COST=1`, `SEED=n`; it always prints children alone, people who do not get on, goods and money that do not add up. `tools/town/liferules.mjs`, `tools/town/lifetest.mjs`; the game by real touches in the page: `DIST=dist-you tools/slot.sh node tools/town/lifetouch.cjs old|shift|heart 412x915 shots/you/x_ [quit=5]`. Pictures: `tools/town/look.sh name 1100x760 "t=1140&run=60" js...` (`see(r)`, `until(f, minutes)`).

## Next
Roof garden and washing lines of Linnet Court, illness, clothes that wear out, more stories (a lodger, a garden prize).

## Paused on 26 December: exact next steps
1. "One ordinary day" by real touches (`tools/town/lifetouch.cjs`): only `heart` at 915x412 is played to the end (3 stars, clean leaving), on a build before the shorter waits. Still to do: `old`, `shift`, `heart` at 412x915, `old`, `shift` at 915x412, and leaving half way (`quit=5`). `shift` has not been played in a page at all.
2. Look at the pictures: walls in front of the person (now lowered through `E.rig.t`), street view outdoors, the lift, a child led by the hand.
3. After the last changes (new stories, cards, shorter waits, rest in the morning) run 48 h with everything again, two seeds: `SEED=7 COST=1 STORY=1 node tools/town/days.mjs 48 360 1 full`. The last full runs (seeds 7 and 23) were clean before them.
4. Difficulty: `lifetest.mjs` with skill .2, .5, .9 for all three; aim: one star, two, three.

## Changed by trade while folk was paused
- `days.js`: whoever did not find something in a shop does not go there for it again for seven hours (`H.none[shop + item]`). Before that one resident asked for flat bread 77 times in five hours.
