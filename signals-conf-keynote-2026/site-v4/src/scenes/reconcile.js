// Scene 5.2, the diagram people photograph: the reconcile loop assembling,
// with observability drawn as its sensing half. Artifact family - this is
// a machined instrument, not a diagram. The loop is a split ring: the
// actuating half in aluminum, the sensing half in the accent green; five
// sensor spokes draw INTO the sensing half as the scene builds.

import * as THREE from 'three';
import { channelGroup, eases, clamp01 } from '../core/motion.js';
import { family } from '../core/families.js';

const SENSORS = 5; // correctness, delegation, provenance, drift, spend
let group, actArc, senseArc, hub, spokes, channels;

function arc(material, start, length) {
  const geo = new THREE.TorusGeometry(2.1, 0.16, 20, 64, length);
  const m = new THREE.Mesh(geo, material);
  m.rotation.z = start;
  return m;
}

export default {
  id: 'reconcile',

  build(ctx) {
    const fam = family('artifact', ctx.renderer);
    this.gradeProfile = fam.grade;
    group = new THREE.Group();
    group.position.y = 0.1;
    group.scale.setScalar(0.70); // ring plus parked spokes must fit the closest dolly z
    ctx.root.add(group);

    // The loop: actuating half aluminum, sensing half accent. The split IS
    // the diagram: observability is the sensing half of the reconcile loop.
    actArc = arc(fam.materials.aluminum, Math.PI * 0.52, Math.PI * 0.96);
    senseArc = arc(new THREE.MeshStandardMaterial({
      color: 0x5ee6a0, metalness: 0.55, roughness: 0.35, envMap: fam.env,
      emissive: 0x5ee6a0, emissiveIntensity: 0.25,
    }), Math.PI * 1.52, Math.PI * 0.96);
    group.add(actArc, senseArc);

    // Controller hub: a machined puck at the center.
    hub = new THREE.Group();
    const puck = new THREE.Mesh(
      new THREE.CylinderGeometry(0.55, 0.55, 0.28, 48),
      fam.materials.aluminum
    );
    puck.rotation.x = Math.PI / 2;
    const inset = new THREE.Mesh(
      new THREE.CylinderGeometry(0.34, 0.34, 0.30, 48),
      fam.materials.polymer
    );
    inset.rotation.x = Math.PI / 2;
    hub.add(puck, inset);
    group.add(hub);

    // Five sensor spokes reaching from outside toward the sensing half.
    spokes = [];
    for (let i = 0; i < SENSORS; i++) {
      const ang = Math.PI * (1.62 + 0.19 * i); // fanned across the sensing arc
      const dir = new THREE.Vector3(Math.cos(ang), Math.sin(ang), 0);
      const spoke = new THREE.Mesh(
        new THREE.CylinderGeometry(0.03, 0.03, 1.5, 10),
        new THREE.MeshStandardMaterial({
          color: 0xb5b8bd, metalness: 0.8, roughness: 0.35, envMap: fam.env,
        })
      );
      const tip = new THREE.Mesh(
        new THREE.SphereGeometry(0.07, 14, 10), senseArc.material);
      spoke.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir);
      const holder = new THREE.Group();
      holder.add(spoke);
      tip.position.copy(dir).multiplyScalar(0.75);
      holder.add(tip);
      holder.position.copy(dir).multiplyScalar(3.2); // starts just off the ring
      group.add(holder);
      spokes.push({ holder, dir, home: 3.05 }); // rests just outside the ring
    }

    channels = channelGroup({
      hubIn:   { window: [0.06, 0.24], ease: 'smoothstep',   lag: 0.12, travel: 1 },
      arcs:    { window: [0.16, 0.52], ease: 'cubicInOut',   lag: 0.16, travel: 1 },
      spokesIn:{ window: [0.42, 0.80], ease: 'linear',       lag: 0.10, travel: 1 },
      turn:    { window: [0.20, 1.00], ease: 'sineInOut',    lag: 0.30, travel: 0.9 },
      dolly:   { window: [0.00, 1.00], ease: 'sineInOut',    lag: 0.28, travel: 1.1 },
      drift:   { window: [0.00, 1.00], ease: 'smootherstep', lag: 0.52, travel: 0.2 },
    });
  },

  update(p, dt, ctx) {
    channels.setProgress(p);
    channels.tick(dt);

    const hubT = channels.v('hubIn');
    hub.scale.setScalar(0.001 + hubT * 0.999);

    // Arcs sweep in by rotating up from flat and scaling.
    const arcsT = channels.v('arcs');
    for (const [i, a] of [actArc, senseArc].entries()) {
      a.scale.setScalar(0.001 + arcsT * 0.999);
      a.rotation.y = (1 - arcsT) * (i === 0 ? 1.2 : -1.2);
    }

    // Spokes draw in with per-spoke slices of the master channel.
    const st = channels.v('spokesIn');
    spokes.forEach((s, i) => {
      const a0 = (i / SENSORS) * 0.55;
      const t = eases.smoothstep(clamp01((st - a0) / 0.45));
      const rr = 3.2 + (s.home - 3.2) * t;
      s.holder.position.copy(s.dir).multiplyScalar(rr);
      s.holder.scale.setScalar(0.001 + t * 0.999);
    });

    group.rotation.y = -0.45 + channels.v('turn');
    group.rotation.x = channels.v('drift');
    ctx.camera.position.z = 9.8 - channels.v('dolly');

    // Late wobble on the whole instrument: the depth layer.
    group.position.x = ctx.pointerX.tap('wobble').value * 0.2;
  },

  dispose() {
    group.traverse((o) => { if (o.geometry) o.geometry.dispose(); });
  },
};
