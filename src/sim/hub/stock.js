// THE STOCK FOR THE TOWN: what the shops and homes of Main Street need lies in the racks, one pallet of each kind, and is ordered across the sea before it runs out.
// need: cartons used a day (learned). A container that is made for the hub asks wants() what to carry; it stays in `coming` until it is opened. Nothing is ever made at the picking place.
export class Stock {
  constructor(H) { this.H = H; this.core = H.core; this.use = new Map(); this.coming = new Set(); this.short = {}; this.kinds = null; }
  // everything the shops of the town sell and that comes by sea; big things and fresh ones come by land
  list() { const T = this.H.sim.town?.trade; if (!T) return []; return this.kinds ||= this.H.sim.goods.items.filter(i => !i.odd && !i.local && !T.byLand(i) && T.keeps(i.id)); }
  units() { const m = new Map(); for (const r of this.H.racks) for (const c of r) for (const g of c) if (g?.alive && g.item) m.set(g.item.id, (m.get(g.item.id) || 0) + g.units); for (const g of this.H.gear) if (g.alive && g.kind == 'pallet' && g.item && (g.role == 'fill' || g.role == 'ready' || g.role == 'wrap' || g.role == 'fork')) m.set(g.item.id, (m.get(g.item.id) || 0) + g.units + g.in.length * g.per); for (const u of this.coming) for (const l of u.cargo.lines) m.set(l.id, (m.get(l.id) || 0) + l.units); return m; }
  used(id, cartons) { this.use.set(id, (this.use.get(id) || 0) + cartons); }
  // once a day: yesterday counts a third
  learn() { for (const [k, v] of this.use) { const d = this.day ||= new Map(); d.set(k, (d.get(k) ?? v) * .67 + v * .33); this.use.set(k, 0); } }
  daily(id) { return Math.max(this.day?.get(id) || 0, this.use.get(id) || 0, .4); }
  // what the next container should bring: [{id, cartons}], the most urgent first. [] when all is well
  wants(max = 150) { const G = this.H.sim.goods, L = this.list(), more = [...new Set(this.H.work.waitFor.flatMap(o => o.want.map(q => q.item)))].map(id => G.item(id)).filter(it => it && !L.includes(it)); if (!L.length) return []; const m = this.units(), W = []; for (const it of more) if (!(m.get(it.id) > 2)) W.push({ id: it.id, days: -9, cartons: 4 }); /* somebody at home waits for it */ for (const it of L) { const per = it.pack.units, have = (m.get(it.id) || 0) / per, d = this.daily(it.id), days = have / d; if (have < 3 || days < 5) W.push({ id: it.id, days: days - (this.short[it.id] || 0), cartons: Math.max(4, Math.min(18, Math.ceil(d * 10))) }); } if (W.length < 5) return []; W.sort((a, b) => a.days - b.days); const R = []; let n = 0; for (const w of W) { if (n + w.cartons > max || R.length > 15) break; R.push(w); n += w.cartons; } return R; }
  sent(u) { if (u?.cargo?.town) { u.hubUse = 'stock'; this.coming.add(u); } }
  opened(u) { this.coming.delete(u); }
  report() { const m = this.units(); let empty = 0; for (const i of this.list()) if (!(m.get(i.id) > 0)) empty++; return { kinds: this.list().length, empty, coming: this.coming.size, short: Object.keys(this.short).length }; }
}
