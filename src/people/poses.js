// HOW BODIES MOVE. target() fills T with joint angles for a pose; everything is a formula of time, so nothing is stored.
// layout: 0 hipL 1 hipR 2 kneeL 3 kneeR | 4 shL 5 shR 6 elL 7 elR | 8 lean 9 twist 10 headP 11 headY | 12 rollL 13 rollR 14 rootPitch 15 drop (metres)
// shoulder: + = arm forward and up, PI / 2 = straight ahead; elbow: + = bent; roll: + = away from the body; lean: + = forward
import { BIT } from './geo.js'; import { HOLD } from '../sim/people.js';
export const NJ = 16, T = new Float32Array(NJ), TOOL = { pitch: 0, h: 1.07 }; // TOOL: pitch and height of a thing held in both hands
const PI = Math.PI, sin = Math.sin, max = Math.max, min = Math.min, ease = x => { x = max(0, min(1, x)); return x * x * (3 - 2 * x); };
export const strideOf = (v, s) => min(2.4, .62 + .58 * max(.3, v)) * max(.6, s);
function legsSit(s, seatH) { T[0] = T[1] = 1.5; T[2] = T[3] = 1.46; T[15] = .89 * s - (seatH + .085); if (s < .85) T[2] = T[3] = 1.15; }
// bend the knees with the feet staying under the body: a = thigh angle. d shifts the right leg back (kneeling, a wide stance)
function squat(a, s, d = 0) { const k = a + Math.asin(min(1, .42 * sin(a) / .47)); T[0] = a; T[2] = k; T[1] = a - d; T[3] = k + d * .5; T[15] = (.89 - .42 * Math.cos(a) - .47 * Math.cos(a - k)) * s; }
function arms(shL, shR, elL, elR, rL = .05, rR = rL) { T[4] = shL; T[5] = shR; T[6] = elL; T[7] = elR; T[12] = rL; T[13] = rR; }
function gait(ph, v, s) { const A = min(.62, strideOf(v, s) / (4 * .88 * s)); const leg = (p, h, k) => { p -= Math.floor(p); if (p < .5) { const a = A * (1 - 4 * p); T[h] = Math.asin(a); T[k] = .1 * sin(p * 2 * PI); } else { const u = (p - .5) * 2, e = u * u * (3 - 2 * u); T[h] = Math.asin(A * (-1 + 2 * e)) + .28 * sin(u * PI); T[k] = (.95 + .5 * max(0, v - 1.6)) * Math.pow(sin(min(1, u * 1.05) * PI), 1.2) + .06; } };
  leg(ph, 0, 2); leg(ph + .5, 1, 3); const p = (ph % .5) * 2, a = Math.asin(A * (1 - 2 * p)); T[15] = .89 * s * (1 - Math.cos(a)) * .96; }
