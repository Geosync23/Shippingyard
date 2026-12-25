# Files
Made by `node tools/files.mjs` from the first comment in each file. Do not edit by hand.

## src
| File | KB | What it is |
|---|---|---|
| engine.js | 6.0 | THE ENGINE: the living port without any interface. Games and the main page build on this. |
| kit.js | 19.8 | GEOMETRY + MATERIAL KIT. Everything solid in the world shares ONE uber-material driven by vertex attributes, so a whole building is one draw call. |
| main.js | 1.2 | THE PAGE: opens the engine, hoists the flags while it loads, then hands over to the interface (src/ui). |
| people.js | 13.9 | THE CROWD. Three instanced draw calls (near / far / tiny detail) sharing one vertex rig. Joint angles are computed on the CPU per visible agent (cheap, blendable, no foot skating) and posed in the vertex shader. |
| render.js | 15.8 | Light, sky and the post chain: MSAA HDR scene -> half-res AO -> blur pyramid (bloom + tilt-shift) -> grade. |
| rig.js | 5.6 | Camera rig: map-style gestures, smoothed; plus a train-focus mode that slides along the cars. |
| sound.js | 0.2 | Procedural sound of the port. Stand-in: silent until the real one is in. |
| tile.js | 5.7 | BIG THINGS IN PIECES. The buildings are merged and the trees instanced over hundreds of metres, so a single corner in sight (or in the shadow map) used to draw all of it. |

## src/goods
| File | KB | What it is |
|---|---|---|
| art.js | 13.9 | PRINTING: brand marks, labels, box fronts, book covers, pictures. Everything is drawn into one canvas atlas per Art instance. |
| brands.js | 5.6 | THE MAKERS. All invented. c = [ground, ink, accent] of their printing, mark = drawn in art.js, face = kind of lettering, lay = how their labels are laid out, from = home port (places.js), say = what they print on the bac |
| catalog.js | 5.3 | THE CATALOGUE: turns the lines of list*.js into objects. No three.js: the simulation, the town's shops and the picture all read this. |
| index.js | 19.1 | GOODS IN THE SIMULATION: what is inside a container and inside a parcel, with the papers. No three.js. Same rng, same contents. |
| list1.js | 17.2 | THE LIST OF GOODS, part 1. One line each:  id / name / maker / w x h x d in cm / kg / price / units in a carton / how it is drawn (family key=value ..) / variants (colours split by /, variants by ;, optional name=) / ext |
| list2.js | 19.2 | THE LIST OF GOODS, part 2. The format is explained in list1.js |
| list3.js | 15.9 | THE LIST OF GOODS, part 3, and the odd ones. The format is explained in list1.js |
| packaging.js | 5.3 | WHAT PARCELS LOOK LIKE. The index in this list is a parcel's `look`. No three.js. |
| places.js | 3.5 | WHERE IT COMES FROM AND WHERE IT GOES. All invented. |

## src/people
| File | KB | What it is |
|---|---|---|
| bits.js | 0.4 | Gear bits of the third colour attribute (iC3.z). Below 2^24, so that a float carries them exactly. |
| clothes.js | 8.4 | WHO WEARS WHAT. Work clothes by role, everyday clothes for everybody else. Pure data and one function; colours are 0xRRGGBB. |
| gear.js | 11.7 | WORK GEAR AND THINGS IN HANDS, as extra pieces of the person mesh (see geo.js). aP.z = 100 + bit + 1 shows a piece with a gear bit, 200 + id with a held thing. |
| geo.js | 18.4 | PERSON GEOMETRY. One mesh, bind pose standing, 1.72 m, +z forward, person's left = +x. aP = (part, colour slot, accessory bit test, shade) |
| poses.js | 10.8 | HOW BODIES MOVE. target() fills T with joint angles for a pose; everything is a formula of time, so nothing is stored. |
| shader.js | 15.8 | iPos xyz,ry / iMisc height scale, girth, suitcase tilt 0..1, suitcase z / J0 hipL hipR kneeL kneeR / J1 shL shR elL elR / J2 lean twist headPitch headYaw / J3 rollL rollR rootPitch drop  (angles /PI) |

