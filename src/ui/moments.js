// MOMENTS OF MAIN STREET: an hour at which a business is at its best, and where to look. m: minute of the day; f: floor; u, v: metres from the west wall and from the street; the camera otherwise looks for the people there (firstLook in place.js).
import { SHOP, BUILDING } from '../shared/townplan.js'; import { firstLook } from './place.js';
const LIST = [
  { id: 'bread', biz: 'bakery', name: 'Before the first loaf', line: 'Two ovens, one baker, and a street that is still asleep', m: 330 },
  { id: 'coffee', biz: 'bakery', name: 'The coffee queue', line: 'Nobody speaks before the second sip', m: 470 },
  { id: 'fill', biz: 'grocery', name: 'Shelves before opening', line: 'Cartons, knives, and the oldest milk to the front', m: 395 },
  { id: 'market', biz: 'grocery', name: 'After work at the market', line: 'Four tills and one person counting coins', m: 1050, main: true },
  { id: 'waiting', biz: 'clinic', name: 'The waiting room', line: 'Everybody has something, and the fish are watched closely', m: 575, main: true },
  { id: 'table', biz: 'office', name: 'All round one table', line: 'Ten people and one question, now and then with cake', m: 610, main: true, f: 3 },
  { id: 'story', biz: 'library', name: 'Story hour', line: 'Small people on cushions, and nobody whispers louder', m: 664, main: true },
  { id: 'story4', biz: 'library', name: 'Story hour, the afternoon one', line: 'The same whale, another end', m: 964 },
  { id: 'lunch', biz: 'diner', name: 'Lunch at the corner', line: 'The fryer sings and the hatch is open', m: 745 },
  { id: 'dinner', biz: 'diner', name: 'Dinner at The Slow Gull', line: 'Every table taken, and somebody is about to ask something', m: 1165, main: true },
  { id: 'show', biz: 'cinema', name: 'The evening show', line: 'Coats, popcorn, and ninety seats that fold', m: 1190, main: true },
  { id: 'dark', biz: 'cinema', name: 'In the dark', line: 'All of them look the same way', m: 1225, u: 16, v: 20 },
  { id: 'class', biz: 'gym', name: 'On the mats', line: 'Lie down, says the coach, and means it as work', m: 1056, f: 1 },
  { id: 'wash', biz: 'laundry', name: 'Twelve drums', line: 'Forty minutes in which nothing can be done', m: 1020 },
  { id: 'fitting', biz: 'clothes', name: 'In front of the mirror', line: 'Is it me, or is it the light?', m: 960 },
  { id: 'toys', biz: 'books', name: 'After school', line: 'The model railway has company', m: 935 },
  { id: 'fetch', biz: 'post', name: 'The card from the letter box', line: 'So that is where the parcel has been', m: 1010 },
  { id: 'saturday', biz: 'hardware', name: 'One screw, please', line: 'And then the question what it is for', m: 1000 },
  { id: 'fuse', biz: 'electronics', name: 'It worked yesterday', line: 'The repair corner has heard that before', m: 985 },
  { id: 'sofa', biz: 'furniture', name: 'Trying out sofas', line: 'Nobody sits at home as straight as here', m: 900 },
  { id: 'pan', biz: 'homewares', name: 'A pan for life', line: 'It is lifted, turned and knocked on', m: 1005 },
  { id: 'hood', biz: 'hair', name: 'Under the hood', line: 'What is said here is all over the street by evening', m: 895 },
  { id: 'supper', biz: 'fire', name: 'Supper at Engine 7', line: 'It gets cold. It always gets cold', m: 1110, main: true },
  { id: 'waiting', biz: 'vet', name: 'The waiting room', line: 'Everybody looks at the floor, except the parrot', m: 625 },
  { id: 'dew', biz: 'florist', name: 'The buckets are filled', line: 'The whole street smells of it', m: 545 },
  { id: 'eggs4', biz: 'hotel', name: 'Breakfast at the hotel', line: 'Eggs in four ways, and one who is late', m: 500 },
  { id: 'halyard', biz: 'pub', name: 'An evening at the Loose Halyard', line: 'The fire is lit, the pies are counted', m: 1205, main: true },
  { id: 'lastorders', biz: 'pub', name: 'Last orders', line: 'Everybody has just remembered a story', m: 1379 },
  { id: 'bell', biz: 'school', name: 'The bell', line: 'Two minutes early, as every day', m: 474, main: true },
  { id: 'yard', biz: 'school', name: 'The big break', line: 'Somebody hangs upside down', m: 612 },
  { id: 'hatch', biz: 'school', name: 'Lunch through the hatch', line: 'Thirty-six spoons', m: 700 },
  { id: 'out', biz: 'school', name: 'School is out', line: 'One glove stays behind', m: 926 },
  { id: 'syrup', biz: 'pharmacy', name: 'Three times a day', line: 'After meals, says the voice behind the counter', m: 1025 }];
// as the menu wants them: with a shot, which is only made on arrival, when the people are there
const shot = m => ui => { const b = ui.sim.town?.biz?.[m.biz], h = BUILDING[SHOP[m.biz].b], P = b?.plan, at = ui.E.posOf({ kind: 'shop', id: m.biz }) || { x: (h.x0 + h.x1) / 2, z: (h.z0 + h.z1) / 2 }; let q = firstLook(ui, b, at); if (m.f != null && q.f != m.f || m.u != null) { const f = m.f || 0, y = h.fl.slice(0, f).reduce((a, v) => a + v, 0); q = { at: [m.u != null && P?.X ? P.X(m.u) : (h.x0 + h.x1) / 2, y + 1.2, m.v != null && P?.Z ? P.Z(m.v) : (h.z0 + h.z1) / 2], d: 30, yaw: 78, pitch: 48, f }; } ui.E.view.town?.open?.(h.id, q.f || 0); return q; };
// hours of a home: they carry the address in their name, so that a page that opens again finds them
const HOURS = [[415, 'Breakfast', 'Who is up first, and who gets the bathroom'], [1135, 'Supper', 'Something is on the stove, and somebody is late'], [1330, 'The last lamp', 'One is still reading']];
export const homeMoment = id => { const [, home, m] = String(id).split('|'), h = HOURS.find(q => q[0] == m); return h && { id, name: h[1], line: h[2], m: h[0], shot: ui => { const p = ui.E.posOf({ kind: 'home', id: home }), [b, f] = home.split('.'); ui.E.view.town?.open?.(b, +f); return { at: p ? [p.x, p.y + 1, p.z] : [540, 5, -520], d: 24, yaw: 80, pitch: 54 }; } }; };
export const homeMoments = home => HOURS.map(q => homeMoment(`home|${home}|${q[0]}`));
export const TOWN_MOMENTS = LIST.map(m => ({ ...m, shot: shot(m), need: ui => ui.sim.town?.biz?.[m.biz], town: true }));
