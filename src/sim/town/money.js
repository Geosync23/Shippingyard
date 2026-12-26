// MONEY THAT GOES ROUND. Every crown is somewhere: in a purse, a tin at home, a till, or outside (port, hub, employers, suppliers, landlord, town office). move() is the only way from one to another; check() must be 0.
// The week: wages at the end of every shift, pocket money on Saturday, rent on Monday, pension on Thursday at the post office, the power bill comes on Wednesday and waits on the fridge.
import { hash01 } from '../rng.js'; import { SHOPS } from '../../shared/townplan.js';
const c2 = n => Math.round(n * 100) / 100;
export const OUTSIDE = ['visitors', 'employers', 'port', 'hub', 'suppliers', 'landlord', 'townhall'];
export class Money {
  constructor(sim, town) { this.sim = sim; this.town = town; this.core = sim.core; this.cash = {}; this.book = {}; this.out = Object.fromEntries(OUTSIDE.map(k => [k, 0])); this.total = null; this.n = { rent: 0, wages: 0, pensions: 0, bills: 0, late: 0, lent: 0 }; for (const s of SHOPS) { this.cash[s.id] = s.staff * 420; this.book[s.id] = this.page(); } }
  page() { return { sales: 0, goods: 0, wages: 0, rent: 0 }; }
  start() { this.total = this.sum(); this.core.run(this.week(), 'money, week'); }
  sum() { let s = 0; for (const k in this.cash) s += this.cash[k]; for (const k in this.out) s += this.out[k]; for (const r of this.town.folk?.list || []) s += r.purse + (r.tin || 0); return s; }
  check() { return c2(this.sum() - (this.total ?? this.sum())); }
  // who: a resident, the id of a shop, or a name from OUTSIDE
  get(a) { return typeof a == 'object' ? a.purse : a in this.cash ? this.cash[a] : this.out[a]; }
  put(a, n) { if (typeof a == 'object') a.purse = c2(a.purse + n); else if (a in this.cash) this.cash[a] = c2(this.cash[a] + n); else this.out[a] = c2(this.out[a] + n); }
  move(a, b, n) { n = c2(n); if (!(n > 0)) return 0; if (typeof a == 'object') n = Math.min(n, Math.max(0, a.purse)); this.put(a, -n); this.put(b, n); return n; }
  // ---- shops
  sale(biz, n, p, r) { r ||= p && this.town.folk?.of(p.i); if (r) this.town.biz?.[biz]?.known?.(r, n); if (r) r.paidNow = (r.paidNow || 0) + n; if (r && r.purse < n) { this.move(r, biz, r.purse); this.owe(r, n - r.purse, biz); this.book[biz].sales += n; return n; } this.move(r || 'visitors', biz, n); this.book[biz].sales = c2(this.book[biz].sales + n); return n; }
  // a few coins short at the till: the shop writes it down, it is paid at the next visit
  owe(r, n, biz) { n = c2(n); if (n > 0) (r.debts ||= []).push({ to: biz, n, clock: this.core.clock }); }
  goods(biz, n) { this.move(biz, 'suppliers', n); this.book[biz].goods = c2(this.book[biz].goods + n); }
  mail(r, n) { r.paidNow = (r.paidNow || 0) + n; return this.move(r, 'suppliers', n); }
  of(biz) { return { cash: this.cash[biz], week: this.book[biz] }; }
  // ---- people. Wages come from whoever they work for; somebody may put a part of it into the tin for a wish
  wage(r) { const b = r.job.biz, from = b in this.cash ? b : b == 'port' || b == 'hub' ? b : 'employers', n = this.move(from, r, r.wage); this.n.wages = c2(this.n.wages + n); if (this.book[b]) this.book[b].wages = c2(this.book[b].wages + n); this.settle(r); this.save(r); return n; }
  settle(r) { if (!r.debts?.length) return; for (const d of [...r.debts]) if (r.purse > d.n + 5 && (typeof d.to != 'number' || this.core.clock - d.clock > 900)) { const o = typeof d.to == 'number' ? this.town.folk.list[d.to] : d.to; this.move(r, o, d.n); r.debts.splice(r.debts.indexOf(d), 1); if (typeof o == 'object') this.core.emit('town.paid', { r, o, n: d.n }); } }
  save(r) { const it = r.wanted; if (!it || r.child) return; const goal = it.price * 1.05, free = r.purse - this.keep(r); if (free <= 0 || (r.tin || 0) >= goal) return; const n = c2(Math.min(free * .5, goal - (r.tin || 0))); r.purse = c2(r.purse - n); r.tin = c2((r.tin || 0) + n); }
  untin(r, n = r.tin || 0) { n = Math.min(n, r.tin || 0); r.tin = c2((r.tin || 0) - n); r.purse = c2(r.purse + n); return n; }
  // what one should have left for food and rent until the next money comes
  keep(r) { return 45 + this.share(r.H) * .5; }
  short(r) { return r.child ? r.purse < 1 : r.purse + (r.tin || 0) * .3 < 38; }
  rent(H) { return H.rent ||= Math.round((H.plan.b[0] == 'c' ? 260 : H.plan.b == 's5' ? 190 : 120) + 34 * (H.people.length - 1) + 24 * hash01(H.plan.i, 88)); }
  share(H) { return this.rent(H) / Math.max(1, H.people.filter(r => !r.child).length); }
  // moves among people who live together: whoever has more gives
  pool(H, r, want) { for (const o of H.people) if (o != r && !o.child && r.purse < want && o.purse > 40) this.move(o, r, Math.min(want - r.purse, o.purse * .5)); }
  *week() { const { core } = this, F = this.town.folk; for (; ;) { yield core.until(395); const wd = core.day % 7; if (wd == 0) { for (const id in this.town.home) this.payRent(this.town.home[id]); for (const s of SHOPS) { const n = 60 + s.staff * 22; this.move(s.id, 'landlord', n); const over = this.cash[s.id] - s.staff * 1200; if (over > 0) this.move(s.id, 'townhall', over * .6); /* tax, and what the owner takes home elsewhere */ this.book[s.id] = this.page(); this.book[s.id].rent = n; } } if (wd == 2) for (const id in this.town.home) { const H = this.town.home[id]; if (H.people.length) { H.bills = c2((H.bills || 0) + 11 + H.people.length * 5.5); H.billSince ||= core.clock; } }
      if (wd == 3) for (const r of F.list) if (r.old) { r.pension = c2((r.pension || 0) + r.wage * 7); } if (wd == 5) for (const r of F.list) if (r.child) { const g = r.H.people.filter(o => !o.child).sort((a, b) => b.purse - a.purse)[0]; if (g && this.move(g, r, r.age < 8 ? 2 : r.age < 13 ? 4 : 8)) F.days.log(r, `Got pocket money from ${g.first}`); } yield 60; } }
  payRent(H) { const G = H.people.filter(r => !r.child); if (!G.length) return; let due = this.rent(H) + (H.rentDue || 0); const all = due; for (const r of G.sort((a, b) => b.purse - a.purse)) due = c2(due - this.move(r, 'landlord', Math.min(due, G.length > 1 && r == G[0] ? all * .6 : all))); for (const r of G) if (due > 0) due = c2(due - this.move(r, 'landlord', due)); for (const r of G) if (due > 0 && r.tin) { this.untin(r); due = c2(due - this.move(r, 'landlord', due)); if (due <= 0) this.town.folk.days.log(r, 'Broke the tin open for the rent'); } H.rentDue = due; this.n.rent = c2(this.n.rent + all - due); if (due > 0) { this.n.late++; for (const r of G) this.town.folk.days.log(r, `Still owes ${Math.round(due)} crowns of the rent`); } }
  pension(r) { const n = this.move('townhall', r, r.pension || 0); r.pension = 0; this.n.pensions = c2(this.n.pensions + n); this.save(r); return n; }
  payBill(r) { const H = r.H, n = this.move(r, 'townhall', H.bills || 0); H.bills = c2((H.bills || 0) - n); if (H.bills <= 0) { H.bills = 0; H.billSince = 0; } this.n.bills = c2(this.n.bills + n); return n; }
  lend(o, r, n) { n = this.move(o, r, n); if (n) { (r.debts ||= []).push({ to: o.k, n, clock: this.core.clock }); this.n.lent++; } return n; }
  report() { const L = this.town.folk?.list || [], P = L.filter(r => !r.child).map(r => r.purse).sort((a, b) => a - b); return { off: this.check(), purse: [P[P.length * .1 | 0], P[P.length >> 1], P[P.length * .9 | 0]].map(Math.round), short: L.filter(r => !r.child && this.short(r)).length, cash: Object.fromEntries(Object.entries(this.cash).map(([k, v]) => [k, Math.round(v)])), ...this.n }; }
}
export const money = (sim, town) => new Money(sim, town);
