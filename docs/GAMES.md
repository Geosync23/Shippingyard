# Games on top of the simulation
A game takes over real work of the port and hands it back. The stage for all of them is `src/play/kit.js`: scripts, figure, camera, thumbs, signs, stars. What makes a game good comes first.

## Rules
1. One simulation. A game never makes its own ship, truck or parcel; it takes a real job and gives it back, also when the player leaves half way.
2. The port goes on around the player. Being slow has real consequences (a truck waits, a ship leaves late), being gone has none.
3. Scores come from what happened in the simulation.
4. One thumb, upright (412x915) and sideways (915x412); keys and mouse as well. Explained in one sentence, then by doing; further rules at the first mistake (`K.teach`).
5. Every game feels different: change what the hands do, not only the scenery.
6. **It must be interesting without its theme**: a decision or a skill, a risk, a reason to try again, rules that grow with the levels. Something to do within five seconds of starting. Never ten seconds of waiting (`H.idle`).
7. Nothing appears or vanishes in sight. Leave everything as the staff would have left it.
8. Short, plain, warm, dry humour. Invented names.

## Files
`src/play/reg.js` register and moods · `kit.js` the stage · `hud.js`, `play.css` signs and buttons · `walk.js` the figure · `all.js` one import per group (**write the files first, import last**) · `test.js` hidden game `_kit`, uses every part · `src/play/<group>/*.js` the games · `tools/play.cjs` the autopilot run. The menu builds itself from the register.

## A game
```js
import { game, scene } from '../reg.js';
game({ id: 'vanload', mood: 'hands', group: 'hub', order: 20, pic: 'van', name: 'Last in, first out', line: 'One sentence that makes curious',
  pitch: 'Two sentences more.', mins: 4, go: 'Start', steps: [['drag', 'First'], ['think', 'Second'], ['clock', 'Third']],
  options: [{ id: 'a', name: 'Quiet street', text: 'Ten parcels' }, { id: 'b', name: 'Old town', text: 'Twenty, two of them awkward' }],
  time: { from: 300, to: 450, m: 400 },     // minutes of the day in which this work exists. Else the game begins at m: clock wound on, or page opened again
  shot: { at: [540, 1, -300], d: 80, yaw: 296, pitch: 26 },   // what the menu looks at
  *script(H, c, K) { /* c.option = chosen level */ const r = yield* H.play('load_one', { n: 10 }); return { score: r.score, title: 'All in', text: '..', rows: [['Parcels', 10]] }; } });
```
- `mood`: `steel, hands, think, people, live, run` (question of the menu; `_` = hidden). `group: 'hub'` = green papers and roof off. `pic`: a pictogram of `src/ui/pictos.js`.
- `options` as a list: the next one opens with one star. As a function `K => [..]`: your own `stars`, `locked`, `lockText`. `extra(K)` returns HTML or an element for the page.
- End: `score` 0..1 (stars from .32, .6, .84) or `stars` 0..3; `next: {id?, option, label}`; `quiet: true` leaves out the card.
- A **scene** is a piece others can use too: `scene({id, name, role, line, *play(c, K, H) -> {score, note}})`, played with `H.play(id, ctx)`; it is cleaned up after itself, and an error in it does not stop the game.

**Scripts** are generators: `yield 2` waits seconds of play, `yield () => test` waits until true, bare `yield` one frame and gives back dt, `yield* other()`. Leaving calls `return()`: **clean-up belongs into `finally`**. Hooks, controls, spots, tables, cameras and open work are taken away by the kit.

## Real work
```js
const j = yield* K.take('hub.shelve', { test: s => s.van == V, wait: 30 });  // null when none came
j.s            // the subject: { parcel, van, place }, see INTERFACES.md
j.done()       // I have done it and left the same end state
j.hand()       // the staff does it after all (its normal() runs)
```
While it is `mine`, the worker of the simulation stands there and waits. Whatever is open at the end goes to the staff by itself. `K.want(kind, o)` is the same without waiting (`j.state`: wanted, mine, done, back). Kinds: `grep -rn "core.job(" src/sim`.

