// Proof scene 1: procedural lattice growing on the real GitHub Innovation
// Graph series (global git pushes, 2020 Q1 to 2026 Q1). Exercises instancing
// and data-driven geometry.

import * as THREE from 'three';
import { channelGroup, eases, clamp01 } from '../core/motion.js';
import { family } from '../core/families.js';

// Millions of global git pushes, from research-ref-2-3-verified-pr-sources.md
const SERIES = [
  ['2020 Q1', 80.8], ['2021 Q1', 100.1], ['2022 Q1', 117.0],
  ['2023 Q1', 144.2], ['2024 Q1', 153.0], ['2024 Q4', 167.8],
  ['2025 Q1', 177.7], ['2025 Q2', 209.2], ['2025 Q3', 215.0],
  ['2025 Q4', 246.8], ['2026 Q1', 319.8],
];
const UNIT = 20; // millions of pushes per cube
const AGENTIC_FROM = 7; // 2025 Q2 onward gets the accent

let mesh, group, channels, rises;

export default {
  id: 'lattice',

  build(ctx) {
    group = new THREE.Group();
    group.position.y = 0.4;
    ctx.root.add(group);

    const fam = family('ledger', ctx.renderer);
    this.gradeProfile = fam.grade;

    const counts = SERIES.map(([, v]) => Math.round(v / UNIT));
    const total = counts.reduce((a, b) => a + b, 0);

    // Frustum fit against the MAXIMUM extent the scene ever reaches, not
    // the state it starts in. The 2026 spike is ~4x the 2020 column, and
    // the camera dolly ends at its CLOSEST z, so the budget is computed at
    // final build, closest camera. This bit once: fitting by eye against
    // an early frame clipped the finished chart.
    const maxCount = Math.max(...counts);
    const topLocal = -2.6 + maxCount * 0.5 + 0.21; // top face of tallest column
    const closestZ = 12.5 - 1.5; // camera rest minus full dolly travel
    const halfH = closestZ * Math.tan(THREE.MathUtils.degToRad(38 / 2));
    const budget = halfH * 0.88; // margin for camera look wobble
    const scale = Math.min(0.85, (budget - group.position.y) / topLocal);
    group.scale.setScalar(scale);

    const geo = new THREE.BoxGeometry(0.42, 0.42, 0.42);
    mesh = new THREE.InstancedMesh(geo, fam.materials.unit, total);
    mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);

    const accent = fam.accent;
    const steel = new THREE.Color('#8b9096');
    rises = [];
    const dummy = new THREE.Object3D();
    let i = 0;
    const spanX = (SERIES.length - 1) * 0.62;
    counts.forEach((n, col) => {
      for (let row = 0; row < n; row++) {
        // Each cube gets its own slice of the build channel: columns arrive
        // left to right, cubes within a column bottom-up. Per-cube windows,
        // not one shared curve.
        const a = (col / SERIES.length) * 0.7 + (row / n) * 0.22;
        rises.push({
          x: col * 0.62 - spanX / 2,
          y: row * 0.5 - 2.6,
          window: [a, Math.min(a + 0.28, 1)],
        });
        mesh.setColorAt(i, col >= AGENTIC_FROM ? accent : steel);
        dummy.position.set(0, -3, 0);
        dummy.scale.setScalar(0.001);
        dummy.updateMatrix();
        mesh.setMatrixAt(i, dummy.matrix);
        i++;
      }
    });
    mesh.instanceColor.needsUpdate = true;
    group.add(mesh);

    // Four required parameters on every channel, per layer.
    channels = channelGroup({
      build:  { window: [0.06, 0.72], ease: 'linear',       lag: 0.10, travel: 1 },
      dolly:  { window: [0.00, 1.00], ease: 'sineInOut',    lag: 0.28, travel: 1.5 },
      orbit:  { window: [0.00, 1.00], ease: 'smootherstep', lag: 0.50, travel: 0.45 },
      settle: { window: [0.55, 0.95], ease: 'smoothstep',   lag: 0.18, travel: 0.12 },
    });
  },

  update(p, dt, ctx) {
    channels.setProgress(p);
    channels.tick(dt);

    // Build channel is linear; per-cube windows own the easing so we do not
    // stack two strong curves (long pause then a rush).
    const b = channels.v('build');
    const dummy = new THREE.Object3D();
    for (let i = 0; i < rises.length; i++) {
      const r = rises[i];
      const t = eases.smootherstep(clamp01((b - r.window[0]) / (r.window[1] - r.window[0])));
      dummy.position.set(r.x, -2.6 + (r.y + 2.6) * t, 0);
      const s = 0.001 + t * 0.999;
      dummy.scale.setScalar(s);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;

    // Camera dolly and a slow wide orbit at very different rates.
    ctx.camera.position.z = 12.5 - channels.v('dolly');
    group.rotation.y = -0.22 + channels.v('orbit');
    group.rotation.x = channels.v('settle');

    // Background wobble tap: the whole lattice drifts a little with the
    // pointer, late and loose.
    group.position.x = ctx.pointerX.tap('wobble').value * 0.25;
    // keep the build-time y offset while adding pointer wobble
    group.position.y = 0.4 - ctx.pointerY.tap('wobble').value * 0.15;
  },

  dispose() {
    mesh.geometry.dispose();
    mesh.material.dispose();
  },
};
