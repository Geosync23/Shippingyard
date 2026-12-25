// LOTS: goods of one kind that came together. Whoever moves goods moves {lot, n}. Everything made is written down, everything used up too, and what lies in all the shops, homes, bags and lorries must be the difference.
export const add = (list, lot, n) => { if (n <= 0) return list; const q = list.length ? list[list.length - 1] : null; if (q && q.lot === lot) q.n += n; else list.push({ lot, n }); return list; };
// takes n pieces from the front (the oldest). Returns [{lot, n}], fewer when there are not enough
export const take = (list, n) => { const r = []; while (n > 0 && list.length) { const q = list[0], k = Math.min(n, q.n); q.n -= k; n -= k; r.push({ lot: q.lot, n: k }); if (q.n <= 0) list.shift(); } return r; };
export const put = (list, got) => { for (const q of got) add(list, q.lot, q.n); return list; };
export const total = list => { let n = 0; for (const q of list) n += q.n; return n; };
export class Lots {
  constructor(core) { this.core = core; this.id = 0; this.by = new Map(); this.made = {}; this.gone = {}; this.how = {}; this.holders = []; }
  // from = {kind: 'hub'|'farm'|'bake'|'before'|'parcel', unit, parcel, pallet, name, clock}. n = how many pieces come into the world with it
  make(item, v = 0, from = {}, n = 0) { const l = { id: ++this.id, item, v, born: this.core.clock, from, n: 0, trail: null }; this.by.set(l.id, l); return this.more(l, n); }
  more(lot, n) { lot.n += n; this.made[lot.item] = (this.made[lot.item] || 0) + n; this.by.set(lot.id, lot); return lot; }
  used(lot, n, how = 'used') { this.gone[lot.item] = (this.gone[lot.item] || 0) + n; this.how[how] = (this.how[how] || 0) + n; lot.n -= n; if (lot.n <= 0) this.by.delete(lot.id); }
  holder(f) { this.holders.push(f); }
  each(cb) { for (const f of this.holders) f(cb); }
  // -> {item: [there, should be]} for everything that does not add up
  check() { const c = {}; this.each((l, n) => { c[l.item] = (c[l.item] || 0) + n; }); const bad = {}; for (const k in this.made) { const s = this.made[k] - (this.gone[k] || 0); if ((c[k] || 0) != s) bad[k] = [c[k] || 0, s]; } for (const k in c) if (!(k in this.made)) bad[k] = [c[k], 0]; return bad; }
  count(item) { let n = 0; this.each((l, k) => { if (l.item == item) n += k; }); return n; }
  note(lot, text) { (lot.trail ||= []).push({ clock: this.core.clock, text }); if (lot.trail.length > 14) lot.trail.splice(1, 1); }
  history(lot) { const f = lot.from || {}, r = []; if (f.hist) r.push(...f.hist.slice(-12).map(h => ({ clock: h.clock, text: h.text }))); r.push({ clock: lot.born, text: { hub: `Picked for the shop at Magpie Parcels${f.unit ? ', out of container ' + f.unit : ''}`, farm: `Came by land from ${f.name}`, bake: `Made here, ${f.name || 'by hand'}`, before: 'Was here before the story begins', parcel: `Came by van, parcel ${f.parcel || ''}` }[f.kind] || 'Came into the town' }); if (lot.trail) r.push(...lot.trail); return r; }
}
