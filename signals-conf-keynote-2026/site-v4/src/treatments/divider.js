// Act divider treatment: the hue shutter.
//
// The dress rehearsal found the act structure does not read at all: no
// divider, no palette shift, no rhythm change at act boundaries, and every
// scene handover dips through the SAME near-black beat with a tiny seed
// object. This module is opinionated about what a divider IS here:
//
//   1. A DIVIDER IS ADDITIVE, NEVER DARK. Scene handovers subtract (dip to
//      black, small seed). The divider does the opposite in kind: a
//      full-bleed field of the incoming act's hue sweeps across the frame,
//      holds one beat, then sweeps off the same direction, revealing the
//      next scene already wearing the new grade. There is no black frame
//      anywhere in it, by construction - that is what makes it feel
//      different from a scene change without being longer.
//   2. THE HUE LANDS HERE. gradeAt(p) ramps the act tint in under the
//      shutter and leaves it at full strength at p=1, so the engine's
//      grade blend hands the palette shift to the divider instead of
//      letting it drift in unnoticed mid-act.
//   3. ONE BEAT, DECISIVE. Cover completes in the first 30% of the
//      divider's scroll window, holds ~30%, exits by 95%. Under timing
//      pressure the whole thing is a short scroll flick, not a set piece.
//   4. IDENTITY WITHOUT WORDS. The field carries a giant act numeral
//      (read at a glance, not read as text) and D3 enters as five vertical
//      bands, one per broken contract, pre-echoing the act-3 map slide.
//      D2, the title act, drops top-down like a curtain; the others sweep
//      horizontally, alternating direction.
//
// Usage (engine):
//   const div = createDivider({ act: 2 });
//   anyScene.add(div.mesh);              // fullscreen triangle, camera-independent
//   div.update(progress, elapsedSeconds); // per frame
//   grade.blendTowards(div.gradeAt(progress)); // { tint, tintStrength }
//   // div.coverAt(progress) -> 0..1 covered fraction, for sequencing/asserts
//   div.dispose();
//
// Side-effect free ESM, imports only three, loads no assets.

import * as THREE from 'three';

// Hues align with the family palette (families.js) so the divider speaks
// the house language: green is the ledger accent, red the fracture tint,
// blue/amber/violet the web/artifact/prose tints.
export const CONTRACT_HUES = ['#4ac7ff', '#e8b45c', '#b694ff', '#7a86ff', '#3fd8c7'];
// traces blue, SLIs amber, memory violet, identity indigo, cost teal.
// Cost was gold (#d9a441) first; watched at hold it read as the amber
// band appearing twice, so cost takes the one hue family the deck does
// not use. The delta assertion had passed at 27/255 - eyes vetoed it.

export const ACTS = {
  1: { title: 'Three Situations', hue: '#5ee6a0', dir: [1, 0], strength: 0.14 },
  2: { title: 'The New Failure Modes', hue: '#ff5a6e', dir: [0, -1], strength: 0.16 },
  3: { title: 'The Broken Contracts', hue: '#4ac7ff', dir: [1, 0], strength: 0.12, bands: CONTRACT_HUES },
  4: { title: 'A Decade of MLOps Already Told Us', hue: '#a87f3f', dir: [-1, 0], strength: 0.10 },
  5: { title: 'The Way Forward', hue: '#5ee6a0', dir: [1, 0], strength: 0.14 },
};

// Timing map inside the divider's 0..1 scroll window. Exported so the
// engine and the verifier share one source of truth.
export const TIMING = {
  coverIn: [0.0, 0.34],   // leading edge crosses the frame
  hold: [0.34, 0.56],     // full bleed, numeral up
  coverOut: [0.56, 0.95], // trailing edge crosses, next scene revealed
  titleIn: [0.28, 0.40],
  titleOut: [0.54, 0.66],
  gradeIn: [0.15, 0.50],  // act tint ramps in under the shutter
};

const EDGE = 0.045;     // soft edge half-width in sweep space
const OVERSHOOT = 0.12; // edges start/end outside the frame

function smootherstep(t) {
  t = Math.min(1, Math.max(0, t));
  return t * t * t * (t * (t * 6 - 15) + 10);
}
function window01(p, [a, b]) {
  return smootherstep((p - a) / (b - a));
}

const vertex = /* glsl */ `
varying vec2 vUv;
void main() {
  vUv = position.xy * 0.5 + 0.5;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}
`;

