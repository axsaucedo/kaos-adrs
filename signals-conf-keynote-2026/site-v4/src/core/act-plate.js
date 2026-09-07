// Act divider, second design: the index plate.
//
// The first divider (treatments/divider.js, the hue shutter) was a
// full-bleed field of the act's hue - additive, never dark. Once the
// surrounding slides gained the configurator language (obsidian ground,
// aluminum type, colour only as small saturated points), a flat colour
// card became the one frame in the deck speaking a different language,
// and the owner's verdict was terminal. This module keeps the shutter's
// API and sequencing contract (overlay scene, replaces the handover dip,
// gradeAt lands the act tint) and replaces the visual with a plate that
// belongs to the same world as the objects:
//
//   1. AN OBSIDIAN PLATE, NOT A COLOUR WASH. A near-black machined panel
//      slides across the frame. The act's colour exists only as points
//      and lines: a 2px scoring line at the leading edge, a hairline rule
//      through the composition, five index ticks, a small mono act label.
//   2. DIFFERENT IN KIND from a handover: handovers dip and reseed 3D
//      geometry; the plate is the deck's only flat graphic frame - motion
//      stops, typography stands still, the frame reads as a chapter page
//      the moment it lands, before any word is read.
//   3. THE HUE STILL LANDS HERE. gradeAt(p) is unchanged in contract: the
//      act tint ramps in under the plate and stays, so the palette shift
//      is handed over at the boundary, never drifting in mid-act.
//   4. SHORT. Same envelope as the shutter: covered by ~30%, out by 95%,
//      one scroll flick under timing pressure.
//
// Same interface as createDivider: { mesh, update(p, t), coverAt(p),
// gradeAt(p), dispose }. Side-effect free ESM, imports only three.

import * as THREE from 'three';

// Per-act identity: hue + grade strength (kept from the shutter's tuning),
// sweep direction. Titles/subtitles come from the screenplay at call time
// so the plate can never drift from the manifest.
export const PLATE_ACTS = {
  1: { hue: '#5ee6a0', dir: [1, 0], strength: 0.14 },
  2: { hue: '#ff5a6e', dir: [0, -1], strength: 0.16 },
  3: { hue: '#4ac7ff', dir: [1, 0], strength: 0.12 },
  4: { hue: '#a87f3f', dir: [-1, 0], strength: 0.10 },
  5: { hue: '#5ee6a0', dir: [1, 0], strength: 0.14 },
};

export const TIMING = {
  coverIn: [0.0, 0.30],   // leading edge crosses the frame
  hold: [0.30, 0.62],
  coverOut: [0.62, 0.95],
  inkIn: [0.24, 0.34],    // numeral first
  metaIn: [0.30, 0.42],   // rule, ticks, captions a beat later
  fadeOut: [0.58, 0.68],
  gradeIn: [0.15, 0.50],
};

const EDGE = 0.012;     // machined edge: much harder than the shutter's
const OVERSHOOT = 0.06;

function smootherstep(t) {
  t = Math.min(1, Math.max(0, t));
  return t * t * t * (t * (t * 6 - 15) + 10);
}
const window01 = (p, [a, b]) => smootherstep((p - a) / (b - a));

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
uniform float uInkAlpha;
uniform float uMetaAlpha;
uniform float uTime;
uniform vec2 uDir;
uniform vec3 uHue;
uniform sampler2D uInk;
uniform sampler2D uMeta;
uniform float uAspect;

float hash(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
}

