// PRICE TAGS on the front of the boards: one instanced quad per place, one atlas painted when an item first appears. Follows what the simulation really has standing there.
import * as THREE from 'three';
import { BY_ID } from '../../../goods/catalog.js'; import { LAMPS, GLSL_LAMPS } from './light.js'; import { U } from '../../../kit.js';
const NX = 16, NY = 16, CW = 128, CH = 64;
export class Tags {
  constructor(n) { this.cv = document.createElement('canvas'); this.cv.width = NX * CW; this.cv.height = NY * CH; this.x = this.cv.getContext('2d'); this.map = new Map(); this.n = 0; this.tex = new THREE.CanvasTexture(this.cv); this.tex.colorSpace = THREE.SRGBColorSpace; this.tex.anisotropy = 4;
    const g = new THREE.PlaneGeometry(1, 1); this.uv = new THREE.InstancedBufferAttribute(new Float32Array(n), 1); g.setAttribute('aCell', this.uv);
    const mt = new THREE.MeshStandardMaterial({ map: this.tex, roughness: .7 }); mt.onBeforeCompile = sh => { Object.assign(sh.uniforms, LAMPS, { uNight: U.uNight }); sh.vertexShader = 'attribute float aCell;varying vec3 vWP;\n' + sh.vertexShader.replace('#include <uv_vertex>', `#include <uv_vertex>\n#ifdef USE_MAP\nvMapUv=(vec2(mod(aCell,${NX}.),${NY - 1}.-floor(aCell/${NX}.))+uv)/vec2(${NX}.,${NY}.);\n#endif`).replace('#include <project_vertex>', '#include <project_vertex>\nvWP=(modelMatrix*instanceMatrix*vec4(transformed,1.)).xyz;');
      sh.fragmentShader = 'uniform float uNight;varying vec3 vWP;' + GLSL_LAMPS + '\n' + sh.fragmentShader.replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance+=diffuseColor.rgb*lampLight(vWP,vec3(0.,.3,0.),uNight);'); }; mt.customProgramCacheKey = () => 'shoptag';
    this.mesh = new THREE.InstancedMesh(g, mt, n); this.mesh.frustumCulled = false; this.mesh.receiveShadow = true; this.cell('', 0); }
  cell(id, v, cut, price) { const key = id + (cut ? '!' : '') + (price || ''); let c = this.map.get(key); if (c != null) return c; if (this.n >= NX * NY) { this.full = true; return 0; } c = this.n++; this.map.set(key, c); const x = this.x, X = (c % NX) * CW, Y = Math.floor(c / NX) * CH, it = BY_ID[id]; x.save(); x.beginPath(); x.rect(X, Y, CW, CH); x.clip(); x.fillStyle = cut ? '#e8b02c' : '#f8f2e2'; x.fillRect(X, Y, CW, CH);
    if (it) { x.fillStyle = cut ? '#8a1f1a' : '#2f6b52'; x.fillRect(X, Y, CW, 4); x.fillStyle = '#26302c'; x.textBaseline = 'middle'; x.font = '600 15px system-ui,sans-serif'; const nm = it.name.split(',')[0]; x.fillText(nm, X + 6, Y + 18, CW - 12); x.font = '800 31px Georgia,serif'; x.fillStyle = cut ? '#8a1f1a' : '#26302c'; x.fillText((price || (it.price || 1) * (cut ? .7 : 1)).toFixed(2), X + 6, Y + 44, 74); for (let i = 0; i < 16; i++) x.fillRect(X + 86 + i * 2.2, Y + 34, (i * 7 % 3) * .7 + .5, 20); } x.restore(); this.tex.needsUpdate = true; return c; }
  set(i, mat, id, v, cut) { this.mesh.setMatrixAt(i, mat); this.item(i, id, v, cut); }
  item(i, id, v, cut, price) { const c = id ? this.cell(id, v, cut, price) : 0; if (this.uv.array[i] != c) { this.uv.array[i] = c; this.uv.needsUpdate = true; } }
  // prices of many days fill the sheet: begin anew (shop.js then asks for every tag again)
  clear() { this.map.clear(); this.n = 0; this.full = false; this.x.clearRect(0, 0, this.cv.width, this.cv.height); this.cell('', 0); }
  dispose() { this.tex.dispose(); this.mesh.geometry.dispose(); this.mesh.material.dispose(); }
}