## src/shared
| File | KB | What it is |
|---|---|---|
| addressbook.js | 3.1 | WHO LIVES WHERE: the addresses parcels are written to. Plain data, always the same. The town takes this over: every address here becomes a real door. |
| boatplan.js | 2.8 | BOATS: sizes, speeds and where people stand on board. Boat frame: origin at midships on the waterline, +x bow, +y up, +z starboard. |
| cranegeo.js | 3.7 | THE MEASURES OF CRANES AND BOXES that the motion (sim) and the picture (view/cranes.js, view/boxes.js) share. Plain data, no three.js. Metres, world axes. |
| harbourplan.js | 5.9 | THE WATER SIDE: what ships, boats, quay and landscape share. Plain data, no three.js. Metres, axes as in layout.js. |
| hublights.js | 1.3 | LIGHT AROUND AND INSIDE THE HUB, as plain numbers: kit.js, the crowd and the parcels all read the same shader text, so that everything in the hall is lit alike without real lights. |
| hubplan.js | 23.0 | THE INSIDE OF MAGPIE PARCELS. Plain data, no three.js: the simulation moves parcels along these paths, the picture draws belts and rooms from them. |
| hull.js | 2.1 | THE SHAPE OF A CONTAINER SHIP'S HULL: half the breadth at (x along the ship, y above the waterline). Simulation (fairleads, walkways) and picture (plating, lettering) use the same lines. |
| layout.js | 10.4 | WHERE EVERYTHING IS. Plain data, no three.js: the simulation and the picture both read it. |
| portplan.js | 23.5 | THE PORT IN DETAIL: fixed places inside the fence that the picture draws and the simulation uses. Plain data, no three.js. Big positions are in layout.js, bollards and fenders in harbourplan.js, tracks in railplan.js. |
| railplan.js | 1.8 | TRACKS. Plain data for the simulation and the picture. Trains run on `PATH`, tracks are painted along `LINES`. Metres, world axes; the rails are flush with the paving on the terminal side. |
| shipplans.js | 3.8 | SHIP PLANS: the one description of a container ship that the stowage, the cranes, the crew and the picture share. |
| termplan.js | 2.0 | PLACES OF THE TERMINAL that simulation and picture share, beyond layout.js and cranegeo.js. Plain data, metres, world axes. |
| vehicles.js | 5.1 | EVERYTHING THAT ROLLS, in plain numbers: sizes the simulation and the picture must agree on, liveries, wagons. No three.js. |
| worldplan.js | 15.4 | THE LAND ROUND THE PORT. Plain data and functions, no three.js: coast, heights, sea bed, places. The simulation, the water and the picture all read it. |

## src/sim
| File | KB | What it is |
|---|---|---|
| boxes.js | 4.6 | EVERY CONTAINER, one by one. A `unit` is what a crane lifts: one 40 ft box, or a pair of 20 ft boxes that stay together. |
| core.js | 5.3 | THE CLOCKWORK: fixed ticks, tasks written as generators, events, the log, and the hand-over of jobs to games. |
| index.js | 1.4 | THE SIMULATION. No three.js, no page: it runs in node as well. createSim() puts the parts together; every part adds its own steps and tasks to the core. |
| nav.js | 6.4 | WAYS ON FOOT. One coarse grid outdoors (2 m) and fine grids indoors (.5 m), joined by doors. A* with typed arrays; walking tasks ask for a path once and follow it. |
| parts.js | 0.5 | The parts of the simulation in the order they are made. One line per part, so that several people can add theirs. |
| people.js | 14.0 | PEOPLE. Bodies are arrays (the crowd renderer reads them), lives are generators: `yield* people.walk(p, x, z)`. |
| rng.js | 1.1 | Seeded randomness. `Rng` is a small stateful stream; `hash` gives a stable number for a set of integers. |
| stub.js | 2.0 | STAND-IN until the real parts exist: a full ship at the berth, a filled yard, some tractors and people on the move. Remove when terminal, gate and hub are in. |
| traffic.js | 32.8 | VEHICLES ON ROADS. Lanes come from layout.js; inside junctions the lanes are joined by curves made here. |
| weather.js | 4.8 | WEATHER over the bay: spells of clear sky, cloud, rain and morning fog, a sea breeze in the afternoon, gusts, and now and then a blow that stops the cranes. |

