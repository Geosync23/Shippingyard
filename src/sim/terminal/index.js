// THE TERMINAL: puts yard, quay, depot, tractors and ship calls together. T is what its modules share; sim.terminal (made in office.js) is what others use. See docs/INTERFACES.md "terminal", docs/parts/terminal.md.
import { BLOCKS } from '../../shared/layout.js'; import { STS, RTG } from '../../shared/cranegeo.js'; import { step, hang, H, to } from './machine.js';
import { makeYard } from './yard.js'; import { makeDepot } from './depot.js'; import { makeQuay } from './quay.js'; import { makeFleet } from './fleet.js'; import { makeCalls } from './calls.js'; import { standIn } from './standin.js'; import { makeOffice } from './office.js';
export function terminal(sim) { const { core, boxes, traffic: R } = sim, T = { sim, alarms: [] }, o = {}; sim.cranes ||= [];
  T.boxOn = v => R.boxOn(v); T.load = (v, u) => R.load(v, u); T.unload = v => R.unload(v); T.blockName = b => BLOCKS[b].id;
  T.alarm = (level, text, sel) => { const a = { clock: core.clock, level, text, sel, open: level != 'info' }; T.alarms.push(a); if (T.alarms.length > 60) T.alarms.shift(); core.emit('alarm', a); core.say('alarm', text, sel); return a; };
  // ---- what every crane does with its hands
  T.lock = function* (c, s = .9) { c.phase = 'lock'; c.flip = 1; yield s; c.locked = 1; c.flip = 0; yield .2; };
  T.grab = (c, u) => { c.ox = c.oz = 0; hang(c, o); c.ox = boxes.x[u.i] - o.x; c.oz = boxes.z[u.i] - o.z; c.tox = 0; c.load = u; c.turned = boxes.ry[u.i]; c.turnTo = Math.PI; boxes.lift(u, { k: 'crane', c }); };
  T.release = c => { c.load = null; c.locked = 0; c.ox = c.oz = c.tox = 0; };
  T.ready = function* (c) { if (c.pilot) return; if (sim.crew?.due?.(c)) { c.phase = 'wait'; if (c.kind == 'sts') yield* to(c, c.x, STS.rest, 26, [{ a: -60, b: 50, top: 23 }]); else if (c.kind == 'rtg') yield* to(c, c.x, c.z + RTG.rest, 11.3, [{ a: c.z - 30, b: c.z + 5, top: 10.7 }]); c.state = 'idle'; yield* sim.crew.relieve(c); } const no = () => c.stop || sim.crew?.manned?.(c.id) === false; if (no()) yield () => !no(); };
  T.count = (c, s) => { c.moves++; c.cycle = s; c.avg = c.avg ? c.avg * .95 + s * .05 : s; };
  T.plug = (u, on) => { u.plug = u.plugged = on; sim.crew?.plug?.(u, on); };
  T.yard = makeYard(T); T.depot = makeDepot(T); T.quay = makeQuay(T); T.fleet = makeFleet(T); T.calls = makeCalls(T); const P = makeOffice(T, [...T.quayCranes, ...T.yard.cranes]);
  core.add(dt => { for (const c of P.machines) { step(c, dt); const u = c.load; if (!u || c.pilot) continue; hang(c, o); if (u.lidOf) { u.x = o.x; u.z = o.z; u.y = o.y - H(u); } else { const d = Math.atan2(Math.sin(c.turnTo - c.turned), Math.cos(c.turnTo - c.turned)); c.turned += Math.abs(d) < .001 ? d : d * dt * .9; boxes.move(u, o.x, o.y - H(u), o.z, c.turned, c.tilt); } } T.depot.step(dt); });
  P.start = () => { T.calls.open(); T.yard.start(); T.depot.start(); T.quay.start(); T.fleet.start(); P.watch(); if (!sim.gate) standIn(T, P); }; return P; }
