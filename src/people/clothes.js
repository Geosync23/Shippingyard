// WHO WEARS WHAT. Work clothes by role, everyday clothes for everybody else. Pure data and one function; colours are 0xRRGGBB.
import { ROLES } from '../sim/people.js'; import { BIT } from './geo.js'; import { G } from './bits.js';
const hx = h => typeof h == 'string' ? parseInt(h.slice(1), 16) : h;
const SKIN = ['#f0c3a2', '#ecb893', '#e2a67d', '#d39570', '#bd7f58', '#a86f49', '#92613f', '#7c5035', '#6a432d', '#eebd9b'].map(hx);
const HAIR = ['#2a1c14', '#3d2817', '#1a1412', '#5a3a1f', '#7a5029', '#a8763a', '#d1a55a', '#9c4a22', '#8d8a86', '#c9c5be', '#e2dccf', '#6e2f1c'].map(hx);
// coordinated outfits: top, bottom, under/secondary, accent (bag, hat, case)
const FIT = [['#2f4a6d', '#2b2f38', '#e9e3d6', '#c9582f'], ['#b8432f', '#34445c', '#f0e6d2', '#2d4a4a'], ['#d9a441', '#3b3f4a', '#f4ede0', '#7a2e2a'], ['#4d6b57', '#c4ad8a', '#efe7d8', '#8c5a2c'], ['#e8ddc8', '#4a5a78', '#2f4a6d', '#b3402e'], ['#7b5a8c', '#2e2c34', '#e7dff0', '#e0b040'], ['#232833', '#232833', '#7e2230', '#4a3423'], ['#5c6470', '#4b525d', '#28406b', '#1d1f26'], ['#c97a5a', '#3a3b46', '#f3e3d3', '#476f73'], ['#8fb0bd', '#e2d8c5', '#ffffff', '#d2694a'], ['#a23b4f', '#22252e', '#f1dfe0', '#d8b35c'], ['#3e7d7a', '#30343f', '#eef0e6', '#e08a3c'], ['#cf9aa0', '#5b6b8a', '#fff6ee', '#7a4a5a'], ['#6b4a34', '#8f8468', '#e5d3b0', '#2f4f3f'], ['#f0ede6', '#7d8fa8', '#2f3c55', '#c23b34'], ['#d0562f', '#59503f', '#ecd9b8', '#33506e'], ['#b7a07a', '#3a4152', '#fbf4e6', '#8a2f38'], ['#4a5d8f', '#c9bfae', '#f3efe6', '#e6b23a']].map(r => r.map(hx));
const CASE = ['#c23b34', '#2f6f8f', '#e0a83a', '#3a3f4a', '#7fa8a0', '#d9d4ca', '#8a5a86', '#2f5b46', '#e07b4f'].map(hx);
const TEAL = 0x0e5a63, SUN = 0xffc83d, ORANGE = 0xff6412, LIME = 0xd6f02e, NAVY = 0x1f2c45, WORK = [0x2b3240, 0x34445c, 0x3a3f46, 0x2a2d31];
// top, bot: colours to choose from; ts: cut of the top (7 polo, 5 hooded, 6 jumper, 2 open jacket, 3 suit); on: always worn; may: {bit: chance}; jacket: chance of a long-sleeved hi-vis jacket instead of the vest
const C = {
  control: { top: [0x24405c, 0x2d4f73, 0xdfe6ea], ts: 7, bot: WORK, on: 0, may: { badge: .8 } }, office: { top: [0xdfe6ea, 0xc7d7e2, 0x5a6f86, 0xe9dcc8], ts: 7, bot: WORK, on: 0, may: { badge: .8 } },
  crane: { top: [0x2f4d73, 0x3a4250, 0x6d7f8e], ts: 5, bot: WORK, vest: ORANGE, hat: 0xffffff, on: G.vest | G.helmet | G.boots, may: { radio: .7 }, jacket: .2 },
  lasher: { top: [0x2a2f38, 0x39424e], ts: 5, bot: [0xe85a12, 0x2b3240], vest: ORANGE, hat: 0xffc21a, on: G.vest | G.helmet | G.boots | G.gloves | G.belt | G.band, may: { ears: .5, radio: .3, pads: .5 }, jacket: .45 },
  pinman: { top: [0x2a2f38, 0x4a5560], ts: 5, bot: [0xe85a12, 0x34445c], vest: ORANGE, hat: 0xffc21a, on: G.vest | G.helmet | G.boots | G.gloves | G.band, may: { ears: .6 }, jacket: .3 },
  checker: { top: [0x33506e, 0x5b6b78], ts: 7, bot: WORK, vest: LIME, hat: 0x2f7fd0, on: G.vest | G.helmet | G.boots | G.badge, may: { radio: .8 }, jacket: .3 },
  driver: { top: [0x39424e, 0x7a4a34, 0x33506e, 0x8c8f93], ts: 5, bot: WORK, vest: LIME, hat: 0x33506e, on: G.vest | G.boots, may: { cap: .5, badge: .5 }, jacket: .15 },
  trucker: { top: [0x7a4a34, 0x9c3b32, 0x33506e, 0x4d6b57, 0x2a2d31], ts: 7, bot: [0x34445c, 0x2f3c55, 0x59503f], vest: LIME, hat: 0x8a2f38, on: G.vest | G.boots, may: { cap: .55 } },
  foreman: { top: [0xdfe6ea, 0x33506e], ts: 7, bot: WORK, vest: LIME, hat: 0xffffff, on: G.vest | G.helmet | G.boots | G.radio | G.badge, may: { ears: .2 }, jacket: .5 },
  mooring: { top: [0x2a2f38], ts: 5, bot: [0xe85a12, 0x1f2c45], vest: ORANGE, hat: 0xe23c2e, on: G.vest | G.helmet | G.boots | G.gloves | G.life | G.band, may: { radio: .4 }, jacket: .8 },
  mechanic: { top: [0x24508a], ts: 7, bot: null, vest: ORANGE, hat: 0x2fa36b, on: G.overall | G.helmet | G.boots | G.gloves | G.belt | G.band, may: { ears: .3, lamp: .6, pads: .5 } },
  reefer: { top: [0x2a7f94], ts: 7, bot: null, vest: 0x38b6c4, hat: 0x2fa36b, on: G.overall | G.helmet | G.boots | G.belt | G.band, may: { lamp: .8 } },
  customs: { top: [NAVY], ts: 7, bot: [0x1a2436], hat: NAVY, on: G.epaul | G.boots | G.badge, may: { peaked: .7, radio: .5 } }, doghandler: { top: [NAVY], ts: 7, bot: [0x1a2436], hat: NAVY, vest: LIME, on: G.epaul | G.boots | G.vest | G.cap | G.belt, may: {} },
  guard: { top: [0x20252e], ts: 7, bot: [0x20252e], vest: LIME, hat: 0x20252e, on: G.vest | G.boots | G.radio | G.badge | G.belt, may: { peaked: .5 } },
  seafarer: { top: [0xc9542c, 0xd86a2a, 0x2f4d73], ts: 7, bot: null, vest: 0xc9542c, hat: 0xffffff, on: G.overall | G.boots | G.band, may: { helmet: .75, gloves: .7, radio: .3 } }, officer: { top: [0xf4f2ea], ts: 7, bot: [0x1f2430], hat: 0xf4f2ea, on: G.epaul, may: { radio: .6 } }, pilot: { top: [NAVY], ts: 7, bot: [0x1a2436], vest: ORANGE, hat: 0x20252e, on: G.jacket | G.life | G.boots | G.band, may: {} },
  rail: { top: [0x2a2f38], ts: 5, bot: [0xe85a12, 0x2b3240], vest: ORANGE, hat: 0xffffff, on: G.vest | G.helmet | G.boots | G.gloves | G.radio | G.band, may: {}, jacket: .5 },
  canteen: { top: [0xf3f1ea], ts: 7, bot: [0x2b3240, 0xd9d4ca], hat: 0xf6f4ee, on: G.net, may: {}, acc: 4194304, und: [0xf3f1ea, 0x3e7d7a] }, cleaner: { top: [0x4f8f8a], ts: 7, bot: WORK, vest: LIME, on: G.gloves, may: { vest: .5 } },
  unloader: { top: [TEAL], ts: 7, bot: WORK, vest: SUN, hat: TEAL, on: G.vest | G.boots | G.gloves | G.logo, may: { cap: .4, pads: .3 } }, sorter: { top: [TEAL], ts: 7, bot: WORK, vest: SUN, hat: SUN, on: G.boots | G.logo, may: { cap: .5, gloves: .5 } }, loader: { top: [TEAL], ts: 7, bot: WORK, vest: SUN, hat: TEAL, on: G.vest | G.boots | G.logo, may: { cap: .4, gloves: .5 } },
  courier: { top: [TEAL], ts: 7, bot: [0x1d3f47], vest: SUN, hat: SUN, on: G.cap | G.boots | G.logo, may: { shorts: .35 } }, forklift: { top: [TEAL], ts: 7, bot: WORK, vest: LIME, hat: SUN, on: G.vest | G.boots | G.logo, may: { helmet: .5 } }, supervisor: { top: [0xf3f1ea], ts: 7, bot: WORK, vest: TEAL, hat: TEAL, on: G.vest | G.boots | G.radio | G.logo | G.badge, may: {} }, clerk: { top: [TEAL, 0xf3f1ea], ts: 7, bot: WORK, on: G.logo, may: { badge: .7 } },
  firefighter: { top: [0x2a2c33], ts: 7, bot: null, vest: 0xf2c21a, hat: 0xe0b01e, on: G.overall | G.helmet | G.boots | G.gloves | G.band, may: { radio: .5, lamp: .5 } },
  fisher: { top: [0xe0b23a, 0x2f5b46], ts: 7, bot: null, hat: 0x33506e, on: G.boots | G.overall, may: {}, acc: BIT.beanie } };
