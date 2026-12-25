// THE PAGE: opens the engine, hoists the flags while it loads, then hands over to the interface (src/ui).
import { createEngine, TEST, Q } from './engine.js'; import css from './ui/style.css'; import { UI } from './ui/shell.js'; import { flag } from './ui/flags.js'; import { stencil, $ } from './ui/dom.js';
const st = document.createElement('style'); st.textContent = css; document.head.append(st);
$('lh').innerHTML = stencil('Port') + '<br>' + stencil('Linnet');
const hoist = $('hoist'), word = 'LINNET', H = () => innerHeight < 480 ? 42 : 58; hoist.innerHTML = [...word].map(c => flag(c)).join('');
const raise = p => [...hoist.children].forEach((f, i) => { if (p >= (i + .5) * 15) f.style.top = 24 + i * H() + 'px'; });
let go = null; try { const w = JSON.parse(window.name || '{}').port; if (w) { window.name = ''; Q.set('t', w.t); Q.set('day', w.day); if (w.due) Q.set('due', w.due); go = w.go; } } catch { }
(async () => {
  const E = await createEngine({ canvas: $('c'), seed: +(new URLSearchParams(location.search).get('seed') || 7), onProgress: (p, t) => { $('lt').textContent = t; raise(p); } });
  raise(100); const ui = E.ui = new UI(E); ui.home(true); if (go) ui.menu.resume(go); else if (!TEST || Q.has('menu')) ui.menu.open(); E.frame(0); const L = $('load');
  if (TEST) L.remove(); else { E.start(); L.classList.add('off'); setTimeout(() => L.remove(), 900); } window.ready = true;
})().catch(e => { window.fail = e.stack; console.error(e); $('lt').textContent = 'The port could not open: ' + e.message; });
