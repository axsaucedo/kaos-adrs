// Flat-art-on-low-poly treatment (the Sleep Well trick), promoted from
// spikes/spike-uv-flat-art.html. Planar-projected 2D artwork on cheap
// displaced planes: from the hero camera the stack reads as one flat
// illustration; everywhere else it has real parallax and occlusion edges.
// The grain overlay that fuses the layers into one medium is a DOM concern
// (CSS mix-blend-mode: overlay) and stays with the page, not this module.
//
// The two traps found in the spike are handled by the API shape:
// 1. Slicing one artwork across depth layers duplicates any feature that
//    crosses a slice line. Layers therefore declare an explicit keep-band
//    [from, to] (fractions from the TOP of the art), the module masks to
//    exactly that band, and overlapping bands throw unless a layer opts in
//    with `allowOverlap` (deliberate double-exposure is a choice, not an
//    accident).
// 2. Layers must be oversized relative to camera travel or plane edges
//    enter the frame at travel extremes. `cameraTravel` (world units of
//    lateral camera movement, each direction) widens every plane by the
//    parallax-correct margin for its depth.
//
// Usage:
//   const stack = createFlatArtStack({
//     art: canvasOrImage, width: 10, height: 10, cameraTravel: 1.5, cameraZ: 8,
//     layers: [
//       { z: -6, band: [0, 1] },                                  // sky
//       { z: -3, band: [0.55, 1], relief: (x, y) => ..., segments: 24 },
//       { z:  0, band: [0.82, 1], relief: (x, y) => ..., segments: 24 },
//     ],
//   });
//   scene.add(stack.group);
//   Size width/height for the REFERENCE depth z=0; deeper layers are scaled
//   up automatically so all layers cover the same screen rect at the hero
//   camera (depth-proportional multiplane scaling).

import * as THREE from 'three';

function bandTexture(art, [from, to]) {
  const c = document.createElement('canvas');
  c.width = art.width; c.height = art.height;
  const x = c.getContext('2d');
  x.drawImage(art, 0, 0);
  x.clearRect(0, 0, c.width, c.height * from);
  x.clearRect(0, c.height * to, c.width, c.height * (1 - to));
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export function createFlatArtStack({
  art,
  width = 10,
  height = 10,
  cameraTravel = 0,
  cameraZ = 8,
  overscan = 1,
  layers = [],
}) {
  if (!layers.length) throw new Error('createFlatArtStack: no layers');

  // Trap 1: reject accidental band overlap. Layers carrying their OWN art
  // (l.art) are exempt: they are not slices of the shared canvas, so a
  // feature cannot cross between them - per-layer art is in fact the
  // strongest fix for the duplication trap (see treatments/prose.js).
  const bands = layers
    .filter((l) => !l.allowOverlap && !l.art)
    .map((l) => l.band ?? [0, 1])
    .sort((a, b) => a[0] - b[0]);
  for (let i = 1; i < bands.length; i++) {
    if (bands[i][0] < bands[i - 1][1] - 1e-6) {
      throw new Error(
        `createFlatArtStack: bands [${bands[i - 1]}] and [${bands[i]}] overlap; ` +
        'features crossing a slice line render twice. Adjust bands or set allowOverlap.');
    }
  }

  const group = new THREE.Group();
  group.name = 'flatArtStack';
  const built = layers.map((l) => {
    const { z = 0, band = [0, 1], relief = null, segments = 1 } = l;
    // Trap 2: widen by the parallax-correct margin for this depth. A camera
    // at cameraZ shifted by cameraTravel sees the plane at depth z shifted
    // laterally by cameraTravel * (1 + |z| / (cameraZ - z)) at most; a plain
    // 2x cameraTravel margin over-covers every depth and stays simple.
    // `overscan` scales the margin up for callers whose camera also YAWS
    // (lookAt while travelling): rotation widens the needed coverage on
    // deep layers beyond what pure translation predicts. Measured in the
    // prose spike: yaw atan(travel/11) leaked plane edges at 2x travel;
    // 1.6x overscan covers it with margin.
    const over = cameraTravel * 2 * overscan;
    const g = new THREE.PlaneGeometry(width + over, height, segments, segments);
    if (relief) {
      const pos = g.attributes.position;
      for (let i = 0; i < pos.count; i++) pos.setZ(i, relief(pos.getX(i), pos.getY(i)));
      g.computeVertexNormals();
    }
    // PlaneGeometry's default UVs ARE the planar projection - the trick.
    // Rescale U so the widened plane samples the art at original density.
    const uv = g.attributes.uv;
    const scale = (width + over) / width;
    for (let i = 0; i < uv.count; i++) uv.setX(i, (uv.getX(i) - 0.5) * scale + 0.5);
    const mesh = new THREE.Mesh(g, new THREE.MeshBasicMaterial({
      map: bandTexture(l.art ?? art, band),
      transparent: true,
    }));
    mesh.position.z = z;
    // Depth-proportional scaling - the load-bearing half of the multiplane
    // trick found while building the prose treatment: without it, the same
    // art row projects to DIFFERENT screen heights per depth (perspective
    // divide), so band boundaries open into visible seams. Scaling each
    // plane by its camera distance makes every layer subtend the same
    // screen rect at the hero camera; layers then align pixel-perfectly
    // and parallax comes only from camera travel.
    mesh.scale.setScalar((cameraZ - z) / cameraZ);
    group.add(mesh);
    return { mesh, z, band };
  });

  return {
    group,
    layers: built,
    // Screen-space drift of a near vs far probe across the camera travel;
    // integration can assert this stays above a minimum so the treatment
    // never silently flattens.
    measureParallax(camera) {
      const zs = built.map((l) => l.z);
      const near = new THREE.Vector3(0, 0, Math.max(...zs));
      const far = new THREE.Vector3(0, 0, Math.min(...zs));
      const shift = (v, cx) => {
        const cam = camera.clone();
        cam.position.x = cx;
        cam.lookAt(0, 0, (Math.max(...zs) + Math.min(...zs)) / 2);
        cam.updateMatrixWorld(true);
        return (v.clone().project(cam).x * 0.5 + 0.5);
      };
      const nearShift = shift(near, -cameraTravel) - shift(near, cameraTravel);
      const farShift = shift(far, -cameraTravel) - shift(far, cameraTravel);
      return { nearShift, farShift, relative: nearShift - farShift }; // NDC fractions
    },
  };
}