const names = Object.keys(ROLES), TABLE = names.map(n => C[n] || null);
export const rnd = (s, k) => { s = Math.imul(s ^ (k * 0x9e3779b1), 0x85ebca6b); s = Math.imul(s ^ (s >>> 13), 0xc2b2ae35); return ((s ^ (s >>> 16)) >>> 0) / 4294967296; };
export const LOOK = 13, HATS = G.helmet | G.cap | G.peaked | G.net;
// writes scale, girth, C1: skin hair top bottom, C2: accent under bits style, C3: vest hat gear at out[o ..]. `off` = gear bits to leave away (helmet in the canteen)
// hd = a haircut from Split Ends (A.hair, see sim/town/trade/salon.js): cut in bits 24 to 26 (1 short, 2 long, 3 put up, 4 cropped), colour below when bit 27 is set
export function lookOf(seed, acc, role, out, o, off = 0, hd = 0) {
  const r = k => rnd(seed | 0, k), pk = (a, k) => a[r(k) * a.length | 0], si = r(1) * SKIN.length | 0, f = FIT[r(2) * FIT.length | 0], child = acc & BIT.child, old = !child && r(3) < .16;
  const hair = old ? HAIR[8 + (r(4) * 3 | 0)] : si > 4 && si < 9 ? HAIR[[0, 1, 2, 2][r(4) * 4 | 0]] : HAIR[r(4) < .04 ? 11 : r(19) * 8 | 0];
  let ts = r(5) * 8 | 0, top = f[0], bot = f[1], und = f[2], accC = f[3], bits = acc & 16383, vest = 0, hat = 0, gear = 0; const job = TABLE[role];
  if (acc & BIT.suitcase && r(6) < .7) accC = CASE[r(7) * CASE.length | 0];
  if ((acc & BIT.hat) && r(9) < .45) bits = bits & ~BIT.hat | BIT.beanie;
  if (!(acc & BIT.longHair) && r(10) < .12) bits |= BIT.bun; if (!(acc & (BIT.longHair | BIT.hat)) && !(bits & BIT.bun) && !(acc & BIT.child) && r(11) < .07) bits |= BIT.bald;
  const cut = hd >>> 24 & 7; if (cut) { bits &= ~(BIT.longHair | BIT.bun | (cut > 1 ? BIT.bald : 0)); if (cut == 2) bits |= BIT.longHair; if (cut == 3) bits |= BIT.bun; }
  if (acc & BIT.coat && ts == 0) ts = 2;
  if (job && !(off & 1 << 30)) { bits &= ~(BIT.hat | BIT.coat | BIT.uniform | BIT.hivis | BIT.beanie); top = pk(job.top, 23); ts = job.ts; bot = job.bot ? pk(job.bot, 21) : top; vest = job.vest || 0; hat = job.hat || 0; gear = job.on; und = job.und ? pk(job.und, 24) : top == TEAL ? SUN : 0xe6e2d8; let k = 30; for (const b in job.may) if (r(k++) < job.may[b]) gear |= G[b]; if (job.jacket && r(29) < job.jacket) gear = gear & ~G.vest | G.jacket; if (job.acc) bits |= job.acc; gear &= ~off; if (gear & HATS) bits &= ~BIT.bun; if (gear & G.net) bits &= ~BIT.longHair; }
  const st = ts + 16 * (r(12) < .3 ? 1 : 0) + 32 * (r(13) < (old ? .6 : .2) ? 1 : 0) + 64 * (r(14) * 32 | 0);
  out[o] = child ? .6 + .22 * r(15) : .905 + .19 * (r(15) * .6 + r(16) * .4) + (acc & BIT.beard ? .02 : 0); out[o + 1] = child ? .92 + .1 * r(17) : .9 + .28 * r(17) * r(18) + .06 * r(16);
  out[o + 2] = SKIN[si]; out[o + 3] = hd & 134217728 ? hd & 0xffffff : hair; out[o + 4] = top; out[o + 5] = bot; out[o + 6] = accC; out[o + 7] = und; out[o + 8] = bits; out[o + 9] = st; out[o + 10] = vest; out[o + 11] = hat; out[o + 12] = gear; }
