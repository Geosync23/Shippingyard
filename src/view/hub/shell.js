// THE BUILDING FROM OUTSIDE: walls, docks, roof with skylights and solar cells, the office front with the bird. Everything here can be cut open (mats.js).
import * as THREE from 'three';
import { Builder, Signs, m } from '../../kit.js'; import { HUB } from '../../shared/layout.js'; import { C, EAVE, shellMat, shellGlass, cutSigns } from './mats.js';
const { x0: X0, x1: X1, z0: Z0, z1: Z1, floor: F } = HUB, PI = Math.PI; export const OFFX = 480; // east of this line the hall with its saw-tooth roof, west of it the office block
export const TEETH = 9, TD = (Z1 - Z0) / TEETH, LOW = EAVE + .15, HIGH = 13.5;
// the bird: head and back black, belly white, wing teal, a gold coin in the beak
export function magpie(x, w, h, o = {}) { const s = Math.min(w / 100, h / 100); x.save(); x.translate(w / 2 - 50 * s, h / 2 - 50 * s); x.scale(s, s);
  const p = (c, d) => { x.fillStyle = c; x.fill(new Path2D(d)); }, ink = o.ink || '#10181c', wh = o.white || '#ffffff', wing = o.wing || '#19a0a0', gold = '#ffc629';
  p(wing, 'M8 96 L37 57 L49 66 Z'); p(ink, 'M4 88 L33 52 L42 60 Z');
  p(ink, 'M30 62 C28 40 44 30 56 27 C57 15 68 9 77 12 C84 14 87 19 87 24 L99 29 L86 32 C85 40 80 46 76 50 C76 66 62 77 46 74 C38 72 31 68 30 62 Z');
  p(wh, 'M72 49 C77 62 66 74 50 73 C60 66 60 52 72 49 Z'); p(wh, 'M42 41 C49 35 56 34 61 36 C58 43 50 46 40 48 Z'); p(wing, 'M35 60 C36 50 48 46 62 42 C60 56 50 66 38 66 Z');
  x.strokeStyle = ink; x.lineWidth = 2.6; x.lineCap = 'round'; x.beginPath(); x.moveTo(52, 73); x.lineTo(50, 90); x.moveTo(59, 72); x.lineTo(60, 90); x.moveTo(45, 91); x.lineTo(66, 91); x.stroke();
  x.fillStyle = wh; x.beginPath(); x.arc(76, 22, 3.6, 0, 7); x.fill(); x.fillStyle = '#111'; x.beginPath(); x.arc(77, 22, 1.9, 0, 7); x.fill(); x.fillStyle = gold; x.beginPath(); x.arc(95, 36, 5, 0, 7); x.fill(); x.fillStyle = '#fff2b8'; x.beginPath(); x.arc(93.6, 34.4, 1.6, 0, 7); x.fill(); x.restore(); }
const FONT = '"Overpass","Helvetica Neue",Arial,sans-serif';
export const word = (x, w, h, o = {}) => { x.textBaseline = 'middle'; x.textAlign = 'left'; const b = h * 1.1; x.save(); x.translate(0, h * .04); magpie(x, b, h * .92, o); x.restore(); let fs = h * .66; x.font = `800 ${fs}px ${FONT}`; const tot = () => { x.font = `800 ${fs}px ${FONT}`; const a = x.measureText('Magpie').width; x.font = `500 ${fs}px ${FONT}`; return [a, x.measureText('Parcels').width]; }; let [a, c] = tot(); const room = w - b - h * .3, k = room / (a + c + fs * .28); if (k < 1) { fs *= k; [a, c] = tot(); }
  x.fillStyle = o.fg || '#fff'; x.font = `800 ${fs}px ${FONT}`; x.fillText('Magpie', b + h * .12, h * .54); x.fillStyle = o.fg2 || '#ffc629'; x.font = `500 ${fs}px ${FONT}`; x.fillText('Parcels', b + h * .12 + a + fs * .28, h * .54); };
