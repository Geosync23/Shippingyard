// PLACES: good spots to stand. Positions come from the shared layout. A place may be a view, a thing, or the inside of a cabin.
import { Vector3 } from 'three'; import { bridge as eye } from '../shared/hull.js'; import * as L from '../shared/layout.js'; import { STREETS, GREEN, AREA, BUILDINGS } from '../shared/townplan.js';
const mid = o => [(o.x0 + o.x1) / 2, 0, (o.z0 + o.z1) / 2], reef = L.BLOCKS.find(b => b.use == 'reefer');
const busy = ui => { const a = (ui.sim.cranes || []).filter(c => c && c.kind == 'sts'); return a.find(c => c.state && !/idle|park|wait/.test(c.state)) || a[0]; };
const V = { pos: new Vector3(), target: new Vector3() };
export const cabin = (ui, c) => ({ name: `Crane ${c.id}, cabin`, sel: { kind: 'crane', id: c.id }, fov: 66, at: () => { const v = ui.E.view.cranes?.cabinView?.(c.id, V); if (!v) return null; const p = v.pos, dx = v.target.x - p.x, dy = v.target.y - p.y, dz = v.target.z - p.z; return { x: p.x, y: p.y, z: p.z, yaw: Math.atan2(-dz, dx), pitch: Math.max(-1.25, Math.atan2(dy, Math.hypot(dx, dz))) }; } });
export const bridge = (ui, s) => ({ name: `${s.name || 'Ship'}, bridge`, sel: { kind: 'ship', id: s.slot }, fov: 58, at: () => { const q = ui.sim.ships[s.slot]; if (q != s) return null; const b = eye(s.kind), x = b.x - 1.1, y = b.y + 1.68, c = Math.cos(s.ry), n = Math.sin(s.ry); return { x: s.x + x * c + .85 * n, y: s.y + y + x * (s.pitch || 0), z: s.z - x * n + .85 * c, yaw: s.ry, pitch: -.16 }; } });
// what is here? A short name for the ground under the finger
const inside = (o, x, z, m = 0) => x > o.x0 - m && x < o.x1 + m && z > o.z0 - m && z < o.z1 + m;
const inTown = (x, z) => { if (!inside(AREA, x, z)) return ''; if (inside(GREEN, x, z)) return GREEN.name; const s = STREETS.find(s => { const w = s.drive / 2 + s.walk + .5; return s.a[1] == s.b[1] ? Math.abs(z - s.a[1]) < w && x > Math.min(s.a[0], s.b[0]) && x < Math.max(s.a[0], s.b[0]) : Math.abs(x - s.a[0]) < w && z > Math.min(s.a[1], s.b[1]) && z < Math.max(s.a[1], s.b[1]); }); if (s) return s.name; const b = BUILDINGS.find(b => b.yard && x > b.yard[0] && x < b.yard[2] && z > b.yard[1] && z < b.yard[3]); return b ? `Yard of ${b.name}` : ''; };
export const areaName = (x, z) => { const t = inTown(x, z); if (t) return t; const b = L.BLOCKS.find(b => x > b.x0 && x < b.x1 && z < b.zs + 2 && z > b.zs - 28); if (b) return b.use == 'reefer' ? `Block ${b.id}, reefers` : `Block ${b.id}`; if (inside(L.OPS, x, z)) return 'Control building'; if (inside(L.WORKSHOP, x, z, 6)) return 'Workshop yard'; if (inside(L.PORTS_PARK, x, z, 4)) return 'Staff car park'; if (inside(L.CUSTOMS, x, z, 6)) return 'Customs yard'; if (inside(L.HUB, x, z)) return 'Magpie Parcels'; if (x > 451 && x < 690 && z > L.HUB.yardS.z0 && z < -100) return 'Trailer yard'; if (x > 451 && x < 690 && z > L.HUB.yardN.z0 && z < L.HUB.yardN.z1) return 'Van yard'; if (Math.abs(x - L.HARBOUR_ROAD) < 11 && z < -20) return 'Harbour Road'; if (x > -450 && x < 335) { if (z > -3 && z < 0) return 'Edge of the quay'; if (z > -42 && z <= -3) return 'Quay, tractors only'; if (z > -300 && z < -236) return 'Rail terminal'; if (z > -240 && z <= -42) return 'Yard road'; } if (x > 300 && x < 400 && z > -240 && z < -105) return 'Truck gate'; if (z > 0 && x < 340) return z > 620 ? 'Open sea' : 'Harbour basin'; if (x >= L.BASIN2.x0 && x <= L.BASIN2.x1 && z > L.BASIN2.z) return 'Old harbour'; if (z < -340) return x < 200 ? 'Fields north of the port' : 'Port Linnet, the town'; return x > 470 && z > -110 ? 'The old quarter' : ''; };
export const GROUPS = [['The port', p => !/:/.test(p.id) && !/^(hub|sorter|vans|old|cruise|gap|sea)$/.test(p.id) || /^port:/.test(p.id)], ['The parcel hub', p => /^hub|^sorter$|^vans$/.test(p.id)], ['Shops and businesses', p => /^biz:/.test(p.id)], ['Harbour and town', () => true]];
export const PLACES = [
  { id: 'port', flag: 'A', name: 'The whole port', look: { at: [-30, 0, -40], d: 620, yaw: 118, pitch: 32 } },
  { id: 'quay', flag: 'Q', name: 'Quay', look: { at: [-150, 8, -16], d: 170, yaw: 152, pitch: 17 } },
  { id: 'cabin', flag: 'C', name: 'Crane cabin', need: ui => busy(ui), inside: ui => busy(ui) && cabin(ui, busy(ui)) },
  { id: 'bridge', flag: 'B', name: "Ship's bridge", need: ui => ui.sim.ships.some(Boolean), inside: ui => { const q = ui.sim.ships.find(s => s && s.plan.kind == 'ocean') || ui.sim.ships.find(Boolean); return q && bridge(ui, q); } },
  { id: 'yard', flag: 'Y', name: 'Container yard', look: { at: [-40, 0, -150], d: 230, yaw: 60, pitch: 36 } },
  { id: 'reefers', flag: 'F', name: 'Reefers', look: { at: [(reef.x0 + reef.x1) / 2, 4, reef.zs - 14], d: 100, yaw: 48, pitch: 28 } },
  { id: 'gate', flag: 'G', name: 'Gate', look: { at: [340, 2, -142], d: 120, yaw: 40, pitch: 30 } },
  { id: 'rail', flag: 'R', name: 'Rail terminal', look: { at: [62, 3, -254], d: 170, yaw: 24, pitch: 24 } },
  { id: 'ops', flag: 'O', name: 'Control building', sel: () => ({ kind: 'building', id: 'ops' }), look: { at: [...mid(L.OPS).slice(0, 1), 10, mid(L.OPS)[2]], d: 90, yaw: 62, pitch: 26 } },
  { id: 'customs', flag: 'X', name: 'Customs', look: { at: mid(L.CUSTOMS), d: 76, yaw: 118, pitch: 38 } },
  { id: 'workshop', flag: 'W', name: 'Workshop', look: { at: mid(L.WORKSHOP), d: 110, yaw: 52, pitch: 30 } },
  { id: 'hub', flag: 'H', name: 'Parcel hub from above', look: { at: mid(L.HUB), d: 270, yaw: 90, pitch: 62 } },
  { id: 'sorter', flag: 'S', name: 'Sorter', look: { at: [530, 3, -268], d: 85, yaw: 300, pitch: 38 } },
  { id: 'vans', flag: 'V', name: 'Van docks', look: { at: [545, 1, L.HUB.z0 - 6], d: 105, yaw: 292, pitch: 26 } },
  { id: 'old', flag: 'D', name: 'Old harbour', look: { at: [(L.BASIN2.x0 + L.BASIN2.x1) / 2 + 30, 0, -10], d: 190, yaw: 68, pitch: 24 } },
  { id: 'cruise', flag: 'P', name: 'Cruise quay', look: { at: [(L.CRUISE.x0 + L.CRUISE.x1) / 2, 10, 5], d: 330, yaw: 118, pitch: 17 } },
  { id: 'gap', flag: 'L', name: 'Breakwater', look: { at: [L.SEA.gap.x + 40, 4, L.SEA.gap.z], d: 620, yaw: 205, pitch: 17 } },
  { id: 'sea', flag: 'E', name: 'From the sea', look: { at: [40, 10, 60], d: 700, yaw: 78, pitch: 11 } },
];
