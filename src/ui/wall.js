// What the big screens show, by name. Dark ground, large type: they are read from across a room.
import { drawYard, drawBerths, drawHub, DARK as C } from './draw.js'; import { FONT, hm, num } from './dom.js';
const BAD = '#ff8a80', U = (ui, k) => ui.ctl?.data(k) || {}, at = (g, x, y, f) => { g.save(); g.translate(x, y); f(); g.restore(); };
const head = (g, w, t, ui) => { g.fillStyle = '#ffc600'; g.fillRect(0, 0, w, 40); g.fillStyle = '#14212c'; g.font = `800 24px ${FONT}`; g.textBaseline = 'middle'; g.textAlign = 'left'; g.fillText(t, 14, 22); g.textAlign = 'right'; g.fillText(hm(ui.sim.clock), w - 14, 22); };
const rows = (g, w, h, L) => { g.font = `600 22px ${FONT}`; L.slice(0, Math.floor((h - 50) / 34)).forEach((r, i) => { const y = 64 + i * 34; if (i % 2) { g.fillStyle = C.land; g.fillRect(0, y - 17, w, 34); } g.textAlign = 'left'; g.fillStyle = r[2] || C.ink; g.fillText(String(r[0]), 14, y, w - 160); g.textAlign = 'right'; g.fillText(String(r[1] ?? ''), w - 14, y, 130); }); if (!L.length) { g.textAlign = 'left'; g.fillStyle = C.mut; g.fillText('Nothing to report', 14, 66); } };
const tiles = (g, w, h, T) => { const cw = w / Math.max(1, Math.min(3, T.length)), rh = (h - 44) / Math.max(1, Math.ceil(T.length / 3)); T.forEach(([v, t], i) => { const x = (i % 3) * cw + 16, y = 50 + Math.floor(i / 3) * rh; g.textAlign = 'left'; g.fillStyle = C.ink; g.font = `800 ${Math.min(76, rh * .52)}px ${FONT}`; g.fillText(v, x, y + rh * .36, cw - 24); g.font = `600 19px ${FONT}`; g.fillStyle = C.mut; g.fillText(t, x, y + rh * .74, cw - 20); }); };
export const WALL = {
  yard(g, w, h, ui) { head(g, w, 'Yard', ui); at(g, 0, 46, () => drawYard(g, w, h - 50, ui.sim, { C })); },
  berths(g, w, h, ui) { head(g, w, 'Berths', ui); at(g, 6, 44, () => drawBerths(g, w - 12, h - 48, ui.sim, U(ui, 'terminal').calls, { C, back: 180, ahead: 900 })); },
  cranes(g, w, h, ui) { head(g, w, 'Quay cranes', ui); rows(g, w, h, (ui.sim.cranes || []).filter(c => c && (c.kind == 'sts' || c.kind == 'mhc')).map(c => [`${c.id}  ${ui.sim.ships[c.ship]?.name || ''}`, `${c.moves || 0} moves`, c.state == 'broken' ? BAD : null])); },
  gate(g, w, h, ui) { head(g, w, 'Gate', ui); rows(g, w, h, (U(ui, 'gate').lanes || []).map(l => [`${l.id}  ${l.text || ''}`, l.vehicle != null ? 'truck' : 'free'])); },
  rail(g, w, h, ui) { head(g, w, 'Rail', ui); rows(g, w, h, (U(ui, 'rail').trains || []).map(t => [`${t.name || t.id}  ${t.state || ''}`, `${t.done ?? 0} of ${t.total ?? 0}`])); },
  alarms(g, w, h, ui) { head(g, w, 'Alarms', ui); rows(g, w, h, (ui.ctl?.alarms() || []).map(a => [a.text, hm(a.clock), a.level == 'bad' ? BAD : null])); },
  hub(g, w, h, ui) { head(g, w, 'Magpie Parcels', ui); at(g, 0, 60, () => drawHub(g, w, h - 70, ui.sim, U(ui, 'hub'), { C })); },
  sorter(g, w, h, ui) { head(g, w, 'Sorter', ui); const s = U(ui, 'hub').sorter || {}; tiles(g, w, h, [[num(s.rate), 'parcels an hour'], [Math.round((s.load || 0) * 100) + '%', 'trays filled'], [num(s.recirc), 'second time round']]); },
  vans(g, w, h, ui) { head(g, w, 'Van waves', ui); rows(g, w, h, (U(ui, 'hub').waves || []).map(v => [`${v.name}  ${v.state || ''}`, typeof v.at == 'number' ? hm(v.at) : v.at])); },
  kpi(g, w, h, ui) { head(g, w, 'Today', ui); tiles(g, w, h, ui.ctl?.kpi() || []); },
  none(g, w, h, ui) { head(g, w, 'Port Linnet', ui); },
};
