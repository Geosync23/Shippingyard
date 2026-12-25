# Parcel hub research

For the hub beside the container port. Real companies appear only as sources; invent our own names.

**How far to trust this.** Tags: **[n]** = source in the list at the end. **[K]** = general trade knowledge, no source found, plausible but check before showing it to a player as fact. **[D]** = our design choice. The sources were read as search extracts, not as full pages (page access was blocked in the research session), so open the link before quoting a number publicly. "Up to" figures are sales claims.

## 1. Life of a parcel

### Scan events
Only label created, out for delivery, exception and delivered were confirmed as public statuses [1]. The rest is the usual industry pattern [K]; names and codes are ours [D].

| Code | Where, by whom | Public status | Typical time to next |
|---|---|---|---|
| LBL | Shipper prints label, data sent | Label created | 2-24 h |
| PUP | Driver scans at pickup, or counter | Picked up | 1-6 h |
| ARR | Trailer gate-in: every parcel on its manifest | Arrived at hub | 0.2-4 h in yard |
| UNL | Boom belt or ring scanner | (internal) | 1-3 min |
| IND | Scan tunnel: ID, size, weight, photo | Processing | 1-2 min |
| SRT | Sorter confirms discharge into chute n | (internal) | 1-15 min |
| BAG | Small put in bag; bag gets its own ID (parent) | (internal) | 10-60 min |
| LOD | Loader scans parcel or bag to trailer/van | Loaded | 0.5-12 h |
| DEP | Trailer sealed, gate-out | Departed | drive time |
| OFD | Driver starts route | Out for delivery | 1-9 h |
| DLV | Doorstep scan, photo or signature | Delivered | end |
| ATT | Nobody home / no access | Delivery attempted | next day |
| EXC + reason | Anywhere | Exception | minutes to days |

- Use **parent-child tracking**: parcel in bag, bag in cage, cage in trailer. One scan of the parent moves all children; one parcel in the wrong parent is wrong until someone finds it.
- Scans can lie. An audit found 163 parcels "out for delivery" still at the post office [2]; other audits found missing arrival scans and scans made away from the address [3]. Keep `true_location` and `last_scan` separate: the gap between them is a whole game.
- Time inside a hub: 5-15 min dock to dock when flowing, hours if waiting for a trailer [K].

### From a sea container
1. **Gate-in.** Match container number and seal to the papers. Seal check has four steps, View, Verify, Tug, Twist, before cutting; a mismatch is reported before the seal is cut [4]. High-security bolt seals follow ISO 17712 [4].
2. **Customs.** Released, or held for exam: tailgate look, X-ray/gamma scan, or full strip [5]. Held goods wait in a locked bonded area. A container freight station strips shared containers and splits goods per owner [5]. Exam 1-5 days [K].
3. **Open.** Right door first, standing clear: cargo may have shifted [K].
4. **Strip.**
   - Floor-loaded 40 ft: 1-2 h with two people; palletised: 30-45 min [6].
   - Another source: 30-120 cartons per person-hour, 90 as a worked example [7]. A retailer using a conveyor aid claims 1-1.5 h per container [8].
   - Palletised loads waste space but turn faster [9].
5. **Count and check** against the packing list: over, short, damaged. Build pallets by product, 1.2 x 1.0 m, to 1.5-1.8 m, wrap, label [K].
6. **Put-away** by forklift/reach truck to racking, 15-25 pallets/h [K].
7. **Pick.** Walking is about half of picking time; picking is 50-75% of warehouse running cost [10]. 60-120 units/h on foot [K].
8. **Pack**: scan, choose box, fill, tape, label. 30-60 orders/h [K].
9. **Induct** on the same sorter as everything else.

Two flavours: **direct injection** (e-commerce parcels already labelled abroad, go straight to the belt) and **stock** (master cartons, some shipped whole with a new label, others broken into units and picked).

## 2. The building

### Reference sites
| Site | Size | Rate | Notes |
|---|---|---|---|
| German delivery base, Regensburg | n/a | 4,500/h | 4 infeeds with telescopic belts, 37 buffer chutes, each up to 200 parcels [11] |
| German base, Mannheim | 147 x 43 m, column-free | 25,000/day | 92 loading and conveyor chutes [12] |
| US ground hub, Miami area | 20,200 m2 | 15,000/h planned | [13] |
| US ground hub, New Jersey | 31,600 m2 | 30,000/h | [13] |
| US ground hub, Ohio | 54,300 m2 | 22,500/h | 24 km of conveyor [13] |
| US air hub | very large | 304,000-416,000/h (sources differ) | main sort about 23:00-03:00 [14] |

**Regensburg is our closest real cousin**; Mannheim shows the shape: long, thin, column-free.

### Shape and docks
- Best cross-dock shape depends on door count: plain **I** below about 150 doors, T to 200, X above [15, thresholds second-hand]. Ours is an I: trucks one long side, vans the other.
- Dock doors at least 3.66 m (12 ft) centres; dock height 1.22-1.32 m [16]. Truck court at least 36.6 m deep [17]; a full semi needs 46-50 m of approach [18].
- Each trailer door: leveller plate, rubber shelter, red/green lights in and out, restraint hook, bumpers, floodlight on an arm, door number inside and out [K].
- Van side: floor-level or 0.6-0.9 m dock, roll-up doors, bays 3.5 m [K].

