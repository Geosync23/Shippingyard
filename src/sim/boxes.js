// EVERY CONTAINER, one by one. A `unit` is what a crane lifts: one 40 ft box, or a pair of 20 ft boxes that stay together.
// Hot numbers live in arrays (the picture reads them), everything else in unit objects: boxes.U[i].
import { hash } from './rng.js';
export const MAX_BOX = 6144;
// container prefixes and house colours of invented shipping lines. The picture paints name and mark from `line`
export const LINES = [
  { id: 0, name: 'Tern Line', code: 'TRNU', color: '#e4572e' }, { id: 1, name: 'Blue Heron', code: 'BLHU', color: '#1f6fb2' }, { id: 2, name: 'Oro Pacific', code: 'OROU', color: '#f2b134' }, { id: 3, name: 'Halden & Voss', code: 'HVSU', color: '#2a4d5e' },
  { id: 4, name: 'Verdant', code: 'VRDU', color: '#2f8f5b' }, { id: 5, name: 'Cormorant', code: 'CMTU', color: '#7a2f3a' }, { id: 6, name: 'Snowdrift', code: 'SNWU', color: '#e9ecef' }, { id: 7, name: 'Marigold', code: 'MRGU', color: '#f07f1b' },
  { id: 8, name: 'Kittiwake', code: 'KTWU', color: '#58b4c6' }, { id: 9, name: 'Rosalind', code: 'RSLU', color: '#d1496b' }, { id: 10, name: 'Ironbark', code: 'IRBU', color: '#8c5a3c' }, { id: 11, name: 'Plover Lease', code: 'PLVU', color: '#8d99a6' }];
export const TYPES = ['dry', 'hc', 'reefer', 'opentop', 'flat', 'tank', 'pair']; // pair = two 20 ft boxes
export const FLOW = ['import', 'export', 'transship', 'through', 'empty'];
// ISO 6346 check digit: letters count 10.. leaving out multiples of 11, weight 2^position, mod 11, mod 10
export function checkDigit(s) { let n = 0; for (let i = 0; i < 10; i++) { const c = s.charCodeAt(i); let v; if (c > 64) { v = c - 55; v += Math.floor((v - 1) / 10); } else v = c - 48; n += v * (1 << i); } return n % 11 % 10; }
export class Boxes {
  constructor(core) { this.core = core; const f = () => new Float32Array(MAX_BOX); this.n = 0; this.count = 0; this.serial = 100000 + hash(core.seed) % 700000; this.free = []; this.U = new Array(MAX_BOX).fill(null);
    this.alive = new Uint8Array(MAX_BOX); this.x = f(); this.y = f(); this.z = f(); this.ry = f(); this.px = f(); this.py = f(); this.pz = f(); this.pry = f(); this.tilt = f(); // sway while hanging (around the long axis)
    this.frame = new Int16Array(MAX_BOX).fill(-1); //   -1 world; k >= 0: x, y, z, ry are in the frame of ship slot k (sim.ships[k])
    this.moving = new Uint8Array(MAX_BOX); //          1 while something carries it (then the picture interpolates px..x)
    this.ver = new Uint32Array(MAX_BOX); this.version = 0; // ver grows whenever a box is put somewhere: redraw only those
    core.add(() => { for (let i = 0; i < this.n; i++) if (this.moving[i]) { this.px[i] = this.x[i]; this.py[i] = this.y[i]; this.pz[i] = this.z[i]; this.pry[i] = this.ry[i]; } });
  }
  // o: {type, line, flow, wt (tonnes), cargo, from, to, ...anything}
  make(o) { const i = this.free.length ? this.free.pop() : this.n < MAX_BOX ? this.n++ : -1; if (i < 0) return null; const L = LINES[o.line], num = () => { const s = L.code + String(this.serial += 1 + (this.serial * 7) % 13).padStart(6, '0').slice(-6); return `${s.slice(0, 4)} ${s.slice(4)} ${checkDigit(s)}`; };
    const u = { i, no: o.type == 'pair' ? [num(), num()] : [num()], at: null, hist: [], ...o }; this.U[i] = u; this.alive[i] = 1; this.count++; this.moving[i] = 0; this.frame[i] = -1; this.tilt[i] = 0; this.touch(i); return u; }
  drop(u) { this.alive[u.i] = 0; this.U[u.i] = null; this.count--; this.moving[u.i] = 0; this.free.push(u.i); this.touch(u.i); }
  touch(i) { this.ver[i] = ++this.version; }
  // put it down somewhere: `at` says where in words the program understands, e.g. {k:'yard', block, bay, row, tier} {k:'ship', ship, bay, row, tier} {k:'veh', v} {k:'crane', c} {k:'rail', wagon} {k:'dock', d}
  set(u, at, x, y, z, ry = 0, frame = -1) { const i = u.i; u.at = at; this.x[i] = this.px[i] = x; this.y[i] = this.py[i] = y; this.z[i] = this.pz[i] = z; this.ry[i] = this.pry[i] = ry; this.frame[i] = frame; this.moving[i] = 0; this.tilt[i] = 0; this.touch(i); }
  // something picks it up: from now on the carrier calls move() every tick
  lift(u, at) { u.at = at; this.moving[u.i] = 1; this.touch(u.i); }
  move(u, x, y, z, ry, tilt = 0) { const i = u.i; this.x[i] = x; this.y[i] = y; this.z[i] = z; this.ry[i] = ry; this.tilt[i] = tilt; }
  // out of a ship's frame into the world, without a visible jump
  toWorld(u, ship) { const i = u.i, c = Math.cos(ship.ry), s = Math.sin(ship.ry), x = this.x[i], z = this.z[i]; this.x[i] = this.px[i] = ship.x + x * c + z * s; this.z[i] = this.pz[i] = ship.z - x * s + z * c; this.y[i] = this.py[i] = ship.y + this.y[i]; this.ry[i] = this.pry[i] = this.ry[i] + ship.ry; this.frame[i] = -1; this.touch(i); }
  note(u, code, text) { u.hist.push({ clock: this.core.clock, code, text }); }
}
