// The parts of the picture, one line each: [name, words for the loading screen, module]. A module exports create(E) and returns {group?, update?(dt, alpha), pick?(ray) -> {kind, id, d} | null, places?: [...]}
import * as hub from './hub/index.js';
import * as debug from './debug.js';
export const parts = [
  ['hub', 'Switching on the belts', hub],
  ['debug', 'Drawing the plan', debug],
];
