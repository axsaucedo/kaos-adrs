// Visual families. Every one of the 44 scenes belongs to exactly one family;
// the family supplies the geometry vocabulary, the material set and the
// grade profile, so an unfinished scene still looks composed by inheriting
// its family default. Palette tokens are the owner's site palette only.

import * as THREE from 'three';
import { studioEnvironment } from './environment.js';
import { channelGroup } from './motion.js';

// One environment per family keeps PMREM bakes to five for the whole talk.
const ENV_OPTIONS = {
  ledger: {},
  artifact: { keyTint: 0xfff3e2 },
  web: { keyTint: 0xdfe8ff, keyIntensity: 16 },
  fracture: { keyTint: 0xffd9dd, keyIntensity: 16, ambient: 0x121012 },
  prose: { keyIntensity: 12 },
};

export const FAMILIES = {
  // Data as physical evidence: instanced axis-aligned primitives, grids,
  // stacked units, counts you could touch. For growth series and metrics.
  ledger: {
    grade: {
      tint: new THREE.Color('#4ac7ff'), tintStrength: 0.10,
      contrast: 1.04, vignette: 0.28, lift: 0.015,
    },
    accent: new THREE.Color('#5ee6a0'),
    materials: (env) => ({
      unit: new THREE.MeshStandardMaterial({
        color: 0xb9bcc2, metalness: 0.85, roughness: 0.32, envMap: env,
      }),
      accent: new THREE.MeshStandardMaterial({
        color: 0x5ee6a0, metalness: 0.4, roughness: 0.38, envMap: env,
      }),
    }),
  },

  // Single manufactured objects under studio light: bevelled slabs, seams,
  // seated rings, one emissive detail. For platform and product beats.
  artifact: {
    grade: {
      tint: new THREE.Color('#e8b45c'), tintStrength: 0.14,
      contrast: 1.07, vignette: 0.38, lift: 0.02,
    },
    accent: new THREE.Color('#e8b45c'),
    materials: (env) => ({
      aluminum: new THREE.MeshStandardMaterial({
        color: 0xb5b8bd, metalness: 1.0, roughness: 0.28, envMap: env,
        envMapIntensity: 1.5,
      }),
      polymer: new THREE.MeshStandardMaterial({
        color: 0x202329, metalness: 0.0, roughness: 0.48, envMap: env,
      }),
      emissive: new THREE.MeshStandardMaterial({
        color: 0x5ee6a0, emissive: 0x5ee6a0, emissiveIntensity: 1.6,
        roughness: 0.4, envMap: env,
      }),
    }),
  },

  // Connected systems: thin lines, node points, curved links, additive
  // glows. For MCP graphs, the swarm, propagation scenes.
  web: {
    grade: {
      tint: new THREE.Color('#7aa2ff'), tintStrength: 0.12,
      contrast: 1.03, vignette: 0.32, lift: 0.02,
    },
    accent: new THREE.Color('#7aa2ff'),
    materials: () => ({
      line: new THREE.LineBasicMaterial({
        color: 0x7aa2ff, transparent: true, opacity: 0.55,
      }),
      node: new THREE.MeshBasicMaterial({ color: 0xf4f2ee }),
      glow: new THREE.PointsMaterial({
        color: 0x7aa2ff, size: 0.05, transparent: true, opacity: 0.5,
        depthWrite: false, blending: THREE.AdditiveBlending,
      }),
    }),
  },

  // Failure modes: sheared planes, inverted curves, red emissive edges on
  // near-black bodies, high contrast. For April 23 and the outage mirror.
  fracture: {
    grade: {
      tint: new THREE.Color('#ff5a6e'), tintStrength: 0.12,
      contrast: 1.10, vignette: 0.45, lift: 0.005,
    },
    accent: new THREE.Color('#ff5a6e'),
    materials: (env) => ({
      body: new THREE.MeshStandardMaterial({
        color: 0x17181a, metalness: 0.6, roughness: 0.45, envMap: env,
      }),
      edge: new THREE.MeshStandardMaterial({
        color: 0x1a0508, emissive: 0xff2438, emissiveIntensity: 1.25,
        roughness: 0.5, envMap: env,
      }),
    }),
  },

  // Human beats: DOM typography over soft drifting color fields, almost no
  // geometry. For quotes, act dividers, the intro and the close.
  prose: {
    grade: {
      tint: new THREE.Color('#b694ff'), tintStrength: 0.10,
      contrast: 1.02, vignette: 0.34, lift: 0.03,
    },
    accent: new THREE.Color('#b694ff'),
    materials: () => ({
      dust: new THREE.PointsMaterial({
        color: 0xf4f2ee, size: 0.035, transparent: true, opacity: 0.35,
        depthWrite: false,
      }),
    }),
  },
};

