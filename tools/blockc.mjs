// node --import ./tools/blockc.mjs <any test>: the town as it will be when block C is joined to the plan (streets open, seven buildings, their homes, the businesses named in C=diner,cinema or all that run). Changes nothing on the disk
import { register } from 'node:module';
const DONE = 'diner,cinema'; // the businesses that run
const C = `[${(process.env.C || DONE).split(',').map(s => `'${s}'`)}]`;
const hook = `const C = ${JSON.stringify(C)}; export async function load(url, ctx, next) { const r = await next(url, ctx); let s = r.source && String(r.source); if (!s) return r;
  if (url.endsWith('/shared/townplan_c.js')) s = s.replace('OPEN_C = false', 'OPEN_C = true');
  if (url.endsWith('/shared/townplan.js') && !s.includes('townplan_c.js')) { s = "import { BUILDINGS_C, SHOPS_C } from './townplan_c.js';\\n" + s.replace('export const BUILDING = ', 'BUILDINGS.push(...BUILDINGS_C); export const BUILDING = ').replace('export const SHOP = ', 'const only = ' + C + '; SHOPS.push(...SHOPS_C.filter(s => only ? only.includes(s.id) : true)); export const SHOP = '); }
  return { ...r, source: s }; }`;
register('data:text/javascript,' + encodeURIComponent(hook));