### Rooms and zones
| Zone | What happens | Size for us [D] |
|---|---|---|
| Unload dock | Booms into trailers, belts merge | 40 x 10 m |
| Sea container strip | Two boom doors, two pallet doors | 15 x 10 m, part of the unload dock |
| Pallet rack store | Stock waiting to be picked | 24 x 24 m |
| Pick and pack | Benches, box racks, tape, void fill | 24 x 12 m |
| Primary sorter | Overhead loop | 80 x 10 m |
| Small sort | Tray loop or wall of bags | 20 x 10 m |
| Irregulars | Long, heavy, round goods, by cart | 10 x 8 m |
| Load wing | Chutes to outbound trailers | 30 x 10 m |
| Van loading | Chutes, floor belts, vans both sides | 70 x 12 m |
| Hold cages | Local parcels waiting for the morning | 15 x 10 m |
| Returns, damage and rewrap | Bench, scale, tape, spill kit | 8 x 6 m |
| Customs cage | Mesh to ceiling, two locks, camera | 8 x 8 m |
| Dangerous goods | Vented locker, spill pallet, outdoor battery drum | 4 x 3 m |
| Control room | Glass front on mezzanine, camera wall | 8 x 5 m |
| Maintenance shop | Spare rollers, belts, motors | 10 x 6 m |
| Break room, lockers, first aid | Upper floor | 25 x 8 m |
| Security screening | Turnstiles, metal detector, lockers for phones | 8 x 5 m |
| Driver dispatch counter | Handhelds, keys, route sheets | 8 x 4 m |
| Customer counter | Public door on street side | 8 x 6 m |

Walkways cross conveyors on stair bridges; yellow lines split people and forklifts [K].

### Yard
- Yard tractors (hostlers) with a lifting fifth wheel and a rear door, so the driver steps straight out to connect air lines [K]. Claims vary: 6-12 hookups/h [19], 12-15 min per full move [20]. Use **12 min**.
- Trailer rows 3.7 m pitch; empties and loaded kept apart; a paper-like status for each: loaded, empty, bad order, sealed [K].
- Sea containers stay on chassis, so their floor is a little higher than a trailer's; the leveller tilts up [K].
- Vans: parking rows, charging posts, one wash bay, tyre and light check on leaving [K].

## 3. Conveyors and sorters

| Item | Figures |
|---|---|
| Telescopic boom, tender spec | 6 m closed, 18 m open, 0.8 m belt, 0.5 m/s belt, 0.25 m/s extend [21] |
| Telescopic boom, used unit | 7.5 m closed, 22.8 m open, 0.8 m belt [22] |
| Singulator | up to 18,000/h claimed, output 3.2 m/s [23]; smaller 3,500/h [24]; belt type 7,500/h [25] |
| Activated roller belt sorter | 15,000+/h, only 100 mm gap needed [26] |
| Pivot (pop-up) roller diverter | up to 12,000/h, 2.5 m/s [27] |
| Sliding shoe sorter | up to 3.05 m/s; 18,000 cases/h [28]; 200/min at 2.03 m/s, up to 400/min [29] |
| Cross-belt | 15,000/h at 1.8 m/s; 20,000/h at 2.5 m/s, items 0.5-50 kg [30]; 13,350/h at 2.6 m/s, 0.7 m pitch [31]; 1.2 m pitch, up to 3 m/s [32] |
| Tilt tray | up to 2 m/s baggage type, 6,000/h [33]; faster ones to 2.5 m/s, about 15,000/h [34] |
| Scan tunnel | up to 3.4 m/s claimed [35] |

**Master formula:** items/h = 3600 x speed / pitch x fill. Cross-belts for parcels usually stay at or below 2.5 m/s because light items fly off [36].

**The chain:** boom -> collector belt -> merge -> singulator (heap becomes single file) -> gapper (belts at rising speeds pull gaps) -> scan tunnel -> induction (short belts match loop speed at 30-45 degrees) -> loop -> chute.

**How each moves (get this right):**
- *Belt*: parcel does not move relative to it. *Roller*: slight chatter. *Accumulation*: zones about 0.75 m long, each with a light sensor; a zone stops when the one ahead is full, so gaps close from the front like cars at a light [K].
- *Shoe sorter*: flat slats; a diagonal wave of black shoes slides across and pushes the box off without stopping it.
- *Tilt tray*: tray tips sideways 30-40 degrees [K], parcel slides out, tray levels.
- *Cross-belt*: each carrier is a tiny belt running sideways; it fires just before the chute, and the parcel leaves on a diagonal because it keeps its forward speed.
- *Roller diverter*: rollers rise or turn 30-45 degrees; the parcel turns off without a push.

**Dimensions [K]:** belts 0.8-1.0 m wide (0.6 smalls); working height 0.75-0.9 m; overhead belts 3-5 m; inclines up to 18 degrees for boxes; speeds: unload 0.5, collector 0.8, gapping 1.0-2.0, loop 1.8 m/s; ordinary gap 0.3-0.6 m.

**Chutes:** spiral models list 16-20 degrees [37] and 19.8-29.8 degrees [38]. A study used 13-17 degrees for storage chutes [39]. Use 25 degrees straight, 20 at the outer line of a spiral, flat last metre. Chute sensors: 50% amber, 100% red, sorter stops sending [K].

**Scan tunnel:** gantry with cameras on top, sides, front, back, and below through a gap between belts; dimension, weigh and scan together [40]. More than 99% of parcels with a valid label are read [41].

**Recirculation:** chute full, no read, no data or missed discharge -> stay on the loop. After 3 laps, go to the exception chute [D]. In one documented centre the cause was people emptying chutes too slowly, plus uneven spread over chutes [42]. Another expected 25,000/h and got 18,000 because of recirculation [43].

**Jams:** a sensor blocked for more than 2-3 s stops that zone, everything upstream stops in turn, beacon goes amber. Press stop, clear by hand, shout or radio, reset at the panel, belt restarts after a horn. Reaching into the drive needs lockout: padlock and tag on the isolator. Minor jam 0.5-3 min, repair 10-60 min [K]. E-stops: red pull cord along the belt and mushroom buttons; a stop halts one section, never the whole building [K].

## 4. Labels and routing

