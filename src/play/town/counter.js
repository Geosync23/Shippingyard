// WHOEVER COMES WITH SOMETHING SPECIAL: a prescription, a colour, a radio. One job shop.craft is kept as long as the player stands there, and customers are served straight from biz.craftQ. Used by paint.js and radio.js
export function counter(K, biz, o = {}) { const seen = new Set(), test = s => s.biz === biz; let job = K.want('shop.craft', { test }), cur = null; biz.craftAll = true; biz.rush = o.rush || 40;
  const next = () => job.s?.q && !seen.has(job.s.q) && !job.s.q.done && !job.s.q.c.p.gone ? job.s.q : biz.craftQ.find(q => !seen.has(q) && !q.done && !q.c.p.gone);
  return { get person() { return job.s?.person; },
    // the next customer {c, ..}, or null when nobody comes
    *wait(title, text) { let t = 0, far = 0; for (; ;) { if (job.state == 'back' || job.state == 'lost') job = K.want('shop.craft', { test }); if (job.state == 'mine' && (cur = next())) break; K.speed(t > 1 ? 10 : 3); t += (yield) || .016; if (t > 5) { K.speed(1); yield* K.nap(() => job.state == 'mine' && !!next(), { title, cap: 1600, text: () => text }); if (!(job.state == 'mine' && next()) && ++far > 1) return null; } } K.speed(1); seen.add(cur); cur.by = job.s.person; return cur; },
    done(q) { q.done = true; biz.day.crafts = (biz.day.crafts || 0) + 1; if (job.s?.person) biz.P.pose(job.s.person, biz.R.pick(['operate', 'twist', 'reach'])); },
    close() { biz.craftAll = false; biz.rush = 0; for (const q of biz.craftQ) if (seen.has(q)) q.done = true; if (cur) cur.done = true; if (job.state == 'mine') job.done(); else job.drop(); K.speed(1); } }; }
