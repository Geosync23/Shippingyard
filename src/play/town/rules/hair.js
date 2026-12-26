// LOVELY, the rules: what somebody says, what the face says, and hair that does not grow back. No page, no three.js: runs in node.
// Without the theme: guess a hidden wish from short signals while patience runs, then trace a line that can only ever go up, with loose ends that jump when they dry.
// Measures of the head: the face is 1 wide to each side and 1.28 high from the middle; y goes down. Every strand is a line x(y) from its root to its tip: cutting moves the tip up.
const cl = (v, a, b) => Math.max(a, Math.min(b, v)), smooth = k => (k = cl(k, 0, 1), k * k * (3 - 2 * k));
// three pictures of the magazine for long and for short hair. s: tip of the sides, f: tip of the fringe (null = leave it alone), style: what the town sees afterwards (A.hair)
export const CUTS = { long: [{ id: 'tips', name: 'Only the tips', s: 1.85, f: null, style: 2 }, { id: 'chin', name: 'To the chin', s: 1.12, f: -.22, style: 1 }, { id: 'crop', name: 'All of it off', s: .3, f: -.52, style: 4 }],
  short: [{ id: 'tips', name: 'Only tidy', s: .28, f: null, style: 1 }, { id: 'sides', name: 'The fringe stays', s: -.08, f: null, style: 1 }, { id: 'crop', name: 'All of it off', s: -.2, f: -.62, style: 4 }] };
// what is said for each picture. The voice says one of these; the face knows better
export const SAID = { tips: ['Just the ends. Really just the ends.', 'The same as always.', 'A little. But nobody should notice.'], chin: ['Something fresh. But not too fresh.', 'Like in the magazine, only different.', 'So that the wind has less to hold.'], sides: ['Neat at the ears. One hears so badly.', 'Tidy for work, and otherwise not tidy.'], crop: ['Something that dries by itself.', 'Off with it. It is only hair.', 'Short. I have a helmet at work.'] };
export function head(long, R, lv = {}) { const L = [], add = (z, rx, ry, x, len, back) => L.push({ z, rx, ry, x, len, was: len, t: 0, ph: R() * 6.3, back: !!back, tone: R(), dead: false });
  const s0 = long ? 2.2 : .56, N = 25, B = long ? 13 : 0; for (const k of [-1, 1]) { const z = k < 0 ? 0 : 2; for (let i = 0; i < B; i++) add(z, k * (.1 + i * .067), -1.08 + .72 * (.1 + i * .067) ** 2, k * (.5 + i * .052), s0 + (R() - .5) * .26 + (long ? .06 : 0), true); for (let i = 0; i < N; i++) { const q = i / (N - 1); add(z, k * (.16 + .78 * q), -1.32 + .62 * q * q, k * (.9 + (long ? .38 : .2) * q), s0 + (R() - .5) * (long ? .3 : .22)); } }
  for (let i = 0; i < 27; i++) { const q = i / 26 * 2 - 1; add(1, q * .5, -1.24, q * .8, -.06 + (R() - .5) * .14); }
  // tangles: a few places that want the comb
  const T = lv.tangle ?? 3; for (let n = 0; n < T; n++) { const c = L[R() * L.length | 0]; for (const q of L) if (q.z == c.z && Math.abs(q.x - c.x) < .16) q.t = Math.max(q.t, .6 + R() * .4); }
  return L; }
