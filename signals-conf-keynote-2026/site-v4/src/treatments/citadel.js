// Citadel composition from the Poly Haven modular_fort_01 kit, promoted from
// spikes/spike-citadel-compose.html.
//
// The kit ships as a flat LAYOUT (22 parts side by side on the ground), not
// an assembled fort, so composition happens here in code. Facts the layout
// depends on, measured in the spike rather than assumed:
//   - kit walls run along LOCAL Z (thick straight: 4.17 x 8.53 x 14.56),
//     so a run along world X needs ry = PI/2;
//   - the gate is a HALF-length thin piece (7.41), paired with
//     wall_thin_straight_04 (also 7.41) to fill one full wall slot;
//   - tower_round is 15.84 across and absorbs all corner slack;
//   - the nice names sit on parent nodes holding 2 mesh primitives each -
//     clone the named node, never the primitives.
//
// Every placed part is its own wrapper Group, individually addressable via
// role/side/index, which the act-2 breach scene needs for per-segment
// conduit burn-out. Clones share geometry; placement costs no GPU memory.
//
// Usage:
//   const gltf = await loader.loadAsync('.../modular_fort_01_1k.gltf');
//   const citadel = composeCitadel(gltf.scene);
//   scene.add(citadel.group);
//   citadel.parts.filter(p => p.role === 'wall' && p.side === 'front') ...

import * as THREE from 'three';

const PREFIX = 'modular_fort_01_';
const NAMES = {
  wall: 'wall_thick_straight_01',
  gate: 'wall_thin_gate_01',
  gateFill: 'wall_thin_straight_04',
  tower: 'tower_round',
};

// Clone a named kit node and wrap it so the footprint center sits at the
// wrapper origin with the base at y=0. All placement then uses sane pivots.
export function wrapRecentered(kitNode) {
  const clone = kitNode.clone(true);
  clone.position.set(0, 0, 0);
  clone.rotation.set(0, 0, 0);
  const box = new THREE.Box3().setFromObject(clone);
  const c = box.getCenter(new THREE.Vector3());
  const wrapper = new THREE.Group();
  wrapper.add(clone);
  clone.position.set(-c.x, -box.min.y, -c.z);
  wrapper.userData.size = box.getSize(new THREE.Vector3());
  return wrapper;
}

export function indexKit(kitRoot, prefix = PREFIX) {
  const kit = {};
  kitRoot.traverse((o) => {
    if (o.name.startsWith(prefix)) kit[o.name.slice(prefix.length)] = o;
  });
  for (const key of Object.values(NAMES)) {
    if (!kit[key]) throw new Error(`citadel: kit is missing part "${key}"`);
  }
  return kit;
}

export function composeCitadel(kitRoot, { segmentsPerSide = 3, prefix = PREFIX } = {}) {
  const kit = indexKit(kitRoot, prefix);
  const group = new THREE.Group();
  group.name = 'citadel';
  const parts = [];

  const put = (name, role, side, index, x, z, ry = 0) => {
    const wrapper = wrapRecentered(kit[name]);
    wrapper.position.set(x, 0, z);
    wrapper.rotation.y = ry;
    Object.assign(wrapper.userData, { role, side, index, part: name });
    group.add(wrapper);
    parts.push({ wrapper, role, side, index });
    return wrapper;
  };

  const wallLen = wrapRecentered(kit[NAMES.wall]).userData.size.z; // walls run along local Z
  const half = (segmentsPerSide * wallLen) / 2;

  const corners = [['backLeft',-1,-1], ['backRight',1,-1], ['frontRight',1,1], ['frontLeft',-1,1]];
  corners.forEach(([side, sx, sz], i) => put(NAMES.tower, 'tower', side, i, sx*half, sz*half));

  const gateSlot = (segmentsPerSide - 1) / 2; // center slot on the front run
  for (let i = 0; i < segmentsPerSide; i++) {
    const along = -half + wallLen * (i + 0.5);
    put(NAMES.wall, 'wall', 'back', i, along, -half, Math.PI / 2);
    if (i === gateSlot) {
      put(NAMES.gate, 'gate', 'front', i, along - wallLen / 4, half, Math.PI / 2);
      put(NAMES.gateFill, 'wall', 'front', i, along + wallLen / 4, half, Math.PI / 2);
    } else {
      put(NAMES.wall, 'wall', 'front', i, along, half, Math.PI / 2);
    }
    put(NAMES.wall, 'wall', 'left', i, -half, along, 0);
    put(NAMES.wall, 'wall', 'right', i, half, along, 0);
  }

  return {
    group,
    parts,
    wallLen,
    half,
    // Anchor points along the wall tops, for the act-2 conduit runs.
    conduitAnchors() {
      return parts
        .filter((p) => p.role === 'wall' || p.role === 'gate')
        .map((p) => {
          const top = p.wrapper.userData.size.y;
          return {
            side: p.side, index: p.index,
            point: p.wrapper.localToWorld(new THREE.Vector3(0, top, 0)),
          };
        });
    },
  };
}

// Numeric seam audit, kept from the spike so integration can assert health:
// adjacent wall AABBs along each run must abut within `tolerance` (positive
// gaps are holes; small overlaps are fine in stone).
export function auditSeams(citadel, { tolerance = null } = {}) {
  const eps = tolerance ?? citadel.wallLen * 0.06;
  const runs = { back: [], front: [], left: [], right: [] };
  for (const p of citadel.parts) {
    if (p.role === 'tower') continue;
    runs[p.side].push(p.wrapper);
  }
  citadel.group.updateMatrixWorld(true);
  const gaps = [];
  for (const [side, ws] of Object.entries(runs)) {
    const axis = side === 'back' || side === 'front' ? 'x' : 'z';
    ws.sort((a, b) => a.position[axis] - b.position[axis]);
    for (let i = 1; i < ws.length; i++) {
      const a = new THREE.Box3().setFromObject(ws[i - 1]);
      const b = new THREE.Box3().setFromObject(ws[i]);
      gaps.push(b.min[axis] - a.max[axis]);
    }
  }
  const maxGap = Math.max(...gaps);
  return { gaps, maxGap, tolerance: eps, pass: maxGap < eps };
}