## src/sim/harbour
| File | KB | What it is |
|---|---|---|
| index.js | 33.6 | THE HARBOUR: ships in and out, pilots, tugs, mooring, traffic control, and all other life on the water. |
| lives.js | 11.6 | DAILY LIFE ON THE WATER besides the container ships: fishing boats, ferry, cruise ship, bunker barge, launch, patrol, tanker, dredger, yachts. |
| motion.js | 4.5 | HOW THINGS MOVE ON THE WATER. A `Track` is a line of poses with a speed limit at every point; a vessel runs along it with inertia. |

## src/sim/hub
| File | KB | What it is |
|---|---|---|
| belts.js | 15.3 | BELTS, SORTER, TRAYS. No physics engine: a belt is a path with parcels in a row, first one first. Belts stop as a whole when the front cannot leave; rollers, chutes and the |
| parcels.js | 8.2 | EVERY PARCEL ONE BY ONE: bodies as arrays, records as objects. Also the packer that decides where the next box of a wall goes. |

## src/sim/terminal
| File | KB | What it is |
|---|---|---|
| machine.js | 7.7 | HOW CRANES MOVE. Every crane has a goal (x, load position z, hoist y) and a list of obstacles; step() drives gantry, trolley, hoist and boom with real acceleration, |
| stow.js | 7.2 | STOWAGE: what stands where on a ship, what comes off, what goes on. Everything is thought in stacks: `keep` boxes at the bottom stay on board, `goal` is the height when loading is done. |
| yard.js | 10.3 | THE YARD: which box stands where, where the next one goes, and the twelve yard cranes that do it. A `job` = {kind: 'put'/'take', v, u, block, bay, row, here (truck stands at the bay), done}. |

## src/ui
| File | KB | What it is |
|---|---|---|
| bayplan.js | 8.0 | BAY PLANS: the real cross-section of a ship, drawn from the boxes that are on board at this moment. |
| booth.js | 2.9 | THE PHOTO BOOTH: renders one small thing (a person, a teapot) into an ordinary canvas of the interface, with the renderer of the port. |
| cards.js | 17.5 | CARDS: what a tap tells you. Every card is {title, sub, color, parts, acts}; parts with update() keep themselves current. |
| charts.js | 5.3 | CHARTS over the day, drawn on canvas. One axis, few colours in a fixed order, a readout under the finger and a table behind every picture. |
| control.js | 3.8 | THE CONTROL ROOM: the enterprise side of the port. A tab strip of pages; every row leads to the thing itself. |
| dom.js | 4.3 | Small helpers for the interface: elements, live sections, words for times and things. |
| draw.js | 9.9 | PLANS drawn from above, shared by the pages of the control room and the big screens on its wall. |
| film.js | 0.2 | Stand-in until film mode is in. |
| flags.js | 3.1 | The international signal flags, one per letter, drawn as small SVGs. They are the picture language of the whole interface. |
| places.js | 3.5 | PLACES: good spots to stand. Positions come from the shared layout. A place may be a view, a thing, or the inside of a cabin. |
| record.js | 0.9 | THE RECORDER: remembers a few figures once per ten clock minutes, for the charts of parts that keep no history themselves. |
| screens.js | 1.0 | BIG SCREENS: small live pictures for the walls of the control rooms. A room asks for one by name and gets a canvas to put on its wall. |
| shell.js | 16.8 | THE INTERFACE SHELL: clock, speeds, news line, places, settings, the sheet that shows cards, the marker, following, standing inside. |
| style.css | 13.3 | (no comment in the first lines) |
| wall.js | 3.3 | What the big screens show, by name. Dark ground, large type: they are read from across a room. |

