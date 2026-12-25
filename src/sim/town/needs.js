// WHAT RESIDENTS NEED and what a home holds: six needs that fall by the clock, cupboards with portions, dishes made of what is there, the shopping list, wishes, housework.
// Nothing is made up: a portion eaten comes out of a real pack, an empty pack goes into the bin, a full bin has to be carried down.
import { hash, hash01, clamp } from '../rng.js';
// need per clock minute, awake. Sleep and doing things fill them again (gain)
const FALL = { food: .0021, rest: .00078, wash: .0006, fun: .0016, company: .0013 }, ASLEEP = { food: .0007, rest: 0, wash: .0004, fun: 0, company: 0 };
export const NEEDS = ['food', 'rest', 'wash', 'fun', 'company', 'order'];
// how much of it one person uses in a day, in portions (portions in a pack, and where it is kept, come from the catalogue: item.eat, item.uses, item.keep). Not named here: .3
export const RATE = { coffee: 1.2, groundtin: 1.2, teatin: 1.2, teabags: 1.2, instantcoffee: 1.2, milk: .8, cowmilk: .9, butter: .8, cereal: .5, oats: .5, muesli: .5, cornflakes: .5, loaf: 1.6, sourdough: 1.6, rye: 1.4, eggs: .7, pasta: .3, penne: .3, ricebag: .4, rice: .4, potatoes: .5, onion: .3, salt: .8, sugar: .8, oliveoil: .5, sunoil: .5, soup: .2, beans: .2, choppedtoms: .3, wedge: .5, gouda: .5, apple: .4, bananas: .5, yoghurt: .3, spices: .4, carrots: .3,
  toiletroll: .9, soapbar: .8, showergel: .8, toothpaste: 1.7, dishsoap: .5, sponges: .4, detergent: .16, floorsoap: .07, spray: .07, shampoo: .5, binbags: .2, kitchenroll: .5, dogfood: 1.5, catfood: 1, fishfood: 1, wine: .2, tulips: .1, mixedbunch: .1 };
