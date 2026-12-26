// Something to think about while the port works by itself: small questions with three answers, all of them true numbers of this very minute. No points, only a raised eyebrow.
const nice = v => { if (v < 20) return Math.round(v); const p = 10 ** Math.max(0, Math.floor(Math.log10(v)) - 1); return Math.round(v / p) * p; }, num = v => Math.round(v).toLocaleString('en');
// -> {q, opts: [text], right: index, after: text}
function guess(R, q, v, after, unit = '') { v = Math.round(v); const lo = v < 6 ? Math.max(0, v - 1 - (R() * 2 | 0)) : nice(v * (.3 + R() * .25)), hi = v < 6 ? v + 2 + (R() * 3 | 0) : nice(v * (1.900 + R())), L = [v, lo, hi]; if (new Set(L).size < 3) return null; const o = L.slice().sort((a, b) => R() < .34 ? 1 : R() < .5 ? -1 : a - b); return { q, opts: o.map(x => num(x) + unit), right: o.indexOf(v), after }; }
export function questions(sim, N, R) { const L = [], add = f => { try { const q = f(); if (q) L.push(q); } catch { } }, h = sim.hub.report(), u = N.unit, c = N.cargo, p = N.parcel, G = sim.goods;
  add(() => guess(R, 'How many boxes stand in this port right now?', sim.boxes.count, 'Somebody knows where each of them is. Most of the time.'));
  add(() => guess(R, 'How many parcels lie in the hall at this moment?', h.parcels, 'And one of them is yours.'));
  add(() => guess(R, 'How many people live on Main Street?', sim.town.folk.list.length, 'You can visit every one of them.'));
  add(() => c?.origin?.miles && guess(R, `How far is it from ${c.origin.name}?`, c.origin.miles, 'At the speed of a bicycle in a hurry.', ' miles'));
  add(() => u?.wt && guess(R, 'What did the container weigh?', u.wt, 'A crane lifts that before breakfast.', ' tonnes'));
  add(() => N.met?.length > 1 && guess(R, 'How many people have had it in their hands so far?', N.met.length, `The last one was ${N.met[N.met.length - 1].name}.`));
  add(() => { const n = sim.people?.P?.filter((q, i) => q && sim.people.A.alive[i] == 1).length; return n > 50 && guess(R, 'How many people are up and about in port and town?', n, 'None of them is made up for the picture.'); });
  add(() => { const n = sim.traffic.list.length; return guess(R, 'How many things with an engine or pedals are on the move here?', n, 'Bicycles included.'); });
  add(() => { const k = p?.kg; return k > 1 && guess(R, 'How heavy is the parcel?', k, 'It feels like more on the third floor.', ' kilos'); });
  add(() => { const it = N.item && G.item(N.item.id); return it?.price > 5 && guess(R, 'What did it cost?', it.price, 'Carriage not included.', ' crowns'); });
  for (let i = L.length - 1; i > 0; i--) { const j = R() * (i + 1) | 0; [L[i], L[j]] = [L[j], L[i]]; } return L; }
