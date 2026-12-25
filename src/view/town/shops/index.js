// INSIDES OF THE BUSINESSES. make(E, plan, state) -> {group, update(dt, near), dispose(), done, tris}; plan and state may be left out (planOf(id), sim.town.biz[id])
import { Shop } from './shop.js'; import { SHOP } from '../../../shared/townplan.js';
import { grocery } from '../../../shared/town/shops/grocery.js'; import * as groceryD from './grocery.js';
const PLANS = { grocery }, DRESS = { grocery: groceryD }, made = {};
export const planOf = id => PLANS[id] ? made[id] ||= PLANS[id]() : null;
export const has = id => !!(PLANS[id] && DRESS[id]);
export function make(E, plan, state) { if (typeof plan == 'string') plan = planOf(plan); return new Shop(E, plan, state || E.sim?.town?.biz?.[plan.id], DRESS[plan.id] || {}); }
export { SHOP };
