# The interface from the inside (`src/main.js`, `index.html`, `src/ui/*`, `src/sound.js`)
**Identity**: white enamel sign plates with a dark rim, dark blue-black ink, one accent (signal yellow), Overpass. The international signal flags are the pictures of the interface: a place or page has a flag, the loading page hoists L I N N E T. Ship, box and parcel cards wear the thing's own colour with stencilled lettering (`stencil()` in dom.js). No gradients, no glass, nothing under 13 px.

| File | What |
|---|---|
| `dom.js` | `live(fn)` section that rewrites itself only when its HTML changed and never while a finger is down (a tap would be lost); `pic(draw)` sharp canvas; words for times; `data-sel="box:12"` on anything leads to that thing |
| `shell.js` | `UI` = `E.ui`: clock, speeds, news, places, settings, sheet, marker, follow, standing inside a cabin (`stepIn({name, at, fov, sel})`), `center()` shifts the camera beside open panels |
| `cards.js` | one function per kind of thing; `any()` shows `facts(sel)` or `title, text` of a view for everything else |
| `places.js` | viewpoints, `cabin()`, `bridge()` · `flags.js` flags and icons · `booth.js` portraits (small render with readback) |
| `bayplan.js` | `stow()` reads where boxes stand on a ship from their position, `drawBay`, `drawSide` |
| `draw.js` | yard map, berth plan, hub map, for pages and big screens (`LIGHT`, `DARK`) · `wall.js`, `screens.js`: `E.ui.screen(name, w, h)` |
| `control.js`, `pages/*` | the control room; data through `ctl.data('terminal')` = `sim.terminal.ui()`, at most four times a second |
| `charts.js`, `record.js` | bars and lines with readout and table; a recorder for what parts do not remember |
| `film.js` | director: `shots()` lists what could be shown now with a score, `pick()` avoids repeats; `lapse(ship)` |

**Why so**: on a phone the control room covers everything and `E.noDraw` stops the picture while the simulation goes on. Turning and zooming keep following, moving away stops it (`rig.pan` is wrapped). Series colours are three steps checked for colour blindness; red and yellow are kept for states.
**A menu for games** can be one more `D(...)` line in the dock and a `...Panel()` method.
**Mistakes made**: main.js imported files that were not written yet and stopped everybody's build: write first, import last. A panel opened in a `click` must fill itself at once although a finger still counts as "down".

## State
Tested with real taps by `tools/uitest.cjs` in software rendering at 915x412 and 1280x800; at 412x915 only by pictures so far.
**Not tested**: a real phone, smoothness, sound (built, never run, not even switched on in a browser). Without data so far, because terminal, landside and hub were not registered: berth plan with calls, crane, train, vehicle visit and parcel cards, gate, rail, customs, reefer, alarm and hub pages, charts with hours, cabin view, bridge view, ship time-lapse. The wall screens have never been looked at.

## Next steps, in this order
1. When `terminal`, `landside`, `hub`, `crew`, `story` are in `src/sim/parts.js`: `node tools/build.mjs --out=dist-ui`, then uitest at all three sizes, look at every page with real data, correct field names against docs/INTERFACES.md.
2. Cabin: use `cabinView(id) -> {pos, target}` of `src/view/cranes.js` (places.js now guesses, and asks for a `cabin()` that nobody has). Bridge: check the eye point against the ship model.
3. "Open the doors" and "Look inside": set `unit.doors`, show the goods with `src/goods/unbox.js`; "Follow its story": show the beats of `sim.story.now`.
4. Sound: switch on in the test and catch errors; water strength from `src/shared/waves.js` (harbour), lapping at the quay and at hulls, louder near the water; no storms (take the word out of `WX` in shell.js).
5. Opening view upright shows too much sea: aim further north. Film: check every shot for cameras inside things.
6. Look at each wall screen; measure the cost of cards, portraits and maps with ships in port.
