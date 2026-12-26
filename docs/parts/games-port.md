# Games of the port
Code: `src/play/port/<game>/`. Every game has four layers: **rules** (no picture, no simulation), **job** (the rules meet the real port), **run** (camera, thumbs, words), **index** (levels, register). Rules and job run in node, so balance and hand-back are tested without a browser.

| Game | Id | Rules | Meets the port through | Tests |
|---|---|---|---|---|
| Quiet hands (quay crane) | `crane` | `crane/hook.js` | `core.job('crane.move'`, `'crane.cover')`, `crane.pilot` | `tools/play/hooktest.mjs`, `cranetest.mjs` |
| Nose to the wall (tug) | `tug` | `tug/water.js` | the ship's `track`, `boat.hand` | `tugtest.mjs`, `tugport.mjs` |
| Last in, first out (stowage) | `stow` | `stow/plan.js` | `T.calls.bayFor`, `T.calls.fix` | `stowtest.mjs`, `stowport.mjs` |
| Nothing is tied down (yard tractor) | `truck` | `truck/rig.js` | `vehicle.wheel`, `T.fleet.give` | `trucktest.mjs` |
| Three people, one port (shift leader) | `lead` | `lead/rules.js` | faults of cranes, `vehicle.hold`, reefer alarms | `leadtest.mjs`, `leadport.mjs` |
| Anything to declare (customs) | `customs` | `customs/cases.js` | `customs.settle` | `customstest.mjs` |

In the browser: `DIST=dist-you tools/slot.sh node tools/play.cjs crane:hold 412x915 shots/you/x_ "t=600&run=20" secs=400 every=25 skill=.9`. Games with a ship coming in need `&due=F1.feeder` (or `B1.ocean`, `B2.panamax`).

## Quay crane
- **Mechanic**: the load is a pendulum. Stop the trolley and the box goes on; follow it and it hangs still. Everything is steeper than in life (`G`), so that a swing takes 3 to 6 s and can be read by eye.
- **Two views**: from the side, with quay, water and hold sawn open (`hud.js` `ground`, `well`); from the cabin. One thumb steers both ways in the side view, two thumbs in the cabin.
- **Pilot**: as long as `crane.pilot` is set the machine does not move the crane; `CraneJob.write()` sets trolley, hoist and sway every picture, value and previous value alike. Driving along the quay and moving the boom stay with the machine (`auto` in quay.js).
- **Landing**: the offset is taken before the guides pull (`goal.aim`). Below .3 of the tolerance = dead centre. In the hold the guides begin at the top of the shaft (`goal.mouth`).
- **Cones**: a deck box hangs quietly over the truck for 1.5 s until the pinmen are done.
- **Consequences**: a hard landing damages the real box (`T.damaged`), waiting trucks wait, the ship's time moves.
- **For other games**: `shift(K, {crane, unit, moves: 1, tol, assist, line})` plays the move of one given box.

## Tug
- **Mechanic**: a very heavy body that slides. Push at an end and she turns, in the middle and she slides. Without a line one can only push; made fast one can also hold her back. The bars on the board are green while the speed fits the distance (`ideal`).
- **The ship**: `TugJob` replaces `step` and `pose` of her track. `arrive()` in the harbour goes on reading `T.s` and `T.done` and knows nothing of the game. On leaving half way a new track from the present pose to the berth is laid into the same object.
- **Ships do not come on command.** The page opens again with `due` (`window.name`, `sim.due`): the berth is empty and a ship is just turning (`callNow`, `ship.near`).

## Stowage
- **Mechanic**: boxes come one by one, one or two can be kept aside; low port numbers must end on top. Later weight, sockets for cold boxes, balance. The voyage afterwards shows every mistake as a box that is dug out.
- **Real**: the bay is one that no crane has begun, the boxes are real exports from the yard. `fix()` stores the plan; dispatcher and crane follow it (`w.planned`, `u.planned`). Test: 43 of 44 boxes stood where planned. If no such bay exists, the game is played with invented boxes and says nothing about cranes.
- Stars compare with a planner that sees everything (`solve`), so an unlucky deal is not the player's fault.

## Yard tractor
- **Mechanic**: the box only lies in its corner guides. Speed times bend makes it lean; beyond 1 it slides (real damage). And stopping to the hand under a crane.
- **Real**: `traffic.drive` hands the way to `v.wheel` and waits until the truck stands there. Orders, queue, crane and box stay those of the port. No new trucks are sent to a crane while the player is on the way there.
- The tail does not catch on posts and the ends of the stacks: the lanes are too narrow for that to be fair.

## Customs
- **Mechanic**: papers that do or do not add up, and a picture in which every material shows at its own power. Slide the power, tap on what does not belong, open there. Every step costs minutes of the shift.
- Odd papers may have a good reason in the note. Later the note lies too (its numbers do not fit), and a few boxes are odd without a hint.
- **Real**: the boxes are those that wait for their papers in the yard, with their real cargo, number and weight; what the player decides is written into their history. The hidden goods belong to the game: they come from the goods list and are not in the cargo of the simulation.

## Shift leader
- **Mechanic**: triage. Trouble comes up all over the port, three people with different hands are to be sent: the right one, the near one, or one who only makes it hold (half the time, comes back in seven of ten cases). Some things cannot wait (cold boxes, captains), some grow (a truck in its lane).
- **Real**: the crane really stands, the truck really blocks its lane, the box really warms up, until somebody has been there. Leaving puts everything right at once.
- **First idea, dropped**: a leader who shares out trucks and sets the speed of the cranes. Measured over two clock hours (seeds 7 and 11): 9 or 16 trucks on a ship moved 27 or 34 boxes and 37 or 42, cranes 30 % faster gave no clear gain. Good and bad leaders ended within a few boxes of each other: the cranes themselves are the limit.