// dishes: [words, when, minutes at the cooker, how filling, what goes in (a|b = either), nice to have]. b breakfast, l lunch, d dinner, s snack. hot = needs the cooker
export const DISHES = [['Porridge oats with milk', 'b', 5, 0.5, ['oats|cereal', 'milk|cowmilk'], ['honey|bananas|blueberries|raisins']],
  ['Muesli with yoghurt', 'b', 3, 0.5, ['muesli|cornflakes|cereal', 'yoghurt|milk|cowmilk'], ['strawberries|raspberries|apple|bananas']], ['Cornflakes', 'b', 2, 0.42, ['cornflakes|cereal|muesli', 'milk|cowmilk'], ['sugar']],
  ['Toast, butter and jam', 'b', 5, 0.5, ['loaf|sourdough|plait|baguette|crispbread', 'butter', 'jam|honey|marmalade|peanutbutter|chocspread'], ['orangejuice']],
  ['Bread and cheese', 'bl', 5, 0.52, ['rye|sourdough|loaf|baguette|crispbread', 'wedge|gouda|brie|goatcheese|creamcheese|cheese'], ['pickles|gherkins', 'cherrytoms|cucumber', 'butter']],
  ['Bread and ham', 'bl', 5, 0.52, ['loaf|rye|sourdough|ryeroll|baguette', 'ham|salami|pate'], ['mustard|pickles|gherkins', 'butter']], ['Eggs on toast', 'bl', 9, 0.6, ['eggs', 'loaf|sourdough|rye|baguette'], ['butter', 'bacon']],
  ['Fruit and nothing else', 'b', 3, 0.3, ['bananas|apple|oranges|orange|pear|apples|kiwi'], []], ['Pancakes', 'bd', 22, 0.7, ['flour', 'milk|cowmilk', 'eggs'], ['syrupmaple|jam|honey', 'blueberries|lemon']],
  ['Tomato soup', 'ld', 11, 0.55, ['soup'], ['loaf|crackers|sourdough|baguette', 'butter|creampot']], ['Soup from the counter', 'l', 7, 0.5, ['soupcup'], ['loaf|baguette|bun']],
  ['Beans on toast', 'ld', 10, 0.6, ['beans', 'loaf|sourdough|crackers|crispbread'], ['hotsauce', 'butter']],
  ['Spaghetti with tomatoes and basil', 'd', 24, 0.85, ['pasta|penne', 'choppedtoms|passata|tomato'], ['onion', 'garlic', 'basil', 'oliveoil', 'wedge|mozzarella']],
  ['Spaghetti with tuna and olives', 'd', 20, 0.85, ['pasta|penne', 'tuna|sardines'], ['olives', 'oliveoil', 'garlic']], ['Pasta with pesto', 'd', 15, 0.75, ['pasta|penne|ravioli', 'pesto'], ['wedge', 'cherrytoms']],
  ['Pasta with mushrooms and cream', 'd', 24, 0.85, ['pasta|penne', 'mushrooms', 'creampot'], ['onion', 'wedge']], ['Ravioli in butter', 'd', 11, 0.7, ['ravioli', 'butter'], ['wedge', 'basil']],
  ['Rice with prawns', 'd', 24, 0.85, ['rice|ricebag', 'prawns|shrimps'], ['garlic', 'peas', 'soysauce|hotsauce']],
  ['Vegetable curry with rice', 'd', 36, 0.95, ['rice|ricebag', 'curry', 'coconutmilk'], ['carrots|cauliflower|broccoli', 'onion', 'chickpeas']],
  ['Chicken with rice', 'd', 34, 0.95, ['chicken', 'rice|ricebag|couscous'], ['pepperveg|courgette', 'onion', 'spices']],
  ['Mackerel and potatoes', 'd', 32, 0.95, ['potatoes', 'mackerel|seabass|herring'], ['lemon', 'butter', 'greensalad|lettuce']],
  ['Salmon with broccoli', 'd', 28, 0.95, ['salmon', 'broccoli|spinach|courgette'], ['lemon', 'potatoes', 'butter']], ['A pot of mussels', 'd', 26, 0.85, ['mussels', 'onion'], ['wine', 'baguette', 'garlic']],
  ['Lentil stew', 'd', 40, 0.9, ['lemon|onion', 'lentils', 'carrots|potatoes'], ['stock', 'sausagepack', 'garlic']],
  ['Bean chilli', 'd', 34, 0.95, ['kidneybeans', 'choppedtoms|passata', 'onion'], ['mince', 'chilli', 'sweetcorntin', 'ricebag|rice']],
  ['Sausages and mash', 'd', 30, 0.95, ['sausagepack|frankfurters', 'potatoes'], ['onion', 'mustard', 'milk|cowmilk', 'peas']], ['Meatballs with potatoes', 'd', 38, 0.95, ['mince', 'potatoes'], ['onion', 'eggs', 'creampot']],
  ['Omelette', 'ld', 12, 0.65, ['eggs', 'butter|oliveoil|sunoil'], ['mushrooms|spinach|onion', 'wedge|feta']], ['Steak with a salad', 'd', 18, 0.9, ['steak', 'lettuce|greensalad'], ['tomato', 'oliveoil', 'chips']],
  ['Fish fingers and chips', 'd', 20, 0.8, ['fishfingers', 'chips|potatoes'], ['peas', 'ketchup']], ['Pizza from the freezer', 'd', 16, 0.8, ['pizza'], ['chilli', 'greensalad']], ['Fish pie', 'd', 34, 0.9, ['fishpie'], ['peas']],
  ['Lasagne out of its box', 'd', 30, 0.85, ['lasagne'], ['greensalad']], ['Greek salad', 'l', 10, 0.55, ['cucumber', 'tomato|cherrytoms', 'feta'], ['olives', 'oliveoil', 'onion']],
  ['Salad with mozzarella', 'l', 9, 0.52, ['mozzarella', 'tomato|cherrytoms'], ['basil', 'oliveoil', 'baguette']], ['Hummus and flatbread', 'l', 5, 0.52, ['hummus', 'flatbread|baguette|crackers'], ['carrots', 'olives|olivesalad']],
  ['A sandwich from the shop', 'l', 2, 0.5, ['sandwich|wrap|sushi'], []], ['Rice and beans', 'd', 24, 0.8, ['rice|ricebag', 'beans|kidneybeans|chickpeas'], ['hotsauce', 'onion', 'salt']],
  ['Spaghetti with butter and cheese', 'd', 16, 0.7, ['pasta|penne', 'cheese|wedge|butter'], ['salt']], ['Sardines and crackers', 'ld', 5, 0.5, ['sardines|mackereltin|tuna', 'crackers|crispbread|rye|loaf'], ['pickles|lemon']],
  ['Cup noodles, standing up', 'ld', 5, 0.5, ['noodles'], []], ['A bowl of cereal, for once at night', 'ld', 3, 0.42, ['cereal|cornflakes|muesli', 'milk|cowmilk'], []],
  ['Crackers and jam', 'bl', 3, 0.32, ['crackers|crispbread', 'jam|honey|butter|marmalade'], []]];
