// THE DAY SO FAR, WHAT COMES, AND WHO BELONGS TO WHOM. The page can open at any minute; a shop that has been open for hours has customers, money and used goods behind it.
// SOFAR = a real day, measured (seed 5, a Tuesday, from half past five on): h = customers by the hour from six o'clock, take = crowns per customer, fees = the part of it that is not goods, per = other figures per customer.
const M = n => Math.round(n * 100) / 100, plural = (n, a, b = a + 's') => `${n} ${n == 1 ? a : b}`;
export const SOFAR = {
  grocery: { h: [0, 44, 62, 44, 25, 42, 48, 35, 25, 39, 56, 60, 55, 39, 30], take: 23.3, fees: 0, per: { filled: 14, made: 2.3, missing: .1, waste: .28 } },
  bakery: { h: [12, 20, 26, 17, 16, 18, 19, 11, 15, 18, 12, 19], take: 13.3, fees: .3, per: { coffees: .82, made: 7.4 } },
  homewares: { h: [0, 0, 0, 13, 14, 10, 9, 6, 5, 6, 7, 9, 3], take: 49.8, fees: .02, per: { crafts: .15, filled: .33, missing: .2 } },
  books: { h: [0, 0, 0, 4, 6, 8, 8, 6, 5, 6, 9, 10, 3], take: 36.8, fees: 0, per: { crafts: .07, missing: .15 } },
  furniture: { h: [0, 0, 0, 2, 6, 3, 7, 4, 2, 4, 6, 7, 1], take: 98.6, fees: .02, per: { crafts: .14, filled: .4, missing: .3 } },
  pharmacy: { h: [0, 0, 6, 15, 11, 16, 18, 14, 10, 16, 18, 16, 3], take: 12.9, fees: .25, per: { crafts: .37, filled: .8 } },
  post: { h: [0, 0, 3, 5, 5, 8, 10, 6, 5, 9, 9, 7], take: 19, fees: .4, per: { errands: .72 } },
  laundry: { h: [0, 4, 6, 6, 3, 4, 7, 5, 2, 4, 5, 5, 7, 3, 4, 1], take: 5.9, fees: 1, per: { loads: 2 } },
  hardware: { h: [0, 4, 11, 5, 6, 7, 9, 6, 4, 6, 9, 8], take: 74.3, fees: .05, per: { crafts: .19, errands: .08, filled: 3.8, missing: .15 } },
  electronics: { h: [0, 0, 0, 2, 6, 7, 7, 6, 3, 4, 9, 9, 3], take: 260, fees: .02, per: { crafts: .25, missing: .1 } },
  clothes: { h: [0, 0, 0, 2, 2, 6, 5, 5, 4, 5, 6, 10, 1], take: 61.5, fees: .04, per: { crafts: .25, missing: .3 } },
  diner: { h: [0, 0, 0, 0, 0, 4, 24, 21, 12, 12, 6, 13, 22, 18, 33, 8, 7], take: 22.9, fees: 1, per: { covers: 1, plates: 2.75, sent: 1.75, tips: 1.77, fish: .07 } },
  cinema: { h: [0, 0, 0, 0, 0, 0, 0, 0, 31, 7, 7, 42, 1, 65, 26, 6, 13, 1], take: 12.3, fees: 1, per: { corn: .36, seats: .93 } },
  clinic: { h: [0, 0, 12, 14, 9, 13, 15, 4, 7, 12, 15, 2], take: 8, fees: 1, per: { seen: 1, waited: 19, errands: 1 } },
  library: { h: [0, 0, 0, 6, 18, 27, 31, 21, 11, 15, 15, 21, 13, 1], take: .05, fees: 1, per: { lent: 1.55, back: .64, late: .04, errands: 1.2 } },
  gym: { h: [11, 10, 15, 11, 9, 10, 12, 7, 14, 7, 8, 6, 7, 3, 8, 2], take: 22.9, fees: .4, per: { trained: .75, errands: .75 } },
  hair: { h: [0, 0, 0, 3, 6, 5, 6, 5, 4, 5, 5, 6, 2], take: 32, fees: 1, per: { cuts: .95, colours: .22, lovely: .07 } },
  hotel: { h: [0, 2, 3, 1], take: 71, fees: 1, per: { left: 1, breakfasts: .9, made: 1, lifts: 1.3, stairs: 1.2 } },
  pub: { h: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 18, 26, 34, 44, 50, 50, 38, 12], take: 4.6, fees: 1, per: { drinks: 1, pies: .12 } },
  florist: { h: [0, 0, 2, 5, 6, 9, 7, 5, 5, 7, 9, 9, 3], take: 30, fees: .3, per: { bound: .6, sorry: .18, sent: .26 } },
  office: { h: [0, 0, 3, 3, 3, 3, 4, 3, 2, 4, 5, 1], take: 4.2, fees: 1, per: { files: 2.2, closed: 2.6, coffee: 12, letters: 0, errands: 1 } },
};
// things with a fixed hour in a house: [minute, text, kind]
const HOURS = {
  fire: [[420, 'The day shift takes over', 'open'], [598, 'Drill: hoses, ladders, backs straight', 'class'], [750, 'Lunch at the long table', 'meal'], [1120, 'Supper, if they let us', 'meal'], [1140, 'The night shift takes over', 'open']],
  florist: [[440, 'The grower brings flowers', 'delivery'], [640, 'The bicycle goes out', 'round'], [900, 'The bicycle goes out again', 'round']],
  hotel: [[430, 'Eggs in four ways', 'meal'], [560, 'The beds are being made', 'round'], [900, 'The first guests of the day', 'round'], [1428, 'Somebody is always late', 'round']],
  pub: [[885, 'Barrels and flour', 'delivery'], [930, 'The fire is lit, the first pies go in', 'bake'], [976, 'The dock crew after the shift', 'round'], [1020, 'Dominoes. Nobody speaks', 'class'], [1380, 'Last orders', 'close']],
  school: [[480, 'The bell, by hand', 'class'], [535, 'First break', 'round'], [685, 'Lunch', 'meal'], [870, 'The little ones go home', 'round'], [930, 'School is out', 'class']],
  bakery: [[250, 'The first dough', 'bake'], [330, 'Rolls into the oven', 'bake'], [430, 'The round with the bicycle', 'round']], library: [[655, 'Story hour', 'story'], [955, 'Story hour', 'story']], gym: [[600, 'Backs that do not complain', 'class'], [1050, 'After the office', 'class'], [1140, 'Jumping for grown-ups', 'class']],
  office: [[600, 'Morning meeting', 'meeting'], [860, 'Afternoon meeting', 'meeting'], [900, 'Letters to the post office', 'post']], diner: [[600, 'Shopping for the kitchen', 'round'], [990, 'Shopping for the evening', 'round']], furniture: [[600, 'The van goes out with furniture', 'round']] };