- Label about 100 x 150 mm: addresses, big routing text, service mark, tracking barcode (Code 128), postcode barcode, 2D code [K].
- One big carrier uses MaxiCode: bull's eye plus 33 rows of hexagons, up to 93 characters, with postcode, country and service class [44].
- **Pre-load label.** A small 5 x 7.5 cm sticker giving vehicle and shelf, such as `R120-1000` = truck R120, shelf 1000 [45]. It holds routing only, and tells the loader where to go [46]. Before it, loaders worked from memory [47].
- **Shelf numbers 1000-8000.** Known: thousands name a shelf section, lower three digits order parcels within it, plus codes for floor and rear door [K]. Which side each number is on was **not confirmed**. Ours [D]: 1000-4000 left (1-2 upper front/back, 3-4 lower front/back), 5000-8000 right the same way, FL = floor, RD = rear door. Early stops in low sections near the cab.

**How the sort plan is made [K].** (1) Forecast volume per destination. (2) Give each destination a chute; busy ones get two, placed apart. (3) Small destinations share a chute and are split by hand. (4) Spread heavy chutes round the loop so no loader drowns. (5) Enough volume to fill a trailer goes direct and skips the next hub ("bypass"); the rest goes hub-and-spoke. (6) A plan is a table `postcode -> chute`, one per sort, switched at sort change. The change is a visible moment: signs over chutes flip.

### Our label [D]
```
 PORT 7 - NORTH            service   E = express, S = standard, H = heavy
 H2 | C07 | R14 - 3250     hub | chute | route - shelf+order
 P7 4821 9930 5            tracking number, last digit is a check digit
 [square 2D code] [bars]   marks: up-arrow, glass, battery, cold, customs
```
- `zone`: 3 digits. First = region (0-1 local, 2-9 linehaul), second = town, third = route group.
- Lookup: `zone + service + active sort plan -> chute`; `address -> route + stop order -> shelf = section x 1000 + order x 10`.
- Colour band per region, readable from 10 m: the viewer can follow the sort without text.
- Check digit = (sum of digits x 3,1,3,1...) mod 10, so a mis-keyed number is a real, catchable error.

## 5. Loading and delivery

**Trailers.** Inside: 53 ft trailer 112 m3; 28 ft short trailer 58 m3 [48]. No reliable public count of parcels per trailer was found; our calculation in section 12 gives about 1,250 per short trailer.

**Building walls [K].** From the nose, full width, floor to roof, one wall at a time:
1. Heavy, square boxes low, brick-bonded so joints do not line up.
2. Medium in the middle, light on top, labels facing out.
3. Bags and soft goods fill gaps at the top.
4. Long items flat along the side or on the floor.
5. Never leave a leaning face: walls fall on the unloader at the other end.
Good load 65-80% of volume, poor 45-55%. Load quality = fill, stability, right destination, heavy not on light.

**Containers in use:** nylon bags (20-60 smalls), wheeled mesh cages, gaylords (pallet-size cardboard bins), pallets; aluminium air containers only at air hubs [K].

**Vans, two styles:**
- *Pre-load*: van stands at the belt for hours; loader works 2-4 vans at once, shelves in stop order, late stops first [K].
- *Bag and cage*: parcels stowed in numbered bags, bags in tall carts, carts rolled into taped floor grids; the driver gets about 20 min to load and leave [49]. Walkable step van bodies hold 20.6-32.9 m3 [50].

**Route.** 150+ stops and 200-300 parcels a day in dense e-commerce delivery [51]; classic mixed carrier 100-150 stops [K]. Routing software limits left turns for safety (right-hand traffic) and saves miles [52]. In left-hand traffic mirror the rule. Even 120 stops have a 199-digit number of possible orders [53].

**At the door.** Scan; safe place photo, signature, PIN for valuables. Nobody home: card, neighbour, pickup point, or back to hub; usually 3 tries [K]. **Pickups** mostly after 14:00, so the van empties, then refills. **Departure waves** 15-30 min apart avoid a jam at the gate.

## 6. Shifts, people, rates

US pattern, part-time shifts of 3-5 hours [54]:

| Sort | Hours [K] | Work |
|---|---|---|
| Day | 10:00-15:00 | Transit loads, containers |
| Twilight | 17:00-22:00 | Local pickups out to linehaul |
| Midnight | 23:00-03:00 | Hub-to-hub transfer |
| Pre-load | 03:00-08:30 | Inbound to vans |

A union account confirms twilight ending about 22:30 and four-hour halves [55].

| Job | Rate per person-hour |
|---|---|
| Unload loose trailer | 700-1,300 [54] |
| Load trailer | 500-1,000 [54]; another posting up to 1,200 [56] |
| Strip mixed sea cartons | 30-120 [7] |
| Face labels at induction | 1,000-1,500 [K] |
| Small sort induct | 600-1,200 [K] |
| Bag smalls | 400-800 [K] |
| Load vans | 150-300 [K] |
| Irregulars by cart | 30-60 [K] |
| Key a no-read image | 300-600 [K] |
| Forklift pallets | 15-25 [K] |

Headline unload rates are peaks: use 70% as an average and add 5-10 min to open, chock and sweep a trailer [D].

**Breaks [K]:** 10-15 min in a part-time shift, 30 min meal in a full one. The belt stops for all or relief staff rotate. Pre-shift huddle with stretches, 3-5 min.

**Safety.** Trailer held by chocks or a mechanical restraint before a forklift enters [57]. Lockout before repair. Lift with legs, no throwing, two people or a mark above 32 kg (70 lb), no walking on belts, clear exit path in trailers, water in hot trailers [K]. Parcel limits commonly 68 kg, 2.74 m long, 4.19 m length plus girth [58].

**Equipment [K]:** hand truck, 4-wheel cart, pallet jack (manual 2.5 t, electric), counterbalance forklift, reach truck, load stand (step for the top rows), ring scanner with wrist computer, tape gun, label printer.

**Clothing [K]:** hi-vis vest, safety shoes, thin grip gloves; knee pads for loaders; coloured vests by role (yellow handler, orange yard, blue maintenance, green first aid, white supervisor) [D]. Drivers wear the company uniform. No loose sleeves, rings or lanyards near rollers.

## 7. Software and control room

