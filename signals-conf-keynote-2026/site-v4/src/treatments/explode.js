// Exploded-view treatment, promoted from spikes/spike-exploded-view.html.
//
// Two traps this module exists to absorb (both verified in the spike):
// 1. World-space offsets added to parent-space positions shear and scale the
//    motion under any transformed ancestor. Every part is therefore
//    Object3D.attach()-ed into a clean, unrotated, unit-scale explode root
//    before rest poses are captured; attach() preserves world pose.
// 2. glTF assemblies (e.g. Poly Haven kits) put the meaningful part names on
//    parent NODES, each holding one mesh primitive per material. Exploding
//    raw meshes tears parts into their materials. collectAssemblyParts()
//    returns named nodes and never descends into an already-collected part.
//
// Usage:
//   const parts = collectAssemblyParts(gltf.scene, { prefix: 'modular_fort_01_' });
//   const explosion = createExplosion(parts, { parent: scene });
//   ... per frame: explosion.update(progressScalar);   // 0-1, scrub-safe

import * as THREE from 'three';

const clamp01 = (x) => Math.max(0, Math.min(1, x));
export const smootherstep = (x) => x * x * x * (x * (x * 6 - 15) + 10);

// Named part nodes of an assembly, never their material primitives.
// A node qualifies if its name passes the filter and it contains a mesh.
// Children of a qualifying node are not visited, so primitives stay whole.
export function collectAssemblyParts(root, { prefix = '', filter = null } = {}) {
  const match = filter ?? ((o) => o.name.startsWith(prefix));
  const parts = [];
  const visit = (o) => {
    if (o !== root && match(o) && o.name) {
      let hasMesh = false;
      o.traverse((c) => { if (c.isMesh) hasMesh = true; });
      if (hasMesh) { parts.push(o); return; } // do not descend into a part
    }
    for (const c of o.children) visit(c);
  };
  visit(root);
  return parts;
}

// Default offset: radial from the assembly center, lifted, distance varied
// per part so the cloud reads as a diagram rather than a shell.
export function radialOffsets({ lift = 1.5, base = 3, spread = 0.6, cycle = 5 } = {}) {
  return (part, i, { center }) => {
    const dir = part.getWorldPosition(new THREE.Vector3()).sub(center);
    dir.y = Math.abs(dir.y) + lift;
    dir.normalize();
    return dir.multiplyScalar(base + (i % cycle) * spread);
  };
}

// Staggered windows: part i starts at (i/n)*span and animates for `width`
// of the 0-1 scalar. Overlap keeps the cascade continuous.
export function staggeredWindows({ span = 0.55, width = 0.4 } = {}) {
  return (i, n) => {
    const start = (i / n) * span;
    return [start, Math.min(1, start + width)];
  };
}

export function createExplosion(partNodes, {
  parent = null,                 // where the clean explode root is added
  offsetFor = radialOffsets(),   // (part, i, ctx) -> world-space Vector3
  windowFor = staggeredWindows(),// (i, n) -> [start, end] in the 0-1 scalar
  easing = smootherstep,
} = {}) {
  if (!partNodes.length) throw new Error('createExplosion: no parts');

  const explodeRoot = new THREE.Group();
  explodeRoot.name = 'explodeRoot';
  (parent ?? partNodes[0].parent ?? new THREE.Group()).add(explodeRoot);
  explodeRoot.updateMatrixWorld(true);

  // Context measured before reparenting, from real world poses.
  const box = new THREE.Box3();
  for (const p of partNodes) box.expandByObject(p);
  const center = box.getCenter(new THREE.Vector3());
  const sphere = box.getBoundingSphere(new THREE.Sphere());
  const ctx = { center, radius: sphere.radius };

  const n = partNodes.length;
  const parts = partNodes.map((node, i) => {
    explodeRoot.attach(node);            // world pose preserved; frame now sane
    const [start, end] = windowFor(i, n);
    return {
      node,
      rest: node.position.clone(),       // parent space == explode-root space
      offset: offsetFor(node, i, ctx),
      start, end,
    };
  });

  return {
    root: explodeRoot,
    parts,
    bounds: { center, radius: sphere.radius },
    // Deterministic under reverse scroll: always computed from rest pose.
    update(scalar) {
      for (const p of parts) {
        const u = clamp01((scalar - p.start) / (p.end - p.start));
        p.node.position.copy(p.rest).addScaledVector(p.offset, easing(u));
      }
    },
    dispose() {
      explodeRoot.removeFromParent();
    },
  };
}