export function family(name, renderer) {
  const f = FAMILIES[name];
  if (!f) throw new Error(`unknown family "${name}" (have: ${Object.keys(FAMILIES).join(', ')})`);
  const env = studioEnvironment(renderer, name, ENV_OPTIONS[name]);
  return { name, grade: f.grade, accent: f.accent, env, materials: f.materials(env) };
}

function dustField(fam, root, n = 300) {
  const pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    pos[i * 3] = (Math.random() - 0.5) * 26;
    pos[i * 3 + 1] = (Math.random() - 0.5) * 14;
    pos[i * 3 + 2] = -6 - Math.random() * 10;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.PointsMaterial({
    color: fam.accent, size: 0.04, transparent: true, opacity: 0.22,
    depthWrite: false, blending: THREE.AdditiveBlending,
  });
  const points = new THREE.Points(geo, mat);
  root.add(points);
  return points;
}

function blobTexture(color) {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const x = c.getContext('2d');
  const hex = '#' + color.getHexString();
  const g = x.createRadialGradient(128, 128, 4, 128, 128, 126);
  g.addColorStop(0, hex + 'bb');
  g.addColorStop(0.5, hex + '2c');
  g.addColorStop(1, hex + '00');
  x.fillStyle = g;
  x.fillRect(0, 0, 256, 256);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

// The family default treatment: what an unfinished scene renders so it
// still looks composed. Distinct per family, quiet, and moving on the
// family's own multi-rate channels (all four parameters declared, as
// everywhere). A scene can ship as exactly this and grow later.
export function defaultTreatment(fam, root) {
  const group = new THREE.Group();
  root.add(group);
  const dust = dustField(fam, group);

  const channels = channelGroup({
    drift: { window: [0.0, 1.0], ease: 'smootherstep', lag: 0.50, travel: 1.0 },
    breathe: { window: [0.1, 0.9], ease: 'sineInOut', lag: 0.25, travel: 1.0 },
    enter: { window: [0.05, 0.35], ease: 'smoothstep', lag: 0.14, travel: 1.0 },
  });

  let hero = null; // the family's signature quiet element

  if (fam.name === 'ledger') {
    // A faint baseline row of units waiting to become a chart.
    const geo = new THREE.BoxGeometry(0.34, 0.34, 0.34);
    const m = new THREE.InstancedMesh(geo, fam.materials.unit, 13);
    const d = new THREE.Object3D();
    for (let i = 0; i < 13; i++) {
      d.position.set((i - 6) * 0.55, -1.9, -2);
      d.updateMatrix();
      m.setMatrixAt(i, d.matrix);
    }
    hero = m;
  } else if (fam.name === 'artifact') {
    // A dim slab silhouette on its shadow: a pedestal wait-state.
    const g2 = new THREE.Group();
    const slab = new THREE.Mesh(
      new THREE.BoxGeometry(2.4, 0.4, 2.4), fam.materials.polymer);
    g2.add(slab);
    g2.position.y = -1.2;
    g2.rotation.x = 0.14;
    hero = g2;
  } else if (fam.name === 'web') {
    // A sparse constellation: nodes and thin links.
    const g2 = new THREE.Group();
    const nodes = [];
    for (let i = 0; i < 9; i++) {
      const p = new THREE.Vector3(
        (Math.random() - 0.5) * 9, (Math.random() - 0.5) * 5, -3 - Math.random() * 4);
      nodes.push(p);
      const dot = new THREE.Mesh(new THREE.SphereGeometry(0.045, 12, 8), fam.materials.node);
      dot.position.copy(p);
      g2.add(dot);
    }
    // Link each node to its two nearest neighbours: reads as a graph, not
    // a scribble (the ring-skip version drew long crossing chords).
    const linePos = [];
    for (let i = 0; i < nodes.length; i++) {
      const near = nodes
        .map((p, j) => ({ j, d: i === j ? Infinity : p.distanceTo(nodes[i]) }))
        .sort((a, b) => a.d - b.d)
        .slice(0, 2);
      for (const { j } of near) {
        if (j > i) linePos.push(nodes[i].x, nodes[i].y, nodes[i].z, nodes[j].x, nodes[j].y, nodes[j].z);
        else linePos.push(nodes[j].x, nodes[j].y, nodes[j].z, nodes[i].x, nodes[i].y, nodes[i].z);
      }
    }
    const lg = new THREE.BufferGeometry();
    lg.setAttribute('position', new THREE.BufferAttribute(new Float32Array(linePos), 3));
    g2.add(new THREE.LineSegments(lg, fam.materials.line));
    hero = g2;
  } else if (fam.name === 'fracture') {
    // Two sheared dark slabs with a red emissive seam between them.
    // Face the shear at the camera: two plates pulled apart with the red
    // seam glowing in the gap. The first version hid the seam edge-on and
    // read as one muddy mass.
    const g2 = new THREE.Group();
    const a = new THREE.Mesh(new THREE.BoxGeometry(1.55, 1.9, 0.35), fam.materials.body);
    const b = new THREE.Mesh(new THREE.BoxGeometry(1.55, 1.9, 0.35), fam.materials.body);
    a.position.set(-0.95, 0.16, 0); a.rotation.z = 0.045;
    b.position.set(0.95, -0.16, 0); b.rotation.z = -0.035;
    const seam = new THREE.Mesh(new THREE.PlaneGeometry(0.16, 2.2), fam.materials.edge);
    seam.position.z = -0.05;
    g2.add(a, b, seam);
    g2.position.y = -0.4;
    g2.scale.setScalar(1.15);
    hero = g2;
  } else if (fam.name === 'prose') {
    // Two faint color wells pushed to the frame edges, far back - ambience
    // only. The first cut sat them behind centred quote copy at 0.4 opacity
    // and read as a smudge under the words; typography owns the centre.
    const g2 = new THREE.Group();
    [[-9.5, -2.4, -17, fam.accent], [9.5, 2.8, -20, new THREE.Color('#5ee6a0')]].forEach(
      ([x, y, z, col]) => {
        const m = new THREE.Mesh(
          new THREE.PlaneGeometry(12, 12),
          new THREE.MeshBasicMaterial({
            map: blobTexture(col), transparent: true, depthWrite: false,
            blending: THREE.AdditiveBlending, opacity: 0.16,
          }));
        m.position.set(x, y, z);
        g2.add(m);
      });
    hero = g2;
  }
  if (hero) group.add(hero);
  const heroBaseY = hero ? hero.position.y : 0;

  return {
    group,
    update(progress, dt, ctx) {
      channels.setProgress(progress);
      channels.tick(dt);
      const drift = channels.v('drift');
      const breathe = channels.v('breathe');
      const enter = channels.v('enter');
      dust.position.y = -0.6 + drift * 1.2;
      dust.rotation.z = drift * 0.04 - 0.02;
      if (hero) {
        hero.position.y = heroBaseY - 0.5 + enter * 0.5;
        hero.rotation.y = (breathe - 0.5) * 0.3
          + (ctx ? ctx.pointerX.tap('wobble').value * 0.06 : 0);
        hero.traverse((o) => {
          if (o.material && 'opacity' in o.material && o.material.transparent) return;
        });
      }
      group.position.x = ctx ? ctx.pointerX.tap('wobble').value * 0.2 : 0;
    },
  };
}
