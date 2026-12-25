// PEOPLE FROM OTHER STREETS who shop here, and stand-ins for staff who are ill or do not exist yet
import { CLOCK } from '../../core.js';
// how busy a shop is through the day (hour -> share)
const CURVE = [0, 0, 0, 0, 0, 0, .3, .8, 1, .9, .9, 1.1, 1.3, 1, .8, .9, 1.3, 1.8, 1.7, 1.1, .6, .2, 0, 0], SUM = CURVE.reduce((a, b) => a + b);
export function visitors(T) { const { core, sim, town } = T, P = sim.people, V = { n: 0 };
  V.body = (biz, d, o) => { const p = P.make({ role: 'visitor', x: d.out[0], z: d.out[1], y: biz.y, grid: T.street ? 'town' : biz.grid, hidden: !T.street, key: 5e5 + V.n++, ...o }); if (p) P.A.bare[p.i] = 1; return p; };
  V.one = function* (biz) { const d = biz.door(biz.plan.enter) || biz.plan.doors[0], a = town.roads?.arrive ? yield* town.roads.arrive(biz.id) : null, p = a?.p || V.body(biz, d); if (!p) return; const R = biz.R, [lo, hi] = biz.rule.size, n = lo + Math.floor((hi - lo) * R.next() ** 1.7), r = yield* biz.visit(p, { want: biz.list(n), seat: R.chance(biz.rule.seat || .03) }); for (const q of r.bag) T.lots.used(q.lot, q.n, 'carried out of the street'); if (a && town.roads.depart) yield* town.roads.depart(p, a); else if (!p.gone) P.drop(p); };
  V.stream = function* (biz) { const R = biz.R; for (; ;) { const h = core.minute / 60 | 0, b = biz.S.hours[1], rate = biz.rule.visitors * CURVE[h] / SUM / 60; if (!biz.open || core.minute > b - 14 || rate <= 0) { yield 40; continue; } yield Math.max(1, -Math.log(1 - R.next() * .98) / rate / CLOCK); if (biz.open && core.minute < b - 14) core.run(V.one(biz), 'shopper'); } };
  // somebody for a post that no resident fills
  V.temp = function* (biz, job) { const p = V.body(biz, biz.door('yard1') || biz.plan.doors[0], { role: 'clerk' }); if (!p) return; p.job = job.title; yield* biz.work(p, job); if (!p.gone) P.drop(p); };
  V.rota = function* (biz, job) { for (; ;) { const m = core.minute; if (!(m >= job.from && m < job.to - 30)) yield core.until(job.from); if (town.folk?.staff) { yield 15 / CLOCK; if (biz.staff.some(s => s.title == job.title && Math.abs(s.from - job.from) < 3)) { yield Math.max(1, core.until(job.to)); continue; } } yield* V.temp(biz, job); yield 60; } };
  V.begin = () => { for (const k in town.biz) { const b = town.biz[k], m = core.minute; core.run(V.stream(b), 'customers'); for (const p of b.rule.posts) core.run(V.rota(b, p), 'rota'); for (const o of b.rule.orders) { const due = o.due % 1440, day = o.due > 1440; if (day ? m < due : m >= o.at && m < due) { b.makeOrder(null, due); break; } } } };
  return V; }