// S seated, ph gait phase, v speed, t time, q personal 0..1, s scale, bits looks, bed, age since the pose began, hold thing in hand, size width of what is carried, up = climbing steeply
export function target(pose, S, seatH, ph, v, t, q, s, bits, bed, age = 9, hold = 0, size = .4) {
  T.fill(0); T[12] = T[13] = .07; TOOL.pitch = 0; TOOL.h = 1.07; const slow = t * (.5 + .4 * q) + q * 40, go = v > .15;
  const wide = max(.02, min(1.1, (size / 2 - .07) / .26)); // arms open to the width of the load
  if (pose == 'walk' || pose == 'run') { gait(ph, v, s); const sw = Math.cos(ph * 2 * PI), amp = min(.9, .28 + .22 * v), run = v > 2.3 ? 1 : 0; T[4] = -sw * amp; T[5] = sw * amp; T[6] = .25 + run * 1.2 + .2 * max(0, -sw); T[7] = .25 + run * 1.2 + .2 * max(0, sw); T[8] = .035 + .05 * max(0, v - 1.2); T[9] = sw * .1; T[11] = -sw * .04; T[10] = .02; }
  else if (S) { legsSit(s, seatH); T[8] = -.12 + .02 * sin(slow); T[4] = T[5] = .42; T[6] = T[7] = .75; T[10] = .06 + .05 * sin(slow * .7); T[11] = .5 * sin(slow * .31) * sin(slow * .13); if (q > .62 && seatH < .6 && s > .85 && pose == 'sit') { T[0] = 1.72; T[2] = 1.35; } }
  else { const w = sin(slow * .6); T[0] = .03 * w; T[1] = -.03 * w; T[9] = .06 * w; T[11] = .55 * sin(slow * .37) * sin(slow * .17 + 2 * q); T[10] = .03; T[4] = .05 + .04 * w; T[5] = .05 - .04 * w; T[6] = T[7] = .2; T[8] = .01 * w; if (q < .22 && pose == 'stand' && !hold && !(bits & 6276)) { T[4] = .42; T[5] = .5; T[6] = T[7] = 1.42; T[12] = -.2; T[13] = -.19; } }
  switch (pose) {
    case 'sleep': if (bed) { T.fill(0); T[14] = -PI / 2; T[12] = T[13] = .04; T[15] = 0; T[0] = .1; T[2] = .18; T[11] = q > .5 ? .5 : -.4; T[4] = T[5] = T[6] = T[7] = 0; } else { T[8] = -.2; T[10] = .34 + .03 * sin(t * 1.4 + q * 9); T[11] = q > .5 ? .45 : -.45; T[9] = q > .5 ? .05 : -.05; T[4] = T[5] = .5; T[6] = T[7] = .95; } break;
    case 'lean': T[8] = -.09; T[0] = .16; T[1] = .5; T[3] = 1.0; T[4] = .42; T[5] = .5; T[6] = T[7] = 1.42; T[12] = -.2; T[13] = -.19; T[15] = .012; break;
    case 'type': { const k = sin(t * 9 + q * 9) * .05, k2 = sin(t * 7.3 + q * 5) * .05; T[4] = .55 + k; T[5] = .55 + k2; T[6] = 1.05 - k; T[7] = 1.05 - k2; T[10] = .22; T[11] *= .3; T[8] = S ? .06 : .05; break; }
    case 'phone': T[5] = .62; T[7] = 1.62; T[10] = .38; T[11] = -.06; T[9] = 0; T[13] = -.02; if (q > .5 && !S) { T[4] = .55; T[6] = 1.6; } break;
    case 'eat': { const e = ease(max(0, sin(t * .9 + q * 20))); T[5] = .5 + .45 * e; T[7] = 1.15 + .95 * e; T[10] = .14 - .12 * e; T[11] *= .5; T[4] = .5; T[6] = .95; T[8] = S ? .04 : 0; break; }
    case 'drink': { const e = ease(max(0, sin(t * .45 + q * 20) * 1.6 - .5)); T[5] = .35 + .6 * e; T[7] = 1.25 + .85 * e; T[13] = .02 - .06 * e; T[10] = .06 - .16 * e; break; }
    case 'play': { const k = sin(t * 5 + q) * .1, k2 = sin(t * 3.7) * .12; T[4] = .72 + k; T[5] = .72 - k2; T[6] = .85 - k; T[7] = .85 + k2; T[8] = .12 + .05 * sin(t * 1.3); T[10] = .2 + .08 * sin(t * 2.6); T[12] = .1 + k2; T[13] = .1 + k; break; }
    case 'cycle': { const g = v > .4 ? 1 : 0, k = t * 7 * g + q * 9, c = sin(k), e = Math.cos(k); T[0] = 1.02 + .3 * c; T[1] = 1.02 - .3 * c; T[2] = 1.12 + .34 * e; T[3] = 1.12 - .34 * e; T[4] = T[5] = .92; T[6] = T[7] = .22; T[8] = .26; T[9] = 0; T[10] = -.12; T[11] = .15 * sin(slow * .5); T[12] = T[13] = .02; T[15] = .89 * s - .87; break; }
    case 'lookup': T[10] = -.52; T[8] = -.07; T[11] = .1 * sin(slow * .6); if (q > .74) { T[5] = 1.95; T[7] = .55; } else if (q < .16) { T[4] = 2.0; T[6] = 1.35; } break;
    case 'read': T[4] = .66; T[5] = .6; T[6] = 1.45; T[7] = 1.4; T[10] = .36; T[11] = .12 * sin(t * .5 + q * 9); T[13] = -.05; T[12] = -.02; break;
    // ---- at home. Standing unless there is a seat
    case 'stir': { const k = t * 3.2 + q * 9, turn = sin(t * .21 + q * 40) > .75; arms(.32, .62 + .07 * sin(k), 1.15, 1.02 + .09 * Math.cos(k), .1); T[13] = .03 + .07 * Math.cos(k); T[8] = .07; T[10] = .3; if (turn) { T[10] = -.02; T[11] = .5; T[5] = .7; T[7] = 1.85; } break; } // now and then a taste
    case 'scrub': { const k = t * 4.4 + q * 9; arms(.5, .55 + .07 * sin(k), .95, .85 + .1 * Math.cos(k), .06); T[13] = .02 + .06 * Math.cos(k); T[8] = .16; T[10] = .3; T[9] = .03 * sin(k); break; }
    case 'brush': { const k = sin(t * 13 + q * 9) * .06; T[5] = 1.32 + k; T[7] = 2.12 - k; T[13] = .16; T[4] = .25; T[6] = .5; T[10] = .08; T[11] = .05 * sin(t * .8); break; }
    case 'tend': { const k = t * .9 + q * 9, e = ease(sin(k) * .5 + .5), f = ease(sin(k * .73 + 1) * .5 + .5); arms(.45 + .75 * e, .5 + .7 * f, .95 - .45 * e, .95 - .4 * f, .1); T[8] = .05 + .06 * (1 - e); T[10] = .24 - .2 * e; T[9] = .12 * (e - f); break; }
    case 'draw': { const k = t * 5 + q * 9, on = sin(t * .3 + q * 30) > -.6; T[4] = .55; T[6] = 1.1; T[5] = .62 + (on ? .03 * sin(k) : 0); T[7] = 1.02 + (on ? .04 * Math.cos(k * 1.3) : 0); T[13] = -.02 + (on ? .05 * sin(k * .37) : 0); T[8] = S ? .14 : .08; T[10] = on ? .36 : .02; T[11] = on ? .05 : .4; break; }
    case 'knit': { const k = t * 6 + q * 9; T[4] = .32 + .04 * sin(k); T[5] = .32 - .04 * sin(k); T[6] = T[7] = 1.45; T[12] = T[13] = -.12; T[10] = sin(t * .2 + q * 20) > .6 ? .02 : .3; break; }
    case 'dance': { const k = t * 4.6 + q * 9, a = sin(k), b = Math.cos(k); squat(.16 + .1 * a, s, .1); T[4] = .5 + .7 * a; T[5] = .5 - .7 * a; T[6] = 1.1 + .4 * b; T[7] = 1.1 - .4 * b; T[12] = T[13] = .25; T[9] = .28 * a; T[10] = .06 * b; T[11] = .2 * sin(k * .5); break; }
    case 'stretch': { const e = ease(sin(t * .55 + q * 9) * .5 + .5); T[4] = T[5] = 2.9 * e + .1; T[6] = T[7] = .1; T[12] = T[13] = .12 + .5 * e * (1 - e) * 4; T[8] = .55 * (1 - e); T[10] = .3 * (1 - e) - .15 * e; T[0] = T[1] = .55 * (1 - e); break; }
    // ---- work
    case 'carry': { if (go) gait(ph, v, s); const b = go ? .02 * sin(ph * 4 * PI) : 0; arms(.15 + b, .15 + b, 1.35, 1.35, wide); T[8] = -.05; T[10] = .08; T[9] = go ? .03 * Math.cos(ph * 2 * PI) : 0; TOOL.h = 1.06 + b * .3; break; }
    case 'push': { if (go) gait(ph, v, s); arms(.78, .78, .46, .46, .1); T[8] = go ? .2 : .1; T[10] = -.1; T[15] += .01; break; }
    case 'pull': { if (go) gait(ph, v, s); T[5] = -.62; T[7] = .06; T[13] = .02; T[4] = go ? .25 * Math.cos(ph * 2 * PI) : .05; T[6] = .3; T[8] = go ? .14 : .02; T[9] = -.18; T[11] = .15; break; }
    case 'lift': { const k = ease(age / 1.15), a = 1.25 * (1 - k); squat(a, s); T[8] = .62 * (1 - k); T[10] = -.3 * (1 - k) + .06; const sh = .5 * (1 - k) + .15 * k; arms(sh, sh, .25 * (1 - k) + 1.35 * k, .25 * (1 - k) + 1.35 * k, wide); TOOL.h = .32 + .74 * k; TOOL.pitch = -.25 * (1 - k); break; }
    case 'scan': { const e = ease(sin(t * 1.7 + q * 9) * .5 + .5); arms(.35, .95 + .12 * e, 1.3, .5 - .1 * e, .12, .02); T[9] = .12 * (e - .5); T[10] = .26; T[11] = -.1; T[8] = .06; break; }
    case 'wave': T[5] = 2.75; T[7] = .35 + .3 * sin(t * 6.5); T[13] = .12 + .22 * sin(t * 6.5 + .5); T[10] = -.08; T[4] = .05; break;
    case 'reach': { const e = sin(t * 1.1 + q * 9) * .06; arms(2.55 + e, 2.6 - e, .25, .2, .06); T[10] = -.42; T[8] = -.04; TOOL.h = 1.8; break; }
    case 'hook': { const e = ease(sin(t * 1.6 + q * 9) * .5 + .5); arms(2.35 - .9 * e, 2.4 - .9 * e, .3 + .6 * e, .25 + .6 * e, wide * .6); T[10] = -.35 + .3 * e; TOOL.h = 1.72 - .5 * e; break; }
    case 'twist': { const e = sin(t * 2.3 + q * 9); squat(.22, s, .3); arms(1.05 + .16 * e, .72 - .16 * e, .55, .85, .12); T[9] = .24 * e; T[8] = .06; T[10] = -.34; TOOL.pitch = .95 + .05 * e; TOOL.h = 1.16; break; }
    case 'drive': { const e = .1 * sin(t * .7 + q * 9); arms(.72 + e, .72 - e, .78, .78, .04); T[8] = -.06; T[10] = .02; T[11] = .35 * sin(slow * .4) * sin(slow * .23); T[0] = T[1] = 1.42; T[2] = T[3] = 1.2; break; }
    case 'operate': { const e = .07 * sin(t * 1.3 + q * 9), k = .05 * sin(t * 2.1 + q * 5); arms(.3 + e, .34 + k, 1.22 - e, 1.18 - k, .62); T[8] = .1; T[10] = .34 + .12 * sin(slow * .3); T[11] = .3 * sin(slow * .4) * sin(slow * .23); T[0] = T[1] = 1.42; T[2] = T[3] = 1.25; break; }
    case 'crouch': { const e = sin(t * 3 + q * 9) * .1; squat(1.42, s, .15); T[8] = .38; arms(.75 + e, .75 - e, .5, .55, .04); T[10] = -.05; TOOL.h = .55; break; }
    case 'kneel': { const e = sin(t * 2.6 + q * 9) * .14; squat(1.38, s); T[1] = .05; T[3] = 1.55; T[15] = .4 * s; T[2] = 1.42; T[8] = .16; arms(.7 + e, .85 - e, .7, .6, .02); T[10] = .16; TOOL.h = .7; TOOL.pitch = -.3; break; }
    case 'point': T[5] = 1.5; T[7] = .06; T[13] = .02; T[9] = .16; T[11] = -.12; T[10] = -.02; break;
    case 'climb': { const p = t * 4.6 + q * 9, a = sin(p), k = v > .1 ? 1 : 0; T[4] = 2.15 + .42 * a * k; T[5] = 2.15 - .42 * a * k; T[6] = .55 - .35 * a * k; T[7] = .55 + .35 * a * k; T[12] = T[13] = .02; T[0] = .55 - .42 * a * k; T[1] = .55 + .42 * a * k; T[2] = 1.02 - .75 * a * k; T[3] = 1.02 + .75 * a * k; T[8] = .04; T[10] = -.24; break; }
    case 'sweep': { if (go) gait(ph, v, s); const e = sin(t * 2.6 + q * 9); arms(.85 + .1 * e, .42 - .12 * e, .5, .9, .06); T[9] = .32 * e; T[8] = .12; T[10] = .24; TOOL.pitch = -.72; TOOL.h = 1.04; break; }
    case 'signal': { const k = (t * .22 + q * 5) % 3; if (k < 1.2) { T[5] = 2.9; T[7] = .12; T[13] = .1 + .16 * sin(t * 5); T[4] = .05; } else if (k < 2.2) { T[5] = .2; T[13] = 1.5; T[7] = .05 + .3 * max(0, sin(t * 4)); T[4] = .2; T[12] = .1; } else { T[4] = T[5] = .1; T[12] = T[13] = 1.45 + .1 * sin(t * 4); T[6] = T[7] = .05; } T[10] = -.32; break; }
    case 'throw': { const k = age < .7 ? ease(age / .7) : 1, f = ease((age - .7) / .28), b = ease((age - 1.3) / .8); squat(.25 * k * (1 - b), s, .35 * (1 - b)); T[5] = -1.1 * k + 3.5 * f - 2.2 * b; T[7] = .35 + .3 * k * (1 - f); T[13] = .25 * k * (1 - b); T[4] = 1.1 * k * (1 - f) + .1; T[6] = .3; T[9] = -.45 * k + .85 * f - .4 * b; T[8] = -.12 * k + .3 * f - .16 * b; T[10] = -.15 * (1 - b); break; }
    case 'stoop': { const k = Math.sin(min(1, age / 1.2) * PI); squat(.75 * k + .02, s); T[8] = .75 * k; T[10] = -.1 * k; arms(.55 * k + .1, .7 * k + .1, .25 + .3 * (1 - k), .15 + .4 * (1 - k), .1); TOOL.h = 1.05 - .75 * k; break; }
    case 'hoist': T[5] = 2.85; T[7] = .25 + .12 * sin(t * 7); T[13] = .16 + .13 * Math.cos(t * 7); T[4] = .06; T[10] = -.38; T[11] = .08; break;
    case 'lower': T[5] = .75 + .1 * sin(t * 6); T[7] = .1 + .1 * Math.cos(t * 6); T[13] = .5; T[4] = .06; T[10] = -.3; break;
    case 'stop': T[4] = T[5] = .2; T[12] = T[13] = 1.42; T[6] = T[7] = .04; T[10] = -.3; T[8] = -.04; break;
    case 'heave': { const e = sin(t * 3.1 + q * 9); squat(.3, s, .42); arms(1.05 + .3 * e, 1.05 - .3 * e, .55 - .35 * e, .55 + .35 * e, .02); T[8] = -.16 + .08 * e; T[9] = .16 * e; T[10] = 0; TOOL.h = 1.12; TOOL.pitch = .06; break; } }
  if (bits & BIT.suitcase && (pose == 'walk' || pose == 'run')) { T[5] = -.42; T[7] = .1; T[13] = .16; }
  if (hold && (pose == 'walk' || pose == 'stand' || pose == 'sit' || pose == 'point')) { const w = pose == 'walk', b = w ? .03 * sin(ph * 4 * PI) : 0; switch (hold) { // what the hands do with the thing while the body does nothing special
    case HOLD.coffee: if (pose != 'point') { T[5] = .3 + b; T[7] = 1.3; T[13] = .02; } break; case HOLD.clipboard: case HOLD.tablet: T[4] = .42 + b; T[6] = 1.38; T[12] = .02; if (!w && pose == 'stand') { T[5] = .5 + .06 * sin(t * 5) * (sin(t * .8 + q * 9) > 0 ? 1 : 0); T[7] = 1.45; T[10] = .3; T[11] *= .4; } break;
    case HOLD.radio: if (!w && pose != 'point') { const e = ease(sin(t * .5 + q * 30) * 3); T[5] = .3 + .6 * e; T[7] = .5 + 1.55 * e; T[13] = .08 * e; } break;
    case HOLD.rod: T[5] = .1 + b; T[7] = 1.1; T[4] = .5 + b; T[6] = .8; TOOL.pitch = .55; TOOL.h = 1.12; break; case HOLD.bar: case HOLD.broom: case HOLD.mop: case HOLD.line: arms(.55 + b, .1 - b, .7, 1.1, .02); TOOL.pitch = hold == HOLD.bar ? .3 : hold == HOLD.line ? .1 : .8; TOOL.h = 1.05; break;
    case HOLD.box: case HOLD.cat: case HOLD.parcel: case HOLD.tray: case HOLD.rope: case HOLD.cone: arms(.15 + b, .15 + b, 1.35, 1.35, hold == HOLD.tray ? .5 : hold == HOLD.rope || hold == HOLD.cone ? .25 : wide); TOOL.h = 1.06 + b * .3; break; case HOLD.scanner: case HOLD.torch: T[5] = .5 + b; T[7] = .75; break; case HOLD.bag: T[5] = b; T[7] = .05; T[13] = .12; break; } }
  if (bits & BIT.cup && !S && pose != 'eat' && pose != 'phone') { T[5] = .35 + .05 * sin(ph * 4 * PI); T[7] = 1.25; T[13] = .02; }
  if (bits & BIT.flowers && pose != 'type') { T[4] = .45; T[6] = 1.35; T[12] = .02; }
  if (bits & BIT.umbrellaOpen) { T[4] = .75; T[6] = 1.75; } }