- **WMS**: stock, picking, orders. **WCS**: belts, scanners, diverts, in milliseconds. **Hub control**: doors, trailers, people. **Yard**: where each trailer is. **Dispatch**: routes.
- **Screens:** live belt map (green run, amber full, red stop, blue jam); door board; chute fill; sort clock ("volume left / minutes left"); exceptions; cameras.

| KPI | Healthy | Alarm |
|---|---|---|
| Throughput against plan | 90-105% | below 80% |
| Read rate | above 99% of valid labels [41] | below 98% [D] |
| Parcels arriving without enough data | about 5% [41] | above 8% [D] |
| Mis-sort | 0.1-0.5% [K]; under 1% widely quoted | above 1% |
| Recirculation | 2-5% [K] | above 10% |
| Jams | 1-3 per 10,000 [K] | above 8 |
| Trailer dwell at door | 1.5-2.5 h [K] | above 4 h |
| Door use | 70-85% of hours [59] | |
| On-time departure | 97% [K] | below 92% |
| Trailer fill | 65-80% [K] | below 55% |
| Damage | 0.1-0.3% [K] | above 0.5% |
| Parcels per paid hour, whole building | 80-150 [K] | |

**Missed-door** = parcel in the wrong trailer although the sort was right (loader error). Keep it apart from **mis-sort** (machine or label error).

**Exceptions queue** fields: parcel, reason, place, age, deadline of its trailer, owner, action. Sort by minutes left to departure, not by age. Actions: key address, reprint, rewrap, hold, return, call sender, release.

## 8. What goes wrong

| Problem | Per 10,000 [D] | Handling |
|---|---|---|
| Jam | 2 | Section 3. Usual cause: long item turned sideways, strap in rollers, two parcels together |
| No-read | 100 | Another lap, then image to a keyer; the postcode alone is enough to route it [60]; else by hand |
| Two labels / old label | 5 | Machine may pick the wrong one: person compares dates, covers the old |
| Label gone | 3 | Open under camera, look for papers; else to unclaimed goods. Central sites try to find owners, then sell [61] |
| Damaged box | 20 | Photo, check, rebox, "rewrapped" label, note to sender; valuables counted by two people |
| Leak | 1 | Stop belt, keep away, read marks, trained person with spill kit; find every parcel it touched |
| Battery hot or smoking | 0.02 | Clear people, call fire service at once whatever the size; it can reignite, common extinguishers do not stop it [62]. Damaged ones kept apart from sound ones [63] |
| Oversize/irregular | 200 | Never on the loop: cart to the irregular line |
| Missing scan | 30 | Shows as "lost": search last chute, under belts, in the "empty" trailer |
| Late linehaul | 1 trailer in 20 | Hold vans or send without? Classic manager choice |
| Bad address | 50 | Clerk corrects; new pre-load label |
| Theft | 0.5 | Screening on exit, cameras, cage, high-value list; pattern found from last scans |
| Live animals | rare | Postal rules allow e.g. bees and day-old chicks [64]; hand carried, shade, first off and on |
| Cold goods | 50 | Coolers with ice packs; hours count; late = destroy or call |
| Seal mismatch | 1 container in 200 | Do not open; security and customs |

Empty trailer rule: walk to the nose, look, sweep, sign "empty". A forgotten parcel in the nose is the commonest lost parcel [K].

## 9. Parcel mix

A hub is designed from its own mix of smallest, largest and average item [65]. No public measured mix was found, so this table is ours [D], informed by one source putting most e-commerce parcels under 2.3 kg [66, weak].

| Type | Share | Size (cm) | kg | m3 used | Path |
|---|---|---|---|---|---|
| Plastic mailers, padded envelopes, tiny boxes | 40% | 25 x 18 x 6 | 0.1-1.5 | 0.003 | small sort |
| Boxes S to L | 50% | 25 x 20 x 15 to 60 x 40 x 40 | 1-15 | 0.035 | loop |
| Extra large, flat furniture packs | 8% | 80 x 50 x 30 | 8-30 | 0.12 | loop, two carriers |
| Irregular: tubes, tyres, buckets, coolers, bikes | 2% | up to 200 long | 2-60 | 0.20 | cart |

Weighted mean **0.0323 m3**. Tubes, cylinders, exposed metal and odd shapes roll, snag or stack badly and get special handling [67].

**Looks:** 60% brown card (three tones), 15% white, 10% printed; grey, white, black and pink mailers that crumple and shine; clear or brown tape along the seam; scuffed corners after travel; label never quite straight; "this way up" arrows often upside down. Sea cartons are the opposite: identical, stencilled, hundreds in a row. That contrast tells the story.

## 10. Robots, for later

- **Drive units under shelves.** Low robot drives under a shelf pod, lifts it, brings it to a standing picker [68]. Floor is a grid of codes; people stay out. Loaded about 1-1.5 m/s, turn on the spot, lift about 5 cm [K]. Stations: vendors claim 360-500 picks/h [69] against 60-120 on foot. A newer type can work among people [70].
- **Sorting robots.** Small robot with a tilting tray or mini belt carries one parcel over a grid and tips it into a hole or bag [K; mini-belt type in 70].
- **Arms.** Pick singles from a heap onto robots or into carts, up to 23 kg [70].
- **Truck unloading arm.** 600-800 cases/h, newest claims 1,000 [71]; an early user estimated 350 [72]. Loading arms plan and build walls, now in trials [73].
- **Fit:** pods replace the rack store (24 x 24 m); unload arm takes one container door; sorting robots replace small sort. Same parcels, same scans, other movers. Build the zones with a `mover` interface so this is a swap.

## 11. Hypnotic to watch

