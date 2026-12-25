// THE EMPTIES DEPOT: eleven columns of empty boxes, six high, and three handlers with a side grip that stack them. Trucks come in from the aisle road in the north and leave over the junction in the south.
import { DEPOT as D, depotX, depotZ, stand } from '../../shared/termplan.js'; import { H } from './machine.js';
const OUT = 1.4, LEN = 7.6;
export function makeDepot(T) { const { sim } = T, { core, boxes, traffic: R } = sim;
  const cols = Array.from({ length: D.cols }, () => Array.from({ length: D.deep }, () => [])), stops = D.stops.map((s, i) => ({ ...s, i, x: D.truckX, busy: null, jobs: [] })), W = { cols, stops, handlers: [], moves: 0, gate: null, out: null, stage: null, near: 0, pending: 0, ours: 0 }; // trucks on their way or waiting, and yard tractors among them
  const height = s => { let y = 0; for (const u of s) y += H(u); return y; }, n = c => { let k = 0; for (const s of cols[c]) k += s.length; return k; }, CAP = D.deep * D.high;
  W.count = () => { let k = 0; for (let c = 0; c < D.cols; c++) k += n(c); return k; }; W.cap = CAP * D.cols;
  const front = c => { for (let r = D.deep - 1; r >= 0; r--) if (cols[c][r].length) return r; return -1; }; //  the row a handler can reach
  const next = c => { let r = Math.max(0, front(c)); if (cols[c][r].length >= D.high) r++; return r; }; //        the row where the next box goes
  W.place = (u, c) => { const r = next(c); if (r >= D.deep) return false; const s = cols[c][r], y = height(s); s.push(u); boxes.set(u, { k: 'depot', col: c, row: r, tier: s.length - 1 }, depotX(r), y, depotZ(c), -Math.PI / 2); return true; };
  const colFor = (s, kind) => { let best = -1, bs = 1e9; for (let c = s.cols[0]; c <= s.cols[1]; c++) { const k = n(c); if (kind == 'put' ? k >= CAP - 1 : k < 1) continue; const q = Math.abs(depotZ(c) - s.z) * .6 + (kind == 'put' ? k : -k) * .6; if (q < bs) { bs = q; best = c; } } return best; };
  // ---- the truck's side. j = {kind: 'put'|'take', u (put)}; a take brings any empty box
  W.has = () => W.count() > 12;
  W.visit = function* (v, j) { const t = v.kind == 'tractor' ? 1 : 0; W.pending++; W.ours += t; try { yield* visit(v, j); } finally { W.pending--; W.ours -= t; } };
  // way in: southbound lane of Y40>Y30, then off the road. A truck sets out only when a stop or the waiting place (stage, north of the first stop) will be free for it, a stop is given on arrival. Nobody waits in the short links of the aisle: their tails stand in junctions
  const STAGE = -190, open = k => stops.reduce((n, q) => n + (!q.busy && colFor(q, k) >= 0 ? 1 : 0), W.stage ? 0 : 1);
  function* visit(v, j) { let s = null; const free = () => stops.filter(q => !q.busy && colFor(q, j.kind) >= 0).sort((a, b) => a.i - b.i)[0], go = () => W.near < open(j.kind); while (!go()) yield* T.rest(v, go); W.near++; let near = true, stage = false; const here = () => { if (near) { near = false; W.near--; } }, take = () => { if ((s = free())) { s.busy = v; here(); } return s; };
    j.v = v; try { yield* T.drive(v, R.at('Y40>Y30', -342.6, -213.5)); yield () => !W.gate && !(W.out && W.out.z < -122) && (take() || !W.stage); W.gate = v; const P = [[v.x, v.z], [-344.5, -208], [-353, -197]];
      if (!s) { W.stage = v; stage = true; here(); yield* R.follow(v, [P[0], P[1], [-354, -203], [-363, -197], [D.truckX, STAGE]], { v: 4 }); W.gate = null; yield () => !W.gate && !(W.out && W.out.z < -122) && take(); W.gate = v; W.stage = null; stage = false; P.length = 0; P.push([v.x, v.z]); }
      const f = s.z + stand(v.K); if (s.i == 0) { if (v.z < -193) P.push([-364.5, -189]); P.push([D.truckX - .5, -181], [D.truckX, -172]); } else { const z = D.stops[s.i - 1].z + stand(v.K) + 1; P.push(v.x < -362 ? [D.passX, -174] : [D.passX, -189], [D.passX, z - 4], [D.truckX + 3, z + 5], [D.truckX - .6, z + 11]); } P.push([D.truckX, f]);
      yield* R.follow(v, P, { v: 4.5 }); W.gate = null; s.jobs.push(j); yield () => j.done;
      // out: past the others and over the junction Y00, which is booked like by any other vehicle
      yield () => !W.out && (s.i == 2 || !W.gate); W.out = v; const L = R.lanes.get('Y10>Y00:0|Y00>Y01:0'), J = L.junction, e = { lane: R.lanes.get('Y00>Y01:0'), s: 22 }, E = e.lane.at(22, {});
      if (s.i < 2) { const go = [[v.x, v.z], [D.passX - 5, v.z + 8], [D.passX, v.z + 15]]; if (s.i == 0) go.push([D.passX, -130]); go.push([D.passX, -112]); yield* R.follow(v, go, { v: 4.5 }); s.busy = null; }
      yield () => !J.busy.some(b => b.v != v && (b.L.hit.has(L) || b.L == L)) && R.room(e, 26); const book = { v, L }; J.busy.push(book); const h = [[v.x, v.z]]; if (s.i < 2) h.push([-355.5, -99], [-349, -89]); else h.push([D.truckX + 1.2, -98], [-361, -89], [-352, -83.4]); h.push([-341, -79.5], [-331, -78.1], [E.x, E.z]); try { yield* R.follow(v, h, { v: 5 }); R.join(v, e); } finally { J.busy.splice(J.busy.indexOf(book), 1); }
    } finally { if (s.busy == v) s.busy = null; if (W.gate == v) W.gate = null; if (W.out == v) W.out = null; if (near) W.near--; if (stage) W.stage = null; const i = s.jobs.indexOf(j); if (i >= 0) s.jobs.splice(i, 1); } }
  // ---- the handler's side. h = underside of the spreader, th = where it shall go
  const TRAVEL = 4.2, xs = r => depotX(r) + OUT, xt = D.truckX - OUT, raise = (v, y) => { v.th = y; }, up = v => () => Math.abs(v.h - v.th) < .03;
  // backs away from where it stands (heading east or west) into the lane x = laneX, facing towards z1
  function* back(v, z1) { const z = v.z, e = Math.cos(v.ry) > 0 ? -1 : 1, d = z1 > z ? -1 : 1, x = v.x + e * LEN, far = d < 0 ? Math.min(z - 8, z1 - 17) : Math.max(z + 8, z1 + 17); yield* R.follow(v, [[x, z], [x + e * 2, z], [D.laneX - e * 1.5, z + d * 1.6], [D.laneX, z + d * 7], [D.laneX, far]], { reverse: true, v: 2.8 }); }
  // forward along the lane, then a quarter turn to stand 2.5 m before x, z. e: 1 = heading east, -1 = west
  function* ahead(v, x, z, e) { const s = Math.sign(z - v.z) || 1; yield* R.follow(v, [[v.x, v.z], [v.x, z - s * 7], [v.x + e * 1.8, z - s * 2], [v.x + e * 6, z], [x - e * 2.5, z]], { v: 3.8 }); }
  function* creep(v, x) { yield* R.follow(v, [[v.x, v.z], [x, v.z]], { v: 1.2, careful: false }); }
  const leave = j => core.run((function* () { yield 3; j.done = true; })(), 'depot'); //   the truck may go when the handler has backed off a little
  const hold = (v, u) => { v.load = u; boxes.lift(u, { k: 'veh', v }); v.turn = Math.cos(boxes.ry[u.i] - v.ry - Math.PI / 2) < 0 ? Math.PI : 0; };
  function* handler(v) { const s = v.post; for (; ;) { yield () => s.jobs.some(j => !j.done && !j.served); yield* T.ready(v); const j = s.jobs.find(q => !q.done && !q.served), t = j.v, c = colFor(s, j.kind); if (c < 0) { yield 5; continue; } j.served = true; v.job = 'Stacking empties';
      yield* core.job('empty.move', { v, unit: j.u, kind: j.kind }, function* () { const q = T.boxOn(t);
        if (j.kind == 'put') { const u = j.u; raise(v, q.y + H(u) + .5); yield* back(v, q.z); yield* ahead(v, xt, q.z, 1); yield up(v); yield* creep(v, xt); raise(v, q.y + H(u)); yield up(v); yield 1; T.unload(t); hold(v, u); raise(v, q.y + H(u) + .7); yield up(v); boxes.note(u, 'depot', 'Taken off the truck at the empties depot'); leave(j);
          const r = next(c), y = height(cols[c][r]) + H(u); yield* back(v, depotZ(c)); raise(v, y + .5); yield* ahead(v, xs(r), depotZ(c), -1); yield up(v); yield* creep(v, xs(r)); raise(v, y); yield up(v); yield .8; v.load = null; W.place(u, c); boxes.note(u, 'depot', `Stacked with the empties, column ${c + 1}`); core.emit('box.moved', { u, by: v.id }); raise(v, y + .5); yield up(v); }
        else { const r = front(c), st = cols[c][r], u = st[st.length - 1], y = height(st); raise(v, Math.max(TRAVEL, y + .5)); yield* back(v, depotZ(c)); yield* ahead(v, xs(r), depotZ(c), -1); yield up(v); yield* creep(v, xs(r)); raise(v, y); yield up(v); yield 1; st.pop(); hold(v, u); j.u = u; raise(v, y + .4); yield up(v);
          yield* back(v, q.z); raise(v, q.y + H(u) + .6); yield* ahead(v, xt, q.z, 1); yield up(v); yield* creep(v, xt); raise(v, q.y + H(u)); yield up(v); yield .8; v.load = null; T.load(t, u); boxes.note(u, 'depot', `Taken from the empties depot, on ${T.vname(t)}`); core.emit('box.moved', { u, by: v.id }); raise(v, v.h + .5); yield up(v); leave(j); } });
      W.moves++; v.job = 'Waiting for the next truck'; } }
  W.step = dt => { for (const v of W.handlers) { const d = v.th - v.h, m = dt * (v.load ? .95 : 1.3); v.h += Math.abs(d) < m ? d : Math.sign(d) * m; if (v.load) { const u = v.load; const o = OUT + v.v * .1 * (v.gear || 1); boxes.move(u, v.x + Math.cos(v.ry) * o, v.h - H(u), v.z - Math.sin(v.ry) * o, v.ry + v.turn + Math.PI / 2); } } };
  W.start = () => { stops.forEach((s, i) => { const v = R.make({ kind: 'empty', no: 61 + i, post: s, h: 1.4, th: 1.4, turn: 0, out: OUT, job: 'Waiting for the next truck', name: 'Empty handler ' + (i + 1) }); R.put(v, xt - 2.5, s.z, 0); W.handlers.push(v); core.run(handler(v), 'handler ' + (i + 1)); }); };
  return W; }
