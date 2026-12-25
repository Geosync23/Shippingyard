// GAME 4: THE YARD TRACTOR. Real orders of a real tractor. Design: docs/parts/games-port.md
import { game } from '../../reg.js'; import { ride } from './run.js';
export const LEVELS = [
  { id: 'first', name: 'First day', text: 'One box from the ship to the yard and back again', legs: 3, par: 4.8, light: 10 * 60 },
  { id: 'hurry', name: 'The crane is waiting', text: 'Five rides, and somebody up there looks at the clock', legs: 5, par: 6.2, light: 15 * 60 },
  { id: 'rain', name: 'Wet concrete', text: 'It rains. The road is a little further away than usual', legs: 5, par: 5.4, grip: 2.9, light: 17.5 * 60, wx: { kind: 'rain', amount: .8, wind: 7 } },
  { id: 'night', name: 'The long night', text: 'Eight rides under the lamps', legs: 8, par: 6.6, light: 23.5 * 60 },
  { id: 'open', name: 'Just drive', text: 'No clock, no boss. Well, one boss', legs: 40, par: 5 },
];
game({ id: 'truck', group: 'port', mood: 'steel', order: 3, name: 'Nothing is tied down', go: 'Climb in', pic: 'drag', line: 'Twenty-five tonnes behind you, held by four corners and good manners', pitch: 'You drive a yard tractor between the ship and the stacks. Fast on the straight, soft in the bends, and to the hand under the crane.',
  steps: [['drag', 'Left thumb steers, right thumb goes and brakes'], ['think', 'The box only lies there. Bends are where it leaves'], ['look', 'Stop with your nose at the yellow line']], options: LEVELS.map(({ id, name, text }) => ({ id, name, text })),
  *script(H, c, K) { const L = LEVELS.find(l => l.id == c.option) || LEVELS[0]; yield* H.card('Yard tractor', L.name, L.text); const r = yield* ride(K, L); if (r.none) return { score: 0, title: 'No work for you', text: 'No ship needs a tractor just now. The canteen has soup.' }; const s = r.score;
    return { score: s, title: s >= .84 ? 'Smooth as a tablecloth' : s >= .6 ? 'A day without a form' : s >= .4 ? 'All of it arrived' : 'Most of it arrived', text: r.slips ? 'One box travelled a little further than its trailer.' : s >= .84 ? 'The crane drivers asked for you by number.' : s >= .6 ? 'The boxes had a calm ride. The clock had a look at you.' : 'They will talk about you in the canteen. Not only badly.', rows: [['Rides', String(r.legs)], ['Stopped to the hand', `${r.exact} of ${r.legs}`], ['Driving', `${r.time / 60 | 0}:${String(r.time % 60 | 0).padStart(2, '0')}, good is ${r.par / 60 | 0}:${String(r.par % 60 | 0).padStart(2, '0')}`], ['Scratches', r.hits ? String(r.hits) : 'None'], ['Boxes that slid', r.slips ? String(r.slips) : 'None']] }; } });