// doors: [{side: 'S'|'N', x, no, color}]
export const DW = 2.7, DH = 3.05;
export function shell(doors) {
  const b = new Builder(), roof = new Builder(), sg = new Signs(2048), W = m(C.white, { r: .55, p: 16 }), T = m(C.teal, { r: .5, p: 16 }), PL = m('#8f938f', { r: .9, p: 5 }), Y = m(C.yellow, { r: .5 }), G = m('#28475a', { r: .1, m: .2, p: 20 }), ST = m(C.steel, { r: .45, m: .6 }), RB = m(C.rubber, { r: .95 }), HZ = m(C.yellow, { r: .7, p: 18 }), WH = m('#f6f7f4', { r: .5 }), BK = m(C.black, { r: .7 }), LED = m('#fff4dc', { e: 1.6 }), FIN = m(C.teal2, { r: .5 });
  const TH = .28;
  // ---- the two dock faces
  for (const side of ['S', 'N']) {
    const s = side == 'S' ? 1 : -1, z = side == 'S' ? Z1 - TH / 2 : Z0 + TH / 2, zo = side == 'S' ? Z1 : Z0, D = doors.filter(d => d.side == side).sort((a, c) => a.x - c.x), top = EAVE;
    b.slab(PL, (X0 + X1) / 2, 0, zo - s * .3, X1 - X0, F - .01, .72);
    let x = X0; const pier = (a, c) => { if (c - a > .02) b.slab(T, (a + c) / 2, F, z, c - a, 3.1, TH); }; for (const d of D) { pier(x, d.x - DW / 2); x = d.x + DW / 2; } pier(x, X1);
    b.slab(W, (X0 + X1) / 2, F + 3.1, z, X1 - X0, top - F - 3.1, TH); b.box(Y, (X0 + X1) / 2, F + 3.2, zo + s * .03, X1 - X0, .16, .1);
    for (let k = 0; k < (X1 - OFFX) / 11 - 1; k++) { const wx = OFFX + 8 + k * 11; if (side == 'S' && wx > 542 && wx < 600) continue; b.box(G, wx, 8.05, z, 9.2, 1.4, TH + .08); b.box(ST, wx, 7.3, zo + s * .08, 9.5, .07, .16); }
    b.box(G, (X0 + OFFX) / 2 + 3, 7.6, z, 17, 2.4, TH + .08); for (let k = 0; k < 12; k++) b.box(FIN, X0 + 7.8 + k * 1.5, 7.6, zo + s * .2, .1, 2.8, .3);
    b.box(ST, (X0 + X1) / 2, top - .1, zo + s * .16, X1 - X0 + .3, .26, .34); for (let k = 0; k <= 10; k++) if (s < 0 || k < 5 || k > 7) b.cyl(ST, X0 + 5.5 + k * (X1 - X0 - 11) / 10, (top + .8) / 2, zo + s * .16, .07, .07, top - .8, 8);
    if (!D.length) continue;
    // canopy: thin roof on brackets with a row of lamps underneath
    const ca = D[0].x - 2.3, cb = D[D.length - 1].x + 2.3, cy = 5.5, cd = 2.3; b.box(WH, (ca + cb) / 2, cy, zo + s * cd / 2, cb - ca, .14, cd); b.box(Y, (ca + cb) / 2, cy, zo + s * cd, cb - ca, .24, .08); b.box(LED, (ca + cb) / 2, cy - .1, zo + s * (cd - .5), cb - ca - 1, .03, .12);
    for (let k = 0; k <= D.length; k += 2) { const bx = Math.min(cb - .3, ca + .1 + k * (cb - ca) / D.length); b.bar(ST, [bx, cy + 1.2, zo + s * .05], [bx, cy + .06, zo + s * (cd - .3)], .06); }
    for (const d of D) { b.push(d.x, 0, zo, s > 0 ? 0 : PI);
      if (s > 0) { for (const k of [-1, 1]) b.box(RB, k * (DW / 2 + .02), F + 1.45, .2, .36, 3.1, .42, { b: .08 }); b.box(RB, 0, F + 3.02, .2, DW + .4, .4, .42, { b: .08 }); for (const k of [-1, 1]) { b.box(HZ, k * (DW / 2 + .02), F + 1.3, .415, .1, 2.2, .02); b.box(BK, k * .75, .92, .16, .28, .5, .3, { b: .04 }); } }
      else for (const k of [-1, 1]) { b.box(HZ, k * (DW / 2 + .06), F + 1.4, .03, .14, 2.8, .08); b.cyl(Y, k * 1.75, .5, .45, .09, .09, 1, 10); b.box(BK, k * .8, .55, .12, .4, .24, .22, { b: .04 }); }
      b.box(m('#dfe3e2', { r: .4 }), DW / 2 + .5, F + 1.15, .06, .3, .62, .1, { b: .02 }); b.box(BK, -DW / 2 - .42, F + 1.9, .1, .26, .62, .16, { b: .03 }); b.pop();
      sg.place(String(d.no), d.x, 4.86, zo + s * .02, s > 0 ? 0 : PI, 1.5, .78, { bg: d.color, fg: '#fff', px: 48, k: .85, weight: 800, e: .55 }); sg.place(String(d.no), d.x, cy + .3, zo + s * (cd + .06), s > 0 ? 0 : PI, 1.5, .78, { bg: d.color, fg: '#fff', px: 48, k: .85, weight: 800, e: .55 }, true); }
  }
  // ---- west face: glass front, and the ground floor behind it
  const cz = -246; b.slab(PL, X0 + .3, 0, (Z0 + Z1) / 2, .7, F - .01, Z1 - Z0 - .8);
  const wx = X0 + TH / 2, wall = (za, zb, y0, y1, M = W) => b.slab(M, wx, y0, (za + zb) / 2, TH, y1 - y0, zb - za - .001); wall(Z0 + TH, cz - 8, F, EAVE); wall(cz + 8, Z1 - TH, F, EAVE); wall(cz - 8, cz + 8, 8.8, EAVE);
  for (const [a, c] of [[Z0 + 3, cz - 10], [cz + 10, Z1 - 12]]) { for (const y of [3.1, 7.6]) b.box(G, wx, y, (a + c) / 2, TH + .08, y > 5 ? 2.4 : 1.9, c - a); for (let q = a + 1; q < c; q += 1.5) b.box(FIN, X0 - .18, 7.6, q, .34, 2.9, .09); b.box(Y, X0 - .06, 5.4, (a + c) / 2, .12, .16, c - a + 2); }
  const GL = m('#9fc4c8', { r: .05, g: 1, a: .34 }), fr = m(C.teal, { r: .4, m: .3 }), LC = m('#cfcfca', { r: .85, p: 5 });
  b.box(GL, X0 - 3, 5, cz, .06, 7.6, 16); for (const k of [-1, 1]) b.box(GL, X0 - 1.5, 5, cz + k * 8, 3, 7.6, .06); b.box(WH, X0 - 1.55, 8.95, cz, 3.7, .3, 17); b.box(Y, X0 - 3.42, 8.95, cz, .06, .42, 17); b.slab(PL, X0 - 1.6, 0, cz, 3.4, F, 16.4);
  for (let k = 0; k <= 8; k++) b.box(fr, X0 - 3, 5, cz - 8 + k * 2, .1, 7.6, .1); for (const y of [1.3, 3.9, 6.4]) b.box(fr, X0 - 3, y, cz, .1, .1, 16); b.box(LED, X0 - 1.5, 8.78, cz, .1, .03, 14);
  for (let k = 0; k < 7; k++) b.slab(LC, X0 - 3.6 - k * .34, 0, cz - 2, .36, F - k * .171, 7);
  // ramp along the front, falling to the south
  b.box(LC, X0 - 4.25, F / 2 - .03, cz + 9.6, 1.7, .14, 14.05, { rx: Math.atan(F / 14) }); for (const k of [-.8, .8]) { b.bar(ST, [X0 - 4.25 + k, F + .95, cz + 2.7], [X0 - 4.25 + k, .98, cz + 16.5], .06); for (let q = 0; q <= 7; q++) { const h = F * (1 - q / 7), zz = cz + 2.7 + q * 1.97; b.bar(ST, [X0 - 4.25 + k, h, zz], [X0 - 4.25 + k, h + .95, zz], .045); } }
  sg.place('west', X0 - 3.5, 10.1, cz, -PI / 2, 13, 1.7, { px: 150, draw: (x, w, h) => word(x, w, h, { fg: '#0d5c63', fg2: '#e29a00' }), e: .7 }); sg.place('Parcel counter', X0 - 3.08, 4.35, cz - 2, -PI / 2, 4, .55, { bg: C.yellow, fg: '#0a3439', px: 56, e: .6 }); sg.place('Open 7 to 20', X0 - 3.08, 2.6, cz + 2.4, -PI / 2, 1.3, .3, { bg: null, fg: '#ffffff', px: 36, e: .4 });
  // ---- the tower with the sign of the bird
  { const tx = X0 + 4.6, tz = Z1 - 4.8; roof.slab(T, tx, EAVE, tz, 9.4, 8.2, 9.8); b.slab(T, tx - .15, F, Z1 + .03, 9.4, EAVE - F, .1); b.slab(T, X0 - .05, F, tz, .1, EAVE - F, 9.8); roof.box(Y, tx, 18.7, tz, 9.8, .24, 10.2); roof.box(ST, tx, 19.2, tz, 6, .9, 6, { b: .1 }); roof.cyl(ST, tx + 2, 21.5, tz + 2, .05, .07, 5, 6); roof.cyl(ST, tx - 2, 20.8, tz - 2, .05, .07, 3.5, 6); roof.box(m('#ff3020', { e: 2 }), tx + 2, 24.05, tz + 2, .18, .22, .18);
    const br = { px: 420, key: 'bird', e: .55, draw: (x, w, h) => { x.fillStyle = C.yellow; x.beginPath(); x.arc(w / 2, h / 2, h * .49, 0, 7); x.fill(); x.save(); x.translate(w * .1, h * .1); magpie(x, w * .8, h * .8); x.restore(); } };
    sg.place('b', X0 - .11, 14.3, tz, -PI / 2, 7.6, 7.6, br); sg.place('b', tx, 14.3, Z1 + .1, 0, 7.6, 7.6, br); sg.place('b', tx, 14.3, tz - 4.9, PI, 7.6, 7.6, br); sg.place('b', X1 + .03, 7.4, -245, PI / 2, 5.4, 5.4, br); }
  b.box(m(C.teal, { r: .5 }), 570.5, 7.95, Z1 + .06, 48, 3.7, .16); b.box(Y, 570.5, 6.05, Z1 + .08, 48, .12, .2); sg.place('south', 570.5, 7.95, Z1 + .15, 0, 40, 3.1, { px: 150, e: .75, draw: (x, w, h) => word(x, w, h, { ink: '#0b1418' }) }); sg.place('north', 556, 9.45, Z0 - .02, PI, 22, 1.7, { px: 110, e: .5, draw: (x, w, h) => word(x, w, h, { fg: '#0d5c63', fg2: '#e29a00' }) });
  // ---- east face
  b.slab(PL, X1 - .3, 0, (Z0 + Z1) / 2, .7, F - .01, Z1 - Z0 - .8); b.slab(T, X1 - TH / 2, F, (Z0 + Z1) / 2, TH, 3.1, Z1 - Z0 - TH * 2); b.slab(W, X1 - TH / 2, F + 3.1, (Z0 + Z1) / 2, TH, EAVE - F - 3.1, Z1 - Z0 - TH * 2); b.box(Y, X1 + .03, F + 3.2, (Z0 + Z1) / 2, .1, .16, Z1 - Z0);
  for (const z of [-275, -222]) b.box(G, X1 - TH / 2, 8.05, z, TH + .08, 1.4, 22); b.box(m('#e9ecea', { r: .5, p: 19 }), X1 - .1, F + 1.7, -262, .3, 3.4, 4); b.box(HZ, X1 + .06, F + 3.5, -262, .06, .2, 4.4); b.box(LC, X1 + 5, .53, -262, 10.5, .14, 4.4, { rz: -.114 }); for (const k of [-1, 1]) b.bar(Y, [X1 + .2, F + 1, -262 + k * 2.2], [X1 + 10, 1, -262 + k * 2.2], .07);
  for (const z of [-285, -232, -206]) { b.box(m('#d9dedc', { r: .5 }), X1, F + 1.05, z, .34, 2.1, 1); for (let k = 0; k < 6; k++) b.slab(ST, X1 + .25 + k * .28, 0, z, .3, F - k * .2, 1.4); b.box(LED, X1 + .1, F + 2.4, z, .14, .1, .5); }
  // ---- saw-tooth roof: solar cells to the south, glass to the north
  const len = X1 - OFFX, mx = (X1 + OFFX) / 2, RW = m('#eef0ec', { r: .6, p: 5 }), SOL = m('#13294e', { r: .18, m: .35, p: 17 }), GN = m('#2c4d60', { r: .08, m: .2, p: 20 }), ang = Math.atan2(HIGH - LOW, TD - .5), SL = Math.hypot(HIGH - LOW, TD - .5), my = (LOW + HIGH) / 2;
  for (let k = 0; k < TEETH; k++) { const a = Z1 - k * TD, c = a - TD, mz = (a + c + .5) / 2; roof.extrude(RW, [[a, EAVE], [a, LOW], [c + .5, HIGH], [c + .22, HIGH], [c + .22, EAVE]], len + .5, mx, 0, 0, { ry: -PI / 2 });
    roof.box(GN, mx, my + .15, c + .19, len - 1.6, HIGH - LOW - .75, .1); roof.box(Y, mx, HIGH + .05, c + .34, len + .7, .16, .4); for (let q = 0; q <= 20; q++) roof.box(RW, OFFX + .4 + q * (len - .8) / 20, my + .1, c + .12, .16, HIGH - LOW - .4, .1);
    for (let q = 0; q < 6; q++) { if (k == 4 && (q == 2 || q == 3)) continue; const px = OFFX + 14.6 + q * 27.1; roof.box(SOL, px, my + .18, mz + .05, 25.2, .07, SL * .72, { rx: ang }); roof.box(ST, px, my + .09, mz, 25.3, .06, SL * .6, { rx: ang }); }
    for (const q of [0, 1, 2, 3]) roof.cyl(ST, OFFX + 28 + q * 40, LOW + .7, a - 1.1, .28, .28, .9, 10); roof.box(ST, mx, LOW + .06, a - .22, len, .1, .3); }
  // the name on the roof, for everybody who looks from above
  { const mz = Z1 - 4.5 * TD + .25, NX = OFFX + 82.35; roof.box(m(C.teal, { r: .6 }), NX, my + .14, mz + .05, 52, .07, SL * .84, { rx: ang });
    const L = sg.art('roofname', 50, 6.6, { px: 200, draw: (x, w, h) => word(x, w, h, { ink: '#071014' }) }), S = sg.S, cs = Math.cos(ang), sn = Math.sin(ang), B = sg.p.length / 3; for (const [u, v] of [[0, 1], [1, 1], [1, 0], [0, 0]]) { const d = (v - .5) * 6.6; sg.p.push(NX + (u - .5) * 50, my + .21 - d * sn, mz + .05 + d * cs); sg.n.push(0, cs, sn); sg.u.push((L.x + .5 + u * (L.w - 1)) / S, 1 - (L.y + .5 + v * (L.h - 1)) / S); sg.e.push(.3); } sg.i.push(B, B + 1, B + 2, B, B + 2, B + 3); }
  // ---- flat roof of the offices: a garden terrace and the machines
  { const y = EAVE + .01, ox = (X0 + OFFX) / 2, w = OFFX - X0, t = y + .5; roof.slab(m('#d9d8d0', { r: .8, p: 5 }), ox, y, (Z0 + Z1) / 2, w, .5, Z1 - Z0 - .1); for (const [x, z, sx, sz] of [[X0 + .15, (Z0 + Z1) / 2, .3, Z1 - Z0], [ox, Z0 + .15, w, .3], [ox + 4.6, Z1 - .15, w - 9.4, .3]]) { roof.slab(WH, x, t, z, sx, .5, sz); roof.box(Y, x, t + .54, z, sx + .06, .08, sz + .06); }
    roof.slab(m('#6f9a4e', { r: .95, p: 8 }), ox, t, Z0 + 12, w - 4, .14, 18); roof.slab(m('#7fae55', { r: .95, p: 8 }), ox - 4, t, -222, w - 14, .14, 14); roof.slab(m('#b98d5e', { r: .7, p: 3 }), ox, t, -246, w - 4, .1, 20); for (let k = 0; k < 14; k++) roof.sphere(m(k % 3 ? '#5d8f45' : '#d98bb0', { r: .95, p: 13 }), X0 + 3 + (k * 7.3) % 20, t + .3, Z0 + 5 + (k * 4.7) % 15, .5, 8);
    [[461, -252], [467, -252], [473, -252], [464, -241], [470, -241]].forEach(([px, pz], n) => { roof.cyl(m('#c79a63', { p: 3 }), px, t + .72, pz, .7, .7, .06, 16); roof.cyl(ST, px, t + 1.3, pz, .04, .04, 2.6, 6); roof.cyl(m([C.yellow, '#e9eeec', C.teal2][n % 3], { r: .8 }), px, t + 2.7, pz, .05, 1.5, .5, 12); for (let q = 0; q < 4; q++) roof.cyl(FIN, px + Math.cos(q * 1.57 + .5) * 1.1, t + .3, pz + Math.sin(q * 1.57 + .5) * 1.1, .2, .2, .42, 10); });
    for (let k = 0; k < 4; k++) { const z = -232 + k * 5.4; roof.box(m('#e4e7e6', { r: .5 }), 475, t + .9, z, 4.4, 1.6, 3.2, { b: .08 }); for (const q of [-1, 1]) { roof.cyl(BK, 475 + q * 1.05, t + 1.73, z, .8, .8, .08, 16); roof.cyl(ST, 475 + q * 1.05, t + 1.8, z, .2, .2, .06, 8); } roof.box(BK, 472.77, t + .9, z, .04, 1.1, 2.6); } }
  const mt = shellMat(), out = new THREE.Group(), A = b.build(), R = roof.build(), walls = new THREE.Mesh(A.opaque, mt), top = new THREE.Mesh(R.opaque, mt); for (const q of [walls, top]) q.castShadow = q.receiveShadow = true; out.add(walls, top);
  const g = new THREE.Mesh(A.glass, shellGlass()); g.renderOrder = 3; out.add(g);
  const signs = new THREE.Mesh(sg.geometry(), cutSigns(sg)); signs.receiveShadow = true; out.add(signs);
  return { group: out, walls, top, signs, tris: A.tris + R.tris };
}
