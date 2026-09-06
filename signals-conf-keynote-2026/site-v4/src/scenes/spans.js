// Scene 3.3, code mode: nine tool spans in a trace waterfall collapse into
// one opaque execute_code span. The visual argument is that you can see
// the outside of the box and nothing inside it - so the collapsed span is
// deliberately NOT pretty: a matte black slab with a faint edge, interior
// swallowing everything.

import * as THREE from 'three';
import { channelGroup, eases, clamp01 } from '../core/motion.js';
import { family } from '../core/families.js';

const N = 9;
let group, bars, box, edges, channels;

export default {
  id: 'spans',

  build(ctx) {
    const fam = family('web', ctx.renderer);
    this.gradeProfile = fam.grade;
    group = new THREE.Group();
    ctx.root.add(group);

    // Nine spans as a trace waterfall: each starts after its parent, so x
    // creeps right as y steps down.
    bars = [];
    const geo = new THREE.BoxGeometry(1, 1, 1);
    for (let i = 0; i < N; i++) {
      const w = 1.6 + (i % 3) * 0.5;
      const mat = new THREE.MeshBasicMaterial({
        color: new THREE.Color('#7aa2ff').multiplyScalar(0.55 + (i % 4) * 0.12),
        transparent: true, opacity: 0.85,
      });
      const bar = new THREE.Mesh(geo, mat);
      const home = new THREE.Vector3(-2.6 + i * 0.42 + w / 2, 1.7 - i * 0.42, 0);
      bar.position.copy(home);
      bar.scale.set(w, 0.16, 0.1);
      group.add(bar);
      // The waterfall enters top-down; the collapse swallows bottom-up
      // (the deepest child disappears into the parent first).
      const ei = i / N;
      const ci = (N - 1 - i) / N;
      bars.push({
        mesh: bar, home, w,
        enterWindow: [ei * 0.5, ei * 0.5 + 0.4],
        collapseWindow: [ci * 0.55, ci * 0.55 + 0.45],
      });
    }

    // The execute_code box: matte near-black, faint indigo edge. Resist
    // making it pretty - the opacity IS the point.
    box = new THREE.Mesh(
      new THREE.BoxGeometry(3.4, 0.9, 0.9),
      new THREE.MeshBasicMaterial({ color: 0x0a0b0d })
    );
    box.position.set(0, -0.4, 0.5);
    box.scale.setScalar(0.001);
    group.add(box);
    edges = new THREE.LineSegments(
      new THREE.EdgesGeometry(new THREE.BoxGeometry(3.4, 0.9, 0.9)),
      new THREE.LineBasicMaterial({ color: 0x7aa2ff, transparent: true, opacity: 0.0 })
    );
    edges.position.copy(box.position);
    group.add(edges);

    channels = channelGroup({
      enter:    { window: [0.06, 0.42], ease: 'linear',       lag: 0.10, travel: 1 },
      collapse: { window: [0.48, 0.82], ease: 'linear',       lag: 0.10, travel: 1 },
      boxIn:    { window: [0.50, 0.72], ease: 'smoothstep',   lag: 0.14, travel: 1 },
      camDrift: { window: [0.00, 1.00], ease: 'smootherstep', lag: 0.45, travel: 0.8 },
      dust:     { window: [0.00, 1.00], ease: 'sineInOut',    lag: 0.30, travel: 1 },
    });
  },

  update(p, dt, ctx) {
    channels.setProgress(p);
    channels.tick(dt);
    const enter = channels.v('enter');
    const collapse = channels.v('collapse');

    for (const b of bars) {
      const et = eases.smoothstep(clamp01((enter - b.enterWindow[0]) / (b.enterWindow[1] - b.enterWindow[0])));
      const ct = eases.smoothstep(clamp01((collapse - b.collapseWindow[0]) / (b.collapseWindow[1] - b.collapseWindow[0])));
      // Enter: slide in from the left, fade up. Collapse: converge on the
      // box mouth and shrink to nothing - swallowed, not shattered.
      const x = b.home.x - (1 - et) * 2.5 + (box.position.x - b.home.x) * ct;
      const y = b.home.y + (box.position.y - b.home.y) * ct;
      const z = b.home.z + (box.position.z - b.home.z) * ct * 0.9;
      b.mesh.position.set(x, y, z);
      b.mesh.scale.set(b.w * (1 - ct * 0.98) + 0.001, 0.16 * (1 - ct * 0.9) + 0.001, 0.1);
      b.mesh.material.opacity = et * 0.85 * (1 - ct);
      b.mesh.visible = et > 0.01 && ct < 0.99;
    }

    const bi = channels.v('boxIn');
    box.scale.set(bi, bi, bi);
    box.visible = bi > 0.01;
    edges.scale.set(bi, bi, bi);
    edges.material.opacity = bi * 0.35;
    edges.visible = box.visible;

    ctx.camera.position.z = 10.5 - channels.v('camDrift');
    group.rotation.y = (channels.v('dust') - 0.5) * 0.12
      + ctx.pointerX.tap('settle').value * 0.03;
  },

  dispose() {
    for (const b of bars) { b.mesh.geometry.dispose(); b.mesh.material.dispose(); }
    box.geometry.dispose(); box.material.dispose();
    edges.geometry.dispose(); edges.material.dispose();
  },
};
