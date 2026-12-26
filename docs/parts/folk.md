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
- **Stories** (Town talk): `stories.js` (engine, ten kinds), `stories2.js` (eight more), `events.js` (what really happens in port, hub, shops and weather, and who was there to remember it). Up to eight threads at once, five under way when the page opens (their first step is some hours old), nobody in two at a time, two days of rest for a person in between. A thread is a task `tell_<kind>(S)`: `step()` writes a sentence, `errand()` gives somebody something to do and waits until it is done, refused or too late, and every turn depends on that. `S.next` = what everybody waits for (`WAITS`). Presents, soup, loans, eggs, parcels in them are real. Started by events: *plate* (a late shift with its real reason), *handed* (the courier left a card, the neighbour fetches the parcel and opens it), *fridge* (the grocery's fridge stops), *quest* (something was missing in the shop again and again), *rumour* (a real purchase that grows with the number of people who know).
- **Things of a story** in a home: `H.tokens` = [{id, k, at, from}], pushed by `Stories.token()`, drawn by homes (letter, note, dish, cake, soup, eggs, bag, parcel; at doormat, outside, table, hall, bed). Real lots in `H.placed` are never listed.
- **Another day**: `pack()` / `resume()` for followed threads. The task runs again, without waiting, over the steps already told, with the same people (`S.cast`, chosen values in `S.v`), and goes on from there. `today` (engine.js) changes which stories a day has; 0 with `?test=1`.
- **A new kind**: `cast_x()` -> `{who, title, v}` or null, `*tell_x(S)`, a line in `KINDS2` and `WAITS`, the number of people of the cast in `resume()`. Values drawn by chance that appear in a sentence belong into `S.v`, people who join later go through `join(S, f)`.
- **Block C, people**: homes with x0 > 606 are small flats (couples, singles, few old ones). `employ()`: the first 232 people keep their jobs; the businesses of block C (`LATER`) take the new residents first, then those who worked out of town. Three new residents work at home (`HOMEWORK_C`), one of them on a novel.
- **Evenings out** (`outings.js`): planned on opening, at 10:10 and at 16:40. O = {kind two | birthday | film | solo, who, at, end, why, book or show, came, res}, emitted as `town.outing` when over. `free()` looks at work, way and bed, `reason()` at what is really so (anniversary, dishes, empty cupboard, Friday). `r.outs` = plans of a person, `outings.ui(r)` = the sentence on the card. `next/leave/due` keep the time free in `choose()`. Birthdays sit at the long table (`book.long`). Who was alone at the pictures may meet somebody in front of the posters (`home2`).
- **Body, books, sport** (`habits.js`): `r.ill` = {k, what, name, bad, until, rx, seen, off}; accidents come from what one does (`look()`), clinic, pharmacy, sofa. `r.loans` = [{lot, n, due}]: lots stay the library's, are carried in `r.carry` on the way back; some are late when the page opens. `r.fit`: those who like to run, and those with good intentions, who lose heart day by day; many more of them when the real month is January.
- **When a floor is opened** just after the start: `r.fresh` people are put where their first activity is, or on a seat (`floors.sitDown`), not walked in from the door.
- **Evening street** (`outings.js`): `stroll` (alone, with somebody of the household, or with the dog of the home, morning and evening), `air` (somebody on the step); how many at once: `aim`, `dogsOut`, `airing`.
- **Names**: at most three residents share a first name (`FIRST2`); posts are written out for cards in `POST`.
- **Roof** (`roof.js`, n4 only, `r.at == 'roof'`): coffee, stars, watering, washing on the line (`town.washing.n4`). No grid up there: straight lines, `P.line(p, x, z, HEIGHT, v)`, the fourth value is a height, never a direction.
- **School** (`kids.local/atSchool`): as soon as `town.biz.school.attend` exists, children whose hours fit (from 07:35 to 15:45) walk to Bell School, small ones by the hand of whoever has most time, from eight on alone; `yield* school.attend(p, {r, now})` keeps them until the end, `now` = the page opens during lessons. The others go to the club in town by bus. What comes back (best, friend, glove, sick, late) goes into diary, ties and the story "One glove". `r.trip` to a shop is now worked out from the real way.
- **Bus stops for children**: `kids.stop(k, r, back)` = the stop where the bus really lets them out; `kids.back()` keeps the time before it free. Children only ride towards the town.
- **Stories of block C** (`stories3.js`): lantern, question, novel, recipe, bookmark, fit, fever, lovely (after a haircut at Split Ends). `evening(S, mk, hint)` waits for a real table or film and says whether everybody came.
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
`node tools/town/days.mjs hours start day [full]` with `PACK=1` (packs all threads and carries them on in a second simulation), `LOOK=n4:1` (opens floors, prints jumps), `WHO="Name"`, `HUNGRY=1`, `PLACED=1`, `MONEY=1`, `STORY=1`, `COST=1`, `SEED=n`; it always prints children alone, people who do not get on, goods and money that do not add up. `tools/town/liferules.mjs`, `tools/town/lifetest.mjs`; the game by real touches in the page: `DIST=dist-you tools/slot.sh node tools/town/lifetouch.cjs old|shift|heart 412x915 shots/you/x_ [quit=5]`. Pictures: `tools/town/look.sh name 1100x760 "t=1140&run=60" js...` (`see(r)`, `until(f, minutes)`).

## Next
Roof garden and washing lines of Linnet Court, illness, clothes that wear out, more stories (a lodger, a garden prize).

## Checked on 26 December
- One ordinary day, node (`lifetest.mjs`, three or four seeds each), average score for clumsy / average / good: old .44 / .62 / .99 (cooking and purse decide; the good autopilot now looks at the budget), shift .51 / .72 / .86, heart .53 / .69 / .92. `day.js` offers a hot lunch or the shopping for it from 10:40 in *shift*.
- Children: `kids.coats(r)` before every door: either nobody small stays behind, or the grown-up stays too. A child holds one hand only.
- `days.mjs` prints STAYED for every child whose school day overlapped with a child that really stayed at home; the number that counts is `stayed` in the last line.
- Not looked at in a picture: the lift from inside. Not tested: a real phone, sound.

## Changed by trade while folk was paused
- `days.js`: whoever did not find something in a shop does not go there for it again for seven hours (`H.none[shop + item]`). Before that one resident asked for flat bread 77 times in five hours.
