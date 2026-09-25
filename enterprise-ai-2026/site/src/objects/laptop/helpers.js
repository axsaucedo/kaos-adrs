import * as THREE from 'three';

export const clampProgress = t => THREE.MathUtils.clamp(Number.isFinite(t) ? t : 0, 0, 1);
export const phase = (t, start, end) => THREE.MathUtils.smoothstep(t, start, end);

// XY outline, centred at the origin. Holes use the same coordinates.
export function roundedRect(width, height, radius) {
  const x = -width / 2, y = -height / 2;
  const r = Math.max(0, Math.min(radius, width / 2, height / 2));
  const s = new THREE.Shape();
  s.moveTo(x + r, y); s.lineTo(x + width - r, y);
  s.quadraticCurveTo(x + width, y, x + width, y + r);
  s.lineTo(x + width, y + height - r);
  s.quadraticCurveTo(x + width, y + height, x + width - r, y + height);
  s.lineTo(x + r, y + height);
  s.quadraticCurveTo(x, y + height, x, y + height - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  return s;
}

export function circleHole(shape, x, y, radius) {
  const hole = new THREE.Path();
  hole.absarc(x, y, radius, 0, Math.PI * 2, true);
  shape.holes.push(hole);
}

// Total Z thickness includes both bevels; XY bevels expand the outline.
export function extrude(shape, thickness, bevel = 0.02) {
  const b = Math.max(0, Math.min(bevel, thickness / 4));
  const depth = thickness - 2 * b;
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth, bevelEnabled: b > 0, bevelSize: b, bevelThickness: b,
    bevelSegments: 4, curveSegments: 32, steps: 1,
  });
  geometry.translate(0, 0, -depth / 2);
  return geometry;
}

// Seed belongs to each texture, so construction order cannot change the finish.
export function grain(brushed = false) {
  const size = 256, data = new Uint8Array(size * size * 4);
  let seed = 71;
  const random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  for (let y = 0; y < size; y++) {
    const row = random();
    for (let x = 0; x < size; x++) {
      const v = 205 + Math.floor(35 * (brushed ? row * 0.8 + random() * 0.2 : random()));
      const i = (y * size + x) * 4;
      data[i] = data[i + 1] = data[i + 2] = v; data[i + 3] = 255;
    }
  }
  const texture = new THREE.DataTexture(data, size, size);
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(2, 6);
  texture.needsUpdate = true;
  return texture; // Roughness / bump data stays in NoColorSpace.
}

// Only for resources owned by this root; never pass a host's shared resources.
export function disposeTree(root) {
  const resources = new Set();
  root.traverse(o => {
    if (o.geometry) resources.add(o.geometry);
    for (const material of [o.material].flat().filter(Boolean)) {
      resources.add(material);
      for (const value of Object.values(material)) if (value?.isTexture) resources.add(value);
    }
  });
  for (const resource of resources) resource.dispose();
  root.clear();
  root.removeFromParent();
}