1. **Loop at full flow.** Constant speed, never stutters; parcels differ, carriers do not.
2. **Cross-belt firing.** Diagonal exit, starts before the chute.
3. **Heap to single file.** Chaos in, order out in 5 m.
4. **Gaps opening** as each belt runs faster than the last.
5. **Shoes sweeping** in a diagonal wave.
6. **Scan tunnel flash**, red or white glow on each parcel, number pops up.
7. **Spiral chute.** Faster on the outside, box turns as it goes, soft bump at the end.
8. **Merge.** One belt waits, one goes; near misses, never a hit.
9. **Accumulation** closing and releasing like traffic.
10. **Boom creeping into a trailer** as the wall is eaten; 0.25 m/s, lamp on its nose.
11. **Wall coming down** in a container: top rows first, a step carved into the face.
12. **Wall going up**: sound choice of box for each gap.
13. **Mailers raining into bags**; full bag closed, tagged, swapped in 10 s.
14. **Tray tipping** and settling level.
15. **Van filling shelf by shelf**, lights inside, 20 in a row.
16. **Yard tractor** backing a trailer to within centimetres, shelter squashing, light turning green.
17. **Departure wave**: headlights on, doors down one after another, a string of vans at dawn.
18. **A jam forming and clearing**: stillness spreads upstream, then motion returns front to back.
19. **Sort change**: signs flip, floor swept, crowd swaps, belts empty then fill.
20. **One coloured parcel** followed by camera from ship to door.

Make it right: no parcel through another; settle and slight rotation on landing; hands touch what they move; belts carry gaps and lulls, not a uniform stream; light parcels wobble, heavy ones do not; people pause, stretch, talk.

## 12. Recommended hub [D]

### Layout
Building **120 x 56 m** (6,720 m2), 10 m clear height, mezzanine at 4.5 m along the west end.
- **North (port side), 18 doors at 3.7 m = 66.6 m:** U1-U4 sea containers (2 boom, 2 pallet); U5-U10 linehaul unload with booms; L1-L8 linehaul load.
- **South (city side), 20 van bays at 3.5 m = 70 m.** Cage staging behind.
- **West 24 m:** rack store, pick and pack; offices, control room and break room above.
- **Yard:** 45 m court north, 30 trailer slots, 8 chassis slots; 45 van spaces with chargers, wash, gatehouse.

**Primary loop:** cross-belt, 143 carriers at 1.2 m = **171.6 m** (two 70 m straights, 5.03 m radius ends), belt at 4.2 m, **1.8 m/s**, lap **95 s**. 5,400 carriers/h. Allowing 8% double-carrier items, 5% recirculation and 85% fill: 5,400 / 1.08 / 1.05 x 0.85 = **4,050/h rated**. Two induction points, on opposite sides.
Chute drop 3.3 m at 25 degrees = 7.1 m run; spirals where space is short.

**24 destinations:** 10 van chutes (each serves 2 bays and 2 cage routes), 8 linehaul, 2 small sort, 1 no-read/exception, 1 customs/hold, 1 local hold, 1 overflow/returns.

**Small sort:** tray loop 40 m, 0.6 m pitch, 0.8 m/s = 4,800 trays/h; the real limit is 2-3 feeders at 600/h. 60 bag positions: 48 in use (8 linehaul + 40 van routes), rest spare. Bags hold about 40 and go back over the loop as one item.

### Daily flow (parcels)
| In | | Out | |
|---|---|---|---|
| 2 direct-injection containers x 2,000 | 4,000 | 40 van routes x 160 | 6,400 |
| 2 stock containers x 1,000 cartons: 1,400 shipped whole | 1,400 | 8 short trailers x 1,238 | 9,900 |
| 600 cartons x 5 units / 2 per order | 1,500 | | |
| Van pickups 40 x 45, counter 100 | 1,900 | | |
| 6 inbound short trailers x 1,250 | 7,500 | | |
| **Total** | **16,300** | **Total** | **16,300** |

**Local/onward split.** Port goods 6,900: 30% local = 2,070. Pickups 1,900: 10% local = 190. So 2,260 local held for morning; vans need 6,400, so 4,140 come from inbound trailers; the other 3,360 are transit. Onward: 4,830 + 1,710 + 3,360 = 9,900. Balanced.

**Volume checks.**
- Short trailer 58.3 m3 x 70% / 0.0323 = 1,264, so 1,250 fits.
- 40 ft high container 76 m3 x 85% = 64.6 m3 = 2,000 parcels, or 994 cartons of 0.065 m3.
- Van: 160 x 0.0323 = 5.2 m3, about a third of a 16 m3 body; room for a peak-season double load.
- Trailers: 6 loaded in, 8 out, so **2 empties arrive daily**. 4 empty sea containers return to port.

### The day
| Time | Phase | Flow | Check |
|---|---|---|---|
| 03:00-07:30 | **Pre-load** | 7,500 unloaded + 2,260 from hold = 9,760 in about 4 h = **2,440/h** | 60% of rated. 4 unloaders x 700 + 600 from hold = 3,400/h peak, 84% |
| 07:30-08:50 | **Van waves** | Wave 1: 20 vans loaded at the bays. Wave 2: 20 vans load from cages in 20 min | 3,200 parcels each |
| 08:30-16:30 | **Port sort** | 6,900 in 8 h = 860/h | 21% of rated: slow, readable, good for tours |
| 17:30-20:30 | **Twilight** | 1,900 pickups in 2.5 h = 760/h | 19% |
| 21:30-22:30 | **Linehaul out** | 8 trailers, sealed and gone | |
| 22:30-03:00 | **Quiet** | Cleaning, repairs, yard swaps, inbound trailers and containers arrive | |

- **Unload time:** 1,250 / 700 = 1.8 h. Four trailers, then two: 3.85 h with a 15 min change. Fits 4.5 h.
- **Van chutes:** 6,400 / 10 chutes / 4 h = 160/h each, one loader per chute: within 150-300. A chute holds about 18 boxes, so a loader can leave it for about 6 min.
- **Cages:** 3,200 parcels at 5 cages per route = 100 cages, about 150 m2 with aisles.
- **Smalls:** 40% of 2,440 = 976/h, two feeders at 600/h.
- **Stripping:** direct injection, 2 people with a boom at 800/h together = 2.5 h. Stock, 3 people at 300/h = 3.3 h.
- **Pick and pack:** 3,000 units / 8 h = 375/h = 5 pickers at 75-90. 1,500 orders / 8 h = 188/h = 5 packers at about 40.
- **Yard:** 12 inbound, 16 outbound and 8 container moves = 36 x 12 min = 7.2 tractor-hours. One tractor on duty, a second at peaks.
- **Weak spots on purpose:** van chutes and the first pre-load hour. One absent loader or a late trailer shows within minutes.
- Outbound trailers take transit in the pre-load and stay at the door until evening. Real hubs would cut some earlier: a simplification.

