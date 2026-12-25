// The parts of the picture, one line each: [name, words for the loading screen, module]. A module exports create(E) and returns {group?, update?(dt, alpha), pick?(ray) -> {kind, id, d} | null, places?: [...]}
import * as hub from './hub/index.js';
import * as town from './town/index.js';
import * as boxes from './boxes.js';
import * as cranes from './cranes.js';
import * as port from './port/index.js';
import * as world from './world/index.js';
import * as vehicles from './vehicles.js';
import * as trains from './trains.js';
import * as couriers from './couriers.js';
import * as water from './water.js';
import * as ships from './ships.js';
import * as crewgear from './crewgear.js';
import * as folkgear from './folkgear.js';
import * as athome from '../goods/athome.js';
import * as debug from './debug.js';
export const parts = [
  ['world', 'Raising the hills', world],
  ['hub', 'Switching on the belts', hub],
  ['town', 'Opening the shutters on Main Street', town],
  ['boxes', 'Stacking the containers', boxes],
  ['cranes', 'Raising the cranes', cranes],
  ['port', 'Paving the quay', port],
  ['vehicles', 'Warming up the engines', vehicles],
  ['trains', 'Coupling the wagons', trains],
  ['couriers', 'Handing out the parcels', couriers],
  ['water', 'Letting the water in', water],
  ['ships', 'Launching the ships', ships],
  ['crewgear', 'Calling the cat', crewgear],
  ['folkgear', 'Tuning the ukulele', folkgear],
  ['athome', 'Sharpening the scissors', athome],
  ['debug', 'Drawing the plan', debug],
];
