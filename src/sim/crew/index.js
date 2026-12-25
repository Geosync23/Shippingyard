// THE PORT'S OWN PEOPLE. So far: the ground they walk on, the stairs, and how they cross among trucks. Shifts and gangs: docs/parts/crew.md, next steps.
import { outdoors, indoors, street } from './ways.js';
export function crew(sim) { outdoors(sim); indoors(sim); sim.people.street = street(sim);
  // plain waits in the agreed shape until the gangs exist: nobody has to ask whether a function is there
  return { manned: () => true, due: () => false, *relieve() { }, *unlash() { yield 40; }, *lash() { yield 40; }, *cone() { yield 5; }, *repair(x, s = 120) { yield s; }, post: () => null, clear: () => true, report: () => ({ waits: sim.people.waits, lost: sim.people.lost, blockers: sim.traffic.blockers.length }) }; }
