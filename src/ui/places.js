// PLACES: good spots to stand. Positions come from the shared layout. A place may be a view, a thing, or the inside of a cabin.
import { Vector3 } from 'three'; import { bridge as eye } from '../shared/hull.js'; import * as L from '../shared/layout.js';
const mid = o => [(o.x0 + o.x1) / 2, 0, (o.z0 + o.z1) / 2], reef = L.BLOCKS.find(b => b.use == 'reefer');
const busy = ui => { const a = (ui.sim.cranes || []).filter(c => c && c.kind == 'sts'); return a.find(c => c.state && !/idle|park|wait/.test(c.state)) || a[0]; };
const V = { pos: new Vector3(), target: new Vector3() };
export const cabin = (ui, c) => ({ name: `Crane ${c.id}, cabin`, sel: { kind: 'crane', id: c.id }, fov: 66, at: () => { const v = ui.E.view.cranes?.cabinView?.(c.id, V); if (!v) return null; const p = v.pos, dx = v.target.x - p.x, dy = v.target.y - p.y, dz = v.target.z - p.z; return { x: p.x, y: p.y, z: p.z, yaw: Math.atan2(-dz, dx), pitch: Math.max(-1.25, Math.atan2(dy, Math.hypot(dx, dz))) }; } });
export const bridge = (ui, s) => ({ name: `${s.name || 'Ship'}, bridge`, sel: { kind: 'ship', id: s.slot }, fov: 58, at: () => { const q = ui.sim.ships[s.slot]; if (q != s) return null; const b = eye(s.kind), x = b.x + 1.1, y = b.y + 1.68, c = Math.cos(s.ry), n = Math.sin(s.ry); return { x: s.x + x * c, y: s.y + y + x * (s.pitch || 0), z: s.z - x * n, yaw: s.ry, pitch: -.16 }; } });
export const PLACES = [
  { id: 'port', flag: 'A', name: 'The whole port', look: { at: [-30, 0, -40], d: 620, yaw: 118, pitch: 32 } },
  { id: 'quay', flag: 'Q', name: 'Quay', look: { at: [-150, 8, -16], d: 170, yaw: 152, pitch: 17 } },
  { id: 'cabin', flag: 'C', name: 'Crane cabin', need: ui => busy(ui), inside: ui => busy(ui) && cabin(ui, busy(ui)) },
  { id: 'bridge', flag: 'B', name: "Ship's bridge", need: ui => ui.sim.ships.some(Boolean), inside: ui => { const q = ui.sim.ships.find(s => s && s.plan.kind == 'ocean') || ui.sim.ships.find(Boolean); return q && bridge(ui, q); } },
  { id: 'yard', flag: 'Y', name: 'Container yard', look: { at: [-40, 0, -150], d: 230, yaw: 60, pitch: 36 } },
  { id: 'reefers', flag: 'F', name: 'Reefers', look: { at: [(reef.x0 + reef.x1) / 2, 4, reef.zs - 14], d: 100, yaw: 48, pitch: 28 } },
  { id: 'gate', flag: 'G', name: 'Gate', look: { at: [340, 2, -142], d: 120, yaw: 40, pitch: 30 } },
  { id: 'rail', flag: 'R', name: 'Rail terminal', look: { at: [-60, 3, -258], d: 170, yaw: 24, pitch: 24 } },
  { id: 'ops', flag: 'O', name: 'Control building', sel: () => ({ kind: 'building', id: 'ops' }), look: { at: [...mid(L.OPS).slice(0, 1), 10, mid(L.OPS)[2]], d: 90, yaw: 62, pitch: 26 } },
  { id: 'customs', flag: 'X', name: 'Customs', look: { at: mid(L.CUSTOMS), d: 90, yaw: 60, pitch: 32 } },
  { id: 'workshop', flag: 'W', name: 'Workshop', look: { at: mid(L.WORKSHOP), d: 110, yaw: 52, pitch: 30 } },
  { id: 'hub', flag: 'H', name: 'Parcel hub from above', look: { at: mid(L.HUB), d: 270, yaw: 90, pitch: 62 } },
  { id: 'sorter', flag: 'S', name: 'Sorter', look: { at: [mid(L.HUB)[0], 3, mid(L.HUB)[2] + 4], d: 62, yaw: 62, pitch: 34 } },
  { id: 'vans', flag: 'V', name: 'Van docks', look: { at: [545, 1, L.HUB.z0 - 6], d: 105, yaw: 292, pitch: 26 } },
  { id: 'old', flag: 'D', name: 'Old harbour', look: { at: [(L.BASIN2.x0 + L.BASIN2.x1) / 2 + 30, 0, -10], d: 190, yaw: 68, pitch: 24 } },
  { id: 'cruise', flag: 'P', name: 'Cruise quay', look: { at: [(L.CRUISE.x0 + L.CRUISE.x1) / 2, 10, 5], d: 330, yaw: 118, pitch: 17 } },
  { id: 'gap', flag: 'L', name: 'Breakwater', look: { at: [L.SEA.gap.x, 4, L.SEA.gap.z], d: 330, yaw: 62, pitch: 15 } },
  { id: 'sea', flag: 'E', name: 'From the sea', look: { at: [40, 10, 60], d: 700, yaw: 78, pitch: 11 } },
];
