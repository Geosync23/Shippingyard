// TRADE: the ten businesses of Main Street and the goods in them. sim.town.trade. Contract: docs/TOWN.md 2 and 3, notes: docs/parts/trade.md
import { Lots } from './lots.js'; import { Shop } from './shop.js'; import { RULES } from './rules.js'; import { supply } from './supply.js'; import { visitors } from './visitors.js';
import { grocery } from '../../../shared/town/shops/grocery.js'; import { SHOPS } from '../../../shared/townplan.js';
const PLANS = { grocery };
export const POSTS = Object.fromEntries(Object.entries(RULES).map(([k, r]) => [k, r.posts]));
export function trade(sim, town) {
  const { core } = sim, T = { sim, town, core, POSTS, lots: new Lots(core), nOrder: 0, biz: town.biz, fresh: new Set(['fruit', 'veg', 'fish', 'flowers', 'dairy', 'deli']), street: false };
  T.make = (item, v, from, n = 1) => T.lots.make(item, v, from, n); T.used = T.use = (lot, n, how) => T.lots.used(lot, n, how); T.holder = f => T.lots.holder(f); T.lot = id => T.lots.by.get(id); T.history = l => T.lots.history(l); T.count = i => T.lots.count(i); T.check = () => T.lots.check(); town.lots = T.lots.by;
  for (const s of SHOPS) if (PLANS[s.id]) town.biz[s.id] = new Shop(T, s.id, PLANS[s.id](), RULES[s.id]);
  Object.assign(T, supply(T), visitors(T));
  T.visit = (p, id, o) => town.biz[id].visit(p, o); T.work = (p, id, job) => town.biz[id].work(p, job);
  core.add(dt => { for (const k in town.biz) { const b = town.biz[k]; if (b.seen) b.step(dt); } });
  T.start = o => { T.street = !!sim.nav.grids.town; for (const k in town.biz) { const b = town.biz[k]; b.stock(); core.run(b.hours(), 'shop hours'); } T.begin(o); core.run((function* () { for (; ;) { yield town.changed; for (const k in town.biz) town.biz[k].look(); } })(), 'town look'); };
  T.report = () => Object.fromEntries(Object.entries(town.biz).map(([k, b]) => [k, { inside: b.inside.size, staff: b.staff.length, open: b.open, ...b.day, hours: undefined, orders: b.orders.length, back: b.back.length, queue: b.waiting(), bales: b.bales }]));
  T.ui = () => ({ shops: Object.values(town.biz).map(b => ({ id: b.id, ...b.ui() })) });
  return T; }
