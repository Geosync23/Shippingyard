// INSIDES OF THE BUSINESSES. make(E, plan, state) -> {group, update(dt, near), dispose(), done, tris}; plan and state may be left out (planOf(id), sim.town.biz[id])
import { Shop } from './shop.js'; import { SHOP as S0 } from '../../../shared/townplan.js'; import { SHOPS_C } from '../../../shared/townplan_c.js'; import { SHOPS_D } from '../../../shared/townplan_d.js'; import { hair } from '../../../shared/town/shops/hair.js'; import * as hairD from './hair.js';
import { grocery } from '../../../shared/town/shops/grocery.js'; import * as groceryD from './grocery.js';
import * as main from '../../../shared/town/shops/main.js';
import * as bakery from './bakery.js'; import * as homewares from './homewares.js'; import * as books from './books.js'; import * as furniture from './furniture.js'; import * as pharmacy from './pharmacy.js'; import * as post from './post.js'; import * as laundry from './laundry.js'; import * as hardware from './hardware.js'; import * as electronics from './electronics.js';
import { diner } from '../../../shared/town/shops/diner.js'; import { cinema } from '../../../shared/town/shops/cinema.js'; import * as dinerD from './diner.js'; import * as cinemaD from './cinema.js';
import * as C from '../../../shared/town/shops/blockc.js'; import * as clinic from './clinic.js'; import * as library from './library.js'; import * as clothes from './clothes.js'; import * as gym from './gym.js'; import * as office from './office.js';
const DRESS = { grocery: groceryD, bakery, homewares, books, furniture, pharmacy, post, laundry, hardware, electronics, diner: dinerD, cinema: cinemaD, clinic, library, clothes, gym, office, hair: hairD }, PLANS = { grocery, diner, cinema, ...C, hair }, made = {}; for (const k in DRESS) if (main[k]) PLANS[k] = main[k];
export const planOf = id => PLANS[id] ? made[id] ||= PLANS[id]() : null;
export const has = (id, f = 0) => !!(PLANS[id] && DRESS[id]) && (!f || !!planOf(id).rooms.some(r => r.f == f));
export function make(E, plan, state, floor = 0) { if (typeof plan == 'string') plan = planOf(plan); return new Shop(E, plan, state || E.sim?.town?.biz?.[plan.id], DRESS[plan.id] || {}, floor); }
const SHOP = { ...Object.fromEntries([...SHOPS_C, ...SHOPS_D].map(s => [s.id, s])), ...S0 }; export { SHOP };
