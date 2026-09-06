// Visual families. Every one of the 44 scenes belongs to exactly one family;
// the family supplies the geometry vocabulary, the material set and the
// grade profile, so an unfinished scene still looks composed by inheriting
// its family default. Palette tokens are the owner's site palette only.

import * as THREE from 'three';
import { studioEnvironment } from './environment.js';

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
        color: 0x2a0d12, emissive: 0xff5a6e, emissiveIntensity: 1.2,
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

// The family default treatment: what an unfinished scene renders so it
// still looks composed - a dim accent-colored dust field plus the family
// grade. Any scene can start as exactly this and grow.
export function defaultTreatment(fam, root) {
  const n = 350;
  const pos = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    pos[i * 3] = (Math.random() - 0.5) * 26;
    pos[i * 3 + 1] = (Math.random() - 0.5) * 14;
    pos[i * 3 + 2] = -6 - Math.random() * 10;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const mat = new THREE.PointsMaterial({
    color: fam.accent, size: 0.04, transparent: true, opacity: 0.3,
    depthWrite: false, blending: THREE.AdditiveBlending,
  });
  const points = new THREE.Points(geo, mat);
  root.add(points);
  return points;
}
