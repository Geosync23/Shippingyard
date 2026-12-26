// WHAT STANDS WHERE: gives every slot of a shop a kind of goods and says how many fit. Same plan and same list of goods, same result.
import { hash } from '../../rng.js'; import { capOf } from '../../../goods/rack.js';
export const deptOf = it => it.dept || it.cat;
// a department without goods of its own borrows from these
const ELSE = { homeware: ['cleaning', 'paper'], tasting: ['cheese'], cafe: ['pastry'], remedy: ['bath', 'pharmacy'], lighting: ['homeware'], art: ['toys'], office: ['desk'], desk: ['office'], appliances: ['homeware'], small: ['hardware'], music: ['electronics'], garden: ['hardware'] };
const DRY = new Set(['breakfast', 'coffee', 'spread', 'baking', 'pasta', 'tins', 'sauce', 'snacks', 'sweets', 'drinks', 'wine', 'pets', 'cleaning', 'paper', 'bath', 'homeware']);
// what belongs to the dark half of the year: on the shelf ends called 'season'
const SEASON = new Set('tinypumpkin,cranberryjam,applebutter,hotcider,cocoatin,gingerstars,sprucetea,longcandle,driedflowers,windowmoon,leafbasket,harvestblanket'.split(','));
// does a thing fit the place at all? Either side may face the front. Hanging things only need the width
export const fits = (it, s) => { const [w, h, d] = it.size.map(v => v / 100), hang = it.how == 'hang' || s.form == 'hang'; return (hang || h <= s.h * 1.1) && (w <= s.w * 1.1 && d <= s.d * 1.2 || d <= s.w * 1.1 && w <= s.d * 1.2 || hang && Math.min(w, d) <= s.d); };
export function planogram(plan, items, seed = 7) {
  const depts = {}; for (const it of items) (depts[deptOf(it)] ||= []).push(it); const by = {}; for (const s of plan.shelves) if (s.items) { let k = 0; for (const q of s.slots) for (let t = 0; t < s.items.length && !q.item; t++) { const it = items.find(i => i.id == s.items[(k + t) % s.items.length]), c = it && (capOf(it, q) || 0); if (c) { Object.assign(q, { item: it.id, v: (plan.shelves.indexOf(s) + k) % it.v.length, cap: Math.min(c, s.big ? 1 : c) }); k += t + 1; } } } else (by[s.dept] ||= []).push(s); const dry = items.filter(i => !i.cold && DRY.has(deptOf(i)) && i.size[1] < 40), memo = new Map();
  const cap = (it, s) => { const k = `${it.n}|${s.w}|${s.d}|${s.h}|${s.form}`; let c = memo.get(k); if (c == null) memo.set(k, c = fits(it, s) && capOf(it, s) || 0); return c; };
  for (const dept in by) { let L = depts[dept]; if (!L?.length) for (const e of ELSE[dept] || []) if (depts[e]?.length) { L = depts[e]; break; } if (dept == 'offer' || dept == 'season') L = dry.filter(i => hash(seed, i.n, dept.length) % 4 == 0); if (dept == 'season') { const Q = items.filter(i => SEASON.has(i.id)); if (Q.length > 3) L = Q; } if (!L?.length) continue;
    const slots = []; for (const sh of by[dept]) { const q = sh.slots.map(s => ({ sh, s })); q.sort((a, b) => a.s.x - b.s.x || b.s.y - a.s.y); slots.push(...q); }
    const sku = []; for (const it of [...L].sort((a, b) => (a.cat > b.cat ? 1 : a.cat < b.cat ? -1 : a.n - b.n))) for (let v = 0; v < it.v.length; v++) sku.push({ it, v });
    const give = (f, q) => { const c = cap(q.it, f.s); if (!c) return false; f.s.item = q.it.id; f.s.v = q.v; f.s.cap = c; return true; };
    // things too tall for the upper boards take the roomy places first
    const tall = sku.filter(q => !slots.some(f => f.s.l > 0 && cap(q.it, f.s))), rest = sku.filter(q => !tall.includes(q)), low = slots.filter(f => tall.some(q => cap(q.it, f.s))), n = !tall.length ? 0 : Math.min(low.length, Math.max(tall.length, rest.length ? Math.round(slots.length * tall.length / sku.length) : low.length));
    const lay = (F, L) => F.forEach((f, i) => { const st = F.length >= L.length ? Math.floor(i * L.length / F.length) : i; for (let t = 0; t < L.length; t++) if (give(f, L[(st + t) % L.length])) break; });
    lay(low.slice(0, n), tall); if (rest.length) lay(slots.filter(f => !f.s.item), rest); for (const f of slots) if (!f.s.item) for (const q of sku) if (give(f, q)) break; }
  return plan; }
