// Scene 3.10, the delegation chain: an actor token re-stamped at every hop
// while the original principal fades. Family web. The argument: by the end
// of the chain the token is fresh at each link but the identity it started
// with is barely visible.

import * as THREE from 'three';
import { channelGroup, eases, clamp01 } from '../core/motion.js';
import { family } from '../core/families.js';

const HOPS = 5;
let group, nodes, links, token, stamps, channels;

export default {
  id: 'chain',

  build(ctx) {
    const fam = family('web', ctx.renderer);
    this.gradeProfile = fam.grade;
    group = new THREE.Group();
    ctx.root.add(group);

    // Five actors in a chain, slight vertical wander so it reads as a
    // path, not a diagram row.
    nodes = [];
    const ys = [0.4, -0.3, 0.5, -0.5, 0.1];
    for (let i = 0; i < HOPS; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: 0xf4f2ee, transparent: true, opacity: 0.9,
      });
      const n = new THREE.Mesh(new THREE.SphereGeometry(0.11, 16, 12), mat);
      n.position.set(-4.4 + i * 2.2, ys[i], 0);
      group.add(n);
      nodes.push(n);
    }
    const linkPos = [];
    for (let i = 0; i < HOPS - 1; i++) {
      linkPos.push(
        nodes[i].position.x, nodes[i].position.y, 0,
        nodes[i + 1].position.x, nodes[i + 1].position.y, 0);
    }
    const lg = new THREE.BufferGeometry();
    lg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(linkPos), 3));
    links = new THREE.LineSegments(lg, fam.materials.line);
    group.add(links);

    // The actor token: the one bright green thing in an indigo scene.
    token = new THREE.Mesh(
      new THREE.TorusGeometry(0.2, 0.035, 12, 32),
      new THREE.MeshBasicMaterial({ color: 0x5ee6a0 })
    );
    token.position.copy(nodes[0].position);
    group.add(token);

    // One stamp waiting at every hop, scale zero until the token arrives.
    stamps = [];
    for (let i = 1; i < HOPS; i++) {
      const s = new THREE.Mesh(
        // Projector-distance legibility, measured in
        // spikes/spike-chain-stamp-visibility.html: at distance thin
        // geometry goes sub-pixel and OPACITY is the only lever ('one
        // notch up' measured 49/255, still illegible). Full opacity
        // matches the token's own visibility, the right semantic anyway -
        // each stamp IS the token, re-minted. Tube 0.035 only so the ring
        // rhymes with the token weight at full resolution.
        new THREE.TorusGeometry(0.24, 0.035, 10, 28),
        new THREE.MeshBasicMaterial({ color: 0x5ee6a0 })
      );
      s.position.copy(nodes[i].position);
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

    links.material.opacity = 0.55 * reveal;
    nodes.forEach((n, i) => {
      const w = clamp01(reveal * HOPS - i);
      n.scale.setScalar(0.001 + eases.smoothstep(w) * 0.999);
    });

    // Token walks the chain; each leg gets its own slice of the travel
    // channel with a slow-fast-slow curve so it launches and lands softly.
    const legs = HOPS - 1;
    const at = travel * legs;
    const leg = Math.min(legs - 1, Math.floor(at));
    const lt = eases.sineInOut(clamp01(at - leg));
    token.position.lerpVectors(nodes[leg].position, nodes[leg + 1].position, lt);
    token.position.y += Math.sin(lt * Math.PI) * 0.35; // small arc per hop
    token.rotation.z += dt * 2.5;
    token.visible = reveal > 0.9;

    // Stamps pop as the token lands on each hop.
    stamps.forEach((s, i) => {
      const st = eases.smoothstep(clamp01((at - (i + 0.92)) * 4));
      s.scale.setScalar(0.001 + st * 0.999);
      s.rotation.z = st * 0.6;
    });

    // The principal fades as delegation deepens - the argument in one dim.
    nodes[0].material.opacity = 0.9 - channels.v('fadePrincipal') * 0.72;

    ctx.camera.position.z = 10.2 - channels.v('drift');
    group.rotation.y = ctx.pointerX.tap('settle').value * 0.04;
    group.position.y = -ctx.pointerY.tap('wobble').value * 0.1;
  },

  dispose() {
    group.traverse((o) => {
      if (o.geometry) o.geometry.dispose();
      if (o.material && o.material !== links.material) o.material.dispose();
    });
  },
};