### People
| | Pre-load | Day | Evening | Quiet |
|---|---|---|---|---|
| Unload, strip, hold induct | 7 | 6 | 4 | 0 |
| Belts, small sort, bagging | 6 | 6 | 6 | 0 |
| Load vans | 10 | 0 | 0 | 0 |
| Load linehaul | 4 | 4 | 4 | 0 |
| Pick, pack, label, forklift, receiving | 0 | 15 | 0 | 0 |
| Irregular, rewrap, video coding, clerks | 4 | 4 | 3 | 1 |
| Yard, maintenance, guard, control | 6 | 6 | 5 | 6 |
| Supervisors, dispatch, counter, customs, cleaning, office | 5 | 7 | 4 | 1 |
| **Inside** | **42** | **48** | **26** | **8** |

124 shifts a day plus 40 van drivers and 8-10 linehaul drivers. Most people on site: about 85-90 around 07:30 (42 inside, 40 van drivers, a few truckers); the day shift starts at 08:30 after the first wave has gone.

### Parcels alive (count = rate per minute x minutes inside)
- On belts at pre-load: 2,440 / 60 x 6 min = **about 245**. On the loop itself about 35, at peak 50 of 143 carriers: it looks busiest just after induction.
- In chutes 200-350; open vans and cages up to 6,400 by 07:30; trailer faces 60 visible each.
- So **draw 1,000-3,000**, and keep the rest as records: only the outer face of a wall, shelf or cage needs meshes. All 16,300 a day exist as data (id, size, weight, zone, state, parent), under 2 MB at 100 bytes each.
- Loop runs as slots: `slot = (s0 + v*t) / 1.2 mod 143`. No physics on belts. Short scripted arcs for discharge and hand moves.
- For a livelier port sort let the player raise container count: at 60% of rated the loop could take about 6 more direct-injection containers in 8 h, but stripping doors and hold space run out first.

## 13. Job and game ideas

1. **Unloader:** pull the wall down safely, top first, labels up, keep the belt evenly fed.
2. **Trailer loader:** real 3D packing against a flow that will not wait.
3. **Van loader:** three vans, one chute, stop order in your head.
4. **Jam breaker:** find the cause, stop the right section, clear, restart in order.
5. **Video coder:** read torn, wet, handwritten labels against the clock.
6. **Small sort feeder:** rhythm game, one item per tray, label up.
7. **Bagger:** 48 bags, close and swap before they overflow.
8. **Yard tractor driver:** back trailers blind side, 36 moves, few metres.
9. **Container stripper:** cut the seal, judge a shifted load, open doors safely.
10. **Seal checker:** spot the tampered seal or altered number.
11. **Customs officer:** choose which containers to open from papers and hints.
12. **Rewrap clerk:** rebuild a broken parcel from what was found on the belt.
13. **Lost parcel detective:** last scan, cameras, weight; find where it really is.
14. **Irregulars runner:** a canoe, four tyres, a bathtub; plan the cart trip.
15. **Forklift driver:** pallets to high racking, careful with the mast.
16. **Order picker:** shortest walk through 12 orders.
17. **Packer:** right box first time, no wasted air.
18. **Hub controller:** open and close doors, move people, hit the sort clock.
19. **Sort planner:** assign 24 chutes, then watch your plan run.
20. **Dispatcher:** a trailer is 40 min late: hold 20 vans or go?
21. **Maintenance technician:** hear the bad roller, lock out, replace it between sorts.
22. **Hazmat responder:** smoking parcel, who moves, what did it touch?
23. **Van driver:** find it fast on the shelf, photo, next stop.
24. **Loss prevention:** a quiet pattern in the scans leads to one person, or an honest fault.
25. **Counter clerk:** customer without a card, parcel somewhere in the building.

Ideas 18-20 together are the manager game.

## 14. Story of the package

A ceramic teapot, one box in 16,300.
1. **Sealed in.** Packed row 14, left side, 6,000 sea miles away. Bolt seal closed, number written down.
2. **On the ship**, under eight others. The box above has absorbed damp and sags.
3. **Lifted off** by a quay crane; first moment of daylight on the container.
4. **Chosen for X-ray.** Risk score, not suspicion: a routine hold that costs hours.
5. **Released.** One line on a screen; a truck driver has waited for it.
6. **Short drive** over to the hub, gate, seal checked.
7. **Doors open.** Right door first. One carton falls. Not ours.
8. **Picked off the wall** by a stripper who touches it for two seconds.
9. **The heap, then single file.** For the first time it is alone.
10. **Tunnel.** Six pictures; 1.9 kg; and a wrinkled label: no read.
11. **Second lap.** 95 seconds passing chutes that are not for it.
12. **A person reads it.** In a side room someone types a postcode; the box turns off at chute 7.
13. **Crushed corner.** A heavy box lands behind it. Rewrap bench: is the pot whole? New box, new label.
14. **Night in the hold cage**, lights half off, cleaner passes.
15. **04:10.** Back on the belt with 7,500 strangers from other cities.
16. **Shelf 3250.** The loader puts it in the right van on the wrong shelf.
17. **Dawn wave.** Twenty vans in line.
18. **Stop 61.** Not on the shelf. Four minutes of searching; the route runs late.
19. **Nobody home.** Neighbour, photo, card.
20. **Evening.** The kettle is on. The box goes to recycling, and perhaps back to sea.

Each beat is a real event code or exception above, so the simulation can produce such stories by itself: log every event with time, place and person, then pick parcels with the most eventful logs.

