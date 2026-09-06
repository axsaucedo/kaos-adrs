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
//   3. DEPTH IS MODEST. Three layers, each with ITS OWN canvas (slicing
//      one canvas into bands duplicates any feature near a slice line -
//      measured, see drawProseArt), camera travel ~1.2 units at cameraZ 8:
//      parallax you feel on scroll, not a carnival ride.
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

// Three palettes cover the family's tonal range across sixteen scenes;
// every one is verified for quiet-column edge count and type contrast in
// the spike (side left AND right). Act mapping is the engine's call.
export const DUSK = {
  skyTop: '#2b3a52', skyMid: '#c96f4a', skyLow: '#e8b46a', sun: '#f4e0b0',
  ridgeFar: '#7a5a6e', ridgeMid: '#4a3a55', ridgeNear: '#2a2438',
};

export const NIGHT = {
  skyTop: '#0d1420', skyMid: '#1d2b45', skyLow: '#35486b', sun: '#dfe8f2',
  ridgeFar: '#2c3a52', ridgeMid: '#1b2538', ridgeNear: '#0f1522',
};

export const DAWN = {
  skyTop: '#2e3c5c', skyMid: '#8f5f74', skyLow: '#e8c9a0', sun: '#f7ecd4',
  ridgeFar: '#8a7080', ridgeMid: '#5a4a62', ridgeNear: '#332b42',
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
  //
  // EACH DEPTH LAYER GETS ITS OWN CANVAS. The inherited version drew one
  // composite and sliced it into overlapping bands; verification found 12
  // strong edges inside the far/mid overlap band - the mid ridge
  // silhouette rendered on BOTH layers and separated into a ghost outline
  // under parallax (visible in the frame captures at travel extremes).
  // Slicing one artwork can never extend a far layer under a near one
  // without duplicating the near feature; drawing per layer can, so:
  //   deep: sky + sun + far ridge (opaque, fill runs to the bottom, so
  //         parallax reveals fill, never background);
  //   mid:  mid ridge only, transparent elsewhere;
  //   near: near ridge only, transparent elsewhere.
  // Dither is applied per layer with source-atop so the speckle field
  // does not double up where layers overlap.
  const rnd = mulberry(seed * 7919 + 17);
  const W = size, H = Math.round(size / aspect);
  const makeCanvas = () => {
    const c = document.createElement('canvas'); c.width = W; c.height = H;
    return c;
  };
  const dither = (x) => {
    x.save();
    x.globalCompositeOperation = 'source-atop';
    for (let i = 0; i < W * 20; i++) {
      x.fillStyle = rnd() > 0.5 ? 'rgba(255,240,220,0.05)' : 'rgba(20,10,30,0.06)';
      x.fillRect(rnd() * W, rnd() * H, 1.5, 1.5);
    }
    x.restore();
  };
  const ridge = (x, yBase, amp, color, f1, f2, ph) => {
    x.fillStyle = color; x.beginPath(); x.moveTo(0, H);
    for (let px = 0; px <= W; px += 8) {
      const u = px / W;
      const env = quietEnvelope(u, side, columnW);
      const y = yBase - amp * env * (0.6 * Math.sin(px * f1 + ph) + 0.4 * Math.sin(px * f2 + ph * 3));
      x.lineTo(px, y);
    }
    x.lineTo(W, H); x.fill();
  };

  // Deep layer: sky, sun, far ridge.
  const deep = makeCanvas();
  {
    const x = deep.getContext('2d');
    const sky = x.createLinearGradient(0, 0, 0, H);
    sky.addColorStop(0, palette.skyTop);
    sky.addColorStop(horizon, palette.skyMid);
    sky.addColorStop(Math.min(1, horizon + 0.2), palette.skyLow);
    x.fillStyle = sky; x.fillRect(0, 0, W, H);
  }
  // Sun/glow lives in the ART column, well clear of the quiet one.
  const sunU = side === 'left' ? columnW + (1 - columnW) * (0.35 + rnd() * 0.3)
                               : (1 - columnW) * (0.35 + rnd() * 0.3);
  {
    const x = deep.getContext('2d');
    x.fillStyle = palette.sun;
    x.beginPath();
    x.arc(sunU * W, H * (horizon - 0.04), H * (0.08 + rnd() * 0.05), 0, 7);
    x.fill();
    ridge(x, H * (horizon + 0.11), H * 0.055, palette.ridgeFar, 0.006, 0.017, rnd() * 9);
    dither(x);
  }

  // Mid and near layers: one ridge each, transparent elsewhere.
  const mid = makeCanvas();
  {
    const x = mid.getContext('2d');
    ridge(x, H * (horizon + 0.23), H * 0.075, palette.ridgeMid, 0.008, 0.021, rnd() * 9);
    dither(x);
  }
  const near = makeCanvas();
  {
    const x = near.getContext('2d');
    ridge(x, H * (horizon + 0.37), H * 0.065, palette.ridgeNear, 0.011, 0.027, rnd() * 9);
    dither(x);
  }

  // Composite kept for checks and thumbnails; never mapped onto geometry.
  const c = makeCanvas();
  {
    const x = c.getContext('2d');
    x.drawImage(deep, 0, 0); x.drawImage(mid, 0, 0); x.drawImage(near, 0, 0);
  }
  return { canvas: c, layerCanvases: [deep, mid, near], sunU, horizon, columnW, side };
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
  // Vertical margin 1.12, not 1.05: when the camera yaws (lookAt while
  // travelling) the corner ray's distance to a deep plane grows by
  // 1/cos-ish terms and the top corner needs ~1.08x - measured as a 131
  // px background run along the top border row at travel extremes.
  const height = 2 * cameraZ * Math.tan((fovDeg * Math.PI) / 360) * 1.12;
  const width = height * aspect;
  // One canvas PER LAYER, band [0,1] each - no slicing, so no feature can
  // ever straddle a slice line (the duplication trap is gone by
  // construction, not by careful band placement; the sliced-band version
  // measurably ghosted the mid ridge silhouette). The deep canvas is
  // opaque with ridge fill running to its bottom edge, so mid/near
  // parallax reveals fill, never page background. overscan 1.6 covers the
  // frustum widening when the caller yaws the camera (lookAt while
  // travelling) - at 1.0, plane edges leaked into the frame corners at
  // travel extremes.
  const [deepArt, midArt, nearArt] = art.layerCanvases;
  const stack = createFlatArtStack({
    width, height, cameraTravel, cameraZ, overscan: 1.6,
    layers: [
      { z: deepest, art: deepArt },
      { z: -3, art: midArt, segments: 24,
        relief: (x0, y0) => (y0 < 0 ? 0.9 * Math.abs(Math.sin(x0 * 0.9)) : 0) },
      { z: 0, art: nearArt, segments: 24,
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
