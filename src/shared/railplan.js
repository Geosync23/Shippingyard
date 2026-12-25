// TRACKS. Plain data for the simulation and the picture. Trains run on `PATH`, tracks are painted along `LINES`. Metres, world axes; the rails are flush with the paving on the terminal side.
import { RAIL } from './layout.js';
const ease = t => t * t * (3 - 2 * t), MAIN = -257.5, W0 = -520, W1 = -352, E0 = 262, E1 = 306, END = 348;
export const RAILS = { gauge: 1.435, main: MAIN, west: RAIL.west, fanW: [W0, W1], fanE: [E0, E1], end: END, stop: END + 1.5, tracks: RAIL.tracks };
// The west portal is a tunnel mouth at x -876; paths go on 300 m inside it.
// x -> z of track k, from the west portal to the buffer stop in the east. All tracks leave the main line in the west fan and join the headshunt in the east fan
export const trackZ = (k, x) => { const z = RAIL.tracks[k], n = Math.abs(k - 1.5) > 1 ? 0 : .32; if (x <= W0 || x >= E1) return MAIN; if (x < W1) return MAIN + (z - MAIN) * ease(Math.max(0, (x - W0) / (W1 - W0) - n) / (1 - n)); if (x <= E0) return z; return MAIN + (z - MAIN) * ease(Math.max(0, (E1 - x) / (E1 - E0) - n) / (1 - n)); };
export const PATH = RAIL.tracks.map((_, k) => { const p = []; for (let x = RAIL.west - 300; x < END; x += x > W0 - 1 && x < W1 || x > E0 - 1 && x < E1 ? 4 : 12) p.push([x, trackZ(k, x)]); p.push([END, MAIN]); return p; });
// what to draw: the main line, the four tracks between the fans' ends, the headshunt (tracks overlap in the fans)
export const LINES = [{ id: 'main', pts: [[RAIL.west, MAIN], [W0, MAIN]] }, ...PATH.map((p, k) => ({ id: 'T' + (k + 1), pts: p.filter(q => q[0] >= W0 && q[0] <= E1 + 4) })), { id: 'headshunt', pts: [[E1, MAIN], [END, MAIN]] }];
export const SIGNALS = [{ id: 'S1', x: -545, z: MAIN - 3 }, { id: 'S2', x: -300, z: RAIL.tracks[0] + 2.4 }]; // entry and exit signals; sim.rail.signals[id] = 'stop' | 'go'
