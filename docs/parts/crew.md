# People and crew: from the inside
State: the port's staff is at work. About 370 people on the roster, 125 on shift, 12 day staff. Run it: `tools/slot.sh node tools/crew/soak.mjs 2.6 795 7 1` (a shift change), `.. 26 400 11` (a day). Pictures: `tools/crew/look.sh`, all roles and poses: `tools/crew/sheet.sh`.

## Files
| File | What |
|---|---|
| `src/sim/people.js`, `nav.js` | bodies as arrays, walking, stepping aside, riding, boarding; paths. Hub, harbour and world use them too |
| `src/sim/crew/ways.js` | outdoor grid from `portplan.js` and the lanes; stairs; `street()`: kerb, gaps, blockers, round standing vehicles |
| `crew/index.js` | `Crew`: roster clock, a person's shift from coach to coach, relief of drivers, what others may call, words for cards |
| `crew/roster.js` | posts, who works in which shift, titles, homes, habits, talk |
| `crew/bus.js` | crew buses, only from an hour before to an hour after a change of shift: the large one waits at the building, two minibuses on the quay. Lane 1, then lane 0 beside the sea rail (agreed with the terminal), three express stops, never under a quay crane (`spot`), one yard row, home. Staff coaches, own cars |
| `crew/rooms.js` | chairs, coffee, canteen queue and meals, changing, briefing, huts on the quay |
| `crew/cranes.js` | stairs that move with the crane, taking over in the cabin |
| `crew/gangs.js` | lashing, twistlocks, mooring |
| `crew/truck.js` | the mechanics' service truck, repairs at cranes, plugs and alarms of reefers |
| `crew/cat.js` | Mops, the canteen cat |
| `src/view/crewgear.js` | heaving lines, twistlock bins, the cat (`E.view.crewgear`) |
| `crew/jobs.js` | one generator per job: what somebody does on the post |
| `src/people.js`, `src/people/*` | the crowd picture: three draw calls, clothes, gear, poses as formulas |

## How a shift runs (clock minutes before the start: `LEAD` 66, `BRIEF` 40)
66: coaches and cars set out · 55 to 45: changing (`A.bare` 1 = own clothes, 2 = helmet off) · to 40: benches in the muster hall, foreman speaks · then on foot or by bus to the post. The new one takes the post (`post.holder`), the old one gets `s.release` and goes home: bus, sometimes a meal, changing, coach. Without a successor people leave at the end of the shift, at the latest 45 minutes after it. `report().relief` = first, middle, 90 %, last change in minutes from the start of the shift, and how many.
Everything outside a person's routine comes as `s.call = {run}` (`gangs.give`): waits let go of it within half a second, somebody on the way to a rest (`s.soft`) turns round at once (`p.stop`). Waits use `slow()` (twice a second), not a test every tick.
- **Cranes**: the new operator climbs (attached to the crane by `sitAt(.., late)`), waits at the landing (`due`), the terminal calls `relieve` between two moves. Relief operators give quay crane operators a break in the middle of the shift.
- **Tractors**: new drivers wait on the walkway z -71; `due(v)` binds one to a tractor at the end of a trip, at most ten at a time, from 24 minutes before the end of the old shift; `T.rest` in the terminal's fleet.js then picks the lay-by next to the waiting driver.
- **Lashing**: two gangs of four, two people at each end of a bay, about 60 to 80 s a bay; a bay that nobody can do in 480 s is declared done (counted in `slowBays`).
- **Mooring**: gangs fore and aft of three; `ship.near` sends them ahead. A seafarer throws the thin line (`crew.fx.ropes`), the first man catches it, two haul the heavy one over, lay the eye on the bollard and step back; the third signals to the winch.
- **Twistlocks**: signals follow `crane.phase` (lower, stop, hoist); locks go into the bin beside each hand (`fx.bins`, place = `pinSpot`).
- **Mechanics** ride the service truck to a free lay-by near the broken crane, one climbs up when it takes longer. **Reefer mechanics** plug boxes in (`u.plugged` stays false until then), reset alarms (`u.reset`) and read real units.
- **Moments**: people who stand about wave when a ship leaves (`farewell`), wish a happy birthday, talk about the ship and the weather, stroke Mops; the cook feeds the cat.

## Numbers
24.5 h with seeds 5, 7 and 11 (`soak.mjs 24.5 400 <seed>`): 0 errors, nobody lost or late, no cabin empty at the checks every three hours, nothing in the port stood longer than about a minute at those checks. About 380 people relieved, 90 cabin changes (1 to 3 of them forced), 120 to 150 bus rides, 30 to 36 plugs, 2 to 8 alarms reset, 150 to 180 meals.
Change of shift: half of the posts have their new man 5 to 10 minutes after the start, nine of ten after 50 to 70 (all shifts of a day together; a single afternoon change, seed 7: 33). The last tractor drivers take 100 minutes and more, because they are only relieved at the end of a trip. The way home of the old shift goes on for about two hours.
Share of a tick (10:00 to 10:42): `people.js` 9 % for everybody including hub and harbour, `crew/*` about 6 %.

## Weak
- A second fault while the truck is out waits its turn, and is declared repaired after four minutes of motion if nobody comes.
- A few samples in a thousand still lie inside a turning trailer.
- Seen: seafarers walking on a ship under way, feet on the deck; the roll there was only about a tenth of a degree. Not seen: a stronger roll, the service truck at work, the cook feeding the cat, a real phone. From 250 m people are only dots.

## Mistakes worth remembering
- A person who stands still on a road keeps his entry in `traffic.blockers` and closes the road: `offRoad` at the end of every walk, on boarding, riding, dropping.
- A person between two trucks and a truck that waits for the person: both waited for hours. Now: 14 s without getting on by 3 m = back off the road and find the way again (`retreat`, `refuge`; counted as `backs`). Test: `tools/crew/squeeze.mjs`.
- A short walk on the spot sets a helper name in `p.grid` ('back', 'bus', 'crane'). Broken off half way the name stayed and the next walk found no way: `walk` now takes such a person as standing outdoors, and `retreat` cleans up after itself.
- Two tasks that move the same person look like warping: cancel the first (`task.cancel()`), `lend` only somebody who stands.
- Between two standing vehicles nobody could move, because every step was "too near": whoever is near already may slide along, only not deeper in.
- Parking: a car that has to merge while it stands in the lane waits for the car behind, which waits for it. It joins at once now.
- `Q3>Q2` lanes 0 and 3 are shut: a bus sent there waits for ever. Goals at the very start of a lane are never reached.
- `cellN` must be old at the start, or stale chains loop for ever.

## Next
Mechanics' cage on box tops; a surveyor for damaged boxes; foremen who lead somebody to the next bay; a sweepstake in the canteen.