const fragment = /* glsl */ `
precision highp float;
varying vec2 vUv;
uniform float uLead;
uniform float uTrail;
uniform float uBrightness;
uniform float uTitleAlpha;
uniform float uTime;
uniform vec2 uDir;
uniform vec3 uBands[5];
uniform float uBandCount;
uniform sampler2D uTitle;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

void main() {
  float d = dot(vUv - 0.5, uDir) + 0.5;
  float edge = ${EDGE.toFixed(3)};
  float cover = smoothstep(uLead + edge, uLead - edge, d)
              * smoothstep(uTrail - edge, uTrail + edge, d);
  if (cover < 0.003) discard;

  // band coordinate runs ALONG the sweep axis, so D3's five contract
  // columns reveal one at a time as the shutter passes over them
  float bc = clamp(d, 0.0, 1.0);
  vec3 col = uBands[0];
  for (int i = 1; i < 5; i++) {
    if (float(i) >= uBandCount) break;
    float seam = float(i) / uBandCount;
    col = mix(col, uBands[i], smoothstep(seam - 0.006, seam + 0.006, bc));
  }

  // shape: vertical falloff so the field reads lit, not flat
  col *= 0.80 + 0.30 * (1.0 - vUv.y);
  // leading rim: a brighter scanning edge; trail gets a half-strength
  // echo so the exit edge reads shaped rather than muddy
  col += vec3(0.9, 0.9, 0.88) * 0.30 * exp(-abs(d - uLead) / 0.035);
  col += vec3(0.9, 0.9, 0.88) * 0.15 * exp(-abs(d - uTrail) / 0.035);
  // fine animated grain fuses the field with the deck's medium
  col += (hash(vUv * 917.0 + uTime) - 0.5) * 0.045;
  col *= uBrightness;

  // act numeral and title, near-white, screened on during the hold
  vec4 title = texture2D(uTitle, vUv);
  col = mix(col, vec3(0.96, 0.95, 0.93), title.a * uTitleAlpha);

  gl_FragColor = vec4(col, cover);
}
`;

function drawTitleCanvas(act, title) {
  const c = document.createElement('canvas');
  c.width = 2048; c.height = 1024;
  const ctx = c.getContext('2d');
  ctx.clearRect(0, 0, c.width, c.height);
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  ctx.font = '700 620px "Inter", "Helvetica Neue", sans-serif';
  ctx.globalAlpha = 0.92;
  ctx.fillText(String(act), c.width * 0.5, c.height * 0.62);
  ctx.font = '500 74px "Inter", "Helvetica Neue", sans-serif';
  ctx.globalAlpha = 0.85;
  ctx.fillText(title.toUpperCase(), c.width * 0.5, c.height * 0.80);
  return c;
}

export function createDivider({ act, title } = {}) {
  const spec = ACTS[act];
  if (!spec) throw new Error(`divider: unknown act ${act}`);
  const hue = new THREE.Color(spec.hue);
  const bands = (spec.bands || [spec.hue]).map((h) => new THREE.Color(h));
  const bandVecs = [];
  for (let i = 0; i < 5; i++) bandVecs.push(bands[Math.min(i, bands.length - 1)].clone());

  const canvas = drawTitleCanvas(act, title ?? spec.title);
  const titleTex = new THREE.CanvasTexture(canvas);
  titleTex.colorSpace = THREE.SRGBColorSpace;

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(
    new Float32Array([-1, -1, 0, 3, -1, 0, -1, 3, 0]), 3));
  const mat = new THREE.ShaderMaterial({
    vertexShader: vertex,
    fragmentShader: fragment,
    transparent: true,
    depthTest: false,
    depthWrite: false,
    uniforms: {
      uLead: { value: -OVERSHOOT },
      uTrail: { value: -OVERSHOOT },
      uBrightness: { value: 1.0 },
      uTitleAlpha: { value: 0.0 },
      uTime: { value: 0.0 },
      uDir: { value: new THREE.Vector2(spec.dir[0], spec.dir[1]) },
      uBands: { value: bandVecs },
      uBandCount: { value: bands.length },
      uTitle: { value: titleTex },
    },
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.frustumCulled = false;
  mesh.renderOrder = 999;

  function edgesAt(p) {
    const lead = -OVERSHOOT + (1 + 2 * OVERSHOOT) * window01(p, TIMING.coverIn);
    const trail = -OVERSHOOT + (1 + 2 * OVERSHOOT) * window01(p, TIMING.coverOut);
    return { lead, trail };
  }

  function update(p, t = 0) {
    const { lead, trail } = edgesAt(p);
    mat.uniforms.uLead.value = lead;
    mat.uniforms.uTrail.value = trail;
    // the shutter clap: a brief brightness peak the moment cover completes
    const clap = Math.exp(-Math.pow((p - 0.36) / 0.05, 2));
    mat.uniforms.uBrightness.value = 1.0 + 0.16 * clap;
    mat.uniforms.uTitleAlpha.value =
      window01(p, TIMING.titleIn) * (1 - window01(p, TIMING.titleOut));
    // keep the numeral inside the hold now that the hold is tighter
    mat.uniforms.uTime.value = t;
    mesh.visible = coverAt(p) > 0.001;
  }

  function coverAt(p) {
    const { lead, trail } = edgesAt(p);
    return Math.max(0, Math.min(1, lead) - Math.max(0, trail));
  }

  const gradeTint = hue.clone();
  function gradeAt(p) {
    return { tint: gradeTint, tintStrength: spec.strength * window01(p, TIMING.gradeIn) };
  }

  function dispose() {
    geo.dispose(); mat.dispose(); titleTex.dispose();
  }

  return { mesh, update, coverAt, gradeAt, hue, act, title: title ?? spec.title, dispose };
}
