# How a container terminal works: facts for the simulation

**How far to trust this.** Every number has, or inherits from its paragraph or table, a mark:
- **[S]** a linked source says it. Sources were read as search-engine extracts, not opened in full: the manufacturer and port sites were blocked where this was written. Open the link before quoting a figure publicly.
- **[K]** general trade knowledge, no source checked. Fine for tuning, not to cite.
- **[D]** our own design choice or arithmetic.

Units: m, s, t (tonnes). "Box" = one container of any length. TEU = 20 ft unit, FEU = 40 ft unit. "Move" = one box on or off the ship.

## 1. A ship's call, end to end

Durations are [K] unless marked.

| Step | Who | Time |
|---|---|---|
| Pre-arrival: ETA notices, crew and dangerous goods lists, ballast and waste declarations | Master, agent, port authority | 72/48/24 h before |
| Discharge list, load list, bay plan arrive; crane split made | Stowage coordinator, ship planner | 24-48 h before |
| Pilot station, or anchor if berth is occupied | Bridge team, VTS | 0 to days |
| Pilot climbs the ladder on the lee side, ship at 6-10 kn (over 9 m climb: gangway + ladder) | Pilot, deck crew | 5-10 min |
| Channel at 8-12 kn, slowing to 4-6; tugs make fast | Pilot, 2-3 tugs | 0.5-3 h |
| Swing in a basin 1.5-2 ship lengths wide; pushed in flat, contact under 0.15 m/s | Pilot, tugs, thrusters | 20-40 min |
| Moor: heaving line, messenger, hawser on bollard. Springs first; 12-16 lines at 300 m | 4-8 linesmen, crew 5-6 each end | 20-40 min |
| Gangway and net; agent, customs, immigration, port health. Free pratique (health clearance) often granted by radio | Agent, officers | 10-45 min |
| Unlashing starts; booms down, cranes gantry to first bays | Lashers, operators | 30-60 min to first lift |
| Discharge, restow, load, bay by bay | All | 6-48 h |
| Lash loaded bays, checked by the mate | Lashers, chief mate | to 1-2 h after last lift |
| Final bay plan, stability, papers, booms and gangway up | Planner, mate, agent | 30-60 min |
| Pilot and tugs on, let go (springs last), sail | Linesmen, pilot, tugs | 15-30 min |

