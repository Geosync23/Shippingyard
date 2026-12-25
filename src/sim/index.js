// THE SIMULATION. No three.js, no page: it runs in node as well. createSim() puts the parts together; every part adds its own steps and tasks to the core.
import { Core, CLOCK, DAY, TICK } from './core.js'; import { Boxes } from './boxes.js'; import { Traffic } from './traffic.js'; import { Nav } from './nav.js'; import { People, POSE } from './people.js';
import { parts } from './parts.js';
export { CLOCK, DAY, TICK };
// o: {seed, day (0 = Monday), minute (time of day at the start), only: ['terminal', ..] for tests}
export function createSim(o = {}) {
  const core = new Core(o.seed ?? 7); core.t0 = (o.day ?? 1) * 1440 + (o.minute ?? 7 * 60);
  const sim = { core, POSE, ships: [], weather: { kind: 'clear', amount: 0, wind: 4, dir: 2.2 }, get t() { return core.t; }, get alpha() { return core.alpha; }, get clock() { return core.clock; }, get minute() { return core.minute; }, get day() { return core.day; }, advance: dt => core.advance(dt), run: (g, n) => core.run(g, n) };
  sim.due = o.due || null; // {berth, kind}: a ship just coming in at the start, for games
  sim.boxes = new Boxes(core); sim.traffic = new Traffic(core); sim.traffic.boxes = sim.boxes; sim.nav = new Nav(); sim.people = new People(core, sim.nav); sim.agents = sim.people.A; sim.people.ships = sim.ships;
  sim.nav.grid({ id: 'out', x0: -450, z0: -350, x1: 730, z1: 2, cell: 2, y: 0 });
  for (const [name, make] of parts) if (!o.only || o.only.includes(name)) { const p = make(sim); if (p) sim[name] = p; }
  for (const [name] of parts) sim[name]?.start?.(o);
  return sim;
}
