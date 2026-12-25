// LETTERING ON THE CRANES: one mesh for all of them, moved by a table of positions in the shader.
import * as THREE from 'three';
import { Signs } from '../kit.js'; import { STS, RTG, RMG } from '../shared/cranegeo.js';
export function craneSigns(group, NAME) {
  const uC = { value: Array.from({ length: 24 }, () => new THREE.Vector4(0, -900, 0, 0)) }; let mesh = null;
  const PLATE = { bg: '#ffffff', fg: '#16252e', px: 96, k: .82, weight: 900, e: .5 }, WH = { bg: null, fg: '#ffffff', px: 64, e: .5, weight: 900, k: .9 }, INK = { ...WH, fg: '#16252e', px: 80, e: .3 }, SMALL = { ...WH, px: 48, k: .8, weight: 700 }, H = Math.PI / 2;
  function make(C) {
    if (mesh) { group.remove(mesh); mesh.geometry.dispose(); mesh.material.map.dispose(); mesh.material.dispose(); } const s = new Signs(2048), idx = [];
    C.slice(0, 24).forEach((c, i) => { const no = String(c.id).replace(/\D/g, ''), nm = c.name ?? NAME[c.id], full = nm ? `${c.id}  ${nm}` : String(c.id);
      if (c.kind == 'sts') { for (const [z, o] of [[STS.zSea, 1], [STS.zLand, -1]]) { for (const q of [0, 1]) s.place(no, 0, 11.75, z + (q ? -.66 : .66), q * Math.PI, 1.5, 1.5, PLATE); for (const q of [-1, 1]) { s.place(full, q * 5.6, 3.2, z + o * .77, o > 0 ? 0 : Math.PI, 3.6, .9, WH); s.place('SAFE LOAD 50 t', q * 4, 11.75, z + o * .67, o > 0 ? 0 : Math.PI, 3.8, .62, SMALL); s.place(no, q * 9.97, 18, z, q * H, 1.2, 1.9, PLATE); } }
        for (const q of [-1, 1]) { s.place((nm || full).toUpperCase(), q * 4.4, 40.6, -51, q * H, 7.4, 1.5, INK); s.place('PORT LINNET', q * 9.82, 11.75, -19, q * H, 8, 1.1, WH); } s.place((nm || full).toUpperCase(), 0, 39.9, -55.63, Math.PI, 6.4, 1.9, INK); }
      else if (c.kind == 'rtg' || c.kind == 'rmg') { const r = c.kind == 'rtg', R = r ? RTG : RMG, y = R.girderY + (r ? .68 : .9), h = r ? 1.1 : 1.4, z0 = r ? 0 : R.zS, z1 = r ? -R.span : R.zN, e = r ? .42 : .52; for (const q of [-1, 1]) for (const z of [z0 - 6, z1 + 6]) s.place(String(c.id), q * 4.2, y, z, q * H, h * 1.9, h, WH); s.place(full, -2.6, 2.03, z0 + e, 0, nm ? 3.6 : 1.4, .74, WH); s.place(full, 2.8, 2.03, z1 - e, Math.PI, nm ? 3.6 : 1.4, .74, WH); }
      else for (const q of [-1, 1]) s.place(full, 0, 1.75, q * 1.62, q > 0 ? 0 : Math.PI, 4, .66, WH);
      while (idx.length < s.p.length / 3) idx.push(i); });
    const g = s.geometry(); g.setAttribute('ci', new THREE.Float32BufferAttribute(idx, 1)); const m = s.material(), f = m.onBeforeCompile;
    m.onBeforeCompile = sh => { f(sh); sh.uniforms.uC = uC; sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float ci;uniform vec4 uC[24];').replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed+=uC[int(ci+.5)].xyz;'); }; m.customProgramCacheKey = () => 'cranesigns';
    mesh = new THREE.Mesh(g, m); mesh.frustumCulled = false; mesh.renderOrder = 1; group.add(mesh);
  }
  return { make, at: (i, x, z) => uC.value[i]?.set(x, 0, z, 0) };
}
