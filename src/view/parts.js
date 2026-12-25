// The parts of the picture, one line each: [name, words for the loading screen, module]. A module exports create(E) and returns {group?, update?(dt, alpha), pick?(ray) -> {kind, id, d} | null, places?: [...]}
import * as debug from './debug.js';
export const parts = [
  ['debug', 'Drawing the plan', debug],
];
