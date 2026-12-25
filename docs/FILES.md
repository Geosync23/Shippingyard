# Files
Made by `node tools/files.mjs` from the first comment in each file. Do not edit by hand.

## src
| File | KB | What it is |
|---|---|---|
| engine.js | 7.2 | THE ENGINE: the living port without any interface. Games and the main page build on this. |
| kit.js | 22.1 | GEOMETRY + MATERIAL KIT. Everything solid in the world shares ONE uber-material driven by vertex attributes, so a whole building is one draw call. |
| main.js | 1.5 | THE PAGE: opens the engine, hoists the flags while it loads, then hands over to the interface (src/ui). |
| people.js | 14.5 | THE CROWD. Three instanced draw calls (near / far / tiny detail) sharing one vertex rig. Joint angles are computed on the CPU per visible agent (cheap, blendable, no foot skating) and posed in the vertex shader. |
| render.js | 15.8 | Light, sky and the post chain: MSAA HDR scene -> half-res AO -> blur pyramid (bloom + tilt-shift) -> grade. |
| rig.js | 5.8 | Camera rig: map-style gestures, smoothed; plus a train-focus mode that slides along the cars. |
| sound.js | 7.6 | SOUND: no samples, everything is made here and driven by what stands and moves near the camera. Off until it is switched on. |
| tile.js | 6.9 | BIG THINGS IN PIECES. The buildings are merged and the trees instanced over hundreds of metres, so a single corner in sight (or in the shadow map) used to draw all of it. |

