// Prose-family treatment, built on flat-art.js. Sixteen of the forty-four
// scenes are family prose - more than any other family - and they must not
// read as machined metal. This module is opinionated about what a good
// prose scene IS:
//
//   1. TYPE OWNS A QUIET COLUMN. One side (42% of frame) is reserved: the
//      art's ridgelines dip low and flatten there, the sun/glow and every
//      high-contrast feature lives on the other side. Type sits directly
//      on the scene - no card, no scrim, no backdrop blur. If type needs
//      a scrim, the art is wrong, not the type.
//   2. THE ART IS DRAWN, NOT LOADED. A procedural dusk landscape
//      parameterized by {palette, seed, horizon} keeps sixteen scenes
//      varied inside one recognizable family with zero licence surface.
//   3. DEPTH IS MODEST. Three layers, non-overlapping bands (flat-art
//      throws otherwise), camera travel ~1.2 units at cameraZ 8: parallax
//      you feel on scroll, not a carnival ride.
//   4. GRAIN FUSES IT. The page shell owns the overlay; GRAIN exports the
//      settled parameters so every prose scene uses the same medium.
//
// Usage:
//   const prose = createProseScene({ seed: 7, side: 'left' });
//   scene.add(prose.group);
//   // DOM: position the copy block inside prose.typeColumn (viewport
//   // fractions at the hero camera), e.g. left: 4vw, width: 34vw.
//   // per frame: camera.position.x = (progress*2-1) * prose.cameraTravel;

import * as THREE from 'three';
import { createFlatArtStack } from './flat-art.js';

export const GRAIN = { opacity: 0.5, resolutionDivisor: 2, blendMode: 'overlay', alpha: 46 };

export const DUSK = {
  skyTop: '#2b3a52', skyMid: '#c96f4a', skyLow: '#e8b46a', sun: '#f4e0b0',
  ridgeFar: '#7a5a6e', ridgeMid: '#4a3a55', ridgeNear: '#2a2438',
};

// Deterministic per-seed rng so a scene always draws the same art.
function mulberry(seed) {
  let a = seed | 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Envelope that flattens and lowers ridges inside the quiet column.
function quietEnvelope(u, side, columnW) { // u: 0-1 across the art
  const inCol = side === 'left' ? u < columnW : u > 1 - columnW;
  if (!inCol) return 1;
  const edge = side === 'left' ? u / columnW : (1 - u) / columnW;
  return 0.25 + 0.75 * Math.pow(edge, 2); // deep flat centre, eased edges
}

export function drawProseArt({
  size = 1280, aspect = 16 / 9, seed = 1, palette = DUSK,
  side = 'left', columnW = 0.42, horizon = 0.55,
} = {}) {
  // The canvas matches the plane's aspect - a square canvas stretched onto
  // a 16:9 plane turns the sun into an ellipse (found in the worked
  // example). Horizontal features use W, vertical use H, radii use H.
  const rnd = mulberry(seed * 7919 + 17);
  const W = size, H = Math.round(size / aspect);
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d');
  const sky = x.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, palette.skyTop);
  sky.addColorStop(horizon, palette.skyMid);
  sky.addColorStop(Math.min(1, horizon + 0.2), palette.skyLow);
  x.fillStyle = sky; x.fillRect(0, 0, W, H);

  // Sun/glow lives in the ART column, well clear of the quiet one.
  const sunU = side === 'left' ? columnW + (1 - columnW) * (0.35 + rnd() * 0.3)
                               : (1 - columnW) * (0.35 + rnd() * 0.3);
  x.fillStyle = palette.sun;
  x.beginPath();
  x.arc(sunU * W, H * (horizon - 0.04), H * (0.08 + rnd() * 0.05), 0, 7);
  x.fill();

  const ridge = (yBase, amp, color, f1, f2, ph) => {
    x.fillStyle = color; x.beginPath(); x.moveTo(0, H);
    for (let px = 0; px <= W; px += 8) {
      const u = px / W;
      const env = quietEnvelope(u, side, columnW);
      const y = yBase - amp * env * (0.6 * Math.sin(px * f1 + ph) + 0.4 * Math.sin(px * f2 + ph * 3));
      x.lineTo(px, y);
    }
    x.lineTo(W, H); x.fill();
  };
  ridge(H * (horizon + 0.11), H * 0.055, palette.ridgeFar, 0.006, 0.017, rnd() * 9);
  ridge(H * (horizon + 0.23), H * 0.075, palette.ridgeMid, 0.008, 0.021, rnd() * 9);
  ridge(H * (horizon + 0.37), H * 0.065, palette.ridgeNear, 0.011, 0.027, rnd() * 9);

  for (let i = 0; i < W * 20; i++) { // print dither
    x.fillStyle = rnd() > 0.5 ? 'rgba(255,240,220,0.05)' : 'rgba(20,10,30,0.06)';
    x.fillRect(rnd() * W, rnd() * H, 1.5, 1.5);
  }
  return { canvas: c, sunU, horizon, columnW, side };
}

export function createProseScene({
  seed = 1, palette = DUSK, side = 'left', columnW = 0.42,
  cameraTravel = 1.2, cameraZ = 8, horizon = 0.55,
  fovDeg = 40, aspect = 16 / 9,
} = {}) {
  const art = drawProseArt({ seed, palette, side, columnW, horizon, aspect });
  // Frustum-fit at the REFERENCE depth z=0; flat-art scales deeper layers
  // up by their camera distance, so this single size covers every layer
  // (the spike found a fixed width 12 left the sky short at 16:9).
  const deepest = -6;
  const height = 2 * cameraZ * Math.tan((fovDeg * Math.PI) / 360) * 1.05;
  const width = height * aspect;
  // Bands: each nearer layer extends to the art's BOTTOM, overlapping the
  // farther one only inside solid ridge fill, where duplication is
  // invisible - that is the multiplane rule that kills depth seams. The
  // overlap is deliberate, hence allowOverlap.
  const hMid = horizon + 0.23, hNear = horizon + 0.37;
  const stack = createFlatArtStack({
    art: art.canvas, width, height, cameraTravel, cameraZ,
    layers: [
      { z: deepest, band: [0, hMid + 0.06], allowOverlap: true }, // sky, sun, far ridge; overlap into mid fill covers travel gaps
      { z: -3, band: [hMid - 0.01, 1], allowOverlap: true, segments: 24,
        relief: (x0, y0) => (y0 < 0 ? 0.9 * Math.abs(Math.sin(x0 * 0.9)) : 0) },
      { z: 0, band: [hNear - 0.01, 1], allowOverlap: true, segments: 24,
        relief: (x0, y0) => (y0 < -1 ? 1.5 * Math.abs(Math.sin(x0 * 1.6)) : 0) },
    ],
  });
  return {
    group: stack.group,
    stack,
    art,
    cameraTravel,
    // Viewport-fraction rect where copy belongs, with breathing margins.
    typeColumn: side === 'left'
      ? { x: 0.05, w: columnW - 0.10 }
      : { x: 1 - columnW + 0.05, w: columnW - 0.10 },
  };
}
