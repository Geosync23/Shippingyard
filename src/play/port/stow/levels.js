// levels of the stowage game. see: boxes one can see coming; spare: places to keep one aside
export const LEVELS = [
  { id: 'two', name: 'Two ports', text: 'What leaves first goes on top. That is all. That is a lot', cols: 5, high: 4, ports: 2, n: 18, see: 3, spare: 1 },
  { id: 'three', name: 'Three ports', text: 'Three calls on the way. Deep down is a long wait', cols: 6, high: 4, ports: 3, n: 23, see: 3, spare: 1, swap: .45 },
  { id: 'weight', name: 'Heavy at the bottom', text: 'Anvils under feathers, please', cols: 6, high: 4, ports: 3, n: 22, see: 4, spare: 2, heavy: true },
  { id: 'cold', name: 'Mind the fish', text: 'Cold boxes need a socket, and there are only a few', cols: 6, high: 4, ports: 3, n: 21, see: 4, spare: 2, heavy: true, cool: .2, plugs: [0, 1, 4, 5], plugHigh: 1 },
  { id: 'level', name: 'Keep her upright', text: 'Too much on one side and the coffee slides', cols: 7, high: 4, ports: 4, n: 24, see: 4, spare: 2, heavy: true, cool: .15, plugs: [0, 6, 3], plugHigh: 1, heel: 45 },
  { id: 'blind', name: 'The list is late', text: 'Four ports, and you see only the next box', cols: 7, high: 5, ports: 4, n: 30, see: 1, spare: 2, heavy: true, cool: .12, plugs: [0, 1, 5, 6], plugHigh: 1, heel: 70, swap: .5 },
];
