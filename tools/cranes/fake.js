// a stand-in for the crane motion with the agreed fields
import { BLOCKS, YARD, slotX, slotZ } from '../shared/layout.js'; import { STS, RTG, RMG, MHC, boxH } from '../shared/cranegeo.js';
export function fake(sim) {
  const C = sim.cranes = [], B = sim.boxes, mk = (o) => { const c = { trolley: 0, hoist: 20, boom: 0, spread: 1, sway: 0, slew: 0, radius: 20, flip: 0, locked: 0, load: null, state: 'work', op: 1, z: 0, ry: 0, ...o }; C.push(c); return c; };
  const hang = (c, type, line) => { const u = B.make({ type, line, flow: 'import', wt: 20 }); B.lift(u, { k: 'crane', c }); c.load = u; c.locked = 1; };
  [-318, -250, -170, 20, 130].forEach((x, i) => { const c = mk({ id: 'Q' + (i + 1), kind: 'sts', x, trolley: [-19, 12, 22, -27, -19][i], hoist: [22, 26, 18, 9, 26][i], boom: i == 0 ? 1 : i == 4 ? .5 : 0 }); if (i == 1) hang(c, 'dry', 0); if (i == 3) hang(c, 'reefer', 3); if (i == 2) hang(c, 'pair', 4); });
  const m = mk({ id: 'M1', kind: 'mhc', x: 235, z: MHC.z, slew: -1.1, radius: 24, hoist: 17 }); hang(m, 'hc', 7);
  BLOCKS.forEach((b, i) => { const c = mk({ id: 'R' + (i + 1), kind: 'rtg', x: slotX(b, 3 + i * 5 % 9), z: b.zs, trolley: i % 3 ? slotZ(b, i % 6) : b.zs - 3.2, hoist: 15, spread: 1 }); if (i % 2) hang(c, 'dry', i); });
  [-150, 40].forEach((x, i) => { const c = mk({ id: 'G' + (i + 1), kind: 'rmg', x, trolley: i ? -255 : -243.2, hoist: i ? 6 : 13 }); if (i) hang(c, 'dry', 2); });
  sim.core.steps.unshift(() => { for (const c of C) { c.px = c.x; c.pz = c.z; c.ptrolley = c.trolley; c.phoist = c.hoist; c.pboom = c.boom; c.psway = c.sway; c.pslew = c.slew; c.pradius = c.radius; } });
  sim.core.add(() => { for (const c of C) { c.sway = Math.sin(sim.core.t * .7 + c.x) * .25; if (c.move) { c.x += .1; } if (c.load) { const a = c.kind == 'mhc' ? [c.x + Math.cos(c.slew) * c.radius, c.z - Math.sin(c.slew) * c.radius] : [c.x, c.trolley]; B.move(c.load, a[0], c.hoist - boxH(c.load.type), a[1] + c.sway, 0, c.sway * .02); } } });
}