void main() {
  float d = dot(vUv - 0.5, uDir) + 0.5;
  float edge = ${EDGE.toFixed(4)};
  float cover = smoothstep(uLead + edge, uLead - edge, d)
              * smoothstep(uTrail - edge, uTrail + edge, d);
  if (cover < 0.003) discard;

  // the plate: obsidian, just above the page ground, with a soft
  // vertical sheen so it reads as a material, not a fill. Values are
  // LINEAR - 0.010 linear renders near #191b1b through the output
  // transform, a step above the #131414 page.
  vec3 col = vec3(0.0095, 0.0105, 0.0105);
  col *= 0.85 + 0.45 * pow(1.0 - abs(vUv.y - 0.62), 2.0);
  // corner falloff keeps the centre where the type is
  float r = distance(vUv * vec2(uAspect, 1.0), vec2(0.5 * uAspect, 0.5));
  col *= 1.0 - 0.35 * smoothstep(0.45, 1.05, r);
  // fine anodised grain
  col += (hash(vUv * 917.0 + fract(uTime) ) - 0.5) * 0.006;

  vec4 ink = texture2D(uInk, vUv);
  vec4 meta = texture2D(uMeta, vUv);
  col = mix(col, ink.rgb, ink.a * uInkAlpha);
  col = mix(col, meta.rgb, meta.a * uMetaAlpha);

  // the scoring line: the act's colour as a machined edge, saturated and
  // thin, with a faint wider bloom - the only colour on the plate's rim
  col += uHue * (1.1 * exp(-abs(d - uLead) / 0.0045) + 0.10 * exp(-abs(d - uLead) / 0.045));
  col += uHue * (0.45 * exp(-abs(d - uTrail) / 0.0045) + 0.05 * exp(-abs(d - uTrail) / 0.045));

  gl_FragColor = vec4(col, cover);
}
`;

// Ink layer: the numeral and the act name - aluminum near-white, thin.
function drawInk(act, name) {
  const c = document.createElement('canvas');
  c.width = 2048; c.height = 1024;
  const x = c.getContext('2d');
  x.textAlign = 'center';
  // the numeral: large but thin - milled, not stamped
  x.font = '200 520px Geist, "Helvetica Neue", sans-serif';
  x.fillStyle = 'rgba(244,242,238,0.92)';
  x.fillText(String(act), c.width * 0.5, 560);
  // act name: capitals, wide tracking, medium weight
  x.font = '500 66px Geist, "Helvetica Neue", sans-serif';
  try { x.letterSpacing = '18px'; } catch (e) { /* older canvas */ }
  x.fillStyle = 'rgba(244,242,238,0.88)';
  x.fillText(name.toUpperCase(), c.width * 0.5 + 9, 780);
  return c;
}

// Meta layer: everything the hue owns - hairline rule, index ticks, the
// mono act label - plus the dim subtitle.
function drawMeta(act, sub, hueCss) {
  const c = document.createElement('canvas');
  c.width = 2048; c.height = 1024;
  const x = c.getContext('2d');
  const cx = c.width * 0.5;
  // hairline rule behind the numeral's shoulders, broken at the centre
  x.strokeStyle = hueCss; x.globalAlpha = 0.55; x.lineWidth = 2;
  x.beginPath(); x.moveTo(300, 384); x.lineTo(cx - 300, 384); x.stroke();
  x.beginPath(); x.moveTo(cx + 300, 384); x.lineTo(c.width - 300, 384); x.stroke();
  x.globalAlpha = 1;
  // mono act label above the numeral
  x.textAlign = 'center';
  x.font = '400 34px "Geist Mono", monospace';
  try { x.letterSpacing = '10px'; } catch (e) { /* older canvas */ }
  x.fillStyle = hueCss;
  x.fillText(`ACT ${act} / 5`, cx + 5, 120);
  // five index ticks under the name: the act's position in the talk,
  // colour as small saturated points
  const tw = 16, gap = 44, y0 = 838;
  for (let i = 0; i < 5; i++) {
    const tx = cx - 2 * gap + i * gap - tw / 2;
    if (i < act) { x.fillStyle = hueCss; x.fillRect(tx, y0, tw, 6); }
    else { x.fillStyle = 'rgba(244,242,238,0.22)'; x.fillRect(tx, y0 + 2, tw, 2); }
  }
  // subtitle: dim mono, the outline's italic line
  if (sub) {
    x.font = '400 32px "Geist Mono", monospace';
    try { x.letterSpacing = '2px'; } catch (e) { /* older canvas */ }
    x.fillStyle = 'rgba(244,242,238,0.45)';
    x.fillText(sub, cx, 930);
  }
  return c;
}

export function createActPlate({ act, name = '', sub = '' } = {}) {
  const spec = PLATE_ACTS[act];
  if (!spec) throw new Error(`act-plate: unknown act ${act}`);
  const hue = new THREE.Color(spec.hue);

  const inkTex = new THREE.CanvasTexture(drawInk(act, name));
  const metaTex = new THREE.CanvasTexture(drawMeta(act, sub, spec.hue));
  inkTex.colorSpace = THREE.SRGBColorSpace;
  metaTex.colorSpace = THREE.SRGBColorSpace;
  // plates are built before the self-hosted webfonts finish loading;
  // redraw the type once fonts are ready so the numeral is Geist, not
  // the system fallback
  if (document.fonts?.ready) {
    document.fonts.ready.then(() => {
      inkTex.image = drawInk(act, name);
      metaTex.image = drawMeta(act, sub, spec.hue);
      inkTex.needsUpdate = true;
      metaTex.needsUpdate = true;
    });
  }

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
      uInkAlpha: { value: 0 },
      uMetaAlpha: { value: 0 },
      uTime: { value: 0 },
      uDir: { value: new THREE.Vector2(spec.dir[0], spec.dir[1]) },
      uHue: { value: new THREE.Vector3(hue.r, hue.g, hue.b) },
      uInk: { value: inkTex },
      uMeta: { value: metaTex },
      uAspect: { value: innerWidth / innerHeight },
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
    const out = window01(p, TIMING.fadeOut);
    mat.uniforms.uInkAlpha.value = window01(p, TIMING.inkIn) * (1 - out);
    mat.uniforms.uMetaAlpha.value = window01(p, TIMING.metaIn) * (1 - out);
    mat.uniforms.uTime.value = t;
    mat.uniforms.uAspect.value = innerWidth / innerHeight;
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

  function dispose() { geo.dispose(); mat.dispose(); inkTex.dispose(); metaTex.dispose(); }

  return { mesh, update, coverAt, gradeAt, hue, act, dispose };
}
