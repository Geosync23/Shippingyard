export const LEVELS = [
  { id: 'papers', twist: { at: 2, kind: 'tip' }, name: 'Papers first', text: 'Five boxes. Weights and seals, nothing more', n: 5, minutes: 105, bad: .4, clues: ['weight', 'seal'], sly: 0 },
  { id: 'picture', twist: { at: 3, kind: 'cat' }, name: 'A look inside', text: 'Prices, too, and a machine that sees through walls', n: 6, minutes: 115, bad: .42, clues: ['weight', 'seal', 'value'], sly: .25 },
  { id: 'route', twist: { at: 3, kind: 'cousin' }, name: 'The long way round', text: 'Why would anybody send lamps past here twice?', n: 7, minutes: 122, bad: .42, clues: ['weight', 'seal', 'value', 'route'], sly: .5 },
  { id: 'busy', twist: { at: 4, kind: 'power' }, name: 'The queue is hooting', text: 'Nine boxes and hardly any time', n: 9, minutes: 128, bad: .36, clues: ['weight', 'seal', 'value', 'route'], sly: .6 },
];
