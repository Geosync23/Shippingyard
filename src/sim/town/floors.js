// INSIDE THE HOUSES: which thing in a flat is used, by whom, and how one walks there. A floor nobody looks at costs nothing: the walk is a waiting time and the person is set down where the thing stands.
import { slow } from '../crew/slow.js';
export class Floors { constructor(F) { this.F = F; this.core = F.core; this.town = F.town; this.stuck = 0; }
  start() {}
  *go(r) { yield 4; return null; }
  leave() {}
  *up(r) { if (r.p) this.F.sim.people.show(r.p, false); yield 8 + 14 * r.H.plan.floor; }
  *down(r) { yield 6 + 11 * r.H.plan.floor; }
}
