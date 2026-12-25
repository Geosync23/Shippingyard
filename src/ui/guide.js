// WHAT THE MAIN MENU SAYS about this place. Only content: name, choices, tutorial, moments, and where the camera goes. The frame is menu.js; another place (a cafe, a shop) brings its own file like this one.
// shot(ui) -> {at, d, yaw, pitch, sel?, track?() -> [x, y, z]}: sel gets the marker, track keeps the camera on something that moves
import { hm, num, DAYS, plural } from './dom.js'; import { HUB } from '../shared/layout.js'; import { LINES } from '../sim/boxes.js';
const ours = v => v.kind == 'van' && v.z < HUB.z0 + 5 && v.z > HUB.z0 - 60 && v.x > HUB.x0 - 30 && v.x < HUB.x1 + 40; // a van in the yard of the hub
const S = ui => ui.sim, hubMid = [(HUB.x0 + HUB.x1) / 2, 2, (HUB.z0 + HUB.z1) / 2];
const boxAt = (ui, id) => () => { const p = ui.E.posOf({ kind: 'box', id }); return p && [p.x, p.y + 1, p.z]; };
const berthed = ui => S(ui).ships.filter(s => s && /berthed/.test(s.state || 'berthed') && s.z < 40), working = ui => (S(ui).cranes || []).filter(c => c && c.kind == 'sts' && c.load?.no);
// a good box to talk about: on a ship if one is in, on top of its stack, with something nice inside; else one in the yard
function anyBox(ui) { const B = S(ui).boxes, slots = new Set(berthed(ui).map(s => s.slot)); let best = -1, bs = -1; for (let i = 0; i < B.n; i++) { const u = B.U[i]; if (!B.alive[i] || !u || B.moving[i] || u.type != 'dry' && u.type != 'hc') continue; const on = slots.has(B.frame[i]), v = (on ? 40 : u.at?.k == 'yard' ? 10 : -90) + B.y[i] + (u.cargo?.lines?.length ? 8 : 0) + (i * 7 % 13) / 4 + (on ? -Math.abs(B.x[i] - 20) / 12 : u.at?.row == 0 ? 5 : 0); if (v > bs) { bs = v; best = i; } } return best; }
const moving = ui => S(ui).ships.find(s => s && /fairway|swing|berthing|leaving/.test(s.state)), soon = ui => (ui.ctl.data('terminal')?.calls || []).some(c => { const now = S(ui).clock, a = c.eta - 200 - now, b = c.etd - now; return /planned|coming/.test(c.state) && a > -200 && a < 150 || /working|lashing/.test(c.state) && b < 150; });
const contents = u => u?.cargo?.text || (typeof u?.cargo == 'string' ? u.cargo : ''), lineName = u => LINES[u?.line]?.name;
export const PLACE = {
  name: ['Port', 'Linnet'], home: { at: [-30, 0, -40], d: 620, yaw: 118, pitch: 32 },
  facts(ui) { const s = S(ui), B = s.boxes, n = s.ships.filter(q => q && q.z < 60 && Math.abs(q.x) < 500).length; return `${hm(s.minute)} on a ${DAYS[s.day % 7]}. ${num(B.count)} boxes, ${n ? plural(n, 'ship') + ' in port' : 'the quay is waiting for a ship'}`; },
  tour: [{ at: [-30, 0, -60], d: 560, yaw: 118, pitch: 30 }, { at: [-140, 8, -16], d: 210, yaw: 150, pitch: 17 }, { at: [-40, 0, -150], d: 240, yaw: 60, pitch: 34 }, { at: [...hubMid], d: 270, yaw: 78, pitch: 48 }, { at: [40, 10, 60], d: 620, yaw: 82, pitch: 12 }],
  // the choices on the first page. color: the paint of that container
  choices: [
    { go: 'watch', pic: 'look', color: '#17639a', name: 'Watch the port', line: 'No goal and no hurry. Pick a moment, zoom in, tap anything' },
    { act: 'story', pic: 'parcel', color: '#a8431a', name: 'Follow a package', line: 'One thing, from the ship to the van. You go with it', need: ui => S(ui).story?.next && S(ui).story?.follow },
    { go: 'how', pic: 'ask', color: '#1f7450', name: 'How it works', line: 'Five short pages, then you know your way about a port' },
    { go: 'set', pic: 'set', color: '#43525e', name: 'Settings', line: 'Picture, news line, looking about' }],
  how: [
    { t: 'Every box is real', p: 'Each container has a number, an owner and something inside. It is the same box on the ship, on the truck and in the yard. Nothing here is just for show.', s: [['tap', 'Tap a box: see what is in it and where it goes'], ['look', 'Press Follow and go with it']],
      shot(ui) { const i = this.i = anyBox(ui); if (i < 0) return PLACE.home; return { sel: { kind: 'box', id: i }, track: boxAt(ui, i), d: 62, yaw: 122, pitch: 24 }; },
      fields(ui) { const u = S(ui).boxes.U[this.i]; return u ? [['Box', u.no[0]], ['Belongs to', lineName(u)], ['Inside', contents(u)]] : []; } },
    { t: 'One box at a time', p: 'A quay crane lifts a box off the ship and sets it on a tractor. The tractor takes it to the yard, another crane stacks it there. Then the next one, day and night, until the ship is empty.', s: [['crane', 'Tap a crane and sit in its cabin'], ['clock', 'Speed 16 or 40: a whole ship in a few minutes']],
      shot(ui) { const c = this.c = working(ui)[0] || (S(ui).cranes || []).find(c => c && c.kind == 'sts'); if (!c) return { at: [-140, 6, -20], d: 190, yaw: 140, pitch: 20 }; let y = 16, z = c.trolley || 0; return { sel: { kind: 'crane', id: c.id }, nomark: true, track: () => { y += (Math.max(5, (c.hoist ?? 16) - 3) - y) * .04; z += ((c.trolley ?? 0) * .6 - 4 - z) * .04; return [c.x, y, z]; }, d: 150, yaw: 108, pitch: 13 }; },
      fields(ui) { const c = this.c; return c ? [['Crane', c.id], ['On the hook', c.load?.no ? contents(c.load) || c.load.no[0] : c.lid ? 'A hatch cover' : 'Going back for the next'], ['Moves so far', c.moves ? num(c.moves) : null]] : [['In the yard', `${num(ui.rec.rows.at(-1)?.yard)} boxes`]]; } },
    { t: 'Then it gets small', p: 'Next door, Magpie Parcels opens the containers. Belts carry the parcels to a sorter. It reads every label once and drops each parcel into the right chute.', s: [['look', 'Come close from above and the roof comes off'], ['scan', 'Tap a parcel to read its label']], hub: true,
      shot: () => ({ at: [530, 3, -268], d: 92, yaw: 300, pitch: 40 }), fields(ui) { const h = ui.ctl.data('hub'), s = h?.sorter; return h ? [['Sorted just now', s?.rate ? `${num(s.rate)} an hour` : null], ['Doors at work', num((h.doors || []).filter(d => d.vehicle != null).length)]] : []; } },
    { t: 'And then to the door', p: 'Vans leave in the morning, each with its own round of streets. Somewhere between a million things there is one teapot that somebody is waiting for.', s: [['parcel', 'Look inside a parcel: the goods are really there'], ['van', 'Follow a van until it leaves for the town']], hub: true,
      shot(ui) { const L = S(ui).traffic.list, v = L.find(v => ours(v) && v.v > 1) || L.find(ours); this.v = v; return v ? { sel: { kind: 'vehicle', id: v.id }, track: () => v.alive ? [v.x, 1.5, v.z] : null, d: 42, yaw: 300, pitch: 22 } : { at: [545, 1, HUB.z0 - 6], d: 100, yaw: 292, pitch: 24 }; },
      fields(ui) { const h = ui.ctl.data('hub'), w = h?.waves?.find(w => typeof w.at == 'number' && w.at > S(ui).clock) || h?.waves?.at(-1); return h ? [[w?.at > S(ui).clock ? 'Next wave' : 'Last wave', w ? `${w.name || ''} ${typeof w.at == 'number' ? hm(w.at) : ''}`.trim() : ''], ['Vans in the yard', S(ui).traffic.list.filter(ours).length || null]].filter(f => f[1]) : []; } },
    { t: 'Getting about', p: 'The clock runs faster than yours, and you set how fast. Everything goes on whether you look or not.', s: [['turn', 'One finger turns the view'], ['drag', 'Two fingers move it, pinch to zoom'], ['clock', 'Pause, 1, 4, 16 or 40 at the top'], ['places', 'Places, control room and film are at the bottom']], bars: true, shot: () => ({ at: [-30, 0, -60], d: 520, yaw: 118, pitch: 30 }) }],
  // moments. m: minute of the day; until(ui): true when it is there; none of the two: as it is now
  moments: [
    { id: 'now', name: 'Right now', line: 'Just let me look', shot: () => PLACE.home },
    // only offered when a ship moves within the next hours of the clock: waiting for it must not take minutes
    { id: 'ship', name: 'A ship on the move', line: 'Two tugs, one pilot and very little room', pic: 'ship', until: ui => !!moving(ui), need: ui => moving(ui) || soon(ui), shot(ui) { const s = moving(ui); return s ? { sel: { kind: 'ship', id: s.slot }, follow: true, track: () => [s.x, 10, s.z], d: s.plan.loa * 1.6, yaw: 112, pitch: 16 } : { at: [-150, 5, 200], d: 620, yaw: 96, pitch: 17 }; } },
    { id: 'cranes', name: 'All cranes at work', line: 'Count the boxes, if you can', pic: 'crane', until: ui => working(ui).length >= 2, shot: ui => { const c = working(ui)[0]; return { at: [c ? c.x : -120, 12, -10], d: 230, yaw: 140, pitch: 17 }; } },
    { id: 'dusk', name: 'Lights on the quay', line: 'The sun goes, the shift does not', m: 1258, shot: () => ({ at: [-60, 6, -30], d: 420, yaw: 112, pitch: 15 }) },
    { id: 'train', name: 'The train is loaded', line: 'A long line of wagons and somebody with a list', pic: 'train', until: ui => S(ui).rail?.trains?.some(t => t.state == 'working'), shot: ui => { const t = S(ui).rail?.trains?.find(t => t.state == 'working'), c = t?.cars?.[t.cars.length >> 1]; return { at: [c?.x ?? -60, 4, -258], d: 125, yaw: 36, pitch: 19 }; }, need: ui => S(ui).rail },
    { id: 'night', name: 'The night sort', line: 'While the town sleeps, its parcels run in circles', m: 125, shot: () => ({ at: [535, 3, -262], d: 118, yaw: 300, pitch: 44 }), need: ui => S(ui).hub },
    { id: 'vans', name: 'The vans leave', line: 'Everybody at once, before the coffee is cold', m: 440, shot: () => ({ at: [540, 1, HUB.z0 - 12], d: 120, yaw: 296, pitch: 26 }), need: ui => S(ui).hub },
    { id: 'film', name: 'Show me round', line: 'Sit back. The camera knows the way', pic: 'film', film: true }],
};