## src/ui/pages
| File | KB | What it is |
|---|---|---|
| hub.js | 3.0 | The page of the parcel hub: map of belts and doors, waves, exceptions, staffing. |
| index.js | 0.3 | (no comment in the first lines) |
| land.js | 5.5 | Pages about gate, rail, customs, reefers and alarms. |
| port.js | 11.5 | Pages about ships, quay, yard and machines. |

## src/view
| File | KB | What it is |
|---|---|---|
| boxes.js | 14.8 | EVERY CONTAINER IN THE PICTURE. Four sets of instances share one paint shader (boxes_mat.js): resting boxes (changed only when `ver` changes), boxes in motion (every frame), the nearest few dozen with real doors and corr |
| boxes_art.js | 10.8 | LETTERING OF THE CONTAINERS: one atlas with the names and marks of the lines, prefixes, digits, type codes, door papers, the machinery end of a reefer. Rects are given to the shader as [x, y, w, h] in parts of the atlas. |
| boxes_geo.js | 16.9 | THE SHAPES OF CONTAINERS. Everything is built for a 40 ft box, 2.59 high; the shader shortens and raises it. Attributes: aV (kind, face, door leaf or variant, real relief), aK colour. |
| boxes_mat.js | 14.8 | THE PAINT OF A CONTAINER: one material for every container of every type, near and far. Corrugation, castings, doors, lettering, wear are computed from the place on the box. |
| cranes.js | 0.1 | (no comment in the first lines) |
| cranes_geo.js | 23.6 | THE SHAPES OF THE CRANES, built with the kit. Every function takes d = true for the version close up, false for the simple one from afar. |
| debug.js | 3.8 | PLACEHOLDER PICTURE: plain blocks for everything that has no proper model yet. Whoever builds the real thing switches its line off here (E.has.<name> = true). |
| parts.js | 0.5 | The parts of the picture, one line each: [name, words for the loading screen, module]. A module exports create(E) and returns {group?, update?(dt, alpha), pick?(ray) -> {kind, id, d} / null, places?: [...]} |
| vehicles_art.js | 13.1 | THE PICTURE ATLAS OF THE VEHICLES: liveries, marks, numbers, plates, warning stripes. All drawn here, one texture for everything that rolls. |
| vehicles_kit.js | 22.1 | HOW THINGS ON WHEELS ARE BUILT AND MOVED. One material for all of them. Every vertex knows its part (wheel, door, mast ..), its paint slot, its lamp and its place in the picture atlas; |
| vehicles_road.js | 48.8 | ROAD VEHICLES: tractors with trailers, vans, lorries, cars, buses and the coloured ones with blue lights. Every builder gets a VB (level 0 near, 1 middle, 2 far) and returns seats and eye points. |

## src/view/hub
| File | KB | What it is |
|---|---|---|
| index.js | 2.1 | THE PARCEL HUB, OUTSIDE AND INSIDE. Plan: src/shared/hubplan.js, life: sim.hub |
| machines.js | 17.5 | BELTS, LOOP, CHUTES, BOOMS. Frames and guards are merged; the moving surfaces are one mesh whose shader reads the metres each line has run. |
| mats.js | 4.1 | MATERIALS OF THE HUB. The shell can be cut open: the roof fades away in a fine pattern, walls sink down to uWall (south, north, west, east; metres above ground). |
| parcels.js | 15.4 | PARCELS BY THE THOUSAND. Three shapes (box, soft bag, round), each with a near and a far version, one shader that prints tape, label, brand and marks. |
| shell.js | 16.0 | THE BUILDING FROM OUTSIDE: walls, docks, roof with skylights and solar cells, the office front with the bird. Everything here can be cut open (mats.js). |

