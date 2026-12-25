// THE CLOCKWORK: fixed ticks, tasks written as generators, events, the log, and the hand-over of jobs to games.
import { Rng } from './rng.js';
export const TICK = .1; //          seconds of motion per tick
export const CLOCK = 1 / 8; //      clock minutes per second of motion: a day lasts 192 minutes at speed 1, 12 minutes at speed 16
export const DAY = 1440 / CLOCK; // seconds of motion in a day
const WHEEL = 2048;
// tasks: `yield 3` waits 3 s of motion, `yield () => test` waits until it is true (asked every tick, keep it cheap), `yield signal` waits for signal.fire(), `yield* other()` runs another one; `yield other()` does the same and is quicker when the other one asks for every tick (the clockwork then wakes it directly, not through all its callers).
export class Signal { constructor() { this.w = []; } fire(v) { const w = this.w; this.w = []; for (const t of w) { t.val = v; t.core.ready.push(t); } } }
export class Core {
  constructor(seed = 7) { this.seed = seed; this.rng = new Rng(seed); this.t = 0; this.tick = 0; this.alpha = 0; this.acc = 0; this.ready = []; this.heap = []; this.polls = []; this.steps = []; this.subs = {}; this.log = []; this.errors = []; this.nTasks = 0; this.claims = []; this.t0 = 0; this.wheel = new Array(WHEEL).fill(null); this.nWheel = 0; this.spare = []; }
  // ---- time. clock = minutes since the first midnight
  get clock() { return this.t0 + this.t * CLOCK; } get day() { return Math.floor(this.clock / 1440); } get minute() { return this.clock % 1440; }
  until(minute) { let d = minute - this.minute; if (d < 0) d += 1440; return d / CLOCK; } // seconds of motion until that time of day comes next
  // ---- tasks
  run(gen, name = '') { const t = { core: this, st: [gen], name, val: undefined, done: false, dead: false, end: new Signal() }; t.cancel = () => { if (t.done || t.dead) return; t.dead = true; for (const g of t.st.reverse()) try { g.return(); } catch (e) { this.fail(e, t); } t.end.fire(); }; this.nTasks++; this.ready.push(t); return t; }
  fail(e, t) { this.errors.push(`${t?.name}: ${e.stack}`); if (this.errors.length < 12) console.error('TASK', t?.name, e); }
  _go(t) { for (; ;) { if (t.dead) { this.nTasks--; return; } let r; try { r = t.st[t.st.length - 1].next(t.val); } catch (e) { t.st.pop(); let g; while ((g = t.st[t.st.length - 1])) try { r = g.throw(e); break; } catch (x) { e = x; t.st.pop(); } if (!g) { this.fail(e, t); t.done = true; this.nTasks--; t.end.fire(); return; } } t.val = undefined; const v = r.value;
    if (r.done) { t.st.pop(); t.val = v; if (!t.st.length) { t.done = true; t.res = v; this.nTasks--; t.end.fire(v); return; } continue; }
    if (typeof v == 'number') { this._at(this.t + v, t); return; } if (typeof v == 'function') { const x = v(); if (x) { t.val = x; continue; } t.poll = v; this.polls.push(t); return; }
    if (v instanceof Signal) { v.w.push(t); return; } if (v && v.end instanceof Signal) { if (v.done || v.dead) { t.val = v.res; continue; } v.end.w.push(t); return; } if (v && v.next) { t.st.push(v); continue; }
    if (v == null) { this._at(this.t, t); return; } this.fail(new Error('strange yield ' + v), t); return; } }
  // who waits a number of seconds: up to 200 s in a wheel of ticks (put in and taken out in one step, first come first served), longer ones in a heap
  _at(w, t) { let n = Math.ceil((w - 1e-6) / TICK); if (n <= this.tick) n = this.tick + 1; if (n - this.tick < WHEEL) { (this.wheel[n % WHEEL] ||= []).push(t); this.nWheel++; return; } this._far(w, t); }
  _far(w, t) { const h = this.heap; let i = h.length; t.w = w; h.push(t); while (i) { const p = (i - 1) >> 1; if (h[p].w <= w) break; h[i] = h[p]; i = p; } h[i] = t; }
  _pop() { const h = this.heap, r = h[0], l = h.pop(); if (h.length) { let i = 0; for (; ;) { let c = 2 * i + 1; if (c >= h.length) break; if (c + 1 < h.length && h[c + 1].w < h[c].w) c++; if (h[c].w >= l.w) break; h[i] = h[c]; i = c; } h[i] = l; } return r; }
  every(s, f, name) { return this.run((function* () { for (; ;) { yield s; f(); } })(), name || 'every'); }
  // ---- a step: motion modules first (this.steps, in order of adding), then the tasks that are due
  add(f) { this.steps.push(f); }
  tickOnce() { this.tick++; this.t = this.tick * TICK; for (const f of this.steps) f(TICK); while (this.heap.length && this.heap[0].w <= this.t + 1e-6) this.ready.push(this._pop()); const slot = this.tick % WHEEL, due = this.wheel[slot]; if (due !== null && due.length) { const r = this.ready; for (let i = 0; i < due.length; i++) r.push(due[i]); this.nWheel -= due.length; due.length = 0; }
    const p = this.polls, np = p.length; let k = 0; for (let i = 0; i < np; i++) { const t = p[i]; if (t.dead) { this.nTasks--; continue; } let x; try { x = t.poll(); } catch (e) { this.fail(e, t); t.done = true; t.end.fire(); continue; } if (x) { t.val = x; this.ready.push(t); } else p[k++] = t; } for (let i = np; i < p.length; i++) p[k++] = p[i]; p.length = k;
    let n = 0; while (this.ready.length) { const q = this.ready; this.ready = this.spare; for (let i = 0; i < q.length; i++) this._go(q[i]); q.length = 0; this.spare = q; if (++n > 200) { this.fail(new Error('tasks chase each other: ' + this.ready.slice(0, 6).map(t => t.name || String(t.st[0]?.constructor?.name)).join(', '))); break; } } }
  advance(dt) { this.acc += dt; while (this.acc >= TICK - 1e-9) { this.acc -= TICK; this.tickOnce(); } this.alpha = this.acc / TICK; }
  // ---- events and the log. say() keeps the last lines for the news ticker; emit() is for modules
  on(ev, f) { (this.subs[ev] ||= []).push(f); } emit(ev, a) { const s = this.subs[ev]; if (s) for (const f of s) f(a); }
  say(kind, text, ref) { const e = { t: this.t, clock: this.clock, kind, text, ref }; this.log.push(e); if (this.log.length > 400) this.log.splice(0, 100); this.emit('say', e); }
  // ---- jobs that a game may take over. The simulation always does its work through `yield* core.job('kind', subject, () => normalWork())`.
  // A game calls claim({kind, test(subject), work: function*(subject, normal){...}}); its generator then does the real job once and must leave the same end state. It returns a function that gives the claim back.
  *job(kind, subject, normal) { const i = this.claims.findIndex(c => c.kind == kind && (!c.test || c.test(subject))); if (i < 0) return yield* normal(); const c = this.claims[i]; if (c.once !== false) this.claims.splice(i, 1); return yield* c.work(subject, normal); }
  claim(c) { this.claims.push(c); return () => { const i = this.claims.indexOf(c); if (i >= 0) this.claims.splice(i, 1); }; }
}
