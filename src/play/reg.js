// THE REGISTER OF GAMES. A game announces itself here; the menu, the kit and the test program read this list. How to write one: docs/GAMES.md.
export const GAMES = [], SCENES = {};
// what somebody feels like doing: the first question of the menu. A mood without games is not shown
export const MOODS = [
  { id: 'steel', pic: 'crane', color: '#a8431a', name: 'Move something heavy', line: 'Thirty tonnes on a rope, and somebody standing under it', shot: { at: [-140, 14, -8], d: 190, yaw: 128, pitch: 16 } },
  { id: 'hands', pic: 'drag', color: '#0e5a63', name: 'Work with your hands', line: 'Tape, boxes, belts. It has to fit and it has to go', shot: { at: [530, 3, -268], d: 105, yaw: 300, pitch: 42 }, hub: true },
  { id: 'think', pic: 'think', color: '#1f7450', name: 'Solve a puzzle', line: 'Everything is there. It is only in the wrong place', shot: { at: [-40, 0, -150], d: 230, yaw: 60, pitch: 36 } },
  { id: 'people', pic: 'people', color: '#7b3240', name: 'Deal with people', line: 'Papers, excuses and a queue that can see you', shot: { at: [340, 2, -142], d: 95, yaw: 40, pitch: 26 } },
  { id: 'live', pic: 'walk', color: '#8a5a00', name: 'Live a story', line: 'Be somebody here, on a day that goes wrong', shot: { at: [330, 2, -40], d: 80, yaw: 70, pitch: 22 } },
  { id: 'run', pic: 'plan', color: '#43525e', name: 'Be in charge', line: 'Plan it in the evening, watch it happen in the morning', shot: { at: [-30, 0, -60], d: 560, yaw: 118, pitch: 38 } },
];
// a game: see docs/GAMES.md. `options` is a list (then the next one opens with one star) or a function K -> [{id, name, text, stars?, locked?}]
export const game = o => { if (GAMES.some(g => g.id == o.id)) console.warn('game twice', o.id); const g = { mood: 'hands', group: 'port', order: 50, go: 'Start', pic: 'look', line: '', pitch: '', steps: [], options: [], ...o }; if (g.ready === false) g.mood = '_'; /* not shown until it is good: ready: false */ GAMES.push(g); GAMES.sort((a, b) => a.order - b.order); return g; };
// a short piece of real work that several games can use: {id, name, role, line, *play(c, K, H) -> {score 0..1, note}}
export const scene = o => { if (SCENES[o.id]) console.warn('scene twice', o.id); return SCENES[o.id] = o; };