## src/view/port
| File | KB | What it is |
|---|---|---|
| ground.js | 23.0 | THE GROUND INSIDE THE FENCE. One flat sheet; what it is made of (paving, concrete, asphalt, ballast, grass) comes from a small map of distances, worked out here from the roads and a list of areas, so that all edges are s |
| index.js | 0.7 | EVERYTHING BUILT INSIDE THE PORT FENCE that does not drive: ground, quay, yard fittings, gate, customs, workshop, operations building, small life. Positions: src/shared/layout.js and portplan.js. |
| mats.js | 4.2 | MATERIALS OF THE PORT. Kit materials with a few additions: things that can be cut open (operations building, workshop, customs), paint on the ground that wears off, inside surfaces that carry the room's own light. |
| quay.js | 6.2 | THE QUAY EDGE: wall down to the water, cope, fenders, bollards, ladders, life rings, shore power, hydrants, crane rails and their end stops. |

## src/view/world
| File | KB | What it is |
|---|---|---|
| coast.js | 13.4 | THE SHORE: breakwater, lighthouse on its islet, rocks, piers, marina with lying yachts. |
| ground.js | 3.9 | THE LAND: one mesh over the whole bay, finer near the port, with holes where the port and the hub lay their own ground. gy(x, z) is the height of the drawn surface: put things on that, not on height(). |
| houses.js | 12.1 | HOUSES and what stands in front of them. house() has frames, shutters, doors, dormers and, when asked, a shop or cafe on the ground floor; cottage() is the cheap one for hills and suburbs. |
| mats.js | 11.4 | Materials and small shapes for everything outside the fence. One opaque material for land and buildings, one for leaves, one additive for light on the ground. |
| plants.js | 9.2 | Trees, hedges, reeds, flowers. Every kind has a near and a far shape; cells of the map swap them by distance, so that woods cost little. |
| roads.js | 10.9 | ROADS outside the fence: carriageways, kerbs, pavements, markings, lamps, bus stops, tunnel mouths, and the railway to the west. |

## tools
| File | KB | What it is |
|---|---|---|
| build.mjs | 0.6 | node tools/build.mjs [--out=dist-you] [--min]: bundles src/main.js into one file next to index.html |
| files.mjs | 1.4 | Writes docs/FILES.md: every source file with its size and the comment in its first line. Run it at milestones: node tools/files.mjs |
| harboursoak.mjs | 3.3 | node tools/harboursoak.mjs [clock hours] [start minute] [day]: the harbour alone: ships in and out, closest approaches, errors |
| save.sh | 0.6 | tools/save.sh "message" path...: commits only these paths and pushes the working branch. Safe while others work in the same folder. |
| sheet.py | 0.3 | (no comment in the first lines) |
| shots.cjs | 2.2 | one page load, many pictures: DIST=dist-you node tools/shots.cjs shots/you/name_ WxH "t=600&run=300" "js1" "js2" ... Each js runs with G (the engine) in scope; pose(x,y,z,dist,yaw,pitch) moves the camera; then two frames |
| simtest.mjs | 1.2 | node tools/simtest.mjs [clock hours] [start minute] [seed]: the whole simulation without a picture. Every part may offer report() -> object of figures. |
| slot.sh | 0.6 | tools/slot.sh cmd args... : runs cmd when one of four slots is free, first come first served, so that helpers do not overload the machine |
| trafficsoak.mjs | 4.8 | node tools/trafficsoak.mjs [yard tractors] [road trucks inside at most] [seconds] [hub vehicles] [public cars] [seed]: random trips on the bare road network. |
