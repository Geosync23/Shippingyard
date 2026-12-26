// SAY IT TWICE (d3), the florist. Frame: u from the inner west wall (behind it the stairs of the house), v from the street front inwards (kit.js, Small). Door at u 9.2, the large window from u .5 to 7
// What the plan offers. Every place {x, z, ry}.
//   shelves   'steps' (three steps in the window), 'island' (the same in the middle), 'wall1' to 'wall4' (buckets on the west wall), 'cold1', 'cold2' (behind glass, only for the staff), 'dry1', 'dry2' (seeds, pots), 'plants' (table)
//   bind      {thing, by 2 (behind the long table), ask 3 (in front of it, the customer), ribbons (the wall with the reels)}
//   cards     where one writes a card: {stand, wall}; wait 2 (chairs, {id, x, z, ry, seat, pose, from, thing})
//   cactus, flytrap, hive   three who live here, each with `look` = where one stands to look at them
//   water 3   where somebody goes round with the can; compost = the way out to the heap (yard door)
import { Small, out } from './kit.js';
const FL = ['tulips', 'roses', 'daisies', 'sunflowers', 'mixedbunch', 'lavender'];
export function florist() { const P = new Small('florist', 'd3'), at = (u, v, d, o) => ({ x: P.X(u), z: P.Z(v), ry: P.dir(d), ...o }), sit = (u, v, d, h = .45) => [u, v, d, { seat: h, pose: 'sit' }];
  P.back(11.2, 6.5, .4, 4.2, { table: [1.9, 14.6], lockers: [5.2, 15.5, 'st'], drop: [[6.6, 13.6], [6.6, 14.8]], cleaning: [.7, 13.2, 'e'] });
  // the cold room: glass towards the shop, a door from the back room
  { const s = P.rooms.find(r => r.id == 'store'), x = P.X(8.3); P.rooms.push({ ...s, id: 'cold', kind: 'cold', x0: x + .1 }); s.x1 = x - .1; P.wall(x, P.Z(11.3), x, P.Z(15.9), { h: P.h }); P.door('colddoor', x, P.Z(14.2), P.dir('e'), { w: 1, swing: true, a: 'store', b: 'cold', cold: true }); P.window = { ...at(10.3, 11.2, 'st'), w: 3.2, y0: .8, y1: 2.3 }; P.stock.push({ id: 'chill1', k: 'chill', x: P.X(11.6), z: P.Z(14.9), y: .15, w: 1.4, d: .7, h: .7, use: { x: P.X(10.6), z: P.Z(14.4), ry: P.dir('e') }, cap: 14 }); }
  const buckets = { gaps: [.62, .62], parts: 2, depths: [.44, .44], step: 0 };
  P.sh('flowersteps', 'flowers', 3.8, 1.0, 'in', 6.2, 1.3, 1.1, [.18, .48, .78], { id: 'steps', gaps: [.62, .62, .9], parts: 9, depths: [.38, .38, .38], step: .42, items: FL });
  P.sh('flowersteps', 'flowers', 7.35, 3.6, 'e', 1.9, 1.3, 1.1, [.18, .48, .78], { id: 'island', gaps: [.62, .62, .9], parts: 3, depths: [.38, .38, .38], step: .42, items: ['roses', 'mixedbunch', 'tulips', 'sunflowers', 'daisies'] });
  for (let i = 0; i < 4; i++) P.sh('flowerwall', 'flowers', .52, 3.3 + i * 1.25, 'e', 1.2, .56, 1.8, [.2, 1.02], { ...buckets, id: 'wall' + (i + 1), items: [...FL.slice(i), ...FL.slice(0, i), 'driedflowers'] });
  for (let i = 0; i < 2; i++) P.sh('flowerwall', 'flowers', 9.3 + i * 1.45, 12, 'in', 1.35, .56, 1.8, [.2, 1.02], { ...buckets, id: 'cold' + (i + 1), staffonly: true, cold: 5, items: ['roses', 'tulips', 'roses', 'mixedbunch'] });
  P.sh('rack', 'garden', 11.95, 3.4, 'w', 1.3, .42, 2.1, [.15, .55, .92, 1.28, 1.62], { gaps: [.38, .35, .34, .32, .34], parts: 3, id: 'dry1', items: ['seeds', 'springseeds', 'bulbsbag', 'secateurs', 'trowelset'] }); P.sh('rack', 'garden', 11.95, 4.75, 'w', 1.3, .42, 2.1, [.15, .62, 1.08, 1.5], { gaps: [.44, .43, .38, .44], parts: 3, id: 'dry2', items: ['pots', 'wateringcan', 'cactus', 'gnome', 'birdhouse'] });
  P.sh('planttable', 'garden', 4.4, 4.4, 'st', 2.4, 1.1, .7, [.7], { gaps: [.6], parts: 5, depths: [.9], id: 'plants', items: ['cactus', 'pots', 'driedflowers', 'wateringcan', 'bulbsbag'] });
  // the long table: bouquets are bound here
  { const t = P.th('bindtable', 5, 8.1, 'st', 4.2, 1, .92, { craft: true, use: [{ ...at(4.2, 9.15, 'st') }, { ...at(6, 9.15, 'st') }] }); P.th('ribbonwall', 2.9, 10.9, 'st', 5.0, .36, 2.3, { use: [at(4.6, 10.2, 'in')] }); P.bind = { thing: t.id, x: t.x, z: t.z, ry: t.ry, w: t.w, d: t.d, h: t.h, by: t.use, ask: [at(4, 7.1, 'in'), at(5.1, 7.1, 'in'), at(6.2, 7.1, 'in')], ribbons: at(4.6, 10.2, 'in') }; }
  P.desk(10.3, 8.3, 'st', 1.7); { const t = P.th('cardstand', 7.9, 6.2, 'st', 1.1, .5, 1.05, { use: [at(7.9, 5.4, 'in')] }); P.cards = { stand: at(7.9, 5.4, 'in'), thing: t.id, wall: at(12.15, 6.9, 'w') }; }
  P.wait = []; for (const [i, v] of [9.2, 10].entries()) { const t = P.th('gardenchair', .75, v, 'e', .6, .6, .9, { solid: false, at: [sit(.75, v, 'e')] }); const q = t.use[0], p = out(q, 0, .8); P.wait.push({ id: i + 1, x: q.x, z: q.z, ry: q.ry, seat: q.seat, pose: 'sit', from: { x: p.x, z: p.z }, thing: t.id }); }
  P.th('onecactus', 7.65, 1, 'in', .5, .5, 1.2, { use: [at(7.65, 1.9, 'st')] }); P.cactus = { ...at(7.65, 1, 'in'), look: at(7.65, 1.9, 'st') };
  P.th('flytrap', 11.9, 9.9, 'w', .55, .55, 1.3, { use: [at(11, 9.9, 'e')] }); P.flytrap = { ...at(11.9, 9.9, 'w'), look: at(11, 9.9, 'e') };
  P.th('beehive', 11.98, 1.7, 'w', 1, .36, 2.2, { use: [at(11, 1.8, 'e')] }); P.hive = { ...at(11.98, 1.7, 'w'), look: at(11, 1.8, 'e') };
  P.th('flowersink', 7.7, 12, 'in', 1, .6, .95, { at: [[7.5, 12.8, 'st']] }); P.water = [at(5.6, 5.3, 'st'), at(1.4, 5.8, 'w'), at(9.4, 12.9, 'st')]; P.compost = at(.9, 15.3, 'in');
  P.post('bind1', 4.2, 9.15, 'st'); P.post('bind2', 6, 9.15, 'st'); P.post('ride', 9.4, 9.6, 'st'); return P; }
