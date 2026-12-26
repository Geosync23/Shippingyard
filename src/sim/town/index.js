// THE TOWN in the simulation: sim.town. Everything of the town hangs its part under it (list TOWN below: one line per part). Contract: docs/TOWN.md, section "town" of INTERFACES.md
// A part is made with make(sim, town) and may have start(o), report(), ui(). All are made first (roads, trade, folk), then all are started in the same order.
import { Signal } from '../core.js'; import { HOMES, SHOPS, SHOP, BUILDING, floorY } from '../../shared/townplan.js';
import { roads } from './roads.js'; import { courier } from './courier.js'; import { works } from './works.js'; import { dogs } from './dogs.js'; import { trade } from './trade/index.js'; import { folk } from './folk.js'; import { money } from './money.js';
export const TOWN = [
  ['money', money], // purses, tills, wages, rent (folk)
  ['roads', roads], // streets, parking (landside)
  ['works', works], // building sites of block D (landside)
  ['dogs', dogs], // dogs at home and on the lead, children beside visitors (landside)
  ['courier', courier], // parcels from the van to the door (landside)
  ['trade', trade], // lots, shops, stock, tills (hubsim)
  ['folk', folk], // residents (crew)
];
export const town = sim => {
  const { core } = sim, T = { sim, biz: {}, home: {}, watch: { b: null, f: 0 }, changed: new Signal() };
  for (const h of HOMES) T.home[h.id] = { id: h.id, plan: h, people: [], store: { fridge: [], pantry: [], bath: [], wardrobe: [], shelf: [], bin: [] }, placed: [], post: [], bills: 0, log: [] };
  // which floor is open in the picture. People on closed floors are not drawn and do not take steps: their walks indoors are waiting times. The picture calls look(), nothing else changes with it
  T.look = (b, f = 0) => { if (T.watch.b === b && T.watch.f === f) return; T.watch.b = b; T.watch.f = f; T.changed.fire(); };
  T.seen = (b, f) => T.watch.b === b && T.watch.f === f;
  T.isOpen = (id, minute = core.minute) => { const s = SHOP[id]; return !!s && minute >= s.hours[0] && minute < s.hours[1]; };
  T.grid = (b, f) => `t:${b}:${f}`; T.floorY = (b, f) => floorY(BUILDING[b], f);
  T.address = id => { const h = T.home[id]?.plan; return h ? `${h.house} ${h.street}${h.flat ? ', flat ' + h.flat : ''}` : ''; };
  T.homelog = (id, text, o) => { const L = T.home[id].log; L.push({ clock: core.clock, text, ...o }); if (L.length > 40) L.shift(); };
  for (const [name, make] of TOWN) { const p = make(sim, T); if (p) T[name] = p; }
  T.start = o => { T.folk?.settle?.(); /* households first: the others count on them */ for (const [name] of TOWN) T[name]?.start?.(o); };
  T.report = () => { const r = {}; for (const [name] of TOWN) { const q = T[name]?.report?.(); if (q) r[name] = q; } return r; };
  T.ui = () => ({ sentence: T.folk?.ui?.()?.sentence || '', shops: SHOPS.map(s => ({ id: s.id, name: s.name, open: T.isOpen(s.id) })) });
  return T; };
