# Review: the page as a visitor meets it
25 December, afternoon. Opened without `?test`, with real touches, 412x915 and 915x412, seed 7, in software drawing (`tools/visit.cjs`). First round on commit `339c492`, second on `56c0d3d`; points marked *(checked again)* were repeated in the simulation of `339fa63`. Pictures: `shots/review/R1..R10*.png` (not in the repository; made again with `tools/visit.cjs`). Never on a real phone; sound not heard.
Owner in brackets. Order: how much it disturbs a visitor.

## Faults
1. **The hub is nearly empty when one arrives.** The page opens at 07:30, "The night sort" at 02:01: bare belts, 160 to 200 parcels in the whole hall, full only after 25 clock minutes (over three minutes of looking at speed 1). The tutorial page "Then it gets small" says "Sorted just now: 6 an hour"; the moment says "its parcels run in circles". R1 picture 4, R2 *(checked again: 166 parcels at the start, 310 half an hour later)*. (hubsim)
2. **"Follow a package" stands still for seven clock hours**, 08:55 to 15:49: one and a half minutes at "Time x 30" before a motionless wall of cartons, two sentences taking turns 14 times, under the title "Off the wall" although nobody touches it. R7 pictures 6 to 8 *(checked again: the box reaches the hub at 08:41, its first parcel moves at 15:37)*. Cure on both sides: a followed box is unpacked first (hubsim); after three sentences cut to something that moves, or jump with a clear "seven hours later" (story). **Done**: hub opens it first, long waits cut to something else, "Two hours later."
3. **"Follow a package" can circle for hours.** The pedal car rode eight laps of the sorter, 16:11 to 19:13, at "Time x 2": twelve minutes, "Lap 3. Chutes that are not for it slide past." Its chute stayed shut. Rare in the simulation (usually one parcel in a hundred goes round twice), but the story should notice: after the second lap faster, after the third a cut. (story; hubsim: a followed parcel must find its chute open) **Done**: faster on the second lap, as fast as it goes and a cut after that.
4. **Speed 40 is hardly faster than 16.** Six seconds gave 10 clock minutes instead of 30; at 16: 9 instead of 12. `engine.js` stops the simulation after 14 ms a frame. The simulation has become 40 % quicker since; measure again (this machine is slow and was busy; a phone may do better), and show the true speed or call the button "as fast as it goes". (lead) **The true speed stands beside the button ("about 22").**
5. **"Open the doors" shows nothing.** The camera stays where it is, usually at the closed end, and the card covers two thirds of the screen: only the word on the button changes. R6, last picture. The camera has to fly to the door end and the card fold down. (interface) **Done**: the button shows the container with its doors open and every carton of its real cargo.
6. **The film shows walls.** "Bruno Lang: changes into work clothes" is a brick wall, "Round mirrors and bath towels" a stack from half a metre, "Crane Q1" a lamp mast in the middle. Three of nine shots. R9. A shot needs a free line of sight, and people inside a building only with the roof off. (interface) **Done**: line of sight tested before and during a shot, people only outdoors.
7. **Weekdays run backwards.** Box cards: "Mon 06:00 Stowed on a ship in another port", then "Sun 12:00 Lifted off a ship". The first is a week earlier. Write "6 days ago" or the date. R6. (interface) **Done**: "4 days ago".
8. **A box that stays on board** has the next steps "A quay crane takes it, a tractor brings it to the yard" on the same card as "Way: stays on board". R6 picture 8. (interface, story) **Done**.
9. **A moving thing drives out of the picture** as soon as its card is open (van, truck, tractor): one reads about something that is gone. Follow it by itself while the card is open. R6 pictures 3 and 9. (interface) **Done**.
10. **Ship's bridge is no room:** a grey void below and around the view, no window frames, no wheel, no instruments. R10. "Crane cabin" upright shows mostly the driver's own knees, the glass floor and dark beams; neither hook nor box is in view (R3 picture 3). (harbour, cranes)
11. **Customs and Workshop in the places menu show roofs.** Two grey surfaces, nothing of the furnished inside. The roof should come off, or the camera look in at the door. R3 pictures 10 and 11. (hubview)
12. **"The vans leave"** opens at 07:16 on closed doors and vans standing still; the first wave is due at 07:26. More than a minute of nothing at speed 1. Open at 07:25. R2. (interface) **Done**: opens at 07:21, the first wave is due at 07:20 to 07:26.
13. **Waves of vans that are long gone stay "loading"** with a full bar at 10:19 (Wave 1, 07:26). The tutorial says "Last wave: Wave 4 08:14" at 07:33. R5, R1. (hubsim) **Tutorial text done.**
14. **News without sense:** "Leaking parcel in tunnel B: Wrist watch", "3 x lemon biscuits". Leaks only for things that can leak. (hubsim, goods)
15. **Error in the simulation:** `hub drive: Cannot set properties of null (setting 'doing')` in `pause` of `driver`, second day about noon: a driver who has already gone takes a break. (hubsim)
16. **The journey names two people for one deed:** "Rafa Becker takes it off the wall at door S07, Hugo Olsen", "puts it into van 34, shelf 5070, Yara Pereira". R7. (story) **Done**.
17. **"Morning. Back on the belts"** at 23:00; "It does this all night" at 07:53 in the morning. (story) **Done**.
18. **"Goes to"** reads "By truck, Port Linnet" or "To Magpie Parcels, Port Linnet"; "Now: Oro Indigo, 26 10 90" says nothing to a visitor. Better "leaves by truck" and "bay 26, on deck". (interface) Histories done since; the line "Now" on the card is open: `cellName(ship, unit.at)` in `src/sim/terminal/stow.js`. **Done**.
19. **Next break in the past:** "Next: Break at about 09:46" at 10:20. (crew) Done since.
20. **Two tabs with the same word:** the ships Snow Umbra and Heron Umbra both show as "Umbra". R8. (interface; terminal: no two ships in port with the same second name) Berth plan done since (terminal). **Done on the page**: full names when two would look the same.
21. **Cardboard changes:** the pedal car travels in a pink Tumbledown Toys carton and is unpacked from a brown one. R7. (goods) **Done**: that maker had the carton of another one.
22. **Breakwater** shows open sea and a dredger, no breakwater. **Trailer docks** and **Break garden** by day: not one trailer, not one person. **Control building** and **Operations building** are the same house under two names. R3, R4. (interface, hubsim, hubview) **Breakwater done.**
23. The end of the story: the van is gone, the camera looks at a bench and then at grass. It could go with the van to the tunnel. R7. (story) **Done**: along with the van to the tunnel, then the street.
24. Tutorial page 2 speaks of the box on the hook, the picture shows the legs of the crane. R1 picture 3. (interface) **Done**: the camera is close to the hook.

