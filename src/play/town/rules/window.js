// THE WINDOW, the rules: five places behind glass, a lamp, and people who have somewhere else to be. No page, no three.js: runs in node.
// Without the theme: pick a set that belongs together out of a mixed heap, build one clear peak, light it, and stop before it is full. Whoever walks past says which of the four is weakest.
const cl = (v, a, b) => Math.max(a, Math.min(b, v));
export const STORIES = {
  cold: { shop: 'clothes', name: 'The first cold morning', fits: ['gloves', 'scarf', 'hat', 'jumper', 'woolsocks', 'verylongscarf', 'socks'] },
  water: { shop: 'clothes', name: 'A day by the water', fits: ['strawhat', 'sunglasses', 'beachball', 'dress', 'striped', 'tshirt'] },
  wedding: { shop: 'clothes', name: 'Somebody is getting married', fits: ['bowtie', 'leathershoes', 'handbag', 'dress', 'belt', 'strawhat'] },
  breakfast: { shop: 'homewares', name: 'Breakfast for two', fits: ['teapot', 'mug', 'toaster', 'butterdish', 'moka', 'espressocups', 'jug', 'bowls'] },
  bake: { shop: 'homewares', name: 'Somebody is going to bake', fits: ['mixer', 'rollingpin', 'cookiecutters', 'bakingtray', 'apron', 'scales', 'whisk', 'cakestand'] },
  dark: { shop: 'homewares', name: 'An evening when the lights go out', fits: ['candle', 'longcandle', 'candleholders', 'tealights', 'matches', 'blanket', 'harvestblanket'] } };
export const PLACES = 5, STEP = .3;
export class Window {
  // goods: {id: {tall 0..1, loud 0..1}}
  constructor(story, goods) { this.story = STORIES[story]; this.goods = goods; this.at = Array(PLACES).fill(null); this.lift = Array(PLACES).fill(0); this.lamp = 2; }
  put(id, i) { const j = this.at.indexOf(id), was = this.at[i]; if (j >= 0) this.at[j] = null; if (was && was != id && j >= 0) this.at[j] = was; this.at[i] = id; }
  drop(id) { const j = this.at.indexOf(id); if (j >= 0) this.at[j] = null; }
  raise(i) { this.lift[i] = (this.lift[i] + 1) % 3; }
  fits(id) { return this.story.fits.includes(id); }
  // the four things people feel without knowing it, each 0..1, and what is wrong in the weakest
  judge() { const L = this.at.map((id, i) => id && { id, i, h: this.goods[id].tall + this.lift[i] * STEP }).filter(Boolean), n = L.length, bad = L.filter(q => !this.fits(q.id)); if (!n) return { story: 0, shape: 0, light: 0, air: 0, all: 0, weak: 'air', n: 0 };
    const story = cl((n - bad.length - 1.1 * bad.length) / n, 0, 1) * (n < 3 ? .7 : 1), S = [...L].sort((a, b) => b.h - a.h), top = S[0], clear = S.length < 2 || top.h - S[1].h > .13; let viol = 0; for (let k = 1; k < L.length; k++) { const a = L[k - 1], b = L[k]; if (b.i <= top.i ? a.h > b.h + .04 : b.h > a.h + .04) viol++; } const mid = [.45, .85, 1, .85, .45][top.i], shape = cl(mid * (clear ? 1 : .5) - .22 * viol, 0, 1) * (n < 3 ? .6 : 1);
    const loud = L.filter(q => this.goods[q.id].loud > .62).length, light = (this.at[this.lamp] ? this.lamp == top.i ? .72 : .25 : 0) + (loud <= 2 ? .28 : loud == 3 ? .12 : 0), air = [0, .25, .55, 1, 1, .55][n], P = { story, shape, light, air }, W = { story: .4, shape: .26, light: .19, air: .15 }; let weak = null, w = .12; for (const k in P) { const d = (1 - P[k]) * W[k]; if (d > w * W[k] * 2 && d > (weak ? (1 - P[weak]) * W[weak] : .03)) weak = k; } return { ...P, all: story * .4 + shape * .26 + light * .19 + air * .15, weak, top, bad: bad[0]?.id || null, n, loud, clear, viol, side: top.i < 2 ? 'left' : top.i > 2 ? 'right' : null }; } }
// does this person stop? taste 0..1 belongs to the person
export const stops = (J, taste) => J.all > .3 + taste * .58;
// somebody who dresses windows. skill 0..1
export function plan(W, tray, skill, R) { const good = tray.filter(i => W.fits(i)), bad = tray.filter(i => !W.fits(i)), n = R() < skill ? 4 : 5, pick = []; const pool = [...good].sort(() => R() - .5), other = [...bad].sort(() => R() - .5); while (pick.length < n) { const q = R() < .25 + skill * .78 ? pool.pop() || other.pop() : other.pop() || pool.pop(); if (!q) break; pick.push(q); } if (R() < skill + .1) pick.sort((a, b) => W.goods[b].tall - W.goods[a].tall); const order = [2, 1, 3, 0, 4], at = Array(PLACES).fill(null), lift = Array(PLACES).fill(0); pick.forEach((id, k) => { at[order[k]] = id; }); if (R() < skill + .1) { lift[2] = 2; const h = i => at[i] ? W.goods[at[i]].tall + lift[i] * STEP : 0; for (const i of [1, 3]) { while (at[i] && lift[i] < 1 && h(i) + STEP < h(2) - .14) lift[i]++; } } else for (let i = 0; i < 5; i++) lift[i] = R() * 3 | 0; return { at, lift, lamp: R() < skill + .1 ? 2 : R() * 5 | 0 }; }
