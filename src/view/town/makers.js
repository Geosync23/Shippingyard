// WHO BUILDS WHAT when a floor is opened. Each entry returns {group (world coordinates), update(dt, near), dispose(), done (all of it is there)} or null
import * as shops from './shops/index.js'; import * as homes from './homes/index.js'; import { homePlan, commonPlan } from '../../shared/town/homes.js';
export const MAKERS = {
  shop: (E, id, f) => shops.has(id, f) ? shops.make(E, id, undefined, f) : null,
  home: (E, id, f) => homes.make(E, homePlan(id), E.sim.town?.home?.[id], f),
  common: (E, b, f) => homes.make(E, commonPlan(b), null, f),
};