## Missing to understand or enjoy it
- **What can I tap?** A tap on paving, water or grass does nothing at all. A short name of the place would answer. **Done.**
- **28 places in one long list**, some flags twice. Three groups (port, parcel hub, harbour and town) would do. Sideways only four moments are in view and nothing says that there are more. **Three groups done.**
- **A moment in the past means a new page** (the clock jumps to the next day, half a minute of loading here). Say "tomorrow" on the tile. **Done.**
- **"Follow a package" promises "from the ship"**, but one of my two tries began in the yard. It should prefer a box still on board. **Done while a ship is in port.**
- Why boxes wait, what a day costs, who is late: the control room shows figures, but no sentence that says whether the day goes well.
- The control pages are complete but dense; Customs, Rail and Alarms are nearly empty pages.

## Cost of the picture side
Script per frame in ms, drawing calls themselves switched off, busy machine, 40 frames each, commit `56c0d3d`. "Drawing" = three.js sorting, shadows and sending (about a third of it in WebGL calls).
| View | All | Simulation | Drawing | hub | cranes | ships | boxes | vehicles | port | crowd | world | water | Calls |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Whole port | 18.5 | 3.1 | 11.4 | .0 | 1.3 | .6 | .3 | 1.0 | .1 | .1 | .1 | .2 | 200 |
| Quay | 9.6 | .6 | 6.4 | .0 | .5 | .6 | .5 | .4 | .2 | .1 | .2 | .1 | 194 |
| Sorting hall | 32.0 | 1.0 | 19.6 | **4.1** | 1.9 | 1.3 | 1.2 | .8 | .4 | 1.1 | .4 | .2 | 243 |
| Gate | 21.5 | .2 | 13.3 | .6 | 1.5 | 2.0 | .6 | .2 | 2.0 | .2 | .1 | .1 | 246 |
| One person | 16.4 | .5 | 11.9 | .0 | .5 | .2 | .8 | .8 | .1 | .0 | .4 | .4 | 267 |

The same view varied by a factor of two between runs: read the order, not the figures. Cranes and ships cost 2 to 3 ms in the hall, where neither can be seen.
**Opening** (ms): simulation 490, world 1,236, hub 1,264, quay and buildings 902, water 507, ships 192, vehicles 162, cranes 134, boxes 102, trains 33. All parts together under 5 s. Then 23 s for the first picture: shaders compiled in software, on a phone unknown. The page shows "Waking the crews" during that time.
**Memory**: ten minutes at speed 40 (26 clock hours): 546 -> 583 MB of script memory, even from the sixth minute on; geometries, textures, programs, page elements unchanged. Nothing leaks. But 550 MB from the start is a lot for a phone, and 248 MB of vertex data stay in memory after they have been sent to the graphics card (port 92, hub 74, world 36): they could be let go, except where something is picked or cut. Download 2.4 MB, .9 MB packed.

## Good as it is (leave it alone)
Menu and tutorial pages in both formats, story card with its line of dots, unpacking, cards of people, ship section, sideways layout. No panel overlapped another, only the second line of the story card is shortened, leaving half way worked wherever it was tried (story, film, tutorial, cabin, control room).

## Already repaired by the reviewer
Gate, customs and trains open with a day behind them (gate said "1 came in today" at 10:19); "waiting" counts only trucks at the gate; a train is at work from 05:20 on; its track number was one too high on the control page; the place "Rail terminal" looked at empty tracks; exhaust comes out of the pipe of each model (positions checked in numbers; in the still pictures it is hardly visible; dust not seen close up). The 587 s wait at block 4C is a queue of trucks for one yard crane, not a jam: with 300 trucks a day it still happens once or twice a day (400 to 670 s). Since then terminal sends fewer jobs to such cranes: 12 h with seed 7, nobody over 300 s at a crane; the longest waits, 321 and 333 s, were on the way to the out-gate (Y13>G3).

## Not tried
The second "Follow a package" beyond the truck (only the first was followed to the van; the one in the simulation reached a van too); the floors of the operations building by hand, upright and sideways; the repaired gate, customs and rail pages on the screen (only their figures, in node). A real phone, sound, every single card kind (boat, parcel, building by touch), games, time-lapse to its end, night and rain in every place.
