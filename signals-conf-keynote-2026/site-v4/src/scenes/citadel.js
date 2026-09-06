// The citadel: the modular fort kit composed in code (treatments/citadel)
// and assembled on scroll through the exploded-view treatment
// (treatments/explode). Parts fly in from a radial explode to their seats;
// every placed part stays individually addressable for the act-2 per-segment
// conduit burn-out. Fracture grade: this is act 2's perimeter metaphor.

import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { channelGroup } from '../core/motion.js';
import { family } from '../core/families.js';
import { composeCitadel, auditSeams, restageMaterials } from '../treatments/citadel.js';
import { createExplosion, radialOffsets } from '../treatments/explode.js';

let group, explosion, channels, ready = false;

export default {
  id: 'citadel',

  build(ctx) {
    const fam = family('fracture', ctx.renderer);
    this.gradeProfile = fam.grade;
    group = new THREE.Group();
    group.scale.setScalar(0.14);
    group.position.y = -1.7;
    ctx.root.add(group);

    new GLTFLoader().loadAsync('/assets/modular_fort_01/modular_fort_01_1k.gltf')
      .then((gltf) => {
        const citadel = composeCitadel(gltf.scene);
        const seams = auditSeams(citadel);
        if (!seams.pass) console.error('citadel seam audit FAILED', seams);
        group.add(citadel.group);
        // Restage the photoreal terracotta into house stone (dress rehearsal:
        // the raw warm brick was the only off-palette object in the deck).
        // The treatment desaturates albedo maps toward the house tone and
        // wires the family env; act 2's red arrives via the fracture grade.
        restageMaterials(citadel.group, { env: fam.env });
        // Explode over the placed wrappers; scene drives assembly 1 -> 0.
        explosion = createExplosion(citadel.parts.map((p) => p.wrapper), {
          parent: citadel.group,
          offsetFor: radialOffsets({ lift: 1.2, base: 8, spread: 1.8, cycle: 4 }), // cloud must stay in frame at every progress
        });
        this.citadel = citadel;
        ready = true;
      })
      .catch((e) => console.error('citadel load failed', e));

    channels = channelGroup({
      assemble: { window: [0.08, 0.62], ease: 'linear',       lag: 0.11, travel: 1 },
      orbit:    { window: [0.00, 1.00], ease: 'smootherstep', lag: 0.50, travel: 0.9 },
      dolly:    { window: [0.30, 1.00], ease: 'sineInOut',    lag: 0.28, travel: 2.2 },
      rise:     { window: [0.55, 0.90], ease: 'smoothstep',   lag: 0.20, travel: 0.3 },
    });
  },

  update(p, dt, ctx) {
    channels.setProgress(p);
    channels.tick(dt);
    if (ready && explosion) explosion.update(1 - channels.v('assemble'));

    group.rotation.y = 0.6 + channels.v('orbit');
    group.position.y = -1.7 + channels.v('rise');
    ctx.camera.position.z = 12.2 - channels.v('dolly');

    group.position.x = ctx.pointerX.tap('wobble').value * 0.2;
  },

  dispose() {
    if (explosion) explosion.dispose();
  },
};