// ties that exist: somebody or something really goes this way. [other shop, text]
const TIES = {
  clinic: [['pharmacy', 'Prescriptions are taken there']], pharmacy: [['clinic', 'Prescriptions come from there']], diner: [['grocery', 'The kitchen shops there twice a day']], grocery: [['diner', 'Its cook shops here twice a day']], office: [['post', 'The letters go there every afternoon']], post: [['office', 'Brings its letters every afternoon']] };
export const sofar = {
  // called once, when the page opens: figures, goods and money of the hours before. Goods are made and sold in the same breath, so shelves, till and bank agree
  before() { const T = SOFAR[this.id], [a, b] = this.S.hours, d = this.day, R = this.R; let m = this.core.minute; if (this.today) { /* the show that is on brings its own people */ const s = this.today().find(s => this.core.clock > s.at - 28 && this.core.clock < s.at + s.film.mins); if (s) m = Math.max(0, s.at % 1440 - 28); } if (!T || m <= a + 5) return; const day = this.core.day, f = R.range(.88, 1.12) * (this.draw?.() ?? 1); let n = 0;
    T.h.forEach((c, i) => { const h = 6 + i, part = Math.max(0, Math.min(1, (m - h * 60) / 60)); if (!c || !part) return; const k = Math.round(c * f * part * R.range(.8, 1.2)); d.hours[h] += k; n += k; }); if (!n) return; d.customers += n; const want = n * T.take * R.range(.92, 1.08); let sum = 0, cogs = 0, pieces = 0;
    if (T.fees < 1) { const L = this.slots.filter(s => !s.sh.show && !s.sh.staffonly && this.item(s.item)), aim = want * (1 - T.fees); for (let t = 0; t < 9000 && sum < aim && L.length; t++) { const s = R.pick(L), it = this.item(s.item); if (it.price > aim - sum + 30 && t < 6000) continue; const k = it.price < 6 && R.chance(.4) ? 2 : 1, l = this.lots.make(s.item, s.v, { kind: 'before' }, k); sum += it.price * this.factor(it) * k; cogs += this.costOf(l) * k; pieces += k; this.lots.used(l, k, 'sold before'); } }
    const all = M(sum + want * T.fees); d.sold += pieces; d.cogs += M(cogs || all * .22); for (const k in T.per) d[k] = (d[k] || 0) + Math.round(n * T.per[k] * R.range(.9, 1.1)); if (d.covers) d.covers = d.customers; if (d.seen) d.seen = Math.min(d.customers, d.seen); d.takings = M(d.takings + all); this.till.takings = M(this.till.takings + all); this.till.tickets += Math.round(n * .85); const C = this.trade.town.money; if (C?.move) { C.move('visitors', this.id, all); if (C.book?.[this.id]) C.book[this.id].sales = M(C.book[this.id].sales + all); }
    const past = (HOURS[this.id] || []).filter(q => q[0] + 40 < m); for (const [k, w] of [['stories', 'story'], ['classes', 'class'], ['meetings', 'meeting']]) if (k in d) d[k] += past.filter(q => q[2] == w).length; if (this.id == 'cinema') d.shows += this.today().filter(s => day * 1440 + m > s.at + s.film.mins).length;
    // what the book of the day would say
    const at = (min, text) => ({ clock: day * 1440 + min, text }), G = [at(a, 'Open. The first one had been waiting at the door')], best = d.hours.indexOf(Math.max(...d.hours)); for (const q of past) if (q[0] > a) G.push(at(q[0], q[1])); if (m > a + 150 && d.hours[best] > 2 && best * 60 + 60 < m) G.push(at(best * 60 + 59, `${plural(d.hours[best], 'customer')} in one hour`)); if (m > 760 && a < 700) G.push(at(720, `${plural(d.hours.slice(0, 12).reduce((x, y) => x + y, 0), 'customer')} before noon`)); this.log.unshift(...G.sort((x, y) => x.clock - y.clock)); },
  // the day as a list: [{clock, text, k, done}], in order
  agenda() { const m = this.core.minute, now = this.core.clock, D = this.core.day * 1440, [a, b] = this.S.hours, L = [], put = (clock, text, k, done, o) => { L.push({ clock: Math.round(clock), text, k, done: done ?? clock < now, ...o }); }; if (b - a < 1440) { put(D + a, 'Opens', 'open'); put(D + b, 'Closes', 'close'); } for (const [t, text, k] of HOURS[this.id] || []) put(D + t, text, k);
    const land = new Map(); for (const o of this.orders) { if (o.done || o.state == 'done') continue; const key = o.van || !o.eta ? 'van' : o.eta, e = land.get(key) || { k: 0, items: [], van: key == 'van' }; e.k += o.k; e.items.push({ item: o.item, v: o.v, n: o.n }); land.set(key, e); }
    for (const [t, e] of land) if (e.van) put(D + 1439, `${plural(e.k, 'parcel')} on the way from Magpie Parcels`, 'delivery', false, { items: e.items.slice(0, 6), open: true }); else if (t > D && t < D + 2880) put(t, `Lorry with ${plural(e.k, 'carton')}`, 'delivery', false, { items: e.items.slice(0, 6), late: t < now - 20 });
    for (const o of this.rule.orders || []) { if (this.slots.length) put(D + o.at, 'Writes the order', 'order', m > o.at + 60 || this.lastOrder == this.core.day * 10 + this.rule.orders.indexOf(o)); if (!o.van && o.due) { const t = D + o.due % 1440; if (t < now && !L.some(q => q.k == 'delivery' && q.clock == t)) put(t, 'Lorry unloaded', 'delivery', true); } }
    if (this.pub) { const wd = this.core.day % 7; if (wd == 1) put(D + 1200, 'Quiz. The prize is a ham', 'class'); if (wd == 3) put(D + 1170, 'Open stage', 'film'); if (wd == 4) put(D + 1140, 'Sailors', 'round'); if (wd == 5) put(D + 1170, 'Singing, all of them', 'film'); }
    if (this.today) for (const s of this.today()) put(s.at, s.film.title, 'film', now > s.at + s.film.mins, { on: now >= s.at && now < s.at + s.film.mins }); for (const q of this.bookings || []) put(q.at < 1440 ? D + q.at : q.at, `${q.name}, ${q.what || `table for ${q.n}`}`, 'booking', q.state != 'waits'); return L.sort((x, y) => x.clock - y.clock); },
  // who works when today: [{title, from, to, on}]
  rota() { const m = this.core.minute, D = this.core.day * 1440, G = new Map(); for (const p of this.rule.posts) { const k = `${p.title}:${p.from >> 5}`, e = G.get(k); if (e) { e.n++; continue; } G.set(k, { title: p.title, from: D + p.from, to: D + p.to, on: m >= p.from && m < p.to, n: 1 }); } return [...G.values()].sort((x, y) => x.from - y.from); },
  // somebody from the town paid here: who comes often is a regular
  known(r, n) { const K = this.regulars ||= new Map(), e = K.get(r.k) || { r, n: 0, sum: 0 }; e.n++; e.sum = M(e.sum + n); K.set(r.k, e); },
  ties() { const B = this.trade.town.biz, L = []; for (const [id, text] of TIES[this.id] || []) if (B[id]) L.push({ text: B[id].name, sub: text, sel: { kind: 'shop', id } }); for (const e of [...(this.regulars?.values() || [])].sort((a, b) => b.n - a.n || b.sum - a.sum).slice(0, 6)) L.push({ text: e.r.name, sub: `${e.n == 1 ? 'Was here once' : e.n == 2 ? 'Was here twice' : `Was here ${e.n} times`}, ${Math.round(e.sum)} crowns`, sel: { kind: 'resident', id: e.r.k } }); return L; },
};