## Balance (automatic players)
| Game | good (.9) | average (.5) | clumsy (.1) | nothing | only full power |
|---|---|---|---|---|---|
| crane | 33 to 48 s a box, mostly dead centre | 36 to 45 s | 45 to 100 s, 5 to 10 knocks | 0 | knocks |
| tug | .81 to .95 | .5 to .75 | .34 to .5 | not in, or a crash | crash, .34 |
| stowage (rate) | .97 to 1 | .7 to .95 | 0 to .4 | - | - |
| customs (points) | .80 to .95 | .68 to .78 | .36 to .4 (guessing) | .39 to .48 (waving all through) | .18 to .29 (opening all) |
| shift leader (points) | .88 to .91 | .67 to .74 | .5 to .67 | 0 | .54 to .87 (only quick repairs) |
Finishing is worth one star.

## Real touches
`DIST=dist-you tools/slot.sh node tools/play/touch.cjs shots/you/x "t=600&due=F1.feeder" tug:small@412x915@secs=240 crane:hold@915x412@skill=.5@quit=30 ...` plays many games in one page load, with fingers of the browser, sheets and buttons included. `skill=lazy` presses only the buttons of sheets, `quit=30` leaves through the break sheet. A game says where fingers belong through `K.wish()` while `K.probe` is set. **Run it after every change of controls or sheets**: the automatic player of `play.cjs` skips teaching sheets, and so a sheet that froze the game stayed unseen until this test.
A new game stays hidden (`mood: '_'`) until it has been played this way; `play.cjs` and `touch.cjs` can start it all the same.

## Not tested
A real phone, real thumbs, the sound. Teaching sheets are skipped by the automatic player.

## State
All six are in the menu. Played by real touches: every game at both shapes at least once, first or later levels, with good, average and clumsy hands; sheets, finishing and leaving through the break sheet. Results in the table of balance come from the node tests.
- **Tug** was too slow by touch (four minutes and not half way). Now the ship answers: more push, 48 to 66 m at the start, the line is made fast by itself after a moment of pushing, the yellow shadow on the board shows where she will lie in eight seconds, chevrons run into the hull while you push. First level by touch: 1:16 for a good hand, 3:40 for a clumsy one; last level (two tugs, wind) 3:14; node test: 73 to 90 s good, 2:15 to 3:35 clumsy.
- **Crane** explains itself in the picture (`hud.hint`: text and a moving thumb, at most twice in a life) and never stops for a sheet. Arrows at the hook for the first two boxes. Most levels begin with the empty hook a few metres above the first box (`near`: the machine brings it there behind the curtain).
- **Every hand finishes** (one star): who struggles with one box gets a wider mark and less wind (`mercy`), the pinmen take the locks out on the ground after the second try, the quay catches a line when one end of the ship lies alongside and a winch helps (`winch`), wind on the ship dies down late, the bow tug acts by herself until she gets an order.
- **Twists**: a cat on the trailer (`halt`), the line parts (`snap`), two ports trade places (`swap`), a box full of glasses (`glass`), somebody is at the dentist (`dentist`).
- **Coming back**: `after.js`: best result per level and a word from somebody one worked with.

## Locker nineteen: a working life (`life/`, id `portlife`)
- **What it is**: one shift a day. In the morning a board with two or three cards, written from the real port (`facts`: longest queue of trucks, ship with most boxes to come off, next arrival, papers waiting, alarms, wind) and from yesterday (what went badly comes back as a second chance). A colleague says a word, the shift is one of the six games, in the evening a word more, now and then a small thing for the locker.
- **What it is not**: no money, no points, nothing locked: all six games stay open in the menu. Jobs come one after the other only so that nobody has to choose from six on the first morning (`after` in `JOBS`: shifts until somebody asks).
- **People remember**: first meeting, a good or bad last time, or how many days you were away (`greet`). They never say the same line twice in a row.
- **Locker**: `THINGS`: 18 real goods from the list of goods, each with a line and a condition. At most one per shift and not on two days running, except for three stars. A cactus for a bad day.
- **Level**: the first one not yet done well; wind, rain and night choose theirs (`level`).
- **Tug**: the page opens again for it (`pending` in the saved life), then the shift goes on where it was. Leaving in the middle of a shift costs nothing: the day has not happened.
- **Hub and town** joined on 26 December: belt patrol (jam), label desk, till at the market (eggs), cook (pass); the last two only at hours when the place is open (`hours`). First week by `lifetest`: the first of them on day four.
- **To add a job from the hub or the town**: a line in `JOBS`, `WHY`, `AFTER`, `MEET`, `GOOD`, `BAD`, `FINE`. `node tools/play/lifetest.mjs 40` plays two lives and lists doubles and the rhythm of the locker.

## Twists, second round
Wrong box (`check` in a level: the yard really sends one, `T.mixup`; the player compares two numbers on the radio), a captain in a hurry (`dare`: two boxes in 80 s), and in customs a telephone voice, a cat that walks through the x-ray picture (tap it), a cousin of the minister, a fuse (`twist` in `customs/levels.js`).

## Next
1. Truck: queues at the crane are skipped behind a curtain. Better: fewer trucks sent ahead of the player.
2. Twin lifts are not in the simulation, so not in the crane game either.
3. The tug opens the page again for every level, because a ship has to be coming in.
