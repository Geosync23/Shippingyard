# People and crew: from the inside
State: the port's staff is at work. About 370 people on the roster, 125 on shift, 12 day staff. Run it: `tools/slot.sh node tools/crew/soak.mjs 2.6 795 7 1` (a shift change), `.. 26 400 11` (a day). Pictures: `tools/crew/look.sh`, all roles and poses: `tools/crew/sheet.sh`.

## Files
| File | What |
|---|---|
| `src/sim/people.js`, `nav.js` | bodies as arrays, walking, stepping aside, riding, boarding; paths. Hub, harbour and world use them too |
| `src/sim/crew/ways.js` | outdoor grid from `portplan.js` and the lanes; stairs; `street()`: kerb, gaps, blockers, round standing vehicles |
| `crew/index.js` | `Crew`: roster clock, a person's shift from coach to coach, relief of drivers, what others may call, words for cards |
| `crew/roster.js` | posts, who works in which shift, titles, homes, habits, talk |
| `crew/bus.js` | two minibuses and one large bus (it waits on the quay and comes to the halt when more than three want to go) on a round (halt > quay westwards > yard row 2 > halt), staff coaches, own cars |
| `crew/rooms.js` | chairs, coffee, canteen queue and meals, changing, briefing, huts on the quay |
| `crew/cranes.js` | stairs that move with the crane, taking over in the cabin |
| `crew/gangs.js` | lashing, twistlocks, mooring |
| `crew/jobs.js` | one generator per job: what somebody does on the post |
| `src/people.js`, `src/people/*` | the crowd picture: three draw calls, clothes, gear, poses as formulas |

## How a shift runs (clock minutes before the start)
44: coaches (55 s apart) and cars set out · 32 to 24: changing (`A.bare` 1 = own clothes, 2 = helmet off) · to 14: benches in the muster hall, foreman speaks · then on foot or by bus to the post. The new one takes the post (`post.holder`), the old one gets `s.release` and goes home: bus, sometimes a meal, changing, coach. Without a successor people leave at the end of the shift, at the latest 45 minutes after it.
Everything outside a person's routine comes as `s.call = {run}` (`gangs.give`): waits let go of it within half a second. Waits use `slow()` (twice a second), not a test every tick.
- **Cranes**: the new operator climbs (attached to the crane by `sitAt(.., late)`), waits at the landing (`due`), the terminal calls `relieve` between two moves. Relief operators give quay crane operators a break in the middle of the shift.
- **Tractors**: new drivers wait on the walkway z -71; `due(v)` binds one to a tractor at the end of a trip, at most six at a time; the change happens in the lay-by.
- **Lashing**: two gangs of four, two people at each end of a bay, about 60 to 80 s a bay; a bay that nobody can do in 480 s is declared done (counted in `slowBays`).
- **Mooring**: gangs fore and aft of three; `ship.near` sends them ahead.

## Numbers
18 h with seeds 3 and 7 before the last two changes to the buses and coaches: nobody lost, nobody late, no empty cabin, nothing stood for hours. 4 h over the afternoon change afterwards (seed 7): the same, 0 errors; at 17:10 there were still 50 people on their way home. A shift change takes about three hours. Profile of a tick (10:00 to 10:36): `people.js` 11 %, `crew/*` about 10 %, for everybody including hub and harbour.

## Weak
- Buses are slow in the queues on the quay (a round takes 5 to 8 minutes of motion), so many people walk; it looks alive, but it is the limit of the shift change.
- Twistlock hands: a few samples in a hundred lie inside a trailer that is still turning.
- `repair()` works on foot or by bus; no service truck yet. `plug()` does nothing.
- Landside may `lend(id)` a clerk or officer and must `back(id)`; if it only poses the person, his own routine argues with it.
- Seen by day and night, near, middle, upright 412x915. From 250 m people are only dots. Mooring was tested by numbers (lines made fast), not looked at.

## Mistakes worth remembering
- A person who stands still on a road keeps his entry in `traffic.blockers` and closes the road: `offRoad` at the end of every walk, on boarding, riding, dropping.
- A person between two trucks and a truck that waits for the person: both waited for hours. Now: 14 s without getting on by 3 m = back off the road and find the way again (`retreat`, `refuge`; counted as `backs`). Test: `tools/crew/squeeze.mjs`.
- Two tasks that move the same person look like warping: cancel the first (`task.cancel()`), `lend` only somebody who stands.
- Between two standing vehicles nobody could move, because every step was "too near": whoever is near already may slide along, only not deeper in.
- Parking: a car that has to merge while it stands in the lane waits for the car behind, which waits for it. It joins at once now.
- `Q3>Q2` lanes 0 and 3 are shut: a bus sent there waits for ever. Goals at the very start of a lane are never reached.
- `cellN` must be old at the start, or stale chains loop for ever.

## Next
A service truck for mechanics; mechanics' cage on box tops; foremen who lead somebody to the next bay; more small moments (birthday cake, the cat in the workshop); children of `TALK` by weather and ship.