export const xAt = (q, y, sway = 0) => { const k = smooth((y - q.ry) / (q.z == 1 ? .8 : 1.15)); return q.rx + (q.x - q.rx) * k + q.t * .09 * Math.sin(y * 7 + q.ph) * k + sway * k * k * .5; };
export class Cut {
  constructor(long, pick, R, lv) { this.R = R; this.L = head(long, R, lv); this.set(pick); this.clip = [false, false, false]; this.fell = 0; }
  set(pick) { this.pick = pick; for (const q of this.L) q.goal = q.z == 1 ? pick.f ?? Math.min(q.was, q.len) : pick.s; }
  // the scissors go from a to b: what crosses their way loses its end. Returns the pieces
  snip(x0, y0, x1, y1, sway = 0) { const out = []; for (const q of this.L) { if (this.clip[q.z] && !q.back) continue; const n = 14, y00 = q.ry + .08, d = (q.len - y00) / n; if (d <= 0) continue; let px = xAt(q, y00, sway), py = y00; for (let i = 1; i <= n; i++) { const y = y00 + d * i, x = xAt(q, y, sway), rx = x1 - x0, ry = y1 - y0, sx = x - px, sy = y - py, D = rx * sy - ry * sx; if (Math.abs(D) > 1e-9) { const a = ((px - x0) * sy - (py - y0) * sx) / D, b = ((px - x0) * ry - (py - y0) * rx) / D; if (a >= 0 && a <= 1 && b >= 0 && b <= 1) { const c = py + sy * b; if (q.len - c > .012 && !(q.back && c < -.08)) { out.push({ q, y0: c, y1: q.len }); this.fell += q.len - c; q.len = c; } break; } } px = x; py = y; } } return out; }
  comb(x, y, dy, sway = 0) { if (dy <= 0) return 0; let n = 0; for (const q of this.L) if (q.t > 0 && !(this.clip[q.z] && !q.back) && y > q.ry && y < q.len + .3 && Math.abs(xAt(q, Math.min(y, q.len), sway) - x) < .24) { q.t = Math.max(0, q.t - dy * 1.5); n++; } return n; }
  // loose ends jump up when they dry
  dry() { let n = 0; for (const q of this.L) { if (q.t > .15) { q.len -= .2 * q.t; n++; } q.t = Math.min(q.t, .12); } return n; }
  get tangled() { let n = 0; for (const q of this.L) if (q.t > .25) n++; return n / this.L.length; }
  // 0..1: how close every strand is to the picture. long: still too long (can be mended), short: gone
  mark() { let s = 0, long = 0, short = 0; for (const q of this.L) { const e = q.len - q.goal, w = Math.abs(e); s += 1 - cl((w - .06) / .22, 0, 1); if (e > .13) long++; if (e < -.13) short++; } const n = this.L.length; return { q: s / n, long: long / n, short: short / n }; } }
// a customer: the wish, what is said instead, and how the face answers each picture. face(i, t): {mouth, brow, eye} -1..1, t = seconds since the picture was held up
export class Guest { constructor(long, lv, R) { this.lv = lv; this.R = R; this.cuts = CUTS[long ? 'long' : 'short']; this.long = long; this.want = R() * 3 | 0; const lie = R() < lv.lie; this.says = lie ? (this.want + 1 + (R() * 2 | 0)) % 3 : this.want; this.lie = this.says != this.want; const S = SAID[this.cuts[this.says].id]; this.line = S[R() * S.length | 0]; this.dye = null; if (lv.dye) { this.dyeWant = R() * 3 | 0; this.dyeSays = R() < lv.lie ? (this.dyeWant + 1 + (R() * 2 | 0)) % 3 : this.dyeWant; } this.mood = 1; }
  // the true face lasts lv.micro seconds, then manners take over
  face(i, t, dye) { const w = dye ? this.dyeWant : this.want, s = dye ? this.dyeSays : this.says, D = .25, k = smooth(t / .15) * (1 - smooth((t - D - this.lv.micro) / .3)), like = i == w ? 1 : i == s ? -.45 : -.8, polite = i == w ? .25 : i == s ? .7 : .2, p = smooth((t - D) / .3); return { mouth: like * k + polite * p * (1 - k), brow: like * k, eye: i == w ? k : -.55 * k, look: i == w ? 0 : (1 - k) * p * .8 }; }
  tick(dt) { this.mood = cl(this.mood - dt / this.lv.patience, 0, 1); }
  // 1 = the right picture; the neighbour is better than the far end
  read(i) { const d = Math.abs(i - this.want); return d == 0 ? 1 : d == 1 ? .4 : .1; }
  // o: {pick, dye, cut 0..1, tone 0..1}
  score(o) { const p = [[this.read(o.pick), .36], [o.cut, .44], [this.mood > .35 ? 1 : this.mood / .35, .12]]; if (this.dyeWant != null) p.push([o.dye == this.dyeWant ? 1 : .25, .12], [o.tone ?? 0, .2]); return cl(p.reduce((a, [v, w]) => a + v * w, 0) / p.reduce((a, [, w]) => a + w, 0), 0, 1); } }
// colour under the hood: 0 = own hair, 1 = as on the card, more = too much. Looking costs warmth
export class Dye { constructor(R, secs = 13) { this.v = 0; this.k = (.85 + R() * .4) / secs; this.open = false; this.t = 0; } step(dt) { this.t += dt; this.v += dt * this.k * (this.open ? .35 : 1) * (.6 + .8 * Math.min(1, this.v)); } mark() { return 1 - cl((Math.abs(this.v - 1) - .07) / .4, 0, 1); } }
