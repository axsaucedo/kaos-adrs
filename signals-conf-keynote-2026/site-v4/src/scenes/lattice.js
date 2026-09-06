// Proof scene 1: procedural lattice growing on the real GitHub Innovation
// Graph series (global git pushes, 2020 Q1 to 2026 Q1). Exercises instancing
// and data-driven geometry.

import * as THREE from 'three';
import { channelGroup, eases, clamp01 } from '../core/motion.js';
import { family } from '../core/families.js';

// Scene 1.1, the throughput marquee: the lattice grows on the real series,
// then the agentic columns destabilize - the failure half that hands over
// to the incident mirror (2.1). The grade itself slides from ledger blue
// toward fracture red across the fail window.
// Millions of global git pushes, from research-ref-2-3-verified-pr-sources.md
const SERIES = [
  ['2020 Q1', 80.8], ['2021 Q1', 100.1], ['2022 Q1', 117.0],
  ['2023 Q1', 144.2], ['2024 Q1', 153.0], ['2024 Q4', 167.8],
  ['2025 Q1', 177.7], ['2025 Q2', 209.2], ['2025 Q3', 215.0],
  ['2025 Q4', 246.8], ['2026 Q1', 319.8],
];
const UNIT = 20; // millions of pushes per cube
const AGENTIC_FROM = 7; // 2025 Q2 onward gets the accent

let mesh, group, channels, rises, ledgerGrade;
const FRACTURE_GRADE = { tint: new THREE.Color('#ff5a6e'), tintStrength: 0.12, contrast: 1.10, vignette: 0.45, lift: 0.005 };
const RED = new THREE.Color('#ff5a6e');
const GREEN = new THREE.Color('#5ee6a0');

export default {
  id: 'lattice',

  build(ctx) {
    group = new THREE.Group();
    group.position.y = 0.4;
    ctx.root.add(group);

    const fam = family('ledger', ctx.renderer);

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
        // Failure stagger: agentic columns only, top cubes give first,
        // rightmost (largest) column leads the collapse.
        const agentic = col >= AGENTIC_FROM;
        const f = agentic
          ? ((counts.length - 1 - col) / counts.length) * 0.35 + (1 - row / n) * 0.3
          : 1;
        const jitter = (Math.random() - 0.5);
        rises.push({
          x: col * 0.62 - spanX / 2,
          y: row * 0.5 - 2.6,
          window: [a, Math.min(a + 0.28, 1)],
          agentic,
          failWindow: [f * 0.7, Math.min(f * 0.7 + 0.3, 1)],
          jitter,
          // Deterministic resting slot so rubble reads as cubes that fell
          // and came to rest, not as a blob: scattered along the ground in
          // at most two stacked layers, tipped at distinct angles.
          rest: {
            x: col * 0.62 - spanX / 2 + jitter * 2.4,
            y: -2.6 + (row % 2) * 0.46,
            z: jitter * 1.4,
            rot: jitter * 1.3,
          },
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
      build:  { window: [0.06, 0.66], ease: 'linear',       lag: 0.10, travel: 1 },
      dolly:  { window: [0.00, 1.00], ease: 'sineInOut',    lag: 0.28, travel: 1.5 },
      orbit:  { window: [0.00, 1.00], ease: 'smootherstep', lag: 0.50, travel: 0.45 },
      settle: { window: [0.45, 0.72], ease: 'smoothstep',   lag: 0.18, travel: 0.12 },
      // The failure half. Foreground-tight lag so the collapse feels
      // mechanical; the grade slides on its own slower channel.
      fail:      { window: [0.76, 0.96], ease: 'smoothstep',   lag: 0.11, travel: 1 },
      failGrade: { window: [0.74, 1.00], ease: 'smootherstep', lag: 0.35, travel: 1 },
    });

    // Grade handover: this scene's profile is MUTATED per frame between the
    // ledger and fracture grades; blendGrades reads it live.
    this.gradeProfile = {
      tint: fam.grade.tint.clone(), tintStrength: fam.grade.tintStrength,
      contrast: fam.grade.contrast, vignette: fam.grade.vignette,
      lift: fam.grade.lift,
    };
    ledgerGrade = fam.grade;
  },

  update(p, dt, ctx) {
    channels.setProgress(p);
    channels.tick(dt);

    // Build channel is linear; per-cube windows own the easing so we do not
    // stack two strong curves (long pause then a rush).
    const b = channels.v('build');
    const fail = channels.v('fail');
    const dummy = new THREE.Object3D();
    const col = new THREE.Color();
    for (let i = 0; i < rises.length; i++) {
      const r = rises[i];
      const t = eases.smootherstep(clamp01((b - r.window[0]) / (r.window[1] - r.window[0])));
      let x = r.x, y = -2.6 + (r.y + 2.6) * t, rz = 0;
      let z = 0;
      if (r.agentic && fail > 0) {
        const ft = eases.smoothstep(clamp01((fail - r.failWindow[0]) / (r.failWindow[1] - r.failWindow[0])));
        // Fall to the precomputed resting slot: y accelerates (gravity
        // feel), x and z drift linearly, rotation settles at a tipped angle.
        y = y + (r.rest.y - y) * ft * ft;
        x = x + (r.rest.x - x) * ft;
        z = r.rest.z * ft;
        rz = r.rest.rot * ft;
        col.lerpColors(GREEN, RED, ft);
        mesh.setColorAt(i, col);
      }
      dummy.position.set(x, y, z);
      dummy.rotation.set(0, 0, rz);
      const s = 0.001 + t * 0.999;
      dummy.scale.setScalar(s);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
    if (fail > 0 && mesh.instanceColor) mesh.instanceColor.needsUpdate = true;

    // Grade handover toward the incident mirror: mutate the live profile.
    const g = channels.v('failGrade');
    const gp = this.gradeProfile;
    gp.tint.lerpColors(ledgerGrade.tint, FRACTURE_GRADE.tint, g);
    gp.tintStrength = ledgerGrade.tintStrength + (FRACTURE_GRADE.tintStrength - ledgerGrade.tintStrength) * g;
    gp.contrast = ledgerGrade.contrast + (FRACTURE_GRADE.contrast - ledgerGrade.contrast) * g;
    gp.vignette = ledgerGrade.vignette + (FRACTURE_GRADE.vignette - ledgerGrade.vignette) * g;
    gp.lift = ledgerGrade.lift + (FRACTURE_GRADE.lift - ledgerGrade.lift) * g;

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
