// Scene 2.1, the incident mirror: the throughput curve inverted into the
// GitHub outage series. Same cube language, same column spacing, same
// camera arrival as the lattice - but the columns hang DOWNWARD from a
// ceiling line, so the rhyme with the growth staircase is visible rather
// than stated. Receives the red grade the lattice hands over.

import * as THREE from 'three';
import { channelGroup, eases, clamp01 } from '../core/motion.js';
import { family } from '../core/families.js';

// IncidentHub "GitHub Outages 2025-2026" (research-ref-2-3, section 5).
// Verified anchors: ~19/mo May 2025, dip to 12, peak 37 Feb 2026, 257 total
// over the 12 months. In-between months are interpolated to preserve the
// verified shape and the exact 257 sum; swap in exact monthlies if the
// tracker publishes them.
const SERIES = [
  ['2025 May', 19], ['2025 Jun', 18], ['2025 Jul', 16], ['2025 Aug', 14],
  ['2025 Sep', 12], ['2025 Oct', 15], ['2025 Nov', 18], ['2025 Dec', 22],
  ['2026 Jan', 28], ['2026 Feb', 37], ['2026 Mar', 29], ['2026 Apr', 29],
];
const UNIT = 2.4; // incidents per cube, tuned so Feb's spike rhymes with the 2026 Q1 spike
const CEIL = 2.6; // ceiling line the columns hang from

let mesh, group, channels, drops;

export default {
  id: 'incidents',
  // The lattice hands over into this scene as one continuous story (the
  // same curve inverted); a full dip left a single faint line on black for
  // a whole beat. Dim to 45 percent instead of dipping out.
  dipFloor: 0.45,

  build(ctx) {
    group = new THREE.Group();
    group.position.y = -0.4; // mirror of the lattice's +0.4
    ctx.root.add(group);

    const fam = family('fracture', ctx.renderer);
    this.gradeProfile = fam.grade;

    const counts = SERIES.map(([, v]) => Math.max(1, Math.round(v / UNIT)));
    const total = counts.reduce((a, b) => a + b, 0);

    // Frustum fit against the maximum extent ever reached, at the closest
    // dolly z - same computed rule as the lattice, mirrored downward.
    const maxCount = Math.max(...counts);
    const bottomLocal = CEIL - maxCount * 0.5 - 0.21; // deepest cube face
    const closestZ = 12.5 - 1.5;
    const halfH = closestZ * Math.tan(THREE.MathUtils.degToRad(38 / 2));
    const budget = -halfH * 0.88;
    const scale = Math.min(0.85, (budget - group.position.y) / bottomLocal);
    group.scale.setScalar(scale);

    const geo = new THREE.BoxGeometry(0.42, 0.42, 0.42);
    // White-base material so per-instance colors rule: instanceColor
    // MULTIPLIES material.color, and on the near-black fracture body the
    // February red came out as unreadable maroon.
    const unitMat = new THREE.MeshStandardMaterial({
      color: 0xffffff, metalness: 0.55, roughness: 0.45, envMap: fam.env,
    });
    mesh = new THREE.InstancedMesh(geo, unitMat, total);
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);

    const red = new THREE.Color('#ff5a6e');
    const ash = new THREE.Color('#2c2a2e');
    drops = [];
    const dummy = new THREE.Object3D();
    let i = 0;
    const spanX = (SERIES.length - 1) * 0.62;
    const peakCol = counts.indexOf(maxCount);
    counts.forEach((n, col) => {
      for (let row = 0; row < n; row++) {
        // Columns arrive left to right, cubes top-down - the lattice's
        // build stagger, mirrored.
        const a = (col / SERIES.length) * 0.7 + (row / n) * 0.22;
        drops.push({
          x: col * 0.62 - spanX / 2,
          y: CEIL - row * 0.5,
          window: [a, Math.min(a + 0.28, 1)],
        });
        // The February spike and its shoulders carry the full red.
        mesh.setColorAt(i, Math.abs(col - peakCol) <= 1 ? red : ash);
        dummy.position.set(0, 3, 0);
        dummy.scale.setScalar(0.001);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
        i++;
      }
    });
    mesh.instanceColor.needsUpdate = true;
    group.add(mesh);

    // A thin ceiling line the columns hang from: the axis made visible.
    const rail = new THREE.Mesh(
      new THREE.BoxGeometry(spanX + 1.2, 0.05, 0.5),
      fam.materials.body
    );
    rail.position.y = CEIL + 0.35;
    group.add(rail);

    // Same channel scaffold as the lattice so the camera move rhymes;
    // slightly deeper orbit so the two scenes feel related, not looped.
    channels = channelGroup({
      build:  { window: [0.08, 0.68], ease: 'linear',       lag: 0.10, travel: 1 },
      dolly:  { window: [0.00, 1.00], ease: 'sineInOut',    lag: 0.28, travel: 1.5 },
      orbit:  { window: [0.00, 1.00], ease: 'smootherstep', lag: 0.50, travel: 0.45 },
      settle: { window: [0.50, 0.90], ease: 'smoothstep',   lag: 0.18, travel: 0.12 },
    });
  },

  update(p, dt, ctx) {
    channels.setProgress(p);
    channels.tick(dt);

    const b = channels.v('build');
    const dummy = new THREE.Object3D();
    for (let i = 0; i < drops.length; i++) {
      const r = drops[i];
      const t = eases.smootherstep(clamp01((b - r.window[0]) / (r.window[1] - r.window[0])));
      dummy.position.set(r.x, CEIL + (r.y - CEIL) * t, 0);
      dummy.scale.setScalar(0.001 + t * 0.999);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;

    ctx.camera.position.z = 12.5 - channels.v('dolly');
    // Mirrored orbit: the lattice turned one way, this turns the other.
    group.rotation.y = 0.22 - channels.v('orbit');
    group.rotation.x = -channels.v('settle');

    group.position.x = ctx.pointerX.tap('wobble').value * 0.25;
    group.position.y = -0.4 - ctx.pointerY.tap('wobble').value * 0.15;
  },

  dispose() {
    mesh.geometry.dispose();
    mesh.material.dispose();
  },
};
