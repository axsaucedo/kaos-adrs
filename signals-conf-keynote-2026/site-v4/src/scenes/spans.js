// Scene 3.3, code mode: nine tool spans in a trace waterfall collapse into
// one opaque execute_code span. The visual argument is that you can see
// the outside of the box and nothing inside it - so the collapsed span is
// deliberately NOT pretty: a matte black slab with a faint edge, interior
// swallowing everything.

import * as THREE from 'three';
import { channelGroup, eases, clamp01 } from '../core/motion.js';
import { family } from '../core/families.js';
import { goboTexture } from '../core/lightcraft.js';

const N = 9;
let group, bars, box, edges, boxGlow, channels;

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
    // Edge frame as thin box meshes, not LineSegments: 1px GL lines partly
    // vanished under the grade at full progress and the endgame read as a
    // failed render (dress rehearsal finding #2). Meshes have real width.
    edges = new THREE.Group();
    const W = 3.4, H = 0.9, D = 0.9, T = 0.045;
    const edgeMat = new THREE.MeshBasicMaterial({
      color: 0x7aa2ff, transparent: true, opacity: 0.0,
      blending: THREE.AdditiveBlending, depthWrite: false,
    });
    const addEdge = (sx, sy, sz, x, y, z) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(sx, sy, sz), edgeMat);
      m.position.set(x, y, z);
      edges.add(m);
    };
    for (const y of [-H / 2, H / 2]) for (const z of [-D / 2, D / 2])
      addEdge(W + T, T, T, 0, y, z);
    for (const x of [-W / 2, W / 2]) for (const z of [-D / 2, D / 2])
      addEdge(T, H + T, T, x, 0, z);
    for (const x of [-W / 2, W / 2]) for (const y of [-H / 2, H / 2])
      addEdge(T, T, D + T, x, y, 0);
    edges.position.copy(box.position);
    group.add(edges);
    // A dim indigo wash behind the box so the matte-black slab silhouettes
    // as an object against the dark frame instead of merging into it.
    boxGlow = new THREE.Mesh(
      new THREE.PlaneGeometry(7.5, 4.2),
      new THREE.MeshBasicMaterial({
        map: goboTexture('rgba(122,162,255,0.30)', 'rgba(100,140,235,0.08)'),
        transparent: true, depthWrite: false,
        blending: THREE.AdditiveBlending, opacity: 0.0,
      })
    );
    boxGlow.position.set(box.position.x, box.position.y, box.position.z - 2.2);
    group.add(boxGlow);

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
    // The frame BRIGHTENS as the collapse completes: at full progress the
    // box must read as a machined object, so the edge is at its clearest
    // exactly where the old render fell apart.
    edges.children[0].material.opacity = 0.3 + channels.v('collapse') * 0.5;
    edges.visible = box.visible;
    boxGlow.material.opacity = bi * 0.5;
    boxGlow.visible = box.visible;

    ctx.camera.position.z = 10.5 - channels.v('camDrift');
    group.rotation.y = (channels.v('dust') - 0.5) * 0.12
      + ctx.pointerX.tap('settle').value * 0.03;
  },

  dispose() {
    for (const b of bars) { b.mesh.geometry.dispose(); b.mesh.material.dispose(); }
    box.geometry.dispose(); box.material.dispose();
    for (const e of edges.children) e.geometry.dispose();
    edges.children[0].material.dispose();
    boxGlow.geometry.dispose(); boxGlow.material.dispose();
  },
};