const SNACKS = ['apple', 'bananas', 'pear', 'oranges', 'biscuits', 'yoghurt', 'chocolate', 'crackers', 'grapes', 'crisps', 'cookies', 'croissant', 'cinnamon', 'muffin', 'nutbar', 'icecream', 'icelollies', 'pralines', 'apples', 'strawberries', 'peanuts', 'applecake', 'choccake', 'cheesestick', 'fruityoghurt', 'raisins'], CLEAN = { dishsoap: 1, sponges: 1, detergent: 1, floorsoap: 1, toiletroll: 1, soapbar: 1, shampoo: 1, toothpaste: 1, showergel: 1, binbags: 1, kitchenroll: 1, spray: 1 };
const list = (a, and = 'and') => a.length < 2 ? a[0] || '' : a.slice(0, -1).join(', ') + ` ${and} ` + a[a.length - 1];
export class Needs {
  constructor(F) { this.F = F; this.core = F.core; this.town = F.town; this.meals = 0; this.packs = 0; this.cooked = {}; this.lotN = 0; this.U = new Map(); }
  get goods() { return this.F.sim.goods; }
  item(id) { return this.goods?.item(id) || null; }
  // [place, portions in a pack, portions a day for one person], or null for things that do not run out
  use(id) { let u = this.U.get(id); if (u === undefined) { const it = this.item(id); u = it?.eat ? [it.eat.keep, it.eat.n, RATE[id] ?? .3] : it?.uses ? [it.keep || 'shelf', it.uses, RATE[id] ?? .3] : null; this.U.set(id, u); } return u; }
  start() { const S = this.core.seed, core = this.core; for (const r of this.F.list) { const q = k => hash01(r.key, k, 77); r.v = { food: .45 + .5 * q(1), rest: .6 + .4 * q(2), wash: .5 + .5 * q(3), fun: .4 + .5 * q(4), company: .4 + .5 * q(5) }; r.vt = core.clock; }
    for (const id in this.town.home) { const H = this.town.home[id]; if (!H.people.length) continue; H.dirt = { dishes: Math.floor(4 * hash01(S, H.plan.i, 61)), laundry: .7 * hash01(S, H.plan.i, 62), dust: .6 * hash01(S, H.plan.i, 63), bin: Math.floor(6 * hash01(S, H.plan.i, 64)) }; H.dt = core.clock; H.tastes = this.tastes(H); H.wish = null; this.furnish(H); }
    this.town.trade?.holder?.(cb => { for (const id in this.town.home) this.each(this.town.home[id], cb); }); }
  // everything a home holds, for the count of all goods
  each(H, cb) { for (const s in H.store) for (const q of H.store[s]) cb(q.lot, q.n); for (const q of H.placed) cb(q.lot, q.n ?? 1); for (const r of H.people) for (const q of r.bag || []) cb(q.lot, q.n); }
  // ---- needs
  settle(r) { const c = this.core.clock, d = c - r.vt, F = r.asleep ? ASLEEP : FALL, v = r.v; if (d <= 0) return v; r.vt = c; for (const k in FALL) v[k] = Math.max(0, v[k] - F[k] * d * (k == 'company' ? .5 + r.warm : k == 'rest' && r.old ? 1.15 : 1)); if (r.asleep) v.rest = Math.min(1, v.rest + d / r.sleepFor * .95); return v; }
  now(r) { const v = this.settle(r), o = {}; for (const k in FALL) o[k] = clamp(v[k]); o.order = this.order(r.H); return o; }
  gain(r, k, n) { this.settle(r); r.v[k] = clamp(r.v[k] + n); }
  // how tidy the home is: dishes, washing, dust and the bin
  order(H) { const D = this.dirt(H); return clamp(1 - .045 * D.dishes - .3 * Math.min(1, D.laundry) - .25 * Math.min(1, D.dust) - .025 * D.bin); }
  dirt(H) { const D = H.dirt, c = this.core.clock, d = c - H.dt; if (d > 0) { H.dt = c; D.laundry += d / 1440 * .16 * H.people.length; D.dust += d / 1440 * (.1 + .04 * H.people.length); } return D; }
  mood(r, N = this.now(r)) { if (r.asleep) return 'Asleep'; let low = 'food'; for (const k of NEEDS) if (N[k] < N[low]) low = k; const a = (N.food + N.rest + N.wash * .6 + N.fun + N.company + N.order * .5) / 5.1; if (N[low] < .18) return { food: 'Very hungry', rest: 'Dead tired', wash: 'In need of a shower', fun: 'Bored', company: 'Lonely', order: 'Cross about the mess' }[low]; return a > .78 ? 'Cheerful' : a > .62 ? 'Content' : a > .48 ? 'All right' : 'Out of sorts'; }
  // ---- lots and cupboards
  lot(l) { return typeof l == 'object' ? l : this.town.trade?.lot?.(l) || null; }
  make(item, v, from, n) { return this.town.trade?.make ? this.town.trade.make(item, v, from, n) : { id: -(++this.lotN), item, v, from }; }
  used(lot, n, how) { this.town.trade?.used?.(lot, n, how); }
  // puts goods where they belong; returns 'store' or 'placed'
  add(H, lot, n) { const L = this.lot(lot), u = this.use(L.item); if (u) { const S = H.store[u[0]] ||= [], q = S.find(e => e.lot === lot); if (q) q.n += n; else S.push({ lot, n, item: L.item, left: u[1] }); return 'store'; } for (let i = 0; i < n; i++) H.placed.push({ lot, n: 1, item: L.item, v: L.v, thing: null, spot: null, clock: this.core.clock }); H.fresh = this.core.clock; return 'placed'; }
  stacks(H, id) { const u = this.use(id); return u ? (H.store[u[0]] || []).filter(q => q.item == id) : []; }
  have(H, id) { const u = this.use(id); if (!u) return 0; let s = 0; for (const q of H.store[u[0]] || []) if (q.item == id) s += (q.n - 1) * u[1] + q.left; return s; }
  // takes portions out; -> how many there really were
  eat(H, id, k, how = 'eaten') { const u = this.use(id); if (!u) return 0; const S = H.store[u[0]] || []; let got = 0; while (k > 1e-6) { const i = S.findIndex(q => q.item == id); if (i < 0) break; const q = S[i], t = Math.min(k, q.left); q.left -= t; k -= t; got += t; if (q.left < 1e-6) { q.n--; q.left = u[1]; this.used(q.lot, 1, how); this.packs++; H.dirt.bin++; H.last = { item: id, clock: this.core.clock }; if (q.n <= 0) S.splice(i, 1); } } return got; }
  pickOf(H, alt, k) { for (const id of alt.split('|')) if (this.have(H, id) >= k) return id; return null; }
  owns(H, id) { return H.placed.find(q => q.item == id) || null; }
  // a dish that can be made now for k people at that time of day ('b', 'l', 'd'); not the same as last time
  dish(H, when, k, r) { let best = null, bs = -1; DISHES.forEach((D, n) => { if (!D[1].includes(when)) return; const need = []; for (const a of D[4]) { const id = this.pickOf(H, a, k); if (!id) return; need.push(id); } const nice = D[5].map(a => this.pickOf(H, a, k)).filter(Boolean); const s = D[3] + .12 * nice.length - (H.ate?.includes(n) ? .5 : 0) + .5 * hash01(this.core.day, H.plan.i, n) - (k == 1 ? D[2] * .008 : 0); if (s > bs) { bs = s; best = { n, name: D[0], min: D[2], fill: Math.min(1, D[3] + .06 * nice.length), items: [...need, ...nice] }; } }); return best; }
  snack(H) { return SNACKS.find((id, i) => this.have(H, id) >= 1 && hash01(this.core.day, H.plan.i, i) < .7) || SNACKS.find(id => this.have(H, id) >= 1) || null; }
  drink(H) { return this.pickOf(H, hash01(H.plan.i, 9) < .6 ? 'coffee|groundtin|instantcoffee|teabags|teatin' : 'teabags|teatin|coffee|groundtin|instantcoffee', 1); }
  // ---- what this household always wants to have in
  tastes(H) { const S = this.core.seed, i = H.plan.i, kids = H.people.some(r => r.child), like = k => H.people.some(r => r.likes.some(l => l.k == k)), T = []; let q = 0; const R = () => hash01(S, i, ++q, 83), one = (...a) => T.push(a[Math.floor(R() * a.length)]), may = (p, ...a) => { const h = R(), g = R(); if (h < p) T.push(a[Math.floor(g * a.length)]); };
    one('coffee', 'groundtin', 'teabags', 'teatin', 'instantcoffee'); one('milk', 'cowmilk', 'cowmilk'); one('butter'); one('jam', 'honey', 'marmalade', 'peanutbutter'); one('oats', 'muesli', 'cornflakes', 'cereal'); one('loaf', 'sourdough', 'rye'); one('eggs'); one('pasta', 'penne'); one('choppedtoms', 'passata', 'tomato'); one('wedge', 'gouda', 'brie', 'goatcheese'); one('potatoes', 'ricebag'); one('onion'); one('apple', 'bananas', 'oranges', 'pear'); one('oliveoil', 'sunoil'); one('salt');
    one('soapbar', 'showergel'); one('toiletroll'); one('toothpaste'); one('dishsoap'); one('detergent'); may(.6, 'shampoo'); may(.5, 'sponges'); may(.3, 'floorsoap', 'spray'); may(.3, 'binbags', 'kitchenroll');
    may(.5, 'ham', 'salami'); may(.6, 'soup', 'beans'); may(.5, 'tuna', 'sardines', 'mackereltin'); may(.55, 'chicken', 'mince', 'sausagepack'); may(.5, 'mackerel', 'salmon', 'seabass', 'herring', 'prawns', 'mussels'); may(.4, 'tofu', 'lentils', 'chickpeas', 'kidneybeans'); may(.5, 'mushrooms', 'spinach', 'courgette', 'broccoli'); may(.5, 'carrots', 'cauliflower', 'cabbage'); may(.5, 'lettuce', 'greensalad', 'cucumber'); may(.4, 'garlic'); may(.35, 'pesto', 'ravioli'); may(.35, 'curry'); if (T.includes('curry')) T.push('coconutmilk', 'ricebag');
    may(.45, 'pizza', 'fishfingers', 'lasagne', 'fishpie'); if (T.includes('fishfingers')) T.push('chips'); may(.5, 'yoghurt', 'fruityoghurt'); may(.6, 'biscuits', 'chocolate', 'cookies', 'crisps'); may(.35, 'icecream', 'icelollies'); may(.3, 'grapes', 'strawberries', 'peachtin'); may(.35, 'crackers', 'crispbread', 'flatbread'); may(.3, 'hummus', 'olives', 'feta', 'pickles'); may(.25, 'hotsauce', 'mustard', 'ketchup'); may(kids ? .1 : .4, 'wine', 'sixpack'); may(.4, 'orangejuice', 'water', 'cola'); if (kids) T.push('cornflakes', 'fishfingers', 'chips', 'cocoa'); if (like('bake')) T.push('flour', 'sugar', 'yeast'); if (like('cook')) T.push('garlic', 'lemon', 'creampot', 'spices', 'flour'); if (like('coffee')) T.push('coffee'); may(like('plants') || like('nice') ? .8 : .15, 'tulips', 'mixedbunch', 'roses'); return [...new Set(T)].filter(id => this.item(id) && this.use(id)); }
  // what is missing: [{item, n, why, k}], most urgent first
  shopping(H) { const out = [], P = H.people.length; for (const id of H.tastes) { const u = this.use(id), day = u[2] * P, h = this.have(H, id); if (h >= day * 1.5 && h >= 1) continue; const n = Math.max(1, Math.min(8, Math.ceil((day * 5 - h) / u[1]))), nm = this.goods.item(id).name; out.push({ item: id, n, k: (h < 1 ? 2 : 1) * (CLEAN[id] ? .8 : 1), why: h < 1 ? `No ${this.word(id)} left` : `Little ${this.word(id)} left` }); } return out.sort((a, b) => b.k - a.k); }
  word(id) { const n = this.item(id)?.name || id; return n.split(',')[0].replace(/^Nine Bells |^Kettle's On |^Skar |^Tide mill |^Cane |^Clover |^Very loud |^Captain's /, '').toLowerCase(); }
  pull(H) { if (H.ls && this.core.clock - H.ls.clock < 20) return H.ls.k; let k = 0; const L = this.shopping(H); for (const e of L) k += e.k; H.ls = { clock: this.core.clock, k: L.length ? k / H.tastes.length : 0, n: L.length }; return H.ls.k; }
  words(H) { return H.tastes ? this.shopping(H).slice(0, 12).map(e => ({ item: e.item, n: e.n, text: `${this.item(e.item).name}${e.n > 1 ? ' x' + e.n : ''}`, why: e.why })) : []; }
  // a thing somebody would like to have: from what they like, or what the home still lacks
  wish(r) { const H = r.H, W = r.likes.flatMap(l => l.wish).concat(r.child ? [] : ['teapot', 'mug', 'cushion', 'blanket', 'picture3', 'doormat', 'wallclock', 'storagejars', 'candle', 'towels', 'rug', 'floorlamp', 'sidetable']).filter(id => this.item(id) && !this.owns(H, id)); if (!W.length) return null; const id = W[hash(r.key, this.core.day, H.placed.length) % W.length], it = this.item(id); return it.price * 1.6 < r.purse ? it : null; }
  // the first day: cupboards half full, things people have had for years
  furnish(H) { const S = this.core.seed, i = H.plan.i, old = { kind: 'before' }; for (const id of H.tastes) { const u = this.use(id), q = hash01(S, i, hash(id.length, id.charCodeAt(1), id.charCodeAt(2)), 3), want = Math.max(1, Math.ceil(u[2] * H.people.length * (1 + 5 * q) / u[1])); if (q < .13) continue; const it = this.item(id), v = hash(i, id.length) % (it.v?.length || 1); this.add(H, this.make(id, v, old, want), want); const st = this.stacks(H, id)[0]; st.left = Math.max(1, Math.round(u[1] * (.25 + .75 * hash01(i, q * 1e6)))); }
    const own = ['mug', 'plates', 'saucepan', 'bowls', 'glasses', 'towels', 'sheets', hash01(i, 4) < .5 ? 'kettle' : 'elkettle']; for (const r of H.people) own.push(...r.likes.flatMap(l => l.own)); if (hash01(i, 5) < .45) own.push('radio'); if (hash01(i, 6) < .5) own.push('tv'); if (hash01(i, 7) < .35) own.push('picture' + (1 + i % 7)); if (hash01(i, 8) < .5) own.push('photoframe');
    for (const id of new Set(own)) { const it = this.item(id); if (!it) continue; this.add(H, this.make(id, hash(i, id.charCodeAt(0), id.length) % (it.v?.length || 1), old, 1), 1); } for (const r of H.people) r.own = r.likes.flatMap(l => l.own); }
  report() { let empty = 0, things = 0; for (const id in this.town.home) { const H = this.town.home[id]; if (!H.tastes) continue; things += H.placed.length; if (!this.dish(H, 'd', 1) && !this.dish(H, 'l', 1)) empty++; } return { meals: this.meals, packs: this.packs, things, emptyFridge: empty }; }
}
export { list as inWords };
