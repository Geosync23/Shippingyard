# Games: what was learned building the kit and the first jobs
How to write a game: docs/GAMES.md. This page is what the code does not say.

## The kit (`src/play/kit.js`)
- Hangs into `E.before` (scripts, figure, hooks) and `E.camera`; `ui.frame()` calls `play.overlay()` (close-up tables) and `play.frame()` (pin, clock, button). While a game runs the body has the class `play`: all other interface is hidden by CSS, `ui.tap` and the keys go to the game.
- **Real work**: `K.want/take` puts a claim into `core.claims`; the simulation's worker then stands in the generator until `done()` or `hand()`. `K.clear()` hands everything back, so leaving half way is safe without any code in the game. `hand()` after changing the subject is the neatest way: the van game writes the player's place into `j.s.place` and lets the worker lay it there with the right movement.
- **Waiting is the enemy.** Work comes at the pace of the port. Order two or three pieces ahead (`K.want` in a queue), run the simulation at speed 12 to 16 while none is ready and at 1 to 6 while the player thinks. A piece that is `mine` waits, whatever the speed.
- **Too rare**: raise a chance of the simulation for a moment (`hub.jamChance`) and put it back in `finally`. The event stays the simulation's own.
- **Tables** draw their own small scene after the port. With a background the port is not drawn at all (saves the phone); `T.hidden = true` while waiting shows the port instead of an empty desk.
- The autopilot must use `K.hand`: it found buttons hidden under signs that a scripted answer would have missed.
- A game with `time` starts at its hour: near = clock wound on, far = the page opens again (`window.name`, see ui.md).

## The jobs in the hub, without their theme
| Game | What it is | What makes it hard | Consequence |
|---|---|---|---|
| Nobody can read this (`label.js`) | suspects and clues on the sides of a thing you turn | more names, less ink, a false old label, sometimes nobody fits | a wrong answer is written into the parcel's history |
| Stop by stop (`van.js`) | put unknown numbers in order into shelves that fill up | heavy only below, half full van, chute that does not wait | parcels stand in the real van where they were put; seconds of searching |
| Nothing moves (`jam.js`) | pick-up sticks: which few pieces lie on the wedged one | glass must not fall, new parcels keep landing | what breaks goes to the repacking bench |
`riddle()` makes riddles and throws away every one that does not have exactly one answer (`agrees()` is the test for it). `found()` = longest row of stops in the order of the shelves.