## Not confirmed
Shelf 1000-8000 positions; parcels per loose-loaded trailer; real mis-sort, jam and recirculation rates; a measured parcel mix; van loader rates; US sort start times. A current or former hub worker could settle most of these in ten minutes.

## Sources
1. [UPS tracking status](https://www.ups.com/us/en/support/tracking-support/where-is-my-package/understanding-tracking-status)
2. [USPS OIG, tracking messaging](https://uspsoig.gov/reports/audit-reports/package-tracking-messaging)
3. USPS OIG, [22-181-3](https://live-usps.oversight.gov/sites/default/files/reports/2023-01/22-181-3-R23.pdf), [25-066](https://www.uspsoig.gov/sites/default/files/reports/2025-08/25-066-r25.pdf) (which audit said which: check)
4. [CTPAT seal job aid](https://www.cummins.com/sites/default/files/2024-07/CTPAT-Job-Aid-Seal-Security-Procedures-October-2021.pdf)
5. [Shapiro, CFS](https://www.shapiro.com/resources/container-freight-station-cfs-what-it-is-and-why-it-matters/), [GoFreight, CFS](https://gofreight.com/glossary/container-freight-station-cfs)
6. [Container News, unloading times](https://container-news.com/new-jersey-container-unloading-timelines-every-warehouse-manager-should-track/) or [Fulfill, devanning](https://www.fulfill.com/blog-posts/devanning) (extract did not say which)
7. [Racklify, floor-loaded unloading](https://racklify.com/encyclopedia/what-is-floor-loaded-container-unloading/)
8. [Gorbel case](https://gorbel.com/solutions-center/warehouse-solutions/discount-retailer-destuff-it-unloading-light-boxes)
9. [Virginia Tech thesis](https://www.unitload.vt.edu/content/dam/unitload_vt_edu/graduate-research-and-subpages-pictures-and-docs/thesis-and-dissertations-/Hagedorn%20-%20ETD%20-%20The%20Effect%20of%20Pallets%20and%20Unitization%20on%20the%20Efficiency%20of%20Intercontinental%20Product%20Movement%20Using%20Ocean%20Freight%20Containers.pdf)
10. [Winter Simulation Conf. 2017](https://www.informs-sim.org/wsc17papers/includes/files/263.pdf), citing Bartholdi and Hackman
11. [MMH, 75th delivery base](https://www.mmh.com/article/vanderlande_marks_75th_anniversary_with_its_75th_mechzb_contract_for_dhl_group)
12. [Astron, sorting centre](https://www.astron.biz/en/hall-construction/warehouses-logistics-halls/dhl-sorting-centre.html)
13. FedEx Ground: [Miami](https://www.freightwaves.com/news/fedex-ground-opens-miami-area-facility), [Northeast](https://www.freightwaves.com/news/fedex-ground-opens-northeast-hub), [Ohio](https://www.mhlnews.com/archive/fedex-ground-opens-new-ohio-distribution-hub)
14. [Computerworld](https://www.computerworld.com/article/1702437/it-drives-the-ups-machine.html), [AeroSavvy](https://aerosavvy.com/ups-worldport/), [Engadget](https://www.engadget.com/2013-01-03-inside-ups-worldport-sorting-hub.html)
15. [Bartholdi and Gue](https://pubsonline.informs.org/doi/10.1287/trsc.1030.0077); thresholds via [Wikipedia](https://www.wikipedia.com/wiki/Cross_dock)
16. [Blue Giant, doors](https://www.bluegiant.com/architects/planning-and-design/door-size/)
17. [Link Logistics](https://www.linklogistics.com/news/basics/what-is-a-loading-dock-a-guide-to-types-configurations-and-key-features/)
18. [MMH, docks](https://www.mmh.com/article/loading_dock_best_practices_make_their_mark/Dock_Equipment), [Rite-Hite](https://www.ritehite.com/en/am/news/2012/blog/loading-dock-design-pt2)
19. [Racklify, yard truck](https://racklify.com/encyclopedia/when-should-a-warehouse-use-a-yard-truck-operational-guidance/)
20. [Vector](https://www.withvector.com/blog/yard-truck-benefits/), [FleetRabbit](https://fleetrabbit.com/blogs/post/plant-yard-move-orchestration-platform-2026-guide) (weak, vendors)
21. [UK tender](https://www.contractsfinder.service.gov.uk/Notice/Attachment/72360337-9315-4e52-ad6c-e420a23b0896)
22. [Machineseeker](https://www.machineseeker.ie/caljan-cb4h+7.5%2F15.3-800/i-21190080)
23. [Körber Visicon](https://www.koerber.com/en/solutions/logistics/singulation/visicon)
24. [Beumer singulator](https://www.beumergroup.com/app/uploads/2019/03/BEUMER-Automatic-Parcel-Singulator.pdf)
25. [Intralox bulk flow](https://www.intralox.com/products/arb-equipment/bulk-flow-optimizer)
26. [Intralox S7000 sheet](https://og.mhi.org/media/members/14506/133275265728178586.pdf)
27. [Körber VarioRoute](https://www.koerber.com/en/solutions/logistics/diverting/varioroute)
28. [Bastian shoe sorter](https://www.bastiansolutions.com/assets/1/6/Bastian_Solutions_Conveyor_Shoe_Sorter_Spec_Sheet.pdf)
29. [Dematic FlexSort](https://dematic.com/content/dam/dematic/downloads/brochures/NA_BR_1053_FlexSortSL2.pdf)
30. [Interroll](https://www.interroll.com/news-events/press-releases/release/interroll-presents-new-high-performance-crossbelt-sorter/), [Thomasnet](https://news.thomasnet.com/fullstory/new-mx-025h-crossbelt-sorter-can-process-up-to-20-000-conveyed-goods-per-hour-40034502)
31. [Körber VarioSort sheet](https://koerber-supplychain.com/fileadmin/koerbersupplychain/Homepage/Downloads_NEU/Parcel_Logistics/Koerber_VarioSort_Parcel_datasheet.pdf)
32. [IntelliSort catalogue](https://pdf.directindustry.com/pdf/carat-usa/intellisort-cross-belt-sorter/58734-1123756.html)
33. [Siemens tilt tray](https://www.airport-technology.com/contractors/data/from-insight-to-action-what-does-it-take-to-build-an-ai-city/pressreleases/presssiemiens-tilt-tray/)
34. [US 9,199,792](https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/9199792) or [US 6,209,703](https://image-ppubs.uspto.gov/dirsearch-public/print/downloadPdf/6209703) (extract did not say which)
35. [Zebra flyer](https://www.zebra.com/content/dam/zebra_dam/en/flyer/aurora-velocity-flyer-en-us.pdf)
36. [Wikipedia, cross belt sorter](https://en.wikipedia.org/wiki/Cross_belt_sorter)
37. [Dorner spiral chutes](https://www.manufacturing.net/home/press-release/13165815/spiral-chutes)
38. [Cisco-Eagle spiral chutes](https://www.cisco-eagle.com/category/4280/spiral-chutes)
39. [Michigan State thesis](https://d.lib.msu.edu/etd/10890/FULL_TEXT/download)
40. [SICK DWS](https://www.sick.com/media/docs/0/10/310/product_information_dws_dynamic_en_im0098310.pdf)
41. [Beumer, labelling](https://www.beumergroup.com/knowledge/cep/ecommerce-labelling-parcels/)
42. [Beumer, reducing recirculation](https://beumergroup.com/reducing-recirculations)
43. [Beumer, capacity case](https://beumergroup.com/utilising-sortation-system-capacity)
44. [Seagull, MaxiCode](https://barcodeguide.seagullscientific.com/Content/Symbologies/Maxicode.htm)
45. [Baseline case study](https://www.slideshare.net/slideshow/ups-case-study-baseline-magazine-2004/59560987)
46. [MHL News, package flow](https://mhlnews.com/transportation-amp-distribution/package-flow-technology-ups)
47. [Patent EP1642654](https://data.epo.org/publication-server/rest/v1.2/patents/EP1642654NWA2/document.pdf)
48. [Trailer calculator](https://bubba.ai/trailer-capacity-calculator)
49. [Yahoo, delivery station visit](https://www.yahoo.com/tech/where-magic-happens-look-inside-000328591.html)
50. [Morgan Olson specs](https://morganolson.com/wp-content/uploads/2021/03/Morgan-Olson-Ford-F59-chassisBODYspec-ML004_20b.pdf)
51. [Amazon driver diary](https://aboutamazon.com/news/transportation/amazon-delivery-service-partner-diary-photos)
52. [INFORMS, route optimisation](https://pubsonline.informs.org/do/10.1287/orms.2016.03.10/full/)
53. [Network World interview](https://www.networkworld.com/article/2850874/how-ups-uses-analytics-to-drive-down-costs-and-no-it-doesn-t-call-it-big-data.html) (likely origin)
54. [Job functions sheet, court site](https://www.ilnd.uscourts.gov/Probation/pdfs/UPDATED%20Essential%20Job%20Functions%20-%20Copy.pdf)
55. [WSWS, split shifts](https://www.wsws.org/en/articles/2026/08/06/nymh-a06.pdf)
56. [Package handler posting](https://app.joinhandshake.com/jobs/2811355/share_preview)
57. [OSHA directive STD 01-11-007](https://www.osha.gov/enforcement/directives/std-01-11-007) (archived)
58. [FedEx Ground limits](https://www.fedex.com/en-us/shipping/ground-multiweight.html)
59. Yard guide, [FleetRabbit](https://fleetrabbit.com/blogs/post/vehicle-plant-yard-operations-logistics-solution-2026) (weak, likely origin)
60. [Beumer, video coding](https://www.beumergroup.com/video-coding/)
61. [ShipAid, overgoods](https://www.shipaid.com/blogs/ecommerce-shipping/where-do-lost-ups-packages-go-a-guide-for-brands) (weak)
62. [EPA](https://www.epa.gov/node/301404) (likely page), [PHMSA brochure](https://www.phmsa.dot.gov/sites/phmsa.dot.gov/files/2023-03/DDR-brochure.pdf)
63. [Recycling site battery guide](https://wasterecycling.org/wp-content/uploads/2020/11/Final_MRF_Lithium_Battery_Guide.pdf)
64. [USPS Publication 52](https://pe.usps.com/text/pub52/pub52c5_008.htm)
65. [Beumer, parcel mix](https://www.beumergroup.com/knowledge/cep/parcel-sizes-mix-distribution/)
66. [Red Stag](https://redstagfulfillment.com/how-heavy-is-average-ecommerce-package/) (weak)
67. [FedEx, large items](https://www.fedex.com/en-ie/how-to/ship/large-items.html)
68. [Amazon drive unit](https://aboutamazon.com/news/operations/amazon-hercules-robot)
69. [Geek+ cases](https://blog.geekplus.com/case-studies/tag/shelf-to-person/page/5) (vendor)
70. [Amazon robots overview](https://aboutamazon.com/news/operations/amazon-robotics-robots-fulfillment-center), [primer](https://ontheseams.substack.com/p/a-brief-primer-on-amazon-robots)
71. [Stretch brochure](https://bostondynamics.com/wp-content/uploads/2026/03/Stretch-Brochure-2026-Final-1.pdf), [eWeek](https://www.eweek.com/news/boston-dynamics-stretch-gen-2-warehouse-robot/)
72. [Fast Company](https://www.fastcompany.com/90842005/boston-dynamics-and-dhls-new-robot-hyper-efficient-warehouse-worker?partner=rss)
73. [FreightWaves, loading robots](https://www.freightwaves.com/news/fedex-moves-closer-to-deploying-robots-that-can-load-trailers), [Dexterity](https://dexterity.ai/product/robotic-truck-loading)
