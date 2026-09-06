// Proof scene 3: typography over a drifting background. This is where the
// pacing complaint actually lives - the multi-rate system. The background
// travels a fraction of the hero's distance, on a wider window, with far
// more lag. Nothing shares a rate with anything else.

import * as THREE from 'three';
import { channelGroup } from '../core/motion.js';
import { family } from '../core/families.js';

let group, channels, blobs, field, headline, kicker;

function blobTexture(hex) {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const ctx2 = c.getContext('2d');
  const g = ctx2.createRadialGradient(128, 128, 4, 128, 128, 126);
  g.addColorStop(0, hex + 'cc');
  g.addColorStop(0.5, hex + '33');
  g.addColorStop(1, hex + '00');
  ctx2.fillStyle = g;
  ctx2.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

export default {
  id: 'type',
  // Full-bleed background washes are the design: the blobs intentionally
  // cross every frame edge, so the anti-clipping strip assertion does not
  // apply. Declared here so the exception is explicit and reviewable.
  fullBleed: true,

  build(ctx) {
    const fam = family('prose', ctx.renderer);
    this.gradeProfile = fam.grade;
    group = new THREE.Group();
    ctx.root.add(group);

    // Three large soft blobs, additive, far back. They are the background
    // layer: tiny travel, huge lag.
    const colors = ['#5ee6a0', '#7aa2ff', '#b694ff'];
    blobs = colors.map((hex, i) => {
      const m = new THREE.Mesh(
        new THREE.PlaneGeometry(14, 14),
        new THREE.MeshBasicMaterial({
          map: blobTexture(hex), transparent: true, depthWrite: false,
          blending: THREE.AdditiveBlending, opacity: 0.42,
        })
      );
      m.position.set((i - 1) * 6, (i % 2) * 3 - 1.5, -14 - i * 3);
      group.add(m);
      return m;
    });

    // Midground: a sparse dim particle field.
    const n = 600;
    const pos = new Float32Array(n * 3);
    for (let i = 0; i < n; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 30;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 16;
      pos[i * 3 + 2] = -4 - Math.random() * 10;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    field = new THREE.Points(geo, fam.materials.dust);
    group.add(field);

    headline = ctx.el.querySelector('.headline');
    kicker = ctx.el.querySelector('.kicker');

    // The four rates. Background travel is 12% of the foreground's and its
    // window is the whole scene; the text moves furthest, fastest, tightest.
    channels = channelGroup({
      fgText: { window: [0.15, 0.55], ease: 'smoothstep',   lag: 0.10, travel: 1.0 },
      fgOut:  { window: [0.72, 0.95], ease: 'sineInOut',    lag: 0.10, travel: 1.0 },
      mid:    { window: [0.05, 0.95], ease: 'sineInOut',    lag: 0.24, travel: 2.2 },
      bg:     { window: [0.00, 1.00], ease: 'smootherstep', lag: 0.50, travel: 0.9 },
      bgSpin: { window: [0.00, 1.00], ease: 'smootherstep', lag: 0.55, travel: 0.10 },
    });
  },

  update(p, dt, ctx) {
    channels.setProgress(p);
    channels.tick(dt);

    // Background: broad drift with very small rotation, plus the wobble
    // pointer tap arriving late and loose.
    const bg = channels.v('bg');
    blobs.forEach((b, i) => {
      b.position.x = (i - 1) * 6 + bg * (i === 1 ? -1.2 : 1.2)
        + ctx.pointerX.tap('wobble').value * (0.5 + i * 0.3);
      b.position.y = (i % 2) * 3 - 1.5 + bg * 0.6
        - ctx.pointerY.tap('wobble').value * 0.4;
    });
    group.rotation.z = channels.v('bgSpin') - 0.05;

    // Midground drifts further, tighter.
    field.position.y = -1 + channels.v('mid') * 0.8;
    field.position.x = ctx.pointerX.tap('settle').value * 0.5;

    // Foreground DOM type: enters on fgText, leaves on fgOut. Opacity and
    // travel both come from the channels so the text obeys the same physics.
    const tin = channels.v('fgText');
    const tout = channels.v('fgOut');
    if (headline) {
      const y = (1 - tin) * 70 - tout * 90;
      headline.style.transform = `translateY(${y}px)`;
      headline.style.opacity = (tin * (1 - tout)).toFixed(3);
    }
    if (kicker) {
      // Kicker trails the headline on its own slightly later window via the
      // mid channel remap: cheap but visibly out of phase.
      const k = Math.max(0, Math.min(1, channels.v('mid') / 2.2 * 1.4 - 0.1));
      kicker.style.transform = `translateY(${(1 - k) * 40 - tout * 60}px)`;
      kicker.style.opacity = (k * (1 - tout)).toFixed(3);
    }

    ctx.camera.position.z = 10 - channels.v('mid') * 0.4;
  },

  dispose() {
    group.traverse((o) => {
      if (o.geometry) o.geometry.dispose();
      if (o.material) { o.material.map?.dispose(); o.material.dispose(); }
    });
  },
};
