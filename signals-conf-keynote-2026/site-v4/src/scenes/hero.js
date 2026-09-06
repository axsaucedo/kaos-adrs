// Proof scene 2: a single well-made object under studio light. Bevelled
// silhouette first, correct roughness, then the grade. Exercises the
// environment bake and the post stack.

import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { channelGroup } from '../core/motion.js';
import { family } from '../core/families.js';

let group, channels;

function contactShadowTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const ctx2 = c.getContext('2d');
  const g = ctx2.createRadialGradient(128, 128, 8, 128, 128, 120);
  g.addColorStop(0, 'rgba(0,0,0,0.55)');
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx2.fillStyle = g;
  ctx2.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
}

export default {
  id: 'hero',

  build(ctx) {
    group = new THREE.Group();
    ctx.root.add(group);

    const fam = family('artifact', ctx.renderer);
    this.gradeProfile = fam.grade;

    // Aluminum slab with a real bevel; judge the highlight, not the shader.
    const slab = new THREE.Mesh(
      new RoundedBoxGeometry(3.2, 0.62, 3.2, 5, 0.09),
      fam.materials.aluminum
    );
    group.add(slab);

    // Polymer inset ring seated in the top face: a seam that explains
    // assembly, not a greeble.
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(1.05, 0.11, 24, 96),
      fam.materials.polymer
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.30;
    group.add(ring);

    // Accent dot, the one emissive feature bloom would be for (no bloom yet).
    const dot = new THREE.Mesh(
      new THREE.SphereGeometry(0.07, 24, 16),
      fam.materials.emissive
    );
    dot.position.set(1.25, 0.36, 1.25);
    group.add(dot);

    // Soft transparent ellipse grounding it. Almost free.
    const shadow = new THREE.Mesh(
      new THREE.PlaneGeometry(5.4, 5.4),
      new THREE.MeshBasicMaterial({
        map: contactShadowTexture(), transparent: true, depthWrite: false,
      })
    );
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.y = -0.55;
    group.add(shadow);


    channels = channelGroup({
      turn:  { window: [0.08, 0.90], ease: 'cubicInOut', lag: 0.12, travel: Math.PI * 0.85 },
      dolly: { window: [0.00, 1.00], ease: 'sineInOut',  lag: 0.26, travel: 2.4 },
      rise:  { window: [0.10, 0.60], ease: 'smoothstep', lag: 0.15, travel: 0.35 },
      tilt:  { window: [0.35, 1.00], ease: 'smootherstep', lag: 0.40, travel: 0.18 },
    });
  },

  update(p, dt, ctx) {
    channels.setProgress(p);
    channels.tick(dt);

    group.rotation.y = 0.5 + channels.v('turn');
    group.rotation.x = 0.12 + channels.v('tilt');
    group.position.y = -0.6 + channels.v('rise');

    // Pointer through the settle tap: the object leans toward the cursor
    // with a small overshoot; camera stays quiet while the object turns.
    group.rotation.z = ctx.pointerX.tap('settle').value * 0.05;

    ctx.camera.position.z = 9.4 - channels.v('dolly');
  },

  dispose() {
    group.traverse((o) => {
      if (o.geometry) o.geometry.dispose();
      if (o.material) o.material.dispose();
    });
  },
};
