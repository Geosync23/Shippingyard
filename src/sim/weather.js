// WEATHER over the bay: spells of clear sky, cloud, rain and morning fog, a sea breeze in the afternoon, gusts. No storms: `storm` only comes through `force`, for games.
// See INTERFACES, "world". Everything changes slowly; `sky` and `mist` are the smooth values that the light is made from.
import { Rng } from './rng.js'; import { CLOCK } from './core.js';
const cl = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, sm = (a, b, v) => { v = cl((v - a) / (b - a)); return v * v * (3 - 2 * v); };
const TEXT = { clear: ['Clear', 'Sunny', 'Fine and dry'], cloud: ['Cloudy', 'Broken clouds', 'Overcast'], rain: ['Drizzle', 'Light rain', 'Rain'], fog: ['Haze over the water', 'Sea fog', 'Dense fog'] };
const SKY = { clear: 0, cloud: .55, rain: .85, fog: .8 };
export function weather(sim) {
  const { core } = sim, R = new Rng(core.seed * 131 + 17), w = { kind: 'clear', amount: 0, wind: 4, gust: 5, dir: 2.2, wet: 0, temp: 15, vis: 12000, text: 'Clear', storm: false, limit: 20, warn: 16, sky: 0, mist: 0, rain: 0, next: null, force: null, plan: [] };
  let end = 0, i = -1, target = 4, turn = 2.2, calm = 0, g = 0, gT = 0;
  // the forecast: a list of spells {clock, kind, amount, wind, dir}, always at least a day ahead
  function forecast() { let c = w.plan.length ? w.plan[w.plan.length - 1].end : core.clock - 1; while (c < core.clock + 2000) { const last = w.plan[w.plan.length - 1]?.kind || 'clear', h = c % 1440 / 60; let kind = R.weighted(last == 'clear' ? { clear: 5, cloud: 4 } : last == 'cloud' ? { clear: 6, rain: 3, cloud: 1 } : { cloud: 2, clear: 5 }), amount = .35 + R.next() * .65, len = 120 + R.next() * 260;
      if (h > 2 && h < 5 && R.chance(.45)) { kind = 'fog'; amount = .4 + R.next() * .6; len = (7.6 + R.next() * 1.6 - h) * 60; } else if (kind == 'rain') len = 50 + R.next() * 150;
      let wind = kind == 'fog' ? 1 + R.next() * 1.5 : kind == 'rain' ? 5 + R.next() * 4 : 3 + R.next() * 4;
      const dir = .9 + (R.next() - .5) * 2.6; w.plan.push({ clock: c, end: c + len, kind, amount, wind, dir }); c += len; } while (w.plan.length > 2 && w.plan[1].end < core.clock) { w.plan.shift(); i--; } }
  // the first day starts in sunshine
  w.plan.push({ clock: core.clock - 60, end: core.clock + 300, kind: 'clear', amount: .2, wind: 4.5, dir: 1.1 }); forecast();
  const words = (k, a) => TEXT[k][a < .45 ? 0 : a < .8 ? 1 : 2];
  function step(first) { const c = core.clock; forecast(); let p = w.plan.find(q => q.clock <= c && q.end > c) || w.plan[0]; const n = w.plan[w.plan.indexOf(p) + 1]; w.next = n ? { clock: n.clock, kind: n.kind, text: words(n.kind, n.amount) } : null; if (w.force) p = { wind: 5, dir: w.dir, amount: .7, ...w.force };
    if (p.kind != w.kind || first) { w.kind = p.kind; w.amount = p.amount; w.text = words(p.kind, p.amount); core.emit('weather', w); if (!first) core.say('weather', { clear: 'The sky clears.', cloud: 'Clouds move in over the bay.', rain: 'Rain. The yard lights come up in the puddles.', fog: 'Fog rolls in from the sea. Ships come in slowly.' }[p.kind]); } w.amount = p.amount;
    const k = first ? 1 : 1 - Math.exp(-1 / 25), ease = (a, b) => a + (b - a) * k, h = core.minute / 60; // one call a second: about 25 s of motion, three minutes on the clock
    w.sky = ease(w.sky, w.kind == 'clear' ? 0 : SKY[w.kind] * (.5 + .5 * w.amount)); w.mist = ease(w.mist, w.kind == 'fog' ? .5 + .5 * w.amount : w.kind == 'rain' ? .22 * w.amount : 0); w.rain = ease(w.rain, w.kind == 'rain' ? w.amount : 0);
    w.wet = cl(w.wet + (w.rain > .08 ? w.rain * .02 : -.0025 * (1 + w.wind / 8) * (h > 8 && h < 19 ? 1.6 : .7))); if (w.kind == 'fog') w.wet = Math.max(w.wet, Math.min(.35, w.mist * .4));
    target = p.wind + (w.kind == 'clear' || w.kind == 'cloud' ? 2.2 * sm(11, 15, h) * (1 - sm(18, 21, h)) : 0); w.wind = ease(w.wind, target); turn = p.dir; let e = turn - w.dir; w.dir += e * k * .4;
    if (--gT <= 0) { g = R.next() < .3 ? .35 + R.next() * .3 : R.next() * .18; gT = 3 + R.int(9); } w.gust += (w.wind * (1 + g) - w.gust) * (first ? 1 : .35);
    w.temp = 13 + 5 * Math.sin((h - 9) / 24 * 6.283) - w.sky * 2.5; w.vis = Math.round(12000 * Math.pow(1 - w.mist, 2.4) + 180);
    // cranes stop at the limit and go on after a quiet while
    if (w.gust >= w.limit) { calm = 0; if (!w.storm) { w.storm = true; core.emit('storm', true); core.say('weather', `Wind ${Math.round(w.gust)} metres a second. The cranes stop.`); } } else if (w.storm && w.gust < w.warn + 2 && ++calm > 40) { w.storm = false; core.emit('storm', false); core.say('weather', 'The wind is down. The cranes start again.'); }
  }
  w.report = () => ({ kind: w.kind, wind: +w.wind.toFixed(1), gust: +w.gust.toFixed(1), wet: +w.wet.toFixed(2), storm: w.storm });
  step(true); core.every(1, () => step(false), 'weather'); return w;
}
