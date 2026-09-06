// Scene 3.10, the delegation chain. A chain is about CUSTODY passing from
// one holder to the next and about the TRAIL it leaves - not a network
// graph of dots and lines (the dress rehearsal called the graph version
// the weakest visual in the deck). Three moves carry the argument:
//   1. The path SOLIDIFIES behind the token: traversed legs go from faint
//      indigo to bright, so by the end the chain is its own history.
//   2. Every landing mints a stamp that DESCENDS to a trail row beneath
//      the path - the audit ledger accumulating under the live chain,
//      which is the slide's line "the security primitive and the trace
//      are the same artifact" drawn literally.
//   3. The principal fades at the top while its thin green identity
//      thread persists along the trail row - user identity preserved
//      down the chain even as the original actor recedes.

import * as THREE from 'three';
import { channelGroup, eases, clamp01 } from '../core/motion.js';
import { family } from '../core/families.js';

const HOPS = 5;
const TRAIL_Y = -1.7;
let group, nodes, drops, legLines, legRods, thread, token, stamps, channels;

export default {
  id: 'chain',

  build(ctx) {
    const fam = family('web', ctx.renderer);
    this.gradeProfile = fam.grade;
    group = new THREE.Group();
    ctx.root.add(group);

    // Five holders with slight vertical wander so it reads as a path.
    nodes = [];
    drops = [];
    const ys = [0.5, -0.2, 0.6, -0.4, 0.2];
    for (let i = 0; i < HOPS; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: 0xf4f2ee, transparent: true, opacity: 0.9,
      });
      const n = new THREE.Mesh(new THREE.SphereGeometry(0.13, 16, 12), mat);
      n.position.set(-4.4 + i * 2.2, ys[i], 0);
      group.add(n);
      nodes.push(n);

      // Drop line from holder to the trail row: the hop's connection to
      // its own record. Hidden until the stamp descends.
      const dg = new THREE.BufferGeometry();
      dg.setAttribute('position', new THREE.BufferAttribute(new Float32Array([
        n.position.x, n.position.y - 0.16, 0,
        n.position.x, TRAIL_Y + 0.3, 0,
      ]), 3));
      const dl = new THREE.Line(dg, new THREE.LineBasicMaterial({
        color: 0x5ee6a0, transparent: true, opacity: 0,
      }));
      group.add(dl);
      drops.push(dl);
    }

    // Per leg: a faint guide line (the chain ahead, only a possibility)
    // plus a ROD that grows from the start node as the token traverses it
    // (the chain behind, solidified into a record). Opacity alone cannot
    // do this - 1px lines go sub-pixel at projector distance, the same
    // trap the stamp spike measured - so the wake gets real thickness.
    legLines = [];
    legRods = [];
    const up = new THREE.Vector3(0, 1, 0);
    for (let i = 0; i < HOPS - 1; i++) {
      const a = nodes[i].position, b = nodes[i + 1].position;
      const lg = new THREE.BufferGeometry();
      lg.setAttribute('position', new THREE.BufferAttribute(new Float32Array([
        a.x, a.y, 0, b.x, b.y, 0,
      ]), 3));
      const lm = new THREE.LineBasicMaterial({
        color: 0x7aa2ff, transparent: true, opacity: 0.2,
      });
      const line = new THREE.Line(lg, lm);
      group.add(line);
      legLines.push(line);

      const dir = b.clone().sub(a);
      const len = dir.length();
      const rod = new THREE.Mesh(
        new THREE.CylinderGeometry(0.028, 0.028, 1, 6),
        new THREE.MeshBasicMaterial({
          color: 0x9db8ff, transparent: true, opacity: 0.9,
        })
      );
      rod.quaternion.setFromUnitVectors(up, dir.normalize());
      rod.scale.y = 0.001;
      rod.position.copy(a);
      rod.userData = { a, dir: dir.clone(), len };
      group.add(rod);
      legRods.push(rod);
    }

    // The principal's identity thread: a thin green line growing along
    // the trail row underneath the whole chain.
    thread = new THREE.Mesh(
      new THREE.BoxGeometry(1, 0.022, 0.022),
      new THREE.MeshBasicMaterial({
        color: 0x5ee6a0, transparent: true, opacity: 0.85,
      })
    );
    thread.position.set(nodes[0].position.x, TRAIL_Y, 0);
    thread.scale.x = 0.001;
    group.add(thread);

    // The actor token: the one bright green thing walking the chain.
    token = new THREE.Mesh(
      new THREE.TorusGeometry(0.22, 0.04, 12, 32),
      new THREE.MeshBasicMaterial({ color: 0x5ee6a0 })
    );
    token.position.copy(nodes[0].position);
    group.add(token);

    // One stamp minted at every hop past the first; it pops at the hop
    // and descends to the trail row - the record leaving the live chain
    // and joining the ledger. Full opacity: projector-distance legibility
    // measured in spikes/spike-chain-stamp-visibility.html.
    stamps = [];
    for (let i = 1; i < HOPS; i++) {
      const s = new THREE.Mesh(
        new THREE.TorusGeometry(0.15, 0.035, 10, 28),
        new THREE.MeshBasicMaterial({ color: 0x5ee6a0 })
      );
      s.position.set(nodes[i].position.x, nodes[i].position.y, 0);
      s.scale.setScalar(0.001);
      group.add(s);
      stamps.push(s);
    }

    channels = channelGroup({
      reveal: { window: [0.05, 0.30], ease: 'smoothstep',   lag: 0.14, travel: 1 },
      travel: { window: [0.30, 0.85], ease: 'linear',        lag: 0.10, travel: 1 },
      fadePrincipal: { window: [0.35, 0.90], ease: 'sineInOut', lag: 0.30, travel: 1 },
      drift: { window: [0.00, 1.00], ease: 'smootherstep',  lag: 0.50, travel: 0.6 },
    });
  },

  update(p, dt, ctx) {
    channels.setProgress(p);
    channels.tick(dt);
    const reveal = channels.v('reveal');
    const travel = channels.v('travel');

    nodes.forEach((n, i) => {
      const w = clamp01(reveal * HOPS - i);
      n.scale.setScalar(0.001 + eases.smoothstep(w) * 0.999);
    });

    // Token walks the chain, one slow-fast-slow leg at a time.
    const legs = HOPS - 1;
    const at = travel * legs;
    const leg = Math.min(legs - 1, Math.floor(at));
    const lt = eases.sineInOut(clamp01(at - leg));
    token.position.lerpVectors(nodes[leg].position, nodes[leg + 1].position, lt);
    token.position.y += Math.sin(lt * Math.PI) * 0.35;
    token.rotation.z += dt * 2.5;
    token.visible = reveal > 0.9;

    // The wake: each leg solidifies as the token crosses it. Untraversed
    // legs stay faint - the chain ahead is only a possibility, the chain
    // behind is a record.
    legLines.forEach((l, i) => {
      l.material.opacity = 0.22 * reveal;
    });
    legRods.forEach((r, i) => {
      const done = clamp01(at - i);
      const { a, len } = r.userData;
      r.scale.y = Math.max(0.001, len * done);
      const dirN = r.userData.dir.clone().normalize();
      r.position.copy(a).addScaledVector(dirN, (len * done) / 2);
      r.material.opacity = 0.9 * reveal;
    });

    // Stamps pop at the hop, then descend to the trail row; the drop line
    // fades in beneath each descended record.
    stamps.forEach((s, i) => {
      const st = eases.smoothstep(clamp01((at - (i + 0.92)) * 4));
      const sink = eases.sineInOut(clamp01((at - (i + 1.05)) * 2.2));
      const home = nodes[i + 1].position;
      s.scale.setScalar(0.001 + st * 0.999);
      s.position.y = home.y + (TRAIL_Y - home.y) * sink;
      s.rotation.z = st * 0.6;
      drops[i + 1].material.opacity = sink * 0.3;
    });

    // Identity thread grows along the trail row to under the token.
    const x0 = nodes[0].position.x;
    const tw = Math.max(0.001, token.position.x - x0);
    thread.scale.x = tw;
    thread.position.x = x0 + tw / 2;
    thread.material.opacity = 0.85 * reveal;

    // The principal fades as delegation deepens - but its thread stays.
    nodes[0].material.opacity = 0.9 - channels.v('fadePrincipal') * 0.72;

    ctx.camera.position.z = 10.2 - channels.v('drift');
    ctx.camera.position.y = 0;
    group.rotation.y = ctx.pointerX.tap('settle').value * 0.04;
    group.position.y = 0.5 - ctx.pointerY.tap('wobble').value * 0.1;
  },

  dispose() {
    group.traverse((o) => {
      if (o.geometry) o.geometry.dispose();
      if (o.material) o.material.dispose();
    });
  },
};