## src/goods
| File | KB | What it is |
|---|---|---|
| art.js | 13.9 | PRINTING: brand marks, labels, box fronts, book covers, pictures. Everything is drawn into one canvas atlas per Art instance. |
| brands.js | 5.6 | THE MAKERS. All invented. c = [ground, ink, accent] of their printing, mark = drawn in art.js, face = kind of lettering, lay = how their labels are laid out, from = home port (places.js), say = what they print on the bac |
| catalog.js | 7.1 | THE CATALOGUE: turns the lines of list*.js into objects. No three.js: the simulation, the town's shops and the picture all read this. |
| index.js | 19.9 | GOODS IN THE SIMULATION: what is inside a container and inside a parcel, with the papers. No three.js. Same rng, same contents. |
| list1.js | 17.2 | THE LIST OF GOODS, part 1. One line each:  id / name / maker / w x h x d in cm / kg / price / units in a carton / how it is drawn (family key=value ..) / variants (colours split by /, variants by ;, optional name=) / ext |
| list2.js | 19.2 | THE LIST OF GOODS, part 2. The format is explained in list1.js |
| list3.js | 15.9 | THE LIST OF GOODS, part 3, and the odd ones. The format is explained in list1.js |
| list4.js | 4.8 | THE LIST OF GOODS, part 4: more for homes (the town's homeware and furniture shops). The format is explained in list1.js |
| m_home.js | 55.9 | MODELS 2: homes. Textiles, furniture, lamps, pictures, things for the shelf, cleaning. Every function draws one family with the kit k (centimetres). See mk.js |
| m_play.js | 46.5 | MODELS 4: garden and toys. Every function draws one family with the kit k (centimetres). See mk.js |
| m_sound.js | 51.8 | MODELS 6: sport, music and the odd ones. Every function draws one family with the kit k (centimetres). See mk.js |
| m_table.js | 45.6 | MODELS 1: food, kitchen, bathroom. Every function draws one family with the kit k (centimetres). See mk.js |
| m_tech.js | 66.5 | MODELS 3: machines, electronics, tools, office, books, art. Every function draws one family with the kit k (centimetres). See mk.js |
| m_wear.js | 29.3 | MODELS 5: clothes and pets. Clothes are soft hollow shapes on a hanger. Every function draws one family with the kit k (centimetres). See mk.js |
| mk.js | 15.1 | MODEL TOOLS for goods. Everything is modelled in CENTIMETRES, standing on y = 0, centred in x and z, front to +z. models.js turns it into metres. |
| models.js | 10.6 | THE GOODS AS THINGS: build(id, v) gives any item of the catalogue as geometry in metres, standing on y = 0, front to +z. |
| opened.js | 6.5 | THE OPENED CONTAINER: the doors swing back and there stands the real cargo, carton by carton, as it was stowed (stow.js). Used by unbox.js. Metres; the doors look to +z. |
| packaging.js | 5.3 | WHAT PARCELS LOOK LIKE. The index in this list is a parcel's `look`. No three.js. |
| places.js | 3.5 | WHERE IT COMES FROM AND WHERE IT GOES. All invented. |
| prints.js | 10.7 | PICTURES: clock faces, framed prints, photographs, book covers. Flat colour, few shapes, like cut paper. |
| stow.js | 3.8 | HOW THE CARGO REALLY STANDS IN ITS BOX: every carton of every line, in walls from the nose to the doors. Same cargo, same picture: X-ray, opened doors and customs all ask here. No three.js. |
| unbox.js | 21.6 | UNBOXING: a parcel, a carton or a crate stands on a table or on the floor, is cut open, and what is really inside comes out. Uses the renderer of the port; the port itself is not drawn meanwhile. |

## src/people
| File | KB | What it is |
|---|---|---|
| bits.js | 0.4 | Gear bits of the third colour attribute (iC3.z). Below 2^24, so that a float carries them exactly. |
| clothes.js | 8.4 | WHO WEARS WHAT. Work clothes by role, everyday clothes for everybody else. Pure data and one function; colours are 0xRRGGBB. |
| gear.js | 11.7 | WORK GEAR AND THINGS IN HANDS, as extra pieces of the person mesh (see geo.js). aP.z = 100 + bit + 1 shows a piece with a gear bit, 200 + id with a held thing. |
| geo.js | 18.4 | PERSON GEOMETRY. One mesh, bind pose standing, 1.72 m, +z forward, person's left = +x. aP = (part, colour slot, accessory bit test, shade) |
| poses.js | 12.0 | HOW BODIES MOVE. target() fills T with joint angles for a pose; everything is a formula of time, so nothing is stored. |
| shader.js | 16.2 | iPos xyz,ry / iMisc height scale, girth, suitcase tilt 0..1, suitcase z / J0 hipL hipR kneeL kneeR / J1 shL shR elL elR / J2 lean twist headPitch headYaw / J3 rollL rollR rootPitch drop  (angles /PI) |

## src/shared
| File | KB | What it is |
|---|---|---|
| addressbook.js | 3.3 | WHO LIVES WHERE: the addresses parcels are written to. Plain data, always the same. The town takes this over: every address here becomes a real door. |
| boatplan.js | 3.0 | BOATS: sizes, speeds and where people stand on board. Boat frame: origin at midships on the waterline, +x bow, +y up, +z starboard. |
| cranegeo.js | 3.7 | THE MEASURES OF CRANES AND BOXES that the motion (sim) and the picture (view/cranes.js, view/boxes.js) share. Plain data, no three.js. Metres, world axes. |
| gearplan.js | 4.0 | GEAR THAT STANDS ABOUT ON THE PORT, plain data. The strip between the two walkways behind the quay (z -70 to -60.8) is filled group by group: lashing store, ropes and fenders, repair spots, parked machines, wood, spare c |
| harbourplan.js | 5.9 | THE WATER SIDE: what ships, boats, quay and landscape share. Plain data, no three.js. Metres, axes as in layout.js. |
| hublights.js | 1.3 | LIGHT AROUND AND INSIDE THE HUB, as plain numbers: kit.js, the crowd and the parcels all read the same shader text, so that everything in the hall is lit alike without real lights. |
| hubplan.js | 27.5 | THE INSIDE OF MAGPIE PARCELS. Plain data, no three.js: the simulation moves parcels along these paths, the picture draws belts and rooms from them. |
| hull.js | 2.1 | THE SHAPE OF A CONTAINER SHIP'S HULL: half the breadth at (x along the ship, y above the waterline). Simulation (fairleads, walkways) and picture (plating, lettering) use the same lines. |
| layout.js | 11.1 | WHERE EVERYTHING IS. Plain data, no three.js: the simulation and the picture both read it. |
| portplan.js | 24.2 | THE PORT IN DETAIL: fixed places inside the fence that the picture draws and the simulation uses. Plain data, no three.js. Big positions are in layout.js, bollards and fenders in harbourplan.js, tracks in railplan.js. |
| railplan.js | 1.8 | TRACKS. Plain data for the simulation and the picture. Trains run on `PATH`, tracks are painted along `LINES`. Metres, world axes; the rails are flush with the paving on the terminal side. |
| shipplans.js | 3.8 | SHIP PLANS: the one description of a container ship that the stowage, the cranes, the crew and the picture share. |
| termplan.js | 2.3 | PLACES OF THE TERMINAL that simulation and picture share, beyond layout.js and cranegeo.js. Plain data, metres, world axes. |
| vehicles.js | 8.2 | EVERYTHING THAT ROLLS, in plain numbers: sizes the simulation and the picture must agree on, liveries, wagons. No three.js. |
| waves.js | 5.6 | THE WAVES: one function for the picture (GLSL) and the simulation (JS). Gerstner waves with fixed length and direction (else they would jump when the wind turns); |
| worklight.js | 0.8 | THE LIGHT UNDER THE QUAY CRANES at night, as shader text: kit.js, containers and everybody with an own shader paste the same lines, so that quay, trucks, people and the ship under a crane are lit alike. |
| worldplan.js | 15.5 | THE LAND ROUND THE PORT. Plain data and functions, no three.js: coast, heights, sea bed, places. The simulation, the water and the picture all read it. |

## src/sim
| File | KB | What it is |
|---|---|---|
| boxes.js | 4.6 | EVERY CONTAINER, one by one. A `unit` is what a crane lifts: one 40 ft box, or a pair of 20 ft boxes that stay together. |
| core.js | 6.3 | THE CLOCKWORK: fixed ticks, tasks written as generators, events, the log, and the hand-over of jobs to games. |
| index.js | 1.4 | THE SIMULATION. No three.js, no page: it runs in node as well. createSim() puts the parts together; every part adds its own steps and tasks to the core. |
| nav.js | 7.1 | WAYS ON FOOT. One coarse grid outdoors (2 m) and fine grids indoors (.5 m), joined by doors. A* with typed arrays; walking tasks ask for a path once and follow it. |
| parts.js | 1.1 | The parts of the simulation in the order they are made. One line per part, so that several people can add theirs. |
| people.js | 18.6 | PEOPLE. Bodies are arrays (the crowd renderer reads them), lives are generators: `yield* people.walk(p, x, z)`. |
| promenade.js | 4.5 | PEOPLE OUTSIDE THE FENCE: about 60 of them on the promenade, the old quay, the mole and in front of the houses. Cheap: straight lines between points of WALKS, no path finding. By day they walk, sit and look; at night the |
| rng.js | 1.5 | Seeded randomness. `Rng` is a small stateful stream; `hash` gives a stable number for a set of integers. |
| stub.js | 2.0 | STAND-IN until the real parts exist: a full ship at the berth, a filled yard, some tractors and people on the move. Remove when terminal, gate and hub are in. |
| traffic.js | 41.3 | VEHICLES ON ROADS. Lanes come from layout.js; inside junctions the lanes are joined by curves made here. |
| weather.js | 4.7 | WEATHER over the bay: spells of clear sky, cloud, rain and morning fog, a sea breeze in the afternoon, gusts. No storms: `storm` only comes through `force`, for games. |

## src/sim/crew
| File | KB | What it is |
|---|---|---|
| bus.js | 15.6 | CREW BUSES round the port, the staff coach and the staff's own cars. |
| cat.js | 3.4 | MOPS, THE CANTEEN CAT. Lives round the operations building: sits at the canteen's door when it is hungry, sleeps in the sun, visits the bus shelter and people who wait. {x, z, y, ry, p.., pose 'sit'/'walk'/'lie'/'eat', n |
| cranes.js | 4.3 | UP THE CRANE: stairs and ladders that move with the crane, the seat in the cabin, and how one operator takes over from the other. |
| gangs.js | 13.8 | GANGS AT THE SHIP: lashers on board, twistlock hands under the crane, linesmen on the quay edge. |
| index.js | 16.4 | THE PORT'S OWN PEOPLE: about 370 on the roster, 125 on shift. Early, late and night shift and the day staff come by coach and car, change, are briefed, ride to their posts, take over, work, eat, talk, hand over and go ho |
| jobs.js | 28.1 | WHAT PEOPLE DO ON THEIR POST. One generator per job; it returns when s.release is set (the relief has come, or the shift is over). `now` = the simulation begins with them at work: no way there. |
| rooms.js | 9.3 | INSIDE: chairs, tables, coffee, meals, changing rooms, the muster hall, and the huts on the quay. Places come from shared/portplan.js. |
| roster.js | 6.9 | THE ROSTER: which posts there are, who fills them in which shift, and what people call it. |
| slow.js | 0.2 | waits until a test is true, looking twice a second instead of ten times: people may be a little slow to notice, and it costs a fifth |
| truck.js | 7.2 | THE SERVICE TRUCK of the mechanics, repairs at cranes, and the reefer mechanics' real work: plugs and temperature alarms. |
| ways.js | 8.7 | THE GROUND FOR WALKERS: what is solid, what is a walkway, what is a road; the stairs of the operations building; how somebody crosses among trucks. |

## src/sim/harbour
| File | KB | What it is |
|---|---|---|
| index.js | 43.5 | THE HARBOUR: ships in and out, pilots, tugs, mooring, traffic control, and all other life on the water. |
| lives.js | 13.4 | DAILY LIFE ON THE WATER besides the container ships: fishing boats, ferry, cruise ship, bunker barge, launch, patrol, tanker, dredger, yachts. |
| motion.js | 4.5 | HOW THINGS MOVE ON THE WATER. A `Track` is a line of poses with a speed limit at every point; a vessel runs along it with inertia. |

## src/sim/hub
| File | KB | What it is |
|---|---|---|
| belts.js | 18.8 | BELTS, SORTER, TRAYS. No physics engine: a belt is a path with parcels in a row, first one first. Belts stop as a whole when the front cannot leave; rollers, chutes and the |
| index.js | 24.2 | MAGPIE PARCELS. Puts the hub together: parcels, belts, doors, bags, cages; what the software decides (sort plan, exceptions, figures). |
| parcels.js | 9.5 | EVERY PARCEL ONE BY ONE: bodies as arrays, records as objects. Also the packer that decides where the next box of a wall goes. |
| staff.js | 26.4 | WHO WORKS HERE: about 230 people in four shifts and 34 drivers. They come and go with the staff bus, take a break in the canteen and do what is needed next in their area (work.js). |
| work.js | 43.4 | THE WORK, one generator per task. Each does a short piece of real work and returns true, or returns false at once when there is nothing to do; staff.js decides who tries what. |
| yard.js | 37.2 | THE YARD: trailers, doors, yard tractors, road trucks, vans. A trailer is one object that is handed from tractor to tractor; what the hub knows about it is in t.hub. |

## src/sim/landside
| File | KB | What it is |
|---|---|---|
| customs.js | 9.5 | CUSTOMS. Papers first, then the scanner, then the examination shed where a box is really opened. The ladder is the real one; only the waiting is shorter. |
| drivers.js | 1.3 | WHO DRIVES THE TRUCKS. Names, hauliers, temper. All invented. |
| gate.js | 16.1 | THE GATE. Trucks have an appointment, come out of a tunnel, queue, are photographed, stop at a kiosk, are served in the yard, and leave past the radiation portal and the seal check. |
| index.js | 0.3 | THE LAND SIDE: gate and road trucks, customs, trains, public road. Four parts of the simulation; see docs/parts/landside.md |
| rail.js | 20.6 | THE RAILWAY. Four trains a day out of the western tunnel: the locomotive uncouples, runs round over the headshunt and a free track, two gantries empty and fill the wagons, brake test, and away. |
| road.js | 7.7 | THE PUBLIC ROADS: cars, small vans and lorries passing by, the town bus with its lay-bys, couriers for the office, the sweeper before dawn. And the drays: trucks that carry containers between port and hub. |

## src/sim/terminal
| File | KB | What it is |
|---|---|---|
| calls.js | 17.1 | SHIP CALLS: the rolling berth plan, what every ship brings and takes, the way of a call from sea to sea, and which box goes on board next. |
| check.js | 2.7 | THE ACCOUNTS: every box in exactly one place, stacks without gaps or floating boxes, nothing over the limits. Returns a list of complaints (empty = good). Used by tools/termtest.mjs. |
| depot.js | 8.7 | THE EMPTIES DEPOT: eleven columns of empty boxes, six high, and three handlers with a side grip that stack them. Trucks come in from the aisle road in the north and leave over the junction in the south. |
| fleet.js | 9.8 | THE YARD TRACTORS and everything about standing, waiting and being sent: thirty-two tractors in one pool. A dispatcher looks every half second which quay crane needs what. |
| index.js | 2.8 | THE TERMINAL: puts yard, quay, depot, tractors and ship calls together. T is what its modules share; sim.terminal (made in office.js) is what others use. See docs/INTERFACES.md "terminal", docs/parts/terminal.md. |
| machine.js | 9.4 | HOW CRANES MOVE. Every crane has a goal (x, load position z, hoist y) and a list of obstacles; step() drives gantry, trolley, hoist and boom with real acceleration, |
| office.js | 11.5 | THE OFFICE: sim.terminal, what road, rail, hub and customs ask for; faults; figures and lists for the screens. |
| quay.js | 15.7 | THE QUAY CRANES: five on rails and the mobile one at the feeder berth. Each takes one bay after the other: deck off, covers off, hold, covers on, deck on. While both is possible it carries a box each way. |
| standin.js | 1.4 | STAND-IN for the land side as long as sim.gate does not exist: road trucks bring exports and empties and fetch imports. Not used once the gate is there. |
| stow.js | 7.5 | STOWAGE: what stands where on a ship, what comes off, what goes on. Everything is thought in stacks: `keep` boxes at the bottom stay on board, `goal` is the height when loading is done. |
| yard.js | 13.0 | THE YARD: which box stands where, where the next one goes, and the twelve yard cranes that do it. A `job` = {kind: 'put'/'take', v, u, block, bay, row, here (truck stands at the bay), done}. |

## src/story
| File | KB | What it is |
|---|---|---|
| sim.js | 22.2 | THE STORY OF THE PACKAGE, simulation side: which box or parcel is followed, where it is in its journey, whom it met, what comes next, how fast time should run. No three.js. |
| story.css | 5.5 | THE STORY OF THE PACKAGE: a waybill that writes itself, and a picture of the thing that floats above the place where it is |
| view.js | 16.5 | THE STORY OF THE PACKAGE, picture side: camera, time, the waybill that writes itself, the picture of the thing over the place where it is. |
| xray.js | 3.5 | THE X-RAY: one sees through the steel. Every carton that is really in the box stands where it was stowed (goods/stow.js), and the one that holds our thing is lit. |

## src/ui
| File | KB | What it is |
|---|---|---|
| bayplan.js | 8.0 | BAY PLANS: the real cross-section of a ship, drawn from the boxes that are on board at this moment. |
| booth.js | 2.9 | THE PHOTO BOOTH: renders one small thing (a person, a teapot) into an ordinary canvas of the interface, with the renderer of the port. |
| cards.js | 18.4 | CARDS: what a tap tells you. Every card is {title, sub, color, parts, acts}; parts with update() keep themselves current. |
| charts.js | 5.4 | CHARTS over the day, drawn on canvas. One axis, few colours in a fixed order, a readout under the finger and a table behind every picture. |
| control.js | 3.8 | THE CONTROL ROOM: the enterprise side of the port. A tab strip of pages; every row leads to the thing itself. |
| dom.js | 4.6 | Small helpers for the interface: elements, live sections, words for times and things. |
| draw.js | 10.0 | PLANS drawn from above, shared by the pages of the control room and the big screens on its wall. |
| film.js | 11.6 | FILM: a director that drifts through the port and shows whatever is most interesting right now, and time-lapses of a ship being worked. |
| flags.js | 3.1 | The international signal flags, one per letter, drawn as small SVGs. They are the picture language of the whole interface. |
| guide.js | 8.8 | WHAT THE MAIN MENU SAYS about this place. Only content: name, choices, tutorial, moments, and where the camera goes. The frame is menu.js; another place (a cafe, a shop) brings its own file like this one. |
| menu.css | 7.9 | THE MAIN MENU: painted container steel to choose from, a waybill to read, the name hanging from a crane |
| menu.js | 8.9 | THE MAIN MENU. The frame only: what it says and where the camera goes is a content object like PLACE in guide.js. Choosing: containers in a stack. Reading: a waybill. The living port stays behind both. |
| pictos.js | 2.4 | PICTOGRAMS of menu and tutorial, 40 x 40, drawn with one line width. |
| places.js | 5.3 | PLACES: good spots to stand. Positions come from the shared layout. A place may be a view, a thing, or the inside of a cabin. |
| record.js | 0.9 | THE RECORDER: remembers a few figures once per ten clock minutes, for the charts of parts that keep no history themselves. |
| screens.js | 1.0 | BIG SCREENS: small live pictures for the walls of the control rooms. A room asks for one by name and gets a canvas to put on its wall. |
| shell.js | 18.7 | THE INTERFACE SHELL: clock, speeds, news line, places, settings, the sheet that shows cards, the marker, following, standing inside. |
| style.css | 14.2 | (no comment in the first lines) |
| wall.js | 3.3 | What the big screens show, by name. Dark ground, large type: they are read from across a room. |

## src/ui/pages
| File | KB | What it is |
|---|---|---|
| hub.js | 3.0 | The page of the parcel hub: map of belts and doors, waves, exceptions, staffing. |
| index.js | 0.3 | (no comment in the first lines) |
| land.js | 5.7 | Pages about gate, rail, customs, reefers and alarms. |
| port.js | 11.8 | Pages about ships, quay, yard and machines. |

## src/view
| File | KB | What it is |
|---|---|---|
| boxes.js | 15.2 | EVERY CONTAINER IN THE PICTURE. Four sets of instances share one paint shader (boxes_mat.js): resting boxes (changed only when `ver` changes), boxes in motion (every frame), the nearest few dozen with real doors and corr |
| boxes_art.js | 10.8 | LETTERING OF THE CONTAINERS: one atlas with the names and marks of the lines, prefixes, digits, type codes, door papers, the machinery end of a reefer. Rects are given to the shader as [x, y, w, h] in parts of the atlas. |
| boxes_geo.js | 19.1 | THE SHAPES OF CONTAINERS. Everything is built for a 40 ft box, 2.59 high; the shader shortens and raises it. Attributes: aV (kind, face, door leaf or variant, real relief), aK colour. |
| boxes_mat.js | 14.6 | THE PAINT OF A CONTAINER: one material for every container of every type, near and far. Corrugation, castings, doors, lettering, wear are computed from the place on the box. |
| cranes.js | 23.0 | ALL CRANES IN THE PICTURE: quay cranes, mobile harbour crane, yard gantries, rail gantries. Shapes in cranes_geo.js; here they are placed from sim.cranes[] (docs/INTERFACES.md). |
| cranes_geo.js | 23.1 | THE SHAPES OF THE CRANES, built with the kit. Every function takes d = true for the version close up, false for the simple one from afar. |
| cranes_inside.js | 25.2 | INSIDE THE CRANES: the operator's cabin and the machinery house of the quay cranes, made to be looked at from two metres. |
| cranes_signs.js | 6.8 | LETTERING ON THE CRANES: one mesh for all of them, moved by a table of positions in the shader. |
| crewgear.js | 7.4 | SMALL THINGS OF THE CREWS: heaving lines in the air, bins with twistlocks beside the hands under the cranes, the cook's saucer, and Mops the cat. State: sim.crew.fx, sim.crew.cat |
| debug.js | 3.8 | PLACEHOLDER PICTURE: plain blocks for everything that has no proper model yet. Whoever builds the real thing switches its line off here (E.has.<name> = true). |
| parts.js | 1.1 | The parts of the picture, one line each: [name, words for the loading screen, module]. A module exports create(E) and returns {group?, update?(dt, alpha), pick?(ray) -> {kind, id, d} / null, places?: [...]} |
| ships.js | 13.7 | THE CONTAINER SHIPS: hulls, names, hatch covers, lashing rods, gangways, mooring lines, radars, flags and lanterns. |
| trains.js | 3.9 | TRAINS, drawn from sim.rail.trains (landside). Same instanced material as the vehicles; models in trains_geo.js. |
| trains_geo.js | 8.8 | ROLLING STOCK. The middle of the car is x = 0, +x its front, y = 0 the top of the rail. Colours: paint 1 and 2 of the instance. |
| vehicles.js | 14.4 | EVERYTHING THAT ROLLS ON THE ROAD, drawn from sim.traffic. Models: vehicles_road.js, vehicles_yard.js. Movement of wheels, doors, masts: vehicles_kit.js. What the fields mean: docs/INTERFACES.md, "vehicles". |
| vehicles_art.js | 13.1 | THE PICTURE ATLAS OF THE VEHICLES: liveries, marks, numbers, plates, warning stripes. All drawn here, one texture for everything that rolls. |
| vehicles_fleet.js | 4.1 | THE FLEET: instance buffers per model and level of detail. Level 3 within arm's reach (a few at most), 0 near, 1 middle, 2 far. The middle mesh also throws the shadow of the near ones, so a near vehicle costs its detail  |
| vehicles_fx.js | 5.2 | Light on the road in front of vehicles at night (soft additive quads, no real lights), and small puffs of exhaust and dust. |
| vehicles_kit.js | 23.9 | HOW THINGS ON WHEELS ARE BUILT AND MOVED. One material for all of them. Every vertex knows its part (wheel, door, mast ..), its paint slot, its lamp and its place in the picture atlas; |
| vehicles_road.js | 50.4 | ROAD VEHICLES: tractors with trailers, vans, lorries, cars, buses and the coloured ones with blue lights. Every builder gets a VB (level 0 near, 1 middle, 2 far) and returns seats and eye points. |
| vehicles_things.js | 9.3 | WHAT ONE SEES FROM TWO METRES: the things people keep in their cabins, tools, straps, the inside of the delivery van. Built only into the best model of a vehicle (VB.best). |
| vehicles_yard.js | 21.9 | MACHINES OF THE YARD AND THE HALL: yard tractor, jockey, reach stacker, empty handler, forklift, pallet truck, order picker, sweeper. Same rules as vehicles_road.js. |
| water.js | 2.1 | Water and what belongs to it: surface, wakes, buoys. Vessels: ships.js. |

## src/view/hub
| File | KB | What it is |
|---|---|---|
| ceiling.js | 4.2 | THE UNDERSIDE OF THE ROOF, only drawn when the camera itself stands in the hall: trusses, skylights, lamps, ducts, sprinklers, cable trays. |
| furniture.js | 28.0 | FURNITURE of the hub: one small builder per kind of thing in hubplan's THINGS. Built round its own middle, w along x, d along z, standing on y = 0. |
| index.js | 5.2 | THE PARCEL HUB, OUTSIDE AND INSIDE. Plan: src/shared/hubplan.js, life: sim.hub |
| info.js | 15.5 | WHAT IS UNDER THE FINGER in the hub, where it is, and the facts for its card. Ids: 'sorter', 'small', 'belt:<line>', 'tunnel:<id>', 'out:<id>', 'door:S12', 'room:<id>', 'bag:<n>', 'gear:<n>', 'thing:<n>' |
| inside.js | 31.9 | FLOOR, ROOMS, RACKS, SIGNS of the hub: everything inside that stands still and is not a belt. Single pieces of furniture: furniture.js |
| lod.js | 5.8 | TWO VERSIONS IN ONE GO. A Dual is a Builder that also collects a plain version of everything: no bevels, few sides, nothing smaller than a hand. LodField shows, cell by cell, the fine one near the camera and the plain on |
| machines.js | 19.4 | BELTS, LOOP, CHUTES, BOOMS. Frames and guards are merged; the moving surfaces are one mesh whose shader reads the metres each line has run. |
| mats.js | 6.7 | MATERIALS OF THE HUB. The shell can be cut open: the roof fades away in a fine pattern, walls sink down to uWall (south, north, west, east; metres above ground). |
| moving.js | 11.9 | WHAT IS MOVED ABOUT: roll doors, dock plates, signal lamps, cages, carts, pallets, trolleys, the sacks of the small sort, and all parcels. Reads sim.hub, invents nothing. |
| parcels.js | 16.0 | PARCELS BY THE THOUSAND. Three shapes (box, soft bag, round), each with a near and a far version, one shader that prints tape, label, brand and marks. |
| props.js | 34.1 | EQUIPMENT THAT STANDS ABOUT IN THE HALL (the last block of hubplan's THINGS). Same rules as furniture.js: round its own middle, w along x, d along z. |
| screens.js | 1.8 | BIG SCREENS in the control room and in the hall. The interface paints them (E.ui.screen), here they only hang on the wall. |
| shell.js | 16.0 | THE BUILDING FROM OUTSIDE: walls, docks, roof with skylights and solar cells, the office front with the bird. Everything here can be cut open (mats.js). |
| site.js | 19.9 | THE GROUND OF THE HUB SITE, x 424..706, z -350..-106: yards, bays, lamp posts, the front garden, the break garden in the east, fence. Outside it is world's. |
| wear.js | 17.0 | WHERE THE FLOOR IS WORN: steps and wheels of 19 simulated hours, one digit for each square metre of the hall, row by row from the north-west corner. Made by scratch tools from sim.people and sim.traffic; 0 = untouched, 9 |

## src/view/port
| File | KB | What it is |
|---|---|---|
| bits.js | 8.2 | SMALL PARTS that several places of the port use: lamp posts, bollards against trucks, chain-link fence, spreaders, benches, plants. |
| desks.js | 12.1 | SOMEBODY'S DESK. personal(b, k, role, o): things one person has collected round a workplace. Frame: the person sits at 0, 0 and looks to -z; the desk top is at height o.y, its near edge o.z0 in front. k = number of the p |
| dress.js | 27.7 | WHAT LIES ABOUT IN THE HALLS: examination shed (world metres) and workshop (metres from its north-west corner). Nothing here is known to the simulation, so keep the places where people, trucks and the dog go clear. |
| furn.js | 20.7 | FURNISHING: everything that stands in the rooms of the port, made to be looked at from half a metre. All pieces stand on y = 0 of the builder's frame. |
| gate.js | 19.4 | THE GATE: camera portal, canopies, kiosks, barriers (state from sim.gate.lanes), weighbridges, radiation portal, the clerks' house, toilets, the coffee van; trouble stands' cabin, turnstile, crew bus shelter. |
| gear.js | 22.7 | GEAR BEHIND THE QUAY (positions: gearplan.js) and the small places of the plan that nobody had drawn yet: pump house, bicycles, flowers, notice board, goals, anchor, wind sock, weather mast, the cat, lawn trees. |
| ground.js | 23.5 | THE GROUND INSIDE THE FENCE. One flat sheet; what it is made of (paving, concrete, asphalt, ballast, grass) comes from a small map of distances, worked out here from the roads and a list of areas, so that all edges are s |
| halls.js | 24.1 | THE HALLS: the workshop (five open bays, tractor on the lift, spreaders, wheels, machines, overhead crane) and customs (scanner hall, examination shed, dog, unpacked cartons). Roofs come off when the camera is near. |
| index.js | 3.0 | EVERYTHING BUILT INSIDE THE PORT FENCE that does not drive: ground, quay, yard fittings, gate, customs, workshop, operations building, small life. Positions: src/shared/layout.js and portplan.js. |
| mats.js | 4.9 | MATERIALS OF THE PORT. Kit materials with a few additions: things that can be cut open (operations building, workshop, customs), paint on the ground that wears off, inside surfaces that carry the room's own light. |
| ops.js | 37.4 | THE OPERATIONS BUILDING: brick ground floor, two floors of offices and canteen, a glass control room that hangs over the edge. Plan, seats and furniture positions: portplan.js. |
| opsdeco.js | 22.5 | TRACES OF LIFE in the operations building: what hangs on the walls, stands about, was forgotten or put there with love. deco(b, floor, label): builder in the plan's metres (u, w), y = 0 on that floor. |
| quay.js | 6.2 | THE QUAY EDGE: wall down to the water, cope, fenders, bollards, ladders, life rings, shore power, hydrants, crane rails and their end stops. |
| yard.js | 17.6 | THE YARD'S FITTINGS: light masts, block signs, reefer racks, tracks, fences, dangerous goods, chargers, washing place, shelters and gear on the main walkway. |

## src/view/sea
| File | KB | What it is |
|---|---|---|
| bits.js | 8.0 | Small things that many vessels share: ropes, flags, radars, points of light. |
| bridgeroom.js | 7.5 | INSIDE THE WHEELHOUSE of a container ship, drawn only while the camera is in there (ships.js). X1 front of the house, x0 its back, w half width, y floor; ship's frame. Walls look inwards. |
| fleet.js | 33.5 | THE BOATS: one model for every kind, in the boat's frame (bow +x, waterline y = 0). Deck heights belong to src/shared/boatplan.js, where people stand. |
| marks.js | 7.3 | BUOYS AND LIGHTS after IALA region A: red cans to port, green cones to starboard when coming in, cardinal marks, safe water mark; each with its own rhythm. They ride on the waves. |
| ripples.js | 5.3 | A TILE OF REAL WAVELETS: a sea spectrum (many small waves with a common main direction and pointed crests), made once with a Fourier transform. Repeats without a seam. |
| shipgeo.js | 23.1 | CONTAINER SHIPS: the fixed parts of the three classes, built once per class in the ship's frame. Colours that belong to the line are painted in the shader by tag: |
| shipmat.js | 7.3 | Material of ships and boats: the kit's, plus paint by tag (see shipgeo.js). One program for all; every ship has its own colours. |
| vessels.js | 11.9 | THE BOATS in the picture: models by distance, sails, ropes, lights, tapping and cards. |
| wakes.js | 5.5 | WAKES: a ribbon behind every moving vessel (wash of the propeller in the middle, two diverging bow waves, a moustache at the stem) and jets of water behind tugs that push or pull. One mesh, one draw call. |
| water.js | 17.9 | THE WATER: one mesh around the camera, fine near and coarse far, really moved by the waves of src/shared/waves.js; everything else happens per pixel: |
| wild.js | 8.2 | WILD LIFE ON THE WATER, for whoever looks closely: a school of porpoises that passes now and then, seals on a skerry and one that hopes for fish in the old harbour. |

## src/view/world
| File | KB | What it is |
|---|---|---|
| areas.js | 0.5 | The places on land, one builder each, in the order they are made. |
| coast.js | 13.5 | THE SHORE: breakwater, lighthouse on its islet, rocks, piers, marina with lying yachts. |
| east.js | 4.6 | EAST of the coast tunnel: the beach bay with its shore road, a big shingle hotel, bathing huts, a wooden pier, parasols; a lane up the headland. |
| gardens.js | 6.4 | THE PLOT ROUND A HOUSE ON A SLOPE: a granite terrace that levels the ground in front of the door, steps down to the street, a path, a fence that follows the hill, a shed, beds, washing, a woodpile. Nothing floats and not |
| ground.js | 4.1 | THE LAND: one mesh over the whole bay, finer near the port, with holes where the port and the hub lay their own ground. gy(x, z) is the height of the drawn surface: put things on that, not on height(). |
| hilltown.js | 10.2 | THE TOWN ON THE HILL behind the old harbour: crooked streets along the slope, clapboard houses, white steeple, steps, a small funicular. |
| houses.js | 16.3 | HOUSES and what stands in front of them. house() has frames, shutters, doors, dormers and, when asked, a shop or cafe on the ground floor; cottage() is the cheap one for hills and suburbs. |
| index.js | 7.1 | THE WORLD ROUND THE PORT: land, coast, old harbour, town on the hill, roads, plants, birds, weather in the picture. Plan: src/shared/worldplan.js. |
| life.js | 15.4 | WHAT MOVES by itself: flags, smoke, gulls, turbines, the lighthouse, rain. Looks only; the wind comes from sim.weather. |
| mats.js | 13.0 | Materials and small shapes for everything outside the fence. One opaque material for land and buildings, one for leaves, one additive for light on the ground. |
| north.js | 13.2 | NORTH of the port fence: belt of trees, allotments, football field, solar farm, farm with orchard, workshops, and the first streets of the town on both sides of Harbour Road. Then the woods of the whole bay. |
| oldport.js | 25.3 | THE OLD HARBOUR, from Harbour Road to the coast tunnel: granite quays, tower of the harbour master, pilots, fish market, boatyard, green with bandstand, cruise quay, ferry landing, and the row of shops and mills along Co |
| plants.js | 10.8 | Trees, hedges, reeds, flowers. Every kind has a near and a far shape; cells of the map swap them by distance, so that woods cost little. |
| roads.js | 12.1 | ROADS outside the fence: carriageways, kerbs, pavements, markings, lamps, bus stops, tunnel mouths, and the railway to the west. |
| west.js | 5.5 | WEST of the port: grain silos with a mural, tank farm of the harbour, marsh with reeds, boardwalk and bird hide, a mast on the headland. |

## tools
| File | KB | What it is |
|---|---|---|
| alloc.mjs | 1.1 | node tools/alloc.mjs [minute]: how many KB of throw-away objects a tick makes, and where. Numbers count: a field that holds fractions but began life as null, undefined or a whole number is made anew at every change |
| bench.mjs | 1.3 | node tools/bench.mjs [folder with src, default .] [clock hours] [start minute] [seed]: processor time a tick of the whole simulation, after a warm-up; much steadier than the clock on the wall when the machine is busy. At |
| build.mjs | 0.6 | node tools/build.mjs [--out=dist-you] [--min]: bundles src/main.js into one file next to index.html |
| claimtest.mjs | 2.4 | node tools/claimtest.mjs [seed]: a script plays quay crane and yard crane jobs in many ways (whole job, half of it, nothing, slowly, with cheating) and the accounts must stay right |
| cranewatch.mjs | 3.1 | node tools/cranewatch.mjs hours seed [minute] [all]: what the quay cranes do with their time: cycle while a bay is being worked, reasons for waiting, cranes per big ship, boxes out of line |
| files.mjs | 1.4 | Writes docs/FILES.md: every source file with its size and the comment in its first line. Run it at milestones: node tools/files.mjs |
| goods_page.js | 3.6 | contact sheets of the goods: called by tools/goodssheet.cjs, not part of the game |
| goodssheet.cjs | 2.0 | contact sheet of goods: tools/slot.sh node tools/goodssheet.cjs out.png "furniture,teapot:*,mug:2" '{"cols":8,"n":48,"from":0,"w":200,"box":false,"paint":false,"yaw":28}' |
| harboursoak.mjs | 4.5 | node tools/harboursoak.mjs [clock hours] [start minute] [day]: the harbour alone: ships in and out, closest approaches, errors |
| hubbelts.mjs | 1.7 | node tools/hubbelts.mjs: belts and sorter alone, without people: balance, jumps, cost |
| hubtest.mjs | 5.3 | node tools/hubtest.mjs [hours] [start minute] [seed] [q]: (WITH=crew,terminal,.. adds other parts) the hub alone (roads, people, goods). Counts every parcel, looks for people and trailers that hang |
| jam.mjs | 1.9 | node tools/jam.mjs hours seed [all]: runs that long, then says who is standing in the way of how many, and what each quay crane waits for |
| memtest.cjs | 2.4 | node tools/memtest.cjs dist-you: script memory, held vertex data by part and triangles in six views (through tools/slot.sh) |
| menutest.cjs | 2.8 | DIST=dist-ui node tools/menutest.cjs shots/ui/w_: opens the page as a player does (no test mode), taps through menu, tutorial and moments that wind the clock or open the page again at another hour |
| prof.sh | 1.3 | tools/prof.sh [clock hours]: where the processor time of the simulation goes: by file, by function alone, by function with everything it calls |
| save.sh | 0.6 | tools/save.sh "message" path...: commits only these paths and pushes the working branch. Safe while others work in the same folder. |
| sheet.py | 0.3 | (no comment in the first lines) |
| shots.cjs | 2.2 | one page load, many pictures: DIST=dist-you node tools/shots.cjs shots/you/name_ WxH "t=600&run=300" "js1" "js2" ... Each js runs with G (the engine) in scope; pose(x,y,z,dist,yaw,pitch) moves the camera; then two frames |
| simtest.mjs | 1.2 | node tools/simtest.mjs [clock hours] [start minute] [seed]: the whole simulation without a picture. Every part may offer report() -> object of figures. |
| slot.sh | 0.6 | tools/slot.sh cmd args... : runs cmd when one of four slots is free, first come first served, so that helpers do not overload the machine |
| termtest.mjs | 1.4 | node tools/termtest.mjs [clock hours] [seed] [start minute] [parts, comma separated, or all]: the terminal with its neighbours in node, box accounts checked every clock hour (src/sim/terminal/check.js) |
| trafficsoak.mjs | 4.8 | node tools/trafficsoak.mjs [yard tractors] [road trucks inside at most] [seconds] [hub vehicles] [public cars] [seed]: random trips on the bare road network. |
| tt.sh | 0.3 | tools/tt.sh hours seed [minute] [parts]: short output of termtest.mjs: errors once, one line per step |
| uitest.cjs | 8.4 | DIST=dist-ui node tools/uitest.cjs shots/ui/t_ [query]: opens every panel with real taps at three screen sizes, takes pictures, and lists small text, clipped words, overlapping panels |
| visit.cjs | 5.6 | DIST=dist-x node tools/visit.cjs [port] [query]: opens the page as a visitor has it (no ?test) and keeps it open; the animation stands still between commands, so that it costs nothing. Commands over HTTP, one JSON per ca |

## tools/cranes
| File | KB | What it is |
|---|---|---|
| fake.js | 1.9 | a stand-in for the crane motion with the agreed fields |
| fit.mjs | 3.1 | node tools/cranes/fit.mjs [seconds]: does what hangs in a crane stay where the picture draws the spreader, and does any box jump between two ticks? Uses the real simulation |
| look.sh | 0.5 | tools/cranes/look.sh name 1200x720 "t=640&run=5" "js" ..: pictures of boxes and cranes alone, with the stand-in motion of fake.js, whatever the other parts are doing. Into shots/cranes/ |
| real.sh | 1.0 | tools/cranes/real.sh name 1200x720 "t=640&run=5" "js" ..: the working folder as it is, but only the views named in VIEWS (default: boxes cranes port vehicles debug), so that somebody's half-written part does not matter |
| snap.sh | 1.0 | private copy: base files from the foundation commit, shared measures and my own files from the working folder |

## tools/crew
| File | KB | What it is |
|---|---|---|
| look.sh | 0.7 | tools/crew/look.sh name WxH query js...: pictures of people at work. C = crew, at(s, d, yaw, pitch) looks at a member of staff, job(name) finds the ones at work |
| navtest.mjs | 2.3 | (no comment in the first lines) |
| sheet.sh | 1.5 | roles sheet: name t |
| soak.mjs | 3.0 | node tools/crew/soak.mjs [clock hours] [start minute] [seed]: the whole port, with an eye on people: jumps, people inside vehicles, who stands for long, vehicles that stand because of people, staff who lag behind. |
| squeeze.mjs | 1.2 | node tools/crew/squeeze.mjs: people cross a queue of standing trucks from many places; everybody must arrive |
| squeeze2.mjs | 1.5 | node tools/crew/squeeze2.mjs: three lanes full of standing trucks on the quay, people walk across by their own way; how long do they need? |
| walktest.mjs | 2.0 | (no comment in the first lines) |

## tools/landside
| File | KB | What it is |
|---|---|---|
| day.mjs | 2.6 | tools/slot.sh node tools/landside/day.mjs [folder with src, or .] hours startMinute seed: the whole simulation over a day; tells who stands long and what is at the root of it. ONLY=part,part for fewer parts. About six mi |
| manoeuvres.mjs | 4.5 | node tools/landside/manoeuvres.mjs: docks, hitching, merging, customs bay, stopping under cranes; prints fold of the trailer, largest step, end positions |

## tools/vehicles
| File | KB | What it is |
|---|---|---|
| crowd.sh | 1.4 | tools/vehicles/crowd.sh prefix size minute "js".. : pictures in the port with 200 mixed vehicles and a train |
| inport.sh | 0.7 | tools/vehicles/inport.sh prefix WxH "t=600&run=400" "js".. : the real port (build to dist-vehicles first). see(filter, dist, yaw, pitch, height) looks at the first vehicle that fits |
| row.sh | 0.6 | tools/vehicles/row.sh prefix columns "js"..: showroom pictures and a sheet s.png |
| showroom.js | 2.9 | contact sheet page: single models on a plain floor. Driven by tools/vehicles/showroom.mjs |
| showroom.mjs | 1.7 | tools/slot.sh node tools/vehicles/showroom.mjs out/prefix WxH "js" "js" ..: pictures of single models without the port. js: show([{k: 'truck1', look: {livery: 3}, x, z, ry, L}], {at, d, yaw, pitch}, {minute, time, cut}) |
