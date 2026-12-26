// node tools/build.mjs [--out=dist-you] [--min]: bundles src/main.js into one file next to index.html
import { build } from 'esbuild'; import fs from 'fs'; import { early } from './early.mjs'; // EARLY=d1 in front: see early.mjs
const out = process.argv.find(a => a.startsWith('--out='))?.slice(6) || 'dist'; fs.mkdirSync(out, { recursive: true });
await build({ plugins: [early], entryPoints: ['src/main.js'], bundle: true, format: 'iife', outfile: out + '/app.js', target: 'es2022', loader: { '.css': 'text' }, legalComments: 'none', minify: process.argv.includes('--min'), logLevel: 'warning' });
fs.copyFileSync('index.html', out + '/index.html'); console.log('built', (fs.statSync(out + '/app.js').size / 1024 | 0) + 'KB');
