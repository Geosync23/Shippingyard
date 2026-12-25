# Games on top of the simulation
**No game exists yet.** This is the design that the simulation is being built for, so that games need no changes to its core.

## How a game plugs in
The simulation does its real work through `yield* core.job(kind, subject, () => normalWork())`. A game takes the next fitting piece of work:
```
const back = core.claim({ kind: 'crane.move', test: s => s.crane.id == 'Q2', once: false,
  work: function* (s, normal) { /* the player does it; must leave the same end state */ } });
back(); // gives the job back
```
`once` is true unless set to false: the claim then serves one job only. Calling `normal()` inside `work` lets the simulation finish it: use that when the player quits half way.
Announced kinds: `crane.move`, `rtg.move`, `empty.move` (terminal); `hub.unload`, `hub.load`, `hub.shelve`, `hub.code`, `hub.jam`, `hub.jockey`, `hub.pick`, `hub.pack`, `hub.rewrap` (hub). Exact subjects are in INTERFACES.md; `grep -rn "core.job(" src/sim` shows which are really in the code.

## Rules
1. One simulation. A game never makes its own ship, truck or parcel; it takes over a real job and hands it back, also when the player leaves half way.
2. The port goes on around the player. Being slow has real consequences (a truck waits, a ship leaves late), being gone has none.
3. Scores come from what happened in the simulation, never from a separate count.
4. Playable with one thumb, upright and sideways; keyboard and mouse as well. Explained in one sentence, then by doing.
5. Every game feels different: change what the hands do, not only the scenery.
6. A game must be interesting without its theme: a decision or a skill, a risk, a reason to try again.

## Ideas by family (none decided)
| Family | Ideas |
|---|---|
| Jobs, third person or in the cabin | quay crane (sway, wind, twin lifts) · tug (push without bumping) · pilot · yard crane · tractor · customs officer (look at papers and scans, choose what to open) · belt sorter · van loader (packing by the order of the stops) · courier |
| Management | berth planner · stowage planner (weight, order of ports, reefers) · shift leader · night at the hub before Christmas · whole port |
| Stories | one box and everybody who touched it · the box without papers · storm night · strike or no strike · the last ship of an old captain |
| Other moods | detective with the history of a box · quiet night watch · smuggling, seen from both sides · something in container 14 |

## What proves a game
It starts, plays and leaves cleanly in both shapes of the screen; an automatic player with human limits can win and lose; the simulation afterwards runs a whole day without errors.
