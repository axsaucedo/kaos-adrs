import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

// Template construction primitives: actual openings, edge breaks and seeded finishes.
export const phase = (t, a, b) => THREE.MathUtils.smootherstep(t, a, b);
export const progress = t => THREE.MathUtils.clamp(Number.isFinite(t) ? t : 0, 0, 1);
export function outline(w, h, r = .08) {
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y);
  s.quadraticCurveTo(x + w, y, x + w, y + r); s.lineTo(x + w, y + h - r);
  s.quadraticCurveTo(x + w, y + h, x + w - r, y + h); s.lineTo(x + r, y + h);
  s.quadraticCurveTo(x, y + h, x, y + h - r); s.lineTo(x, y + r);
  s.quadraticCurveTo(x, y, x + r, y); return s;
}
export function opening(shape, w, h, r = .05, x = 0, y = 0) {
  const hole = outline(w, h, r);
  // A translated path preserves exact curves, avoiding polygonal cutouts.
  const points = hole.getPoints(12).map(p => new THREE.Vector2(p.x + x, p.y + y));
  shape.holes.push(new THREE.Path(points.reverse()));
  return shape;
}
export function circle(shape, x, y, r) {
  const hole = new THREE.Path(); hole.absarc(x, y, r, 0, Math.PI * 2, true);
  shape.holes.push(hole); return shape;
}
export function plate(shape, depth = .12, bevel = .012) {
  const b = Math.min(bevel, depth / 4), d = depth - b * 2;
  const g = new THREE.ExtrudeGeometry(shape, { depth: d, bevelEnabled: true,
    bevelSize: b, bevelThickness: b, bevelSegments: 3, curveSegments: 12, steps: 1 });
  g.translate(0, 0, -d / 2); return g;
}
export function mesh(parent, geometry, material, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(geometry, material); m.position.set(x, y, z);
  m.castShadow = m.receiveShadow = true; parent.add(m); return m;
}
export function box(parent, w, h, d, material, x = 0, y = 0, z = 0, r = .035) {
  return mesh(parent, new RoundedBoxGeometry(w, h, d, 2, Math.min(r, w / 4, h / 4, d / 4)), material, x, y, z);
}
export function assembly(parent, name) { const g = new THREE.Group(); g.name = name; parent.add(g); return g; }
function grain() {
  const n = 128, data = new Uint8Array(n * n * 4); let seed = 71;
  const random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  for (let y = 0; y < n; y++) { const row = random(); for (let x = 0; x < n; x++) {
    const i = (y * n + x) * 4, v = 208 + Math.floor(32 * (.85 * row + .15 * random()));
    data[i] = data[i + 1] = data[i + 2] = v; data[i + 3] = 255;
  } }
  const map = new THREE.DataTexture(data, n, n); map.wrapS = map.wrapT = THREE.RepeatWrapping;
  map.repeat.set(2, 5); map.needsUpdate = true; return map;
}
export function materials(accent = '#c59a64') {
  const brush = grain();
  return {
    metal: new THREE.MeshStandardMaterial({ color: '#919eaa', metalness: .78, roughness: .4, roughnessMap: brush, bumpMap: brush, bumpScale: .0006 }),
    dark: new THREE.MeshStandardMaterial({ color: '#293640', metalness: .15, roughness: .48 }),
    edge: new THREE.MeshStandardMaterial({ color: '#566b76', metalness: .7, roughness: .34, roughnessMap: brush }),
    accent: new THREE.MeshStandardMaterial({ color: accent, metalness: .72, roughness: .36 }),
    ink: new THREE.MeshStandardMaterial({ color: '#dae5e8', metalness: .15, roughness: .42 }),
    signal: new THREE.MeshStandardMaterial({ color: '#9ce5db', emissive: '#54bbaa', emissiveIntensity: .65, roughness: .35 }),
  };
}
export function dispose(root) {
  const all = new Set(); root.traverse(o => { if (o.geometry) all.add(o.geometry);
    for (const m of [o.material].flat().filter(Boolean)) { all.add(m); for (const v of Object.values(m)) if (v?.isTexture) all.add(v); }
  }); all.forEach(r => r.dispose()); root.clear(); root.removeFromParent();
}
