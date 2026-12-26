// TRADE: the ten businesses of Main Street and the goods in them. sim.town.trade. Contract: docs/TOWN.md 2 and 3, notes: docs/parts/trade.md
import { Lots } from './lots.js'; import { Shop } from './shop.js'; import { RULES } from './rules.js'; import { supply } from './supply.js'; import { visitors } from './visitors.js';
import { grocery } from '../../../shared/town/shops/grocery.js'; import * as MAIN from '../../../shared/town/shops/main.js'; import { SHOPS, SHOP } from '../../../shared/townplan.js'; import { diner } from '../../../shared/town/shops/diner.js'; import { Diner } from './diner.js'; import { warmHomes } from '../../../shared/town/homes.js'; import { ADDRESS } from '../../../shared/addressbook.js';
const PLANS = { grocery, ...MAIN, diner }, KIND = { diner: Diner };
export const POSTS = Object.fromEntries(Object.entries(RULES).map(([k, r]) => [k, r.posts]));
export function trade(sim, town) {
  const { core } = sim, T = { sim, town, core, POSTS, lots: new Lots(core), nOrder: 0, biz: town.biz, fresh: new Set(['fruit', 'veg', 'fish', 'flowers', 'dairy', 'deli']), street: false };
  T.make = (item, v, from, n = 1) => T.lots.make(item, v, from, n); T.waiting = {}; T.used = T.use = (lot, n, how) => T.lots.used(lot, n, how); T.holder = f => T.lots.holder(f); T.lot = id => T.lots.by.get(id); T.history = l => T.lots.history(l); T.count = i => T.lots.count(i); T.check = () => T.lots.check(); town.lots = T.lots.by;
  for (const s of SHOPS) if (PLANS[s.id]) town.biz[s.id] = new (KIND[s.id] || Shop)(T, s.id, PLANS[s.id](), RULES[s.id]);
  Object.assign(T, supply(T), visitors(T));
  T.visit = (p, id, o) => town.biz[id].visit(p, o); T.work = (p, id, job) => town.biz[id].work(p, job);
  // a parcel for a shop, brought by the courier
  T.receive = (id, q, p) => { const b = town.biz[id]; if (q.wasFor) { (T.waiting[q.wasFor] ||= []).push(q); b?.say(`Parcel ${q.no} waits to be fetched`); return; } for (const l of q.lines || []) { if (!sim.goods.item(l.id)) continue; const n = l.qty || 1, lot = T.lots.make(l.id, l.v || 0, { kind: 'parcel', parcel: q.no, unit: q.unit || null, hist: q.hist, clock: core.clock }, n); if (b) { b.back.push({ lot, n, k: 1, per: Math.max(1, n), at: b.place(b.coldOf(sim.goods.item(l.id))), res: null }); const o = b.orders.find(o => o.item == l.id && o.van); if (o && (o.got += n) >= o.n) b.orders.splice(b.orders.indexOf(o), 1); } else T.lots.used(lot, n, 'into a shop that is not open yet'); } if (b) town.money?.goods?.(id, (q.lines || []).reduce((a, l) => a + (sim.goods.item(l.id)?.price || 0) * .5 * (l.qty || 1), 0), 'parcel'); b?.say(`Parcel ${q.no}: ${q.text || 'goods'}`); };
  // which shops keep this thing on their shelves
  T.sells = item => Object.values(town.biz).filter(b => b.at.get(item)?.length).map(b => b.id);
  // somebody at home orders by parcel: Magpie packs it, the van brings it
  const at = new Map(ADDRESS.filter(a => a.home || a.biz).map(a => [a.home || a.biz, a])); T.addressOf = id => at.get(id);
  T.order = (home, lines, r) => { const a = at.get(home), H = sim.hub; if (!a || !H?.work?.orderFor || lines.some(l => T.byLand(sim.goods.item(l.item)))) return null; /* what comes by road is not in the hub */ return H.work.orderFor(a, lines); };
  core.add(dt => { for (const k in town.biz) { const b = town.biz[k]; if (b.seen) b.step(dt); } });
  T.start = o => { warmHomes(140); core.run((function* () { while (warmHomes(2.5) > 0) yield .3; })(), 'homes'); /* furnish a few homes while loading, the rest a little at a time */ for (const [id, a] of at) if (a.home) { const h = town.home?.[id]; if (h?.people?.length) a.name = h.people[0].name; } T.street = !!sim.nav.grids.town; for (const k in town.biz) { const b = town.biz[k]; b.stock(); b.standing(); { let v = 0; for (const s of b.slots) for (const q of s.list) v += q.n * b.costOf(q.lot); town.money?.move?.('office', k, Math.min(15000, v * .12)); } /* a shop with dear goods needs a fuller till */ core.run(b.hours(), 'shop hours'); } if (T.street && town.biz.furniture) T.ownVan(town.biz.furniture); T.begin(o); core.run((function* () { for (; ;) { yield town.changed; for (const k in town.biz) town.biz[k].look(); } })(), 'town look'); };
  T.report = () => Object.fromEntries(Object.entries(town.biz).map(([k, b]) => [k, { inside: b.inside.size, staff: b.staff.length, open: b.open, ...b.day, hours: undefined, orders: b.orders.length, back: b.back.length, queue: b.waiting(), bales: b.bales }]));
  T.ui = () => ({ shops: Object.values(town.biz).map(b => ({ id: b.id, ...b.ui() })) });
  return T; }
