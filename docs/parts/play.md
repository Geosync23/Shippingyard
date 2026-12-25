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

## Weak
Sounds of the games were never heard. Nobody but the autopilot has played: how hard the levels are is a guess (stars: `score` limits in each file). Handwriting depends on the fonts of the phone. No game yet uses the walking figure for more than the test.

## Next
Courier and shop jobs on Main Street (figure, doors, `shop.*` jobs of trade) · a shift at the hub that strings the three jobs together · stars shown on the cards of the places.
