// GAME 1: THE QUAY CRANE. Shifts on a real crane of the running port. Design and balance: docs/parts/games-port.md
import { game } from '../../reg.js'; import { shift } from './run.js';
const left = s => s.on ? 0 : Math.max(0, s.s.length - s.keep), sum = (w, f) => w.stacks.reduce((n, s) => n + (f(s) ? left(s) : 0), 0), deck = w => sum(w, s => s.deck), hold = w => sum(w, s => !s.deck);
export const LEVELS = [
  { id: 'first', name: 'First boxes', text: 'A calm morning. Six boxes, ship to truck', moves: 6, par: 46, tol: .75, assist: 1, light: 9.2 * 60, want: w => !w.loadOk && deck(w) >= 6 },
  { id: 'hold', name: 'Down into the dark', text: 'Covers off, then blind between the rails', moves: 7, par: 48, tol: .6, assist: 1, light: 12 * 60, want: w => !w.loadOk && deck(w) <= 2 && hold(w) >= 5, also: w => !w.loadOk && hold(w) >= 5 },
  { id: 'wind', name: 'The wind has opinions', text: 'Gusts from the sea. Light boxes fly', moves: 6, par: 56, tol: .6, assist: 1, wind: .9, light: 16 * 60, want: w => !w.loadOk && deck(w) >= 6 },
  { id: 'both', name: 'Never travel empty', text: 'Boxes on and boxes off, turn about', moves: 10, par: 40, tol: .55, assist: 0, light: 18.6 * 60, want: w => w.loadOk },
  { id: 'night', name: 'Night shift', text: 'From the cabin, by floodlight', moves: 7, par: 58, tol: .55, assist: 0, wind: .4, view: 'cabin', light: 23 * 60, want: w => deck(w) >= 4 },
  { id: 'rush', name: 'Before the tide', text: 'Six minutes. The neighbour is counting too', time: 360, par: 36, tol: .5, assist: 0, wind: .3, light: 6.4 * 60, want: null },
  { id: 'open', name: 'Open crane', text: 'No clock. Stay as long as you like', moves: 60, par: 45, tol: .6, assist: 1, want: null },
];
game({ id: 'crane', group: 'port', mood: 'steel', order: 1, name: 'Quiet hands', go: 'Climb up', pic: 'crane', line: 'Thirty tonnes on eight ropes. Put it down so that nobody notices', pitch: 'You run a quay crane. The box swings, the ship breathes, a truck waits below. Fast is easy. Fast and still is the job.',
  steps: [['drag', 'Hold and pull: trolley left and right, hook up and down'], ['think', 'When you stop, the box does not. Follow it'], ['crane', 'Lower it gently onto the mark']], options: LEVELS.map(({ id, name, text }) => ({ id, name, text })),
  *script(H, c, K) { const L = LEVELS.find(l => l.id == c.option) || LEVELS[0]; yield* H.card('Quay crane', L.name, L.text); const r = yield* shift(K, { ...L }); if (r.none || !r.moved) return { score: 0, title: r.none ? 'No ship to work' : 'Nothing moved', text: r.none ? 'All cranes are resting. Come back when a ship is in.' : 'The box is still where it was. So is the truck driver.' };
    const s = r.score, rows = [['Boxes moved', String(r.moved)], ['A box took', `${Math.round(r.per)} s`], ['Dead centre', `${r.dead} of ${r.moved}`], ['Knocks', r.bumps + r.bangs ? String(r.bumps + r.bangs) : 'None']]; if (r.rival) rows.push([`${r.rival.name}, next to you`, String(r.rival.n)]);
    return { score: s, rows, title: s >= .84 ? 'Quiet hands' : s >= .6 ? 'Good shift' : s >= .32 ? 'The boxes are down' : 'A loud day', text: s >= .84 ? 'The truck drivers asked who was up there.' : s >= .6 ? 'Everything is where it belongs, and most of it arrived softly.' : s >= .32 ? 'They all got there. The quay has a few new marks.' : 'The surveyor sends regards, and a form.' }; } });
