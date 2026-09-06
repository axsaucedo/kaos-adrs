// Studio lighting environment: a fork of three's RoomEnvironment idea with a
// rewritten emissive box layout - a dark room, one broad key card, a narrow
// strip to trace edges, and a weak fill. Baked through PMREM once per act,
// never per frame. No HDRI, no new dependency.

import * as THREE from 'three';

function card(w, h, color, intensity, position, lookAt) {
  const mat = new THREE.MeshBasicMaterial({ color });
  mat.color.multiplyScalar(intensity);
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(w, h), mat);
  mesh.position.copy(position);
  mesh.lookAt(lookAt);
  return mesh;
}

function buildStudioScene({ keyTint = 0xffffff, keyIntensity = 20, ambient = 0x17191c } = {}) {
  const scene = new THREE.Scene();

  // Dark room shell so metals get dark intervals between highlights.
  const room = new THREE.Mesh(
    new THREE.BoxGeometry(30, 30, 30),
    new THREE.MeshBasicMaterial({ color: ambient, side: THREE.BackSide })
  );
  scene.add(room);

  const origin = new THREE.Vector3(0, 0, 0);
  // Broad key, high and to the left.
  scene.add(card(9, 6, keyTint, keyIntensity, new THREE.Vector3(-6, 8, 4), origin));
  // Narrow strip light to trace edges, low right, cooler.
  scene.add(card(12, 0.8, 0xdfe8ff, 30, new THREE.Vector3(7, 1.5, -5), origin));
  // Weak warm fill from behind camera.
  scene.add(card(7, 5, 0xfff1dd, 6, new THREE.Vector3(0, 2, 11), origin));
  // Tiny hot slit overhead for a sharp specular kick.
  scene.add(card(0.5, 5, 0xffffff, 40, new THREE.Vector3(1, 11, 0), origin));

  return scene;
}

const cache = new Map();

// PMREM bakes are GPU-only render-target textures: after a context loss there
// is no CPU-side image for three to re-upload, so they come back black. The
// restore path clears this cache and lets the next family() call re-bake.
export function clearEnvironmentCache() {
  for (const tex of cache.values()) tex.dispose();
  cache.clear();
}

// Bake (or return the cached) environment for an act. Call sparingly:
// once per act, not per scene and never per frame.
export function studioEnvironment(renderer, act = 'default', options) {
  if (cache.has(act)) return cache.get(act);
  const pmrem = new THREE.PMREMGenerator(renderer);
  const studio = buildStudioScene(options);
  const target = pmrem.fromScene(studio, 0.04);
  studio.traverse((o) => {
    if (o.geometry) o.geometry.dispose();
    if (o.material) o.material.dispose();
  });
  pmrem.dispose();
  cache.set(act, target.texture);
  return target.texture;
}
