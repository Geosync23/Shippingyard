// C=clinic,library node --import ./tools/blockc.mjs <any test>: opens further businesses of block C beside those that are ready (READY_C in src/shared/townplan_c.js), without changing a file. For building a new one while the town goes on
import { register } from 'node:module';
const hook = `const C = ${JSON.stringify((process.env.C || '').split(',').filter(Boolean))}; export async function load(url, ctx, next) { const r = await next(url, ctx); if (!url.endsWith('/shared/townplan_c.js')) return r; return { ...r, source: String(r.source).replace('READY_C = [', 'READY_C = [' + C.map(s => "'" + s + "', ").join('')) }; }`;
register('data:text/javascript,' + encodeURIComponent(hook));