- **Tug count depends on size and thrusters.** One Hong Kong table lists 3 tugs for ships up to 410 m, or 2 with bow and stern thrusters [S] ([Marine Department papers](https://www.mardep.gov.hk/en/public-services/guidelines/berthing-guidelines/index.html)).
- **Mooring is planned by bollard**: the plan gives number of lines and which bollards [S] ([Liverpool CT2 guidelines](https://peelports.com/media/kyfeciou/ldg08-marine-operations-guidelines-for-lct2.pdf)).
- **Port time** in the World Bank index runs from arrival at the port limit or anchorage until leaving the berth [S] ([method note](https://thedocs.worldbank.org/en/doc/aac122f6df85534428d66a7b9af4b7f6-0400012026/original/CPPI-Methodology-Note.pdf)).

**Messages** [S] ([SMDG](https://smdg.org/working-groups/container-messages/)), worth showing in the software: **BAPLIE** bay plan (every box and slot, before arrival and after departure); **MOVINS** loading instructions; **COPRAR** discharge or load list, line to terminal; **COARRI** discharged/loaded confirmation and **CODECO** gate in/out, terminal to line; **COPARN** booking, **COREOR** release order, **COPINO** truck pick-up notice. The **manifest** (goods, shipper, consignee) goes to customs [K].

**Berth planning** [K]. A chart of quay metres against time; each ship is a rectangle. Rules: gap ~10% of ship length (15-30 m); under-keel clearance 10% of draught; tide windows; berth near the export stacks; weekly liner windows, and a late ship loses its slot.

## 2. The ship

**Slot address = bay-row-tier, six digits** [S] ([container handbook](https://containerhandbuch.de/chb_e/stra/stra_01_03_03.html), [ISO 9711-1](https://www.iso.org/standard/17568.html)):
- **Bay**, bow to stern: odd for 20 ft, even for 40 ft. A 40 ft box over bays 17 and 19 is in bay 18.
- **Row**: 00 on the centreline if the row count is odd. Even numbers to port, odd to starboard, counting outwards [K].
- **Tier**: 02, 04, 06... from the bottom of the hold. On deck usually 82, 84, 86... on the hatch covers, with 80 for boxes sitting lower on the main deck.
- Example: 090482 = bay 09, row 04 (port), first tier on deck.

**Sizes**

| Class | TEU | Length x beam x draught, m | Rows on deck | Mark |
|---|---|---|---|---|
| Feeder | ~1,000 | 135-150 x 21-24 x 7-9 | 8-9 | [K] |
| Large feeder | ~1,700-1,900 | 170-185 x 25-30 x 9-10 | 10-11 | [K] |
| Panamax | 4,000-5,000 | up to 294 x 32.3 x 12.0 ([limits](https://wikipedia.com/wiki/ULCS)) | 13 [K] | [S] |
| Neo-Panamax | to ~14,000 | 366 x 49-51 x 15 | 19-20 | [K]; TEU [S] [DHL](https://www.dhl.com/gb-en/home/global-forwarding/freight-forwarding-education-center/cargo-vessel-types-and-sizes.html) |
| Ultra large | ~24,000 | 400 x 61.5 x 16-17 | 24 | [S] [Ever Ace](https://www.hafen-hamburg.de/en/special/ever-ace/); draught [K] |

**Hatch covers.** Steel "pontoon" lids, one to five across each hold opening, lifted by the crane's own spreader; limit up to 45 t each in a current design, older Panamax lids 30.5 t. They can be stacked on the quay or on the ship's deck [S] ([MacGregor](https://www.macgregor.com/Products/products/hatch-covers/lift-away-hatch-covers)). Usually set down under the crane's backreach, behind the landside legs, 2-4 high [K]. One lid is a slow move of 3-6 min [K]. Order: clear deck stack, lid off, work hold, lid on, reload deck.

**In the hold**, cell guides (vertical steel angles) hold boxes without lashing, with a few cm of play: the slow, skilled part. **On deck** [K]:
- Twistlock at each of the 4 corners between tiers. Semi-automatic ones self-lock and are released with a long pole; fully automatic ones release on lift.
- Lashing rods crossed in an X on the box ends, tightened by turnbuckles. Rods weigh roughly 10-20 kg and are 2.5-5 m long.
- Rods only reach about the bottom of the third tier, slightly higher from a **lashing bridge**, a steel walkway between bays [S] ([Master's guide to container securing](https://iims.org.uk/download/240)).

**Stowage rules to encode** [K unless marked]:
1. Later ports go below, earlier ports on top; otherwise a **restow** (box taken off and put back) is needed.
2. Heavy low, light and empty high. Respect the stack weight limit; design examples are 100 t for a 20 ft stack and 122 t for a 40 ft stack [S] ([stack load](https://www.wartsila.com/encyclopedia/term/container-stack-load)).
3. 40 ft may sit on two 20 ft; 20 ft may not sit on a 40 ft (no corner posts at mid-length).
4. Keep upright within about 1 degree and trimmed slightly by the stern. Ballast pumps correct list while cranes work; over ~3 degrees jams boxes in the guides.
5. Enough initial stability (GM), but not too much: a stiff ship snaps back and breaks lashings.
6. Reefers only at slots with sockets, normally low on deck and near the house so crew can reach them.
7. Dangerous goods classes keep apart: "away from", "separated from", "separated by a complete compartment", "separated longitudinally by a complete compartment" [S] ([segregation rules](https://www.dgg.bam.de/dgginfo/detailinfo/imdg/adcjbgwzyldi?lang=en), [container distances annex](https://www.mardep.gov.hk/en/msnote/pdf/msin1244anx1.pdf)). Sim simplification: same / 1 / 2 / 4 slots apart [D].

## 3. Ship-to-shore (STS) crane

| Item | Value | Mark |
|---|---|---|
| Outreach | post-Panamax 40-45 m; super post-Panamax to ~53; megamax 65-75 | [S] [Liebherr](https://www-assets.liebherr.com/media/bu-media/lhbu-mcc/downloads-and-brochures/brochures/lcc/liebherr-sts-cranes-technical-description.pdf), [Konecranes](https://www.konecranes.com/system/files/2024-04/7593_sts_monobox_technical_doc_v2.pdf) |
| Lift above rail | post-Panamax 30-35 m; megamax 52.5-57.5 | [S] same |
| Backreach | megamax 25-30 m; smaller 12-20 [K] | [S] |
| Rail gauge | 18.2 m listed as typical; 30.5 m (100 ft) common on big modern quays [K] | [S] |
| Hoist, loaded / empty | 50-60 / 125-150 m/min; big cranes 90 / 180 [K] | [S] |
| Trolley | 150-210 m/min; big cranes 240 | [S] ([ABB](https://library.e.abb.com/public/bea8c819fb9e8d96852575ad0047ca5a/ABB%20Crane%20Systems%20Meeting%20the%20demands%20of%20larger%20vessels.pdf)) |
| Gantry (along quay) | 45 m/min | [S] |
| Boom up or down | 4-6 min, about 80 degrees when parked | [K] |
| Weight | post-Panamax 800-900 t; super post-Panamax 1,600-2,000 | [S] [overview](https://en.wikipedia.org/wiki/Container_crane) |
| Width; accelerations | 25-27 m; hoist 0.6, trolley 0.6-0.8, gantry 0.1-0.2 m/s2 | [K] |

**Parts to model** [K]: sill beams, 8 wheels per corner, portal legs, girder, hinged boom, A-frame with folding forestays, machinery house at the back, trolley with cab beneath, head block, 8 ropes, spreader, cable reel and quay trench, leg lift and stairs, floodlights, rail clamps, storm pin, tie-downs, bumpers, red peak lights, travel alarm and amber beacon.

**Spreader** [K]: telescopes 20 / 40 / 45 ft in about 20-25 s; four twistlocks turn 90 degrees; lamps show landed / locked / unlocked; corner **flippers** swing down to guide it on and up to enter cells. Twin-lift takes two 20 ft boxes end to end; tandem takes two 40 ft side by side. No hoisting unless all four locks agree.

**Operator** sits 30-50 m up, looking down through a glass floor, two joysticks [K]. **Sway**: period = 2*pi*sqrt(L/g): 11 s at 30 m of rope, 9 s at 20 m, 6.3 s at 10 m. Operators "catch" it by moving the trolley over the load. Use a damped pendulum with an anti-sway aid games can switch off [D].

**Cycle and rates.** Observed range about 25-38 lifts per hour, with about 40 at one automated terminal [S] ([2023 paper](https://marlog.aast.edu/archive/2023/proceedings/Marlog12_paper_27.pdf)); US figures use 35 as a practical maximum [S] ([BTS](https://www.bts.gov/sites/bts.dot.gov/files/2024-08/PPFSWG%20071516%20Smith%20Port%20Metrics%20Presentation_0.pdf)). **Dual cycling** (load one on the way out, discharge one on the way back) cuts operating time about 10% [S] ([Goodchild and Daganzo](https://its.berkeley.edu/publications/crane-double-cycling-container-ports-planning-methods-and-evaluation)).

**Coning** [K]. On discharge the box pauses at chest height or on the chassis while two pinmen pull its 4 bottom twistlocks into a bin: 15-30 s. On loading they fit them. A **checker** (or cameras) reads number, seal and damage and confirms the truck.

**Crane split** [K]: cranes cannot cross; keep at least one 40 ft bay clear between booms (centres over ~27-30 m); large hatches are the "long crane" that sets departure time, so the plan levels the work.

**Wind.**
- A joint industry specification recommends a maximum operating limit of 22 m/s, an anemometer on top, and an alarm that does not stop the crane automatically [S] ([TT Club](https://www.ttclub.com/news-and-resources/news/article/tt-talk-mitigating-the-impact-of-windstorms-in-container-terminals/)).
- US rule: at the warning speed stop gantry travel and prepare to shut down; at the shutdown speed stop and secure. Instructions posted in the cab [S] ([29 CFR 1917.45](https://www.osha.gov/laws-regs/regulations/standardnumber/1917/1917.45)).
- Sim thresholds [D]: warn 16 m/s, stop 20 m/s, pin and tie down 25 m/s. Empties and lashing work stop first, about 15 m/s.

## 4. Moving boxes between quay and yard

| Machine | Speed | Lifts itself? | Per STS crane | Notes |
|---|---|---|---|---|
| Terminal tractor + chassis | 25-40 km/h, 10-15 at quay and in blocks [K] | No, waits for cranes | 4-7 [K] | Cab for one, door at the back, fifth wheel that lifts |
| Straddle carrier | 25-30 km/h; hoist up to 30 m/min empty, 8-20 loaded [S] ([Kalmar](https://www.kalmarglobal.com/49d2cb/globalassets/media/317759/317759_Straddle-Carrier-for-end-to-end-operations-datasheet_web.pdf.pdf)) | Yes, stacks 1 over 2 or 1 over 3 | 3-5 [K] | Box waits on the ground, so crane never waits |
| Shuttle carrier | ~30 empty, 22-30 loaded; hoist 9-20 m/min [S] ([Kalmar](https://kalmarglobal.com/49d281/globalassets/media/317761/317761_Straddle-Carrier-for-shuttle-operations_web.pdf.pdf)) | Yes, 1 over 1 | 2-3 [K] | Quay to stacking-crane block only |
| AGV | 6 m/s, 3 m/s in curves, 2 m/s2; 14.8 m long; 40 t single, 60 t for two 20 ft [S] ([spec table](https://arxiv.org/pdf/2104.08331)) | No; the lift version sets boxes on racks | 4-6 [K] | No cab; no people allowed in its zone |

**Traffic rules** [K]: one-way loop; crane lanes between the legs or under the backreach; a working lane plus a passing lane beside each block; 20-30 km/h; no overtaking under a crane; beacons on; road trucks kept apart from internal tractors. **Pooling** (tractors serve any crane, dispatched by the TOS) cuts empty running; fixed gangs are easier to follow. Default: pool per ship [D].

## 5. The yard

**Address** = block-bay-row-tier, e.g. `C 14 05 3`. Odd bays for 20 ft, even for 40 ft, as on ships. Tier 1 is the ground [K].

| Machine | Size | Speeds | Density / rate |
|---|---|---|---|
| RTG (rubber-tyred gantry) | span ~20.8 / 23.6 / 26.4 m for 5 / 6 / 7 rows + truck lane; lift 18.1 m (1 over 5) or 21.0 m (1 over 6) [S] ([Noell](https://wayup.konecranes.com/sites/default/files/2022-10/Konecranes_Noell_RTG_tech_document.pdf)) | hoist 23-26 loaded, 52-58 empty; trolley 70; gantry 130 m/min [S]. Does not gantry with a box between bays in normal use [K] | ~300 slots/acre [S]; 15-25 moves/h [K] |
| RMG / automated stacker (ASC) | 9-10 wide, 1 over 5 | gantry 180-270 m/min; hoist 36-52 loaded, 60-90 empty [S] ([Hamburg](https://www.porttechnology.org/wp-content/uploads/2020/08/Kuenz_at_CTA_-_CTB_Hamburg.pdf), [Maasvlakte](https://www.porttechnology.org/wp-content/uploads/2020/08/Kuenz_at_APMT_Maasvlakte_II.pdf)) | ~360 slots/acre [S]; 20-30 moves/h [K] |
| Straddle carrier | rows with ~1.5 m wheel gaps, 2-3 high [K] | see section 4 | ~160 slots/acre [S]; 10-15 moves/h [K] |
| Reach stacker | 45 t in the front row; up to 6 high, 4 deep [S] ([Kalmar](https://www.kalmarglobal.com/equipment/reachstackers/gloria-reachstacker/)) | 20-25 km/h [K] | needs a 12-15 m aisle; 12-18 moves/h [K] |
| Empty handler | up to 8 high, grips one side; 8-10 t [K] | 20-25 km/h [K] | 20-30 moves/h [K] |
| Boxes on chassis | 1 high, any box reachable | - | ~80 slots/acre [S] |

Slot densities: [BTS presentation](https://www.bts.gov/sites/bts.dot.gov/files/2024-08/PPFSWG%20071516%20Smith%20Port%20Metrics%20Presentation_0.pdf). Blocks 56-72 TEU long gave the best quay rate in one study [S] ([Petering and Murty](https://websites.umich.edu/~murty/PeteringMurtyBlockLengthPaperPublished.pdf)).

**Stacking rules** [K unless marked]:
- Separate areas: import, export, transhipment, reefer, empty, dangerous, out-of-gauge (OOG), damaged, hold.
- **Exports** group by ship, destination port, size and weight class, heavy on top in the yard because heavy goes first into the ship.
- **Imports** arrive in ship order and leave in random order, so they cause most digging. Spread each ship over several blocks so cranes do not queue.
- One stack holds one length. A bay with 6 rows x 5 tiers = 30 slots, but keep tiers-1 = 4 free for digging: 26 usable.
- Expected digs for one random pick from a stack of height h is (h-1)/2: 1.0 at 3 high, 2.0 at 5 high. Overall: 0.2-0.4 rehandles per productive move.
- Choose a rehandle's new slot: same bay, empty stack or a stack whose boxes all leave later, lowest first.
- Quiet hours: **housekeeping**, pre-sorting tomorrow's boxes. Yards work well to 65-70% full, badly over 80%.

**Dwell.** Los Angeles-Long Beach, April 2026: 2.59 days for truck boxes, 5.06 for rail [S] ([report](https://finance.yahoo.com/economy/articles/truck-dwell-holds-rail-la-141800471.html)). Exports 3-6 days, empties 7-20, transhipment 2-7 [K]. Free time 3-5 days, then rising daily charges (demurrage) [K].

**Reefers.** Racks with gantry walkways give access to plugs on every tier. Supply is about 400 V, 16 A, with typical figures up to 11 kW per unit [S] ([reefer power](https://www.identecsolutions.com/news/reefer-container-power-supply-and-the-rise-of-energy-costs)); average draw is nearer 3-4 kW [K]. Mechanic's day [K]: unplug before discharge, plug in within 1-2 h of landing, read set point and actual temperature 2-4 times a day, answer alarms within ~30 min, pre-trip inspection of empties. Set points: frozen -18 to -25 C, bananas +13, chilled meat -1, pharmaceuticals +2 to +8. Off power, frozen boxes last hours; chilled fruit much less.

## 6. Landside

**Truck visit** [K]: appointment -> queue -> camera (OCR) portal at 10-15 km/h reads plate, box, chassis, damage -> pedestal (licence, booking, intercom) -> ticket with block and bay -> one-way to the block -> driver stays in cab while crane works -> chassis locks -> radiation portal, scan if flagged -> out-gate checks box, seal, holds.

| Measure | Value |
|---|---|
| Lane transaction | 1-3 min with OCR, 4-8 min manual [K] |
| Trouble transactions (wrong number, no booking, unpaid, hold) | 5-10%, 15-60 min extra at the trouble desk [K] |
| Turn time in terminal | 45-47 min average, late 2016, Los Angeles-Long Beach [S] ([PierPass](https://www.pierpass.org/2016/)) |
| Turn time including the queue | 82 min in January 2018, 20% over two hours; best terminal in one month 34, worst 108 [S] ([Transport Topics](https://ttnews.com/categories/turn-times)) |
| Appointment window | 15-30 min; older systems suffer no-shows [S] ([overview](https://porteconomicsmanagement.org/pemp/contents/part6/terminal-automation/types-container-terminal-appointment-systems/)) |
| Dual transaction (drop one, take one) | 30-50% of trips when well run [K] |

**Weighing.** A packed box may not be loaded without a verified gross mass (VGM). Method 1: weigh the packed box. Method 2: add cargo, packing and tare by an approved process [S] ([UK guidance](https://www.gov.uk/government/publications/verification-of-the-gross-mass-of-packed-containers-by-sea)). The terminal weighbridge is about 18-24 m long and shows weight to 20 kg [K].

**Customs.**
- Radiation portals are passive: trucks simply drive between the pillars [S] ([CBP review](https://cbp.gov/sites/default/files/assets/documents/2016-May/nii-radiation-detection-fy15-review_0.pdf)). Bananas, cat litter and granite cause innocent alarms [K].
- Imaging (gamma or X-ray): the scanner drives along a row of parked boxes, or trucks pass through. Officers review the picture [S] ([GAO](https://www.gao.gov/products/gao-25-107379)). About 1-3 min to scan, several to read [K]. Only a small share of boxes is imaged or opened, 3-5% is the usual quote [K].
- Exam ladder [K]: document check -> image -> "tailgate" (break seal, look in the door) -> full strip at an exam station (half a day to several days) -> new numbered seal, recorded.
- A held box can move in the yard but not leave.

**On-dock rail.** Working tracks under a gantry or beside a reach-stacker pad, storage tracks, a run-around for the locomotive.
- North America: double-stack **well cars**, bottom box in the well, upper box locked with 4 inter-box connectors. A planning study used an 8,500 ft train with about 250 containers [S] ([TRB](https://onlinepubs.trb.org/Onlinepubs/trcircular/459/459-021.pdf)). One 40 ft five-unit well car is ~81 m and carries 10 FEU [K].
- Europe: single-stack flat wagons on spigots, trains up to ~740 m, 80-100 TEU [K].
- Rates: gantry 25-30 lifts/h, reach stacker 15-20 [K]. Rules [K]: blue flag while people are on the track; heavy box in the well; cars grouped by destination; brake test before departure.

**Container freight station and transloading** [K]. A cross-dock shed with doors at 1.2-1.3 m height. Loose-loaded 40 ft box: 1,000-1,500 cartons, 2-3 people, 2-5 h by hand, 1-1.5 h with a telescopic conveyor; palletised 30-60 min with forklift. Capacity: 20-21 standard pallets (1.0 x 1.2 m) in a 40 ft box. Three 40 ft boxes fill about two 53 ft trailers. **To a parcel hub:** box or trailer by road -> dock door -> unload to conveyor -> label scan -> sorter -> route van. This is the link to the later "story of a package".

## 7. Containers

External sizes [K, ISO 668]: length 20 ft = 6.058 m, 40 ft = 12.192, 45 ft = 13.716; width 2.438; height 2.591 standard, 2.896 high cube. Corner castings 178 x 162 x 118 mm. Two 20 ft boxes end to end plus a 76 mm gap = one 40 ft.

| Type | Tare, t | Max gross, t | Look |
|---|---|---|---|
| 20 ft dry | 2.2-2.4 | 30.48 | corrugated, 2 doors at one end |
| 40 ft dry | 3.7-3.9 | 30.48-32.5 | |
| 40 ft high cube | 3.9-4.15 | 30.48-32.5 | yellow/black stripes at top corners; most common box |
| 40 ft reefer HC | 4.4-4.9 | 34-35 | white, smooth, fan unit at the front end |
| 20 ft reefer | 2.8-3.0 | 30.48 | |
| Open top | 2.4 / 3.9 | 30.48 | tarpaulin roof on bows |
| Flat rack | 2.7 / 5.0 | 34-45 | no sides; machinery, boats, coils |
| Tank (20 ft) | 3-4 | 30.48-36 | cylinder in a frame, up to ~26,000 l |

20 ft tare, 30.48 t gross, 20 ft reefer and tank litres [S] ([DHL](https://www.dhl.com/gb-en/home/global-forwarding/freight-forwarding-education-center/cargo-container-sizes-and-types.html)); the rest [K]. Average loaded 40 ft: 18-22 t gross [K].

**Colour mix for a believable yard** [D]: rust red/brown 25%, blues 25%, greys and whites 20%, greens 10%, orange 10%, yellow, magenta and others 10%; chalky fading, rust streaks, primer patches. Invented names only.

**Markings** [K]: owner code and number (both sides, both ends, roof), size/type code (22G1 = 20 ft dry, 42G1 = 40 ft, 45G1 = 40 ft high cube, 45R1 = 40 ft HC reefer, 22T1 tank, 22U1 open top, 42P1 flat rack), max gross / tare / net / cube on the door, CSC safety plate on the left door, dangerous goods placards 25 x 25 cm on all four sides. **Doors**: 4 vertical lock rods, cams top and bottom, handles; right door opens first; bolt seal on the right door's handle. **Damage**: dent, hole, bent post, broken cam, torn gasket, bad floor, leak.

**Number and check digit** [S] ([ISO 6346](https://en.wikipedia.org/wiki/ISO_6346), [reference code](https://sources.debian.org/src/python-stdnum/2.2-1/stdnum/iso6346.py)). Format: 3-letter owner + category (U container, J detachable gear, Z chassis) + 6-digit serial + check digit.

```
A=10 B=12 C=13 D=14 E=15 F=16 G=17 H=18 I=19 J=20 K=21 L=23 M=24
N=25 O=26 P=27 Q=28 R=29 S=30 T=31 U=32 V=34 W=35 X=36 Y=37 Z=38
(11, 22 and 33 are skipped). Digits keep their value.
sum = value[i] * 2^i   for i = 0..9 (first letter i = 0)
check = (sum mod 11) mod 10     (remainder 10 is written 0)
Test: CSQU305438 -> sum 6185, remainder 3 -> CSQU3054383   (run and confirmed)
```
Avoid serials with remainder 10. Check invented owner codes against the public register.

## 8. Software

**Terminal operating system (TOS)** modules and what each decides [K]:
- *Vessel*: bay plan, crane split, load sequence. *Berth*: who, where, when.
- *Yard*: slot for every arriving box (score = distance + digging risk + block workload + segregation).
- *Equipment control*: a job queue per crane; nearest suitable tractor, re-planned every few seconds. *Gate and rail*: appointments, holds, train load plan.
- **Job life cycle**: planned -> released -> dispatched -> fetch -> carry -> at crane -> put -> confirmed. Box record: number, type, mass, line, ports, holds, set point, DG class, position now and planned, history.

| KPI | Typical [K unless marked] | Formula |
|---|---|---|
| Gross crane rate | 25-30 (range 20-40) | moves / hours crane assigned |
| Net crane rate | 30-40 | excluding breaks, hatch covers, breakdowns |
| Berth productivity | 50-120/h; the World Bank keeps calls between 10 and 650 [S] | moves / hours at berth |
| Berth occupancy | 50-65% for 2-3 berths | above this queues grow fast |
| Yard use | 60-75% | boxes / usable slots |
| Rehandle ratio | 0.2-0.4 | unproductive / productive |
| Truck turn | 30-60 min | in-gate to out-gate |

**Control-room screens** [K]: berth chart; bay plan coloured by port; yard map by fill, age or line; crane cards (moves done/planned, rate, next 5 jobs, delay code, minutes behind); tractor map; gate cameras; reefers by temperature error; wind and tide; exceptions list. **Alarms**: crane waiting over 3 min; tractor queue over 4; box not found; wrong box on chassis; weight differs from declared by over ~5%; reefer off power; block over 85%; hold violated at gate; wind warning; person in exclusion zone.

## 9. People

All [K]; crews vary greatly by country and labour agreement. No reliable public headcount was found in this search.

| Per working STS crane | Number |
|---|---|
| Crane operators (swap every 2-4 h) | 2 |
| Deck signaller / hatch person | 1 |
| Quay foreman | 1 (may cover 2 cranes) |
| Checker | 1, or 0 with cameras |
| Pinmen (coning) | 2-4 |
| Tractor drivers | 4-6 |
| RTG operators | 2-3 |
| Lashers (shared by ship) | 4-8, in pairs |
| **Total** | **about 17-25** |

**Terminal-wide per shift**: shift manager, vessel superintendent per ship, ship, yard and berth planners, dispatcher, 4-10 gate staff, 2-4 reefer mechanics, 6-12 other mechanics, rail foreman and 4-6 crew, security, customs, safety officer, first aid, canteen, cleaners, shuttle driver.
**On the ship**: 20-25 crew [K]: master, 3 mates (chief mate runs cargo), 4 engineers, electrician, bosun, deck and engine ratings, cook.

- **Shifts**: 3 x 8 h (e.g. 06-14-22) or 2 x 12. Changeover costs 10-20 min per crane unless hot-swapped. Break pattern: 30-45 min meal plus short relief; crane operators rotate.
- **PPE**: hi-vis vest or suit, helmet, boots, gloves; life jacket within ~1-2 m of the edge or when mooring; harness on box tops. Suggested helmet colours [D]: white supervisors, yellow operators, blue mechanics, orange lashers, green safety, red signallers. No universal standard.
- **Box tops**: fall protection is required for exposed workers [S] ([29 CFR 1918.85](https://www.osha.gov/laws-regs/regulations/standardnumber/1918/1918.85)). They ride up in a cage on the spreader.
- **Radio**: one channel per crane gang, one each for yard, mechanics, marine; marine VHF 16 for calling. Short, repeated back: "Crane three, bay two-six, go." "Hold, hold, hold - person on deck."
- **Exclusion rules**: never under a load; no walking in stacks, use the bus; lashers are never in the bay being worked or the next one; yard block "locked" in the TOS before a mechanic enters; anyone may call stop.

## 10. When things go wrong

Handling is [K] unless marked.

| Event | What really happens |
|---|---|
| Wind | See section 3. Boom up, pin, tie down, stack empties low in long rows, extra mooring lines, tugs on standby. Cranes over 1,000 t can be blown along the rails and are very hard to stop [S] ([safety column](https://www.forkliftaction.com/news/cargo-chat-2.aspx?n=2388)) |
| Fog, lightning | Fog under ~0.5-1 nm closes the channel, ships bunch later; lightning clears decks and box tops until 30 min quiet |
| Software down | Paper and radio; gate shuts in minutes, cranes last until printed lists run out |
| Crane breakdown | Mechanics in 5-10 min; hanging box lowered by brake release; over 1 h: neighbour crane takes the bay |
| Stuck twistlock | Spreader lifts box and the one beneath, load cell shows it; lower, deckhand frees it with the pole, else cage and cutting torch: 5-45 min |
| Jam in cell guide | Ease down, correct list with ballast, retry; bent guide closes the cell |
| Mis-declared weight | Load cell trips; box set aside, reweighed, stow plan changed, shipper charged |
| Undeclared dangerous goods / fire | Smoke from vents: alarm, upwind muster, cool the outside, identify contents, never open the doors first; may burn for days |
| Leak or spill | Isolate, read placard and UN number, drain covers, bund or place box in the spill tray, specialist crew |
| Reefer alarm | Check plug and breaker, then set point, then unit; clip-on generator or swap; survey if cargo is out of range |
| Lost box in yard | Search neighbour slots (usually one bay, row or tier off), check last handler's history, camera sweep; ship may sail without it |
| Customs hold | Box re-slotted to exam lane; planned truck is turned away at the trouble desk |
| Congestion | Fewer appointments, longer gate hours, overflow yard, refuse early exports |
| Stack collapse, box overboard | Stop, count people, exclusion zone, floating crane, divers, notice to shipping. Sea losses worldwide: 221 boxes in 2023, 576 in 2024, 1,478 in 2025, of about 280 million carried [S] ([World Shipping Council](https://www.worldshipping.org/news/world-shipping-council-releases-containers-lost-at-sea-report-2026-update)) |
| Labour | Go-slow, short gangs or strike: ships anchor or divert; long recovery |

## 11. Around the terminal

All [K] unless marked.
- **Pilot boat** 12-18 m, 20-28 kn, white over red lights at night. **Tugs** 25-32 m, 50-80 t bollard pull, spin on the spot, idle in pairs. **Bunker barge** 60-100 m, alongside the sea side for 4-12 h, red flag or light. Supply, crew and line launches, slops barge, survey boat, dredger.
- **Traffic**: fishing boats out before dawn, back with gulls; ferries every 20-60 min; sailing club; anglers on the breakwater. **Cruise ship** in 06-08, out 16-18, 2,000-5,000 passengers, coaches and stores trucks; three blasts when going astern.
- **VTS / harbour master tower** 30-60 m, radar and VHF, clears every movement. **Breakwater** of concrete armour units, a light at each head.
- **Buoys** (IALA): Region A (Europe, Africa, Australia, most of Asia) red to port when entering; Region B (Americas, Japan, Korea, Philippines) green to port. Port marks are cans, starboard cones, in both regions; cardinal marks are the same everywhere [S] ([lateral marks](https://en.wikipedia.org/wiki/Lateral_mark)). Lights: lateral flash in own colour, any rhythm but 2+1. Cardinals: north continuous quick, east 3, south 6 + 1 long, west 9. Leading lights: two in line = on course. **Pick one region and never mix.**
- **Ashore**: dry dock, bunded tank farm and jetty, silos, fish market, coastguard, fire boat, **seafarers' mission** (Wi-Fi, chapel, minibus), truck stop, container repair yard with welding flashes, empty depot.
- **Life and light**: gulls on masts, cormorants drying wings, terns diving, seals on a buoy; tide marks and weed on quay walls; high-mast lights 30-40 m, red crane peaks.

## 12. What is hypnotic to watch

1. **Crane metronome**: 90-130 s loops, never perfectly periodic.
2. **Neighbour cranes** drifting in and out of phase.
3. **Booms rising** before sailing: 5 min each, staggered 20-40 s.
4. **Ship swinging** in its basin, tug wash boiling sideways.
5. **Last metre to the fender**: huge mass, no speed, fender squashes and gives back.
6. **Heaving line** thrown, then heavy rope sagging into the water.
7. **Colour wall dissolving** row by row, ship rising as it goes.
8. **Hatch lid lifted** off a dark, ribbed shaft.
9. **Box sinking into the guides** while the ropes keep running.
10. **Sway caught**: everything stops dead over the chassis.
11. **Chassis dipping** as the box lands.
12. **Tractor necklace** bunching and unbunching.
13. **RTG wheels turning 90 degrees** to change block.
14. **Yard breathing**: blocks swell on arrival, drain by day.
15. **Digging**: three boxes aside for one, neatly put away.
16. **Night time-lapse**: headlight ribbons, cabs sliding along booms.
17. **Double-stack train** easing out, slack running car to car.
18. **Shift change**: a tide of hi-vis, cranes pausing in turn.
19. **Fog** with only crane peaks above it.
20. **Dawn arrival**: pilot boat's white line to a dark hull.

What makes them right: acceleration limits on everything, mass shown as delay, human gaps of 2-15 s, wakes that outlast the vessel, and every box really going somewhere.

## 13. Recommended scaled-down terminal [D]

All inputs here are ours, chosen inside the ranges above. Keep **real metres and real seconds**; shrink ship class and counts, not dimensions.

**Ships.** Deep-sea berths receive true-size ~1,600 TEU ships: 185 x 30 m, 9 bays of 40 ft, 11 rows x 4 tiers on deck = **396 visible**, plus 9 bays x 9 rows x 5 tiers = 405 in holds, 801 boxes. Feeder: 140 x 23 m, 6 bays x 9 rows x 3 tiers = **162 visible**. A later "hero" Panamax (294 m) shows ~900 on deck and needs a longer quay.
**Quay**: 2 x 185 + 140 m of ship + 4 gaps of 20 m = **590 m**.

**Daily calls and quay moves.** 4 deep-sea calls x 320 moves (160 off, 160 on, 20% of the ship each way) = 1,280. 2 feeders x 120 = 240. **Total 1,520 moves a day.**

**Cranes: 6** (5 deep-sea, 1 feeder), 28 gross moves/h deep-sea and 22 feeder.
- Deep call: 320 / (2.5 cranes x 28) = 4.6 h + 3 h mooring, lashing and papers = 7.6 h. Berth occupancy = 4 x 7.6 / (2 x 24) = **63%**.
- Feeder: 120 / 22 = 5.5 h + 1.5 h = 7.0 h. Occupancy 2 x 7.0 / 24 = **58%**.
- Peak, all working: 5 x 28 + 22 = **162 moves/h**.

**STS cycle in real seconds (discharge)**: lock 6, hoist loaded 14, trolley in 18, lower 16, land on chassis 12, unlock 4, hoist empty 8, trolley out 18, lower 15, find box 12 = 123; overlapping hoist and trolley saves 20 -> **about 103 s = 35/h net**. At 80% working time (lids, bay changes, waits) = **28/h gross**, one box per 129 s.

**Tractors.** Cycle: 1,000 m loop at 20 km/h average 180 s + coning and handover at quay 90 + wait and handover at yard 150 + corners and queues 60 = **480 s**. Needed per crane = 28 x 480 / 3,600 = 3.7, so **5** with spare; feeder 2.9 -> **4**; rail 25 x 480 / 3,600 = 3.3 -> **4**. Fleet 5 x 5 + 4 + 4 = **33 running**, plus 3 in the workshop.

**Where boxes go.** Transhipment is 20% of quay moves: 304 moves = 152 boxes (each moved twice). Gateway boxes: 1,520 - 304 = 1,216. Rail 320, trucks **896**.

**Rail.** 4 trains a day, each 40 off + 40 on = 80 lifts. 40 FEU = four 5-unit double-stack cars = 324 m plus two locomotives = ~370 m. One rail gantry at 25/h: 3.2 h per train, 12.8 h a day = **53% busy**.

**Gate**, open 16 h: 896 / 16 = 56 boxes/h; at 1.4 boxes per truck = 40 trucks/h, peak x 1.5 = **60/h**. A 90 s transaction gives 40/h per lane, 28 at 70% load; 60 / 28 = 2.1 -> **3 in-lanes, 3 out-lanes**, 1 trouble lane. With 40 min turn, 60 x 40 / 60 = **40 road trucks inside** at peak, 27 on average.

**Yard cranes at peak.** Quay 162 + gate 60 x 1.4 = 84 + rail 25 = 271/h; plus 20% digging = 325/h. Split 80% RTG, 20% empties:
- RTG 260 / 22 per hour = 11.8 -> **12 RTGs** (2 per STS crane, at the low end of real practice).
- Empty handlers 65 / 25 = 2.6 -> **3**. Plus 1 reach stacker as spare and for odd jobs.
- Whole-day load: (1,520 + 896 + 320) x 1.2 = 3,283 lifts; RTGs are **41%** busy, so nights leave room for housekeeping.

**Yard space.** (1,216 + 152) boxes/day x 2.0 days dwell (shortened from 3-5) = **2,736 boxes**. Full: 2,189 in 6 blocks x 20 bays x 26 usable slots = 3,120 -> **70%**. Empties: 547 in one block of 7 rows x 6 high x 20 bays = 840 -> **65%**. RTG block about 260 x 24 m. Reserve 1 block's end for ~60 reefer plugs and a separate DG pad.

| Flow | Demand at peak | Capacity | Load |
|---|---|---|---|
| STS cranes | 162/h planned | 210/h net (6 x 35) | 77% |
| Quay tractors | 162/h | 29 x 7.5 = 218/h | 74% |
| RTG | 260/h | 12 x 22 = 264/h | **98%** |
| Empty handlers | 65/h | 75/h | 87% |
| Gate in-lanes | 60/h | 120/h | 50% |
| Rail gantry | 25/h | 25/h while a train is in | 53% of day |

**Reading**: it balances. RTGs become the bottleneck only when every ship crane, the gate peak and a train coincide: queues form in the yard first, then starve the ship cranes, as in real life. Calmer default: 14 RTGs (84%). Knobs for difficulty: dwell time, digging ratio, number of tractors, crane breakdowns, ship bunching.

**People on shift**, roughly: 6 cranes x ~18 = 108, plus ~45 terminal-wide, 3 ship crews of ~20, ~27 truck drivers inside, ~15 harbour crew = **about 250** [D].

**Time.** At 1x a tractor lap is 8 min and a ship's call 7.6 h. Suggest speeds of 1x, 10x, 60x and time-lapse. Never speed up individual motions at 1x.

## 14. Twenty-five job and game ideas

1. **STS operator**: catch the sway, land within 5 cm, 30 an hour.
2. **Hold specialist**: thread the cell guides while the ship lists.
3. **RTG operator**: dig out the right box in fewest moves.
4. **Tractor driver**: stop within 10 cm under the crane, first time.
5. **Yard shunter**: reverse a trailer onto a blind dock door.
6. **Straddle driver**: 12 m up, 30 cm either side.
7. **Lasher**: right rod pattern, right tension, before the crane returns.
8. **Pinman**: four twistlocks in 20 s, never under the load.
9. **Signaller**: be the operator's eyes in the blind hold.
10. **Ship planner**: five ports, no restows, safe stability.
11. **Yard planner**: slot tonight to avoid digging tomorrow.
12. **Dispatcher**: no crane waits, two tractors short.
13. **Berth planner**: fit late ships, tides and cranes.
14. **Pilot**: climb the ladder, read current, talk the ship in.
15. **Tug master**: push sideways at walking pace, hold line tension.
16. **Linesman**: right bollard, right order, clear of the snap zone.
17. **Reefer mechanic**: triage alarms: plug, sensor or compressor.
18. **Gate clerk**: spot the wrong number or false seal.
19. **Customs officer**: match X-ray image to manifest.
20. **Crane mechanic**: find the fault 40 m up against the clock.
21. **Rail loader**: build a double-stack train by weight and destination.
22. **Surveyor**: code the damage: sound, repair or scrap.
23. **Freight station packer**: nothing moves, weight centred.
24. **Storm captain**: when to stop, pin and clear the harbour.
25. **Lost box detective**: history, cameras and habits, one box in 2,736.

## 15. Not verified

No source found for: boom hoist time, tractors per crane, yard crane moves per hour, rehandle ratio, gang size, customs exam share, trouble share, feeder dimensions (all [K]). RTG span and height pairings came from an ambiguous extract. Best next reads: 2026 maker data sheets for [STS](https://www-assets.liebherr.com/media/bu-media/lhbu-mcc/downloads-und-brosch%C3%BCren-neu/brosch%C3%BCren/container-cranes-(lcc)/mcc_ship_to_shore_cranes_sts/liebherr-port-equipment-sts-datasheet-2026-v2.pdf) and [RTG](https://www-assets.liebherr.com/media/bu-media/lhbu-mcc/downloads-und-brosch%C3%BCren-neu/brosch%C3%BCren/container-cranes-(lcc)/liebherr-port-equipment-rtg-datasheet-2026.pdf).
