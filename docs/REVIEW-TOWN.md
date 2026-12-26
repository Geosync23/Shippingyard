# Review: the town as a visitor meets it
26 December. Opened without `?test`, 412x915 and 915x412, in software drawing (`tools/visit.cjs`), by somebody who did not build the town. All 17 businesses by day or evening, ten homes, street by day and night, Town talk, Follow a package (as far as the gate of the hub), one thing followed backwards from a fridge, Places, two moments, the seven town games (first minute or two each, by touch).
Most cards were opened by a command, not by finding them with a finger; taps on people, cars, ground, buttons and games were real touches.
Owner in brackets. Order: how much it disturbs.

## Faults
1. **An opened home is empty for up to a minute.** The card says "Zoe: is at home. Milo: is at home", the rooms are beautiful and nobody is in them. 7 Main Street, flat 43 at 18:40: the first body after about 10 s, all four after about 25; 15 Main Street, flat 11: nobody for more than 30 s. Whoever looks into ten flats sees ten empty ones. When the page or a floor opens, everybody at home needs a place and something to do at once. See: `?t=1120`, tap a house, a floor. **Done**: everybody at home has a place and a doing within a second (folk).
2. **A shop had no Play, no place in Places and no word about its people when closed.** Six shop games existed and no shop knew them; 16 of 17 businesses could only be found by hitting their house. **Done** (interface).
3. **Every town game opened with a picture of something else**: a glass roof, a lawn, a bush. **Done**: the shop stands open behind the page.
4. **"Main Street" in Places looked at the roof of the market and the side wall of Linnet Court**, and so did the page "Somebody lives there" in How it works. **Done**: along the street with its fronts.
5. **"From the street" showed the back wall** of every shop on the south side. **Done.**
6. **A shop opened in the afternoon has sold nothing.** At 16:40 the bookshop says "Customers today 5, taken today 0, pieces sold 0", the bakery at 10:40 the same; the "customers by the hour" are empty too. The port starts in the middle of its day, the shops start at zero. Give each a believable day so far: takings, pieces, customers by the hour, log. See: `?t=1000`, any shop, Inside. [trade: done]
7. **Nobody is out in the evening.** 21:40, lamps, lit windows, the finest light of all, and not one person on Main Street or on the green, although cinema and diner are open (259 of 274 residents at home). Some walkers, a dog, guests on the way home, somebody on the bench. See: `?t=1300`, Main Street. **Done**: about 10 to 28 people until 23:15: walkers, dogs, somebody on the step (folk).
8. **Houses stand in the way.** Turn the view on Main Street by a quarter and the roof of the other side covers half of the picture; the camera also goes into roofs and trees. **Done**: a whole row of houses in the way is cut at once, low enough to see the street, with its rooms; a camera inside a house opens it; leaves in the line of sight make way. Five full turns in the street: nothing opened and closed again.
9. **Which flat is mine?** "Look in" opens the whole floor, eight flats at the same brightness, and only a small flag marks the right one, often on a bathroom wall. **Done**: the others lie in the shade, a warm line runs round the flat, the camera goes to the flat and not to the middle of the house.
10. **Too many people share a first name**: 12 called Ada, 9 Olga, 9 Emil among 274; "One ordinary day" offers two different women called Farah on the same page, and Town talk uses first names only. At most three of each, and never two in one story or one choice. **Done** (folk).
11. **Offers that lead nowhere.** "Follow something from the shelf" stood in the cinema and answered "The shelves are empty just now"; "in whose kitchen it ends" for books and sofas. Text **done**; the offer now needs goods on a shelf.
12. **Resident card: "Things that are theirs" was a list of empty lines.** **Done.**
13. **"Car 116, parked, 0 km/h".** **Done**: whose car it is. Ground was "Port Linnet, the town" everywhere, cut off at the edge: **done**, streets, green and yards have names.
14. **Small words**: "1 plates ordered" (diner) [trade: done]; "Lantern Picture House ... 0 at work" style sentences for places without staff at that hour (laundry: "3 customers in the shop, 0 at work") [trade: done]; "Work: Popcorn" **done** (folk).
15. **The first news line is a riddle.** On opening, "Sixpence did not come home for breakfast" hangs over the port for minutes, without a hint that Sixpence belongs to the town, and at first it could not be tapped; later in the day the line carried an arrow. Say "Main Street:" in front. **Done** (interface), and a tap leads to the person or to Town talk.

