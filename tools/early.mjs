import fs from 'fs';
// EARLY=d1 node tools/build.mjs --out=dist-you: opens a house of block D that is not joined yet (READY_D) and the streets there (OPEN_D), without changing a file
export const early = { name: 'early', setup(b) { if (process.env.EARLY) b.onLoad({ filter: /townplan_d\.js$/ }, a => ({ contents: fs.readFileSync(a.path, 'utf8').replace('OPEN_D = false', 'OPEN_D = true').replace('READY_D = [', 'READY_D = [' + process.env.EARLY.split(',').map(s => `'${s}', `).join('')), loader: 'js' })); } };
