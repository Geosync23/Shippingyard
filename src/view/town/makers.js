// WHO BUILDS WHAT when a floor is opened. Each entry returns {group (world coordinates), update(dt, near), dispose()} or null
import * as shops from './shops/index.js';
import { floorY, BUILDING, SHOP } from '../../shared/townplan.js';
export const MAKERS = {
  shop: (E, id, f) => f == 0 && shops.has(id) ? shops.make(E, id) : null,
  home: null, common: null,
};
void floorY; void BUILDING; void SHOP;