16. **The first look into a business often misses its life.** The library says "12 people" and shows an empty reading table; Ledger and Pine has 12 at their desks and opens on the bare hall, the desks are one floor up; the gym opens on its shop, the machines are upstairs; the market opens on shelf backs. Each business needs its best floor and best corner for the first picture (upper half of the screen, the card covers the rest). See: `?t=700`, Places, Linnet Library. **Done**: `firstLook()` in place.js goes to the floor and corner with the most people.

## Not yet "like the port, scaled"
| Door | What is there | What is missing |
|---|---|---|
| Watch | inside, street, floors, follow a thing or a person, moments of its own (22, and three for every home) | **done** |
| Inside | live floor plan, the day with its plan, who works when, one picture of its own, shelves, tills, log | **done** (trade, interface) |
| People | who does what, now also off duty | nothing serious |
| Links | hub, orders on the way, homes of the people | other businesses (clinic and pharmacy, bakery and diner), regular guests. Six of ten homes had no links at all because goods from the opening day have no parcel. [trade] |
| Play | grocery 3, bakery 2, post 1, homes 1; the diner has one in the making | the other businesses have none |

## Wished to do and could not
- Tap a lamp, a bench, a bicycle, a tree, the bandstand: no answer beyond the name of the street. **Done**, also for the bandstand, the pond, what shops put out and the small scenes; a bench says who sits on it. Single bicycles still do not answer.
- See the port from the town, or go on foot from one to the other. [later]
- Look at a home from the street and know who lives behind the lit window: the house card lists the flats, the window itself does not answer. **Done**: a tap on a window within 75 m opens the card of that flat.

## What is already very good
Interiors, night light, the card of a passer-by (portrait, needs, mood, what comes next), Town talk, and the journey of a pat of butter from Vesterholm to the fridge, 34 days, with every hand on the way.

## The games as a newcomer
Eggs last and Oldest in front explain themselves with one note. **The morning queue** puts four new gestures into one note (cup, ring, steam, jug): one at a time would do, with the first guest wanting plain coffee. **The keys to the market** lying down has a full desk of small controls at once; the second and third column could come on the second evening. **One ordinary day** starts well; its three little pictures on the page ("Choose what comes next", "Everything takes time", "They notice") say little. [games, paused]
No errors, and every game left cleanly when stopped. The test finger did not manage Before dawn, The morning queue and Three floors up, so these were seen, not played through.

## Not looked at
Follow a package beyond the gate of the hub this time; the film in town; a real phone, sound; rain and snow in the street; the later levels of the games.

# Second visit
26 December, 12:20 to 13:00 UTC, from commit `3fcbf8e`. The first ten minutes of somebody who knows nothing (412x915; opening, How it works, taps into the picture, Follow a package to the door, Main Street, one person followed); block D at 10:30, 20:30 and 22:10; all places of port and hub by day, the main ones at 21:40. Buttons, drags, pinches and the tour through How it works were real touches; most later views were opened by a command. Pictures were looked at, not kept (`shots/` is not saved).

## The ten worst
1. **Following somebody showed everything but them.** "Follow" left a card over two thirds of the screen; at home and in a shop the picture was brown planks, sometimes for an hour; on the pavement the camera stood inside the house next door. **Done** (interface): the card becomes a strip with name and what they do (a tap on its head opens it), the house opens on their floor and closes behind them, the view turns to a side from which one sees them. Works for the port's crew too.
2. **The port's own houses had no doors.** Every hairdresser has Watch, Inside, People, Links, Play; Quay, Yard, Gate, Railway, Customs, Workshop, Reefers and Control building had a camera position and one of them a card saying "Part of the port". **Done**: `src/ui/portparts.js`.
3. **The first picture of the port was water between two ships**, with no crane at work, and How it works showed a crane leg and a dark, closed restaurant. **Done**: the ship being worked, the crane through its portal, a shop that is open.
4. **"Tap anything" often answered with the name of the ground.** From the opening distance cranes and trucks are smaller than a finger. **Done**: a tap looks round about the finger, and a tap on land from far away flies there.
5. **The yard next to the biggest ship stood three quarters empty** while the blocks behind were full. **Done**: what leaves by ship stands in the front row, about twice as many boxes there.
6. **The port at night was evenly grey**, with Main Street's lamps beside it. **Done**: pools of light under the masts. Still poorer than the town: machine lamps leave no light on the ground, the gate has no lamps of its own, no lit windows in the gate houses. [vehicles, portside]
7. **Block D is deserted in the evening.** 20:28 and 22:10, Main Street west of Harbour Road and Schoolhouse Lane: one person, although twelve guests sit in The Loose Halyard. `?t=1228`, look at 372, -510. **Done**: 8 to 20 people from 18:15 to 23:30 (folk).
8. **Follow a package waits seven clock hours beside a bag** ("Waiting for its van", 11:40 to 18:30, about three minutes): the same two sentences in turn. "It has missed the evening round" just before it was delivered was simply wrong: **done**. The hours themselves need something to see, or a jump. [goods, resting]
9. **First look into a place that is closed or changing.** Bell School in the evening opens on the back of a staircase and a grey floor; Engine 7 at 10:32 on an empty bay with four people standing in it, the engine out of the picture; Split Ends is "closed" with every light on. `?t=1330` and `?t=632`, Places. [shopview]
10. **The hub looks unfinished beside the shops**: at 10:46 bare belts, a hundred empty square metres of lilac floor, nobody in the break garden (10:50), "Van docks" is a car park with a solar roof. It needs what the shops have: things left lying, notices, plants, carts in use, people who sit down. [hubview, resting]

