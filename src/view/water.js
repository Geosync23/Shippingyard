// Water and everything that floats on it and is not a vessel: surface, wakes, buoys, lights.
import * as THREE from 'three';
import { makeWater } from './sea/water.js';
export function create(E) { E.has.water = true; const g = new THREE.Group(), w = makeWater(E); g.add(w.mesh); E.water = w; return { group: g, update(dt, a) { const h = E.sim.harbour; if (h) h.pace = E.speed <= 1 ? 1 : Math.pow(E.speed, -.7); w.update(E.S.cam, E.sim, a); } }; }
