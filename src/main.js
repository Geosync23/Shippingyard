import { createEngine, TEST } from './engine.js';
const $ = id => document.getElementById(id);
(async () => { const E = await createEngine({ canvas: $('c'), onProgress: (p, t) => { $('lt').textContent = t; $('bar').firstElementChild.style.width = p + '%'; } });
  E.look({ at: [-30, 0, -40], d: 620, yaw: 118, pitch: 32 }, true); E.frame(0); $('load').remove(); if (!TEST) E.start(); window.ready = true; })().catch(e => { window.fail = e.stack; console.error(e); $('lt').textContent = 'The port could not open: ' + e.message; });