## Smaller
- Fields behind block D are bare lawn, the houses there have few windows and no gardens. [facades]
- Job names that are things: "59, Pump", "31, Popcorn", "Ladder". Say "pump operator", "sells popcorn". (`src/sim/town/trade/rules.js`) [trade]
- Somebody "looks into the window of Split Ends" while standing before the fence of the building site next door (350, -519). [trade or facades]
- Customs: the hall is bare for its size; the life is at one long table in the shed. Workshop: a tractor on the lift, and nobody in sight although four mechanics are on duty (they work outside). [portside, crew, resting]
- Gate, first minute after opening: "0 trucks inside". [landside, resting]
- "How it works" says "Out and about 0" at half past seven: **done**, it now counts who is at work or out.
- "Pick one for me" may begin with one of the hardest games. For a first visit choose among the short ones. [ui]

## What is very good
Block D's shops inside, the pub at night, the sentences ("Question 1: How many gulls sit on the clock of the town hall? Now?"), the end of Follow a package (Hugo reads two hundred postcards), somebody's evening at home once one can see it.

## The new games, first minute
14:35 to 15:00, 412x915, start button, first note and the break sheet by real touches; the page of each game was opened by a command. Seen: what stands on the screen when one may begin, not whether the levels are fair. Not seen: The tallest pile (still being made).

Clear within ten seconds: **Turnout** (five things to put on, "What goes on first?"), **Lovely**, **By heart**, **Behind glass**, **The other sock**, **Round the corner**, **Counts to eight**, **One key is wrong**, **The torn card**, **The right shelf**, **Hold still**. The things to touch are big in all of them, and leaving through the break sheet worked wherever it was tried (everywhere but in Yard duty, where the note still lay on top).

Mended: **It crackles**, **A colour in mind** and **What happened here** explained themselves over an empty table, before there was a radio, a wish or a file to look at; the note now comes with the first customer. The small words on the buttons of **Yard duty** are larger.

Open:
- **The last reel**: five instructions in one note (focus, lever, lacing, first mark, second mark), and all five controls at once in the first level. One after the other would do: focus first, the mark in the corner when it comes. [ui]
- **The pass**: four rules in one note, and "free" on two black pans does not say that one begins by tapping a dish above; the hint in the corner does. Let the first dish blink. [ui]
- **Yard duty**: the longest note of all, five signs in one sentence, and the header "Read it from the way they move" is a riddle. In the first break one single thing could happen, with the camera on it. [ui]
- **Who first**: the note tells where a finger, a cough and a quick heart go, and the first five people have a knee, a toe, a tooth and an ear. The card, once held, or the two doors could say what they are for. [ui]
- **The note hides what it talks about** in nearly every game: it lies in the middle of the screen, over the drawers, the drum, the window. It would explain more at the lower edge or with the thing itself above it. (`src/play/kit.js`) [ui]
- **Long roads to the start**: Turnout waits for 17:30, One key is wrong for 20:15, Counts to eight for 17:24. In software drawing that took minutes, on a phone it is a matter of seconds, but it was not measured. [ui]

## Not looked at
The new games beyond their first minute; the florist and the vet (not open); rain, snow, sound, a real phone.