## One parcel, everybody (`src/play/story/`)
The playable story of the package. `index.js` leads one real parcel (`sim.story`, goods) from the ship to a shelf on Main Street and gives the player whoever has it in their hands. Every job is a scene; what it returns decides about the next ones.
- **Jobs in order**: lasher or customs officer (turn about, `extra.js`), quay crane (terminal's `shift(K, {crane, unit, moves: 1})`), yard tractor with a full cup of tea, unloader, label desk (only if the unloader laid it label down), van loader, courier at the bells, the one who waited: first cut, a place for the thing. Options: whole way, last mile from the hub, glass, birthday.
- **What stays** (`F`): `rough` of a job becomes `dent` 0 to 3 (`fate.js`; glass suffers sooner), shown on the box and the thing at the end (`ui.unbox({state})`). Label down: the flag "unreadable" is set in the real parcel, so six real cameras fail. Wrong name typed: `astray`. Bad place in the van: the courier climbs. Nobody at the door: a real card, the resident walks to the post office. Locks forgotten: the box comes off with a jerk. `echo` is the sentence the next job begins with.
- **Work is claimed before it is due**: `K.want('hub.unload', {test: this parcel})`, then `K.nap(until)` runs the simulation at full speed behind a sheet with clock, stations and facts of `sim.story`. A piece of work that somebody else already did is simply skipped; the story never waits for something that cannot come.
- **Hours**: Main Street gets its small round at 17:26. The whole way starts at 12:18, the last mile at 15:25; options may have their own `time`. What is not in the van by 17:30 "sleeps in a cage": an ending of its own, like the card in the letter box.
- **The courier** is made of the pieces of roads' game (`kitOf` in `town/courier.js`: drive into the bay, find the number, run, bell, stairs, door). A bad place in the van means twelve parcels on the shelf and most labels to the wall. `story_door` is only the spare part for a visit that was missed.
- **Waiting** (`K.nap`): the real place at full speed above a plate with clock, stations, facts and small questions with true numbers (`quiz.js`). Drawn every second picture, 55 ms of simulation in each. `K.naps` = real seconds of the waits. `job()` stops the simulation while a card is read, otherwise somebody else does the job meanwhile.
- **Another thing every time**: the world always starts the same, so the game remembers the last twelve things (`story.seen`) and wishes for others (`S.next(like)`); the glass option wishes for glass.
- A scene can be tried alone: `node tools/play.cjs story_xray ..` (also story_lash, story_wall).

## How hard is it (tools/playmany.cjs)
Many plays without a picture for four kinds of player: good (.95), average (.7), clumsy (.35), lazy (takes the first thing at hand). Wanted: good 3 stars, average 2, clumsy 1, lazy 0. Measured (stars good / average / clumsy / lazy): label:none 2.5 / 1.5 / 1 / 0 · jam:one 3 / 2.8 / 1.6 / 1 · jam:glass 2.8 / 2.4 / 1.6 / 0 · jam:night 2 / 1 before what falls on top was counted as needed. jam:night now 2.6 / 2.2 / .4 / 0 · label:first 3 / 1.8 / 1 / 0 · label:rush 3 / 1.6 / 0 / 0 · van:calm average 2.3, clumsy .5, lazy 0, then made a little kinder · van:late average 2.3, clumsy 1.5 (four or five runs each). A jam ends after 90 seconds: the colleagues lend a hand, no points for it.

## Weak
Sounds of the games were never heard. Nobody but the autopilot has played: how hard the levels are is a guess (stars: `score` limits in each file). Handwriting depends on the fonts of the phone. No game yet uses the walking figure for more than the test.

## Every game by real touch, 26 December (tools/play/touch.cjs, skill .85)
| Game (level) | Upright | Sideways |
|---|---|---|
| Quiet hands (first) | 2 stars | six boxes, 275 s |
| Small and strong (small) | 3 | 3 |
| Yard tractor (first) | 2 | 3 |
| Last in, first out (hardest) | 3 | 2 |
| Customs (hardest) | 1 | 2 |
| Shift leader | 3 | ran, not to the end |
| Locker nineteen | several shifts, 11 minutes | several shifts |
| Nobody can read this (first) | 2 | 3 |
| Nothing moves (one) | 3 | 3 |
| Stop by stop (calm) | 3 | 3 |
| One parcel, everybody (whole) | 2 | earlier the same day in all four ways |
| Before dawn, Oldest in front, The morning queue (hardest) | 2, 2, 2 | 2, 2, 2 |
| Eggs last | 3 | ran; a customer whose bags were full could never leave: mended |
| Three floors up | 3 (stack) | 3 (first) |
| One ordinary day | 3 | 3 |
| The pass, The last reel (hardest) | 2, 2 | 2, 2 |
| The keys to the market (one day) | 3, after a crash at an empty berth was mended | 3 |

## The jobs of Main Street, afternoon of 26 December
Every house except the hotel has a game now. All were played with simulated touches (`tools/play/touch.cjs`) in Chromium, not on a phone. "End" = the result sheet was reached, without errors and with nothing left over.
| Game | Id | House | Upright | Sideways | Left half way |
|---|---|---|---|---|---|
| Lovely | `lovely` | Split Ends | end (4 levels between both shapes) | end | yes |
| By heart | `byheart` | pharmacy | end | end | yes |
| Behind glass | `window` | Needle and Tide, Copper Pan | end | end | yes |
| Round the corner | `carry` | Mole End Furniture | end | end | yes |
| A colour in mind | `paint` | Hobb's Hardware | end | end | yes |
| It crackles | `radio` | Wire and Valve | end | end | yes |
| One key is wrong | `piano` | The Loose Halyard | end | end | yes |
| Who first | `triage` | Quay Clinic | end | end (storm, before the last tuning) | yes |
| The other sock | `socks` | Soap and Tide | end | end | yes |
| Hold still | `still` | Paws and Claws | end | end | not tried |
| What happened here | `claims` | Ledger and Pine | end | end | yes |
| Counts to eight | `eight` | The Second Half | end | end | not tried |
| The torn card | `torn` | Say It Twice | end | end | yes |
| The right shelf | `shelve` | Linnet Library | end | end | yes |
| The tallest pile | `pile` | Lantern Books and Toys | end | end | not tried |

Also finished today: the shift leader and Eggs last sideways, the market's whole week (7 of 7 days, one star for the tester), Locker nineteen in both shapes with all four jobs of hub and town (it has no end of its own: after each shift one chooses "Enough for now").
The tester knows the answers and only plays them badly on purpose. How hard a game is for a person has not been measured.

## Next, exactly
1. On a real phone: is each new game understood without help, is the finger in the way, are the waits short enough (`G.ui.play.K.naps`)? If one is over 15 s, put a small job in the middle.
2. Difficulty after people have played: all numbers of the levels are in `src/play/town/levels.js`, the scores in `rules/*.js`.
3. A game for the hotel. Jobs of these shops in Locker nineteen (a line in JOBS of `port/life/rules.js` with WHY, AFTER, MEET, GOOD and BAD).
4. The autopilot of the kitchen (`town/life/minis.js`) sometimes taps where nothing is; the game goes on.
