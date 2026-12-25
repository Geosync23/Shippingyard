// Small helpers for the interface: elements, live sections, words for times and things.
export const $ = id => document.getElementById(id);
export function el(tag, cls = '', html = '') { const e = document.createElement(tag); if (cls) e.className = cls; if (html) e.innerHTML = html; return e; }
export function btn(cls, html, f, label) { const b = el('button', cls, html); b.type = 'button'; if (label) b.setAttribute('aria-label', label); if (f) b.addEventListener('click', f); return b; }
export const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
// a section whose HTML is made by a function; it is only written when it changed. Never while a finger is down: the tap would be lost
export const touch = { down: false, scroll: 0 };
addEventListener('pointerdown', () => touch.down = true, true); for (const e of ['pointerup', 'pointercancel']) addEventListener(e, () => setTimeout(() => touch.down = false, 60), true);
export function live(fn, cls = '', tag = 'div') { const e = el(tag, cls); let last = null; e.update = () => { if (touch.down && last != null) return; let h; try { h = fn(); } catch (x) { h = ''; if (!e.bad) { e.bad = 1; console.error('ui section', x); } } if (h !== last) { last = h; e.innerHTML = h || ''; e.hidden = !h; } }; e.update(); return e; }
// a picture that is drawn again and again: draw(g, w, h). Sharp on every screen, follows its own width
export function pic(draw, o = {}) { const c = el('canvas', 'pic ' + (o.cls || '')); let W = 0, H = 0; c.update = () => { const w = c.clientWidth, h = Math.round(typeof o.h == 'function' ? o.h(w) : o.h || w * .5); if (!w || !h) return; const d = Math.min(2.5, devicePixelRatio || 1); if (w != W || h != H || c.d != d) { W = w; H = h; c.d = d; c.width = Math.round(w * d); c.height = Math.round(h * d); c.style.height = h + 'px'; } const g = c.getContext('2d'); g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, w, h); try { draw(g, w, h); } catch (x) { if (!c.bad) { c.bad = 1; console.error('ui picture', x); } } };
  if (o.tap) c.addEventListener('click', e => { const r = c.getBoundingClientRect(); o.tap(e.clientX - r.left, e.clientY - r.top, r.width, r.height); }); if (o.label) { c.setAttribute('role', 'img'); c.setAttribute('aria-label', o.label); } return c; }
export const two = v => String(Math.floor(v)).padStart(2, '0');
export const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
export const hm = c => { c = ((c % 1440) + 1440) % 1440; return two(c / 60) + ':' + two(c % 60); };
// times of a journey: today 14:20, yesterday, 6 days ago
export const when = (c, now) => { const d = Math.floor(now / 1440) - Math.floor(c / 1440); return d <= 0 ? hm(c) : d == 1 ? 'Yesterday ' + hm(c) : `${d} days ago`; };
export const dhm = c => DAYS[((Math.floor(c / 1440) % 7) + 7) % 7].slice(0, 3) + ' ' + hm(c);
export const inMin = m => m < 1 ? 'now' : m < 90 ? `in ${Math.round(m)} min` : `in ${(m / 60).toFixed(m < 600 ? 1 : 0)} h`;
export const num = v => Math.round(v || 0).toLocaleString('en-GB'); export const cap = s => { s = String(s ?? ''); return s.charAt(0).toUpperCase() + s.slice(1); };
export const plural = (n, a, b = a + 's') => `${num(n)} ${n == 1 ? a : b}`;
// stencilled lettering: letters with closed shapes get the bridge that keeps a real stencil in one piece
const CUT = new Set('ABDOPQRCGS0689234&'), LOW = new Set('abdegopq'); export const stencil = (s, low) => `<span class="st" aria-label="${esc(s)}">${[...String(s)].map(c => CUT.has(c) || low && LOW.has(c) ? `<i aria-hidden="true">${esc(c)}</i>` : `<u aria-hidden="true">${c == ' ' ? '&nbsp;' : esc(c)}</u>`).join('')}</span>`;
export const lum = h => { const n = parseInt(h.slice(1), 16), f = v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }; return .2126 * f(n >> 16) + .7152 * f(n >> 8 & 255) + .0722 * f(n & 255); };
export const inkOn = h => lum(h) > .3 ? '#14212c' : '#ffffff';
export const kv = rows => { const r = rows.filter(x => x && x[1] != null && x[1] !== '' && x[1] !== false); return r.length ? `<dl class="kv">${r.map(([a, b]) => `<dt>${esc(a)}</dt><dd>${b}</dd>`).join('')}</dl>` : ''; };
export const link = (sel, text) => sel && sel.id != null ? `<button class="ln" data-sel="${esc(sel.kind + ':' + sel.id)}">${text}</button>` : text;
export const parseSel = s => { const i = s.indexOf(':'), id = s.slice(i + 1); return { kind: s.slice(0, i), id: /^-?\d+$/.test(id) ? +id : id }; };
export const meter = (v, cls = '') => `<span class="mt ${cls}"><i style="width:${(Math.max(0, Math.min(1, v || 0)) * 100).toFixed(1)}%"></i></span>`;
export const FONT = 'Overpass,"Helvetica Neue",Arial,sans-serif';
