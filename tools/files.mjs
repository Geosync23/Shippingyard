// Writes docs/FILES.md: every source file with its size and the comment in its first line. Run it at milestones: node tools/files.mjs
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs'; import { dirname, join } from 'node:path'; import { fileURLToPath } from 'node:url';
const root = join(dirname(fileURLToPath(import.meta.url)), '..'), out = ['# Files', 'Made by `node tools/files.mjs` from the first comment in each file. Do not edit by hand.'];
const walk = d => { const E = readdirSync(join(root, d), { withFileTypes: true }).sort((a, b) => a.name < b.name ? -1 : 1), F = E.filter(e => e.isFile() && /\.(m?js|cjs|css|sh|py)$/.test(e.name));
  if (F.length) { out.push('', `## ${d}`, '| File | KB | What it is |', '|---|---|---|'); for (const f of F) { const p = join(root, d, f.name), T = readFileSync(p, 'utf8').split('\n').slice(0, 5).find(l => /^\s*(\/\/|\/\*|#(?!!))/.test(l)) || '';
    out.push(`| ${f.name} | ${(statSync(p).size / 1024).toFixed(1)} | ${T.replace(/^\s*(\/\/|\/\*|#)\s*/, '').replace(/\*\/.*$/, '').replace(/\|/g, '/').trim().slice(0, 220) || '(no comment in the first lines)'} |`); } }
  for (const e of E) if (e.isDirectory() && e.name != 'node_modules') walk(d + '/' + e.name); };
walk('src'); walk('tools'); writeFileSync(join(root, 'docs/FILES.md'), out.join('\n') + '\n'); console.log('docs/FILES.md', out.filter(l => l.startsWith('| ') && !l.startsWith('| File')).length, 'files');