## The kit `K`
| | |
|---|---|
| `E, sim, ui, THREE, t` (seconds of play), `port` (upright?), `rng, hm, esc` | |
| `on({update(dt), camera(dt) -> true, tap(sel, x, y), down, move, up (.., id), drag(dx, dy), zoom(f), key(code, down), clock: () => [big, small, 0..1, urgent], bot(dt, skill), all})` | hooks, newest first; returns off(). `all: true`: every finger goes to you. update gets 0 while paused |
| `goal(title, line, place, label)` | sign and pin. A place: `[x, y, z]`, a person's index, `{kind, id}`, a function |
| `spot({at, r, label, go, when})` | something near the figure for the big button · `button(label, go)`: the big button without a figure |
| `lever({label, axis: 'y'\|'x', side: 'l'\|'r', spring, min, max, v, keys: [less, more]})` -> `{v, down, off()}` · `key(label, {side, key, go, up, main})` -> `{down}` | several fingers at once |
| `layer(cls)` | empty full-size element for your own controls (`pointer-events: auto` on what can be touched) · `safe` = pixels taken by the kit's signs |
| `say, talk*, ask*, phone*, toast(text, 'good'\|'bad'), flash, teach*(key, title, text, steps), fade*(fn, text)` | words. `*` = `yield*` |
| `w.choose*, w.hold*, w.needle*` | small tests of the hand, 0..1 |
| `cam({at, yaw, pitch, d, fov, k, shift: [x, y]})`, `eye({pos, look, fov, roll})` or functions; `orbit(true)` | cameras. `d` is widened upright, `exact: true` keeps it. Orbit gives the port's camera to the fingers |
| `figure({role})` -> `K.me`: `put(x, z, ry, grid)`, `go*(x, z, {grid})`, `take('scanner')`, `pose`, `frozen`, `fence(x, z)`, `x y z ry grid v` | a real person on the grids of `sim.nav`, through real doors and stairs; from above on request |
| `table({bg, eye, look, fov, size})` -> `{scene, camera, grab({objs, plane, onGrab, onMove, onDrop}), ray, on(x, y, h), screen(v), keep, close()}` | close-up stage in three.js for things in the hand |
| `speed(n), sfx(name), buzz(ms), save, load, set {invert, look, buzz, above}, fork(gen)` | |
| `bot {skill}`, `hand.tap*(x, y)`, `hand.press*(element)`, `hand.drag*(x0, y0, x1, y1)` | the autopilot touches the real controls, with reaction time, limited speed and, with little skill, a shaky aim |
`H`: `play*, card*(role, name, line), idle*(until, text, cap), results, total()`.

## What proves a game
```
DIST=dist-you tools/slot.sh node tools/play.cjs <game:option> 412x915 shots/you/x_ "t=600&run=60" skill=.9
```
Run it with skill .9 (wins), .4 (gets through, not three stars), `none` (loses or waits, never breaks), `quit=9` (leaves half way: `claimsLeft 0`), in both shapes; look at the pictures. Then one day of `simtest` with nothing changed.

## What exists
| Game | Mood | Files | State |
|---|---|---|---|
| (port) quay crane, tug, stowage, yard tractor, customs, shift leader | | `src/play/port/` (terminal) | in work |
| Nobody can read this | think | `src/play/hub/label.js` | five levels; job `hub.code`; a wrong answer really sends the parcel to a stranger |
| Stop by stop | hands | `src/play/hub/van.js` | four levels; job `hub.shelve`; 05:00 to 06:55; the parcels stand in the real van where the player put them |
| Nothing moves | hands | `src/play/hub/jam.js` | four levels; job `hub.jam`; while it waits for a jam the belts jam more often; what breaks goes to the repacking bench |
| Three floors up | run | `src/play/town/courier.js` | four levels; jobs `courier.drive`, `courier.trip`; 07:42 to 10:40; the parcels, the names on the bells and who opens are real; scene `courier_door` for one parcel |
| One parcel, everybody | live | `src/play/story/` | four ways; one real parcel, up to nine jobs, what you do to it stays; notes in `docs/parts/play.md` |
| The morning queue | people | `src/play/town/barista.js` | four levels; notes on all five in `docs/parts/games-town.md` |
| Eggs last | people | `src/play/town/till.js` | four levels; job `shop.till`, real customers |
| Oldest in front | think | `src/play/town/shelf.js` | four levels |
| Before dawn | hands | `src/play/town/baker.js` | four levels |
| The keys to the market | run | `src/play/town/week.js` | three levels: a day, three days, a week, in the real shop |
| Fifteen jobs in the shops of Main Street | | `src/play/town/{lovely,byheart,window,carry,paint,radio,piano,triage,socks,still,claims,eight,torn,shelve,pile}.js` | what each is and takes: `docs/parts/games-town.md`; what was tested: `docs/parts/play.md` |

| One ordinary day | live | `src/play/town/life.js`, `life/day.js`, `life/minis.js`, `rules/life.js` (folk) | three real residents a day: supper for three on a small purse, the morning before a late shift, somebody upstairs. `node tools/town/lifetest.mjs old\|shift\|heart skill seed` plays it without a page |
## Ideas
Pilot · yard crane · belt sorter · berth planner · night at the hub before Christmas · one box and everybody who touched it · the box without papers · the last ship of an old captain · detective with the history of a box · something in container 14.
