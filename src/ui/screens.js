// BIG SCREENS: small live pictures for the walls of the control rooms. A room asks for one by name and gets a canvas to put on its wall.
import { esc, hm, FONT } from './dom.js'; import { WALL } from './wall.js';
export class Screens { constructor(ui) { this.ui = ui; this.S = new Map(); }
  get(name, w = 640, h = 360) { const k = `${name}|${w}|${h}`; let s = this.S.get(k); if (s) return s; const canvas = document.createElement('canvas'); canvas.width = w; canvas.height = h; const g = canvas.getContext('2d'); let last = -1; s = { name, canvas, draw: () => { const t = this.ui.E.time; if (t - last < .8 && last >= 0) return false; last = t; g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#0f2230'; g.fillRect(0, 0, w, h); const k = w / 640; g.setTransform(k, 0, 0, k, 0, 0); try { (WALL[name] || WALL.none)(g, 640, h / k, this.ui); } catch (e) { if (!s.bad) { s.bad = 1; console.error('screen ' + name, e); } } return true; } }; s.draw(); this.S.set(k, s); return s; }
  frame() { } }
