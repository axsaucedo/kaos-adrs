// The six remaining ledger scenes, each a config over the family generator.
// Data provenance is noted per scene; numbers come from the outline and the
// verified 2D site content.

import * as THREE from 'three';
import { makeLedgerScene } from './ledger-family.js';

const GREEN = new THREE.Color('#5ee6a0');
const AMBER = new THREE.Color('#e8b45c');
const RED = new THREE.Color('#ff5a6e');
const BLUE = new THREE.Color('#4ac7ff');
const STEEL = new THREE.Color('#8b9096');
const DIM = new THREE.Color('#3a3d40');

export const LEDGER_SCENES = [
  // 0.1 Record Acceleration - the cold-open sliver of the pushes series
  // (same verified Innovation Graph numbers as 1.1, scaled to cubes).
  makeLedgerScene({
    id: '0.1', label: 'record acceleration',
    layout: 'columns', data: [4, 5, 6, 7, 8, 8, 9, 10, 11, 12, 16],
    accent: (col) => (col >= 7 ? GREEN : null),
    unit: 0.36, camera: { move: 'dolly', travel: 1.6, lag: 0.26 },
    rhythm: { window: [0.1, 0.7], lag: 0.1, perItem: 0.6 },
    glow: { tint: { inner: 'rgba(140,200,230,0.34)', outer: 'rgba(120,180,215,0.10)' },
            size: [7, 7], pos: [-1.2, -0.6, -6], opacity: 0.30 },
  }),

  // 1.2 Who's writing it - Uber 70%+, Zalando 33 percent auto-approved,
  // Nadella 20-30, Pichai >30 (outline slide 1.2). Rows of ten cells,
  // filled to the share.
  makeLedgerScene({
    id: '1.2', label: "who's writing it",
    layout: 'rows', data: [10, 10, 10, 10],
    accent: (row, c) => (c < [7, 3.3, 3, 3][row] ? GREEN : DIM),
    unit: 0.5, gap: 0.2, camera: { move: 'track', travel: 1.8, lag: 0.34 },
    rhythm: { perItem: 0.5 },
    glow: { tint: { inner: 'rgba(110,230,170,0.30)', outer: 'rgba(90,200,150,0.09)' },
            size: [14, 6], pos: [0.8, -1.2, -6.5], opacity: 0.30 },
  }),

  // 2.7 The pattern - four failures, three columns, every telemetry cell a
  // no. Matrix: col 0 the failure (steel), col 1 visibility (red, the no),
  // col 2 the reason (blue).
  makeLedgerScene({
    id: '2.7', label: 'the pattern',
    // Four failures, and every one invisible to existing telemetry. The
    // matrix of present cubes said the opposite of the slide (the point is
    // what telemetry does NOT see); as a field with four holes, the failures
    // are on screen only as absence, rimmed red where coverage stops.
    layout: 'field',
    field: { rows: 7, cols: 15, holes: [
      [1, 2, 2, 2],   // wrong signal
      [4, 3, 2, 3],   // wrong boundary
      [1, 9, 3, 2],   // wrong assumption
      [4, 11, 2, 2],  // wrong principal
    ] },
    accent: () => RED,
    unit: 0.34, gap: 0.14, tilt: 0.42,
    camera: { move: 'track', travel: 1.6, lag: 0.3 },
    rhythm: { window: [0.1, 0.62], lag: 0.12 },
    glow: { tint: { inner: 'rgba(255,110,120,0.26)', outer: 'rgba(220,90,110,0.08)' },
            size: [9, 9], pos: [-2.2, 1.6, -6], opacity: 0.28 },
  }),

  // 3.5 Evals x telemetry - correctness is a distribution, not a status
  // code: a bell of green with a wrong tail in red, all bars "available".
  makeLedgerScene({
    id: '3.5', label: 'correctness distribution',
    layout: 'columns', data: [1, 2, 4, 7, 9, 7, 4, 2, 2, 3],
    accent: (col) => (col >= 8 ? RED : GREEN),
    unit: 0.34, camera: { move: 'orbit', travel: 1.0, lag: 0.3 },
    rhythm: { window: [0.06, 0.6], lag: 0.09, perItem: 0.5 },
    glow: { tint: { inner: 'rgba(150,160,255,0.30)', outer: 'rgba(130,140,235,0.09)' },
            size: [10, 12], pos: [2.0, 1.0, -6], opacity: 0.30 },
  }),

  // 3.7 Memory - Tuesday's hallucination becomes Friday's ground truth:
  // one cube, then the downstream workflows stack on top of it (outline
  // 3.7 four-day timeline). The founding cube is red; what trusts it, steel.
  makeLedgerScene({
    id: '3.7', label: 'stored state as fact',
    layout: 'stack', data: [1, 1, 3, 5, 9],
    // Only the FOUNDING slab is red - the hallucinated record everything
    // above it rests on. Stack accents are indexed by slab, not row.
    accent: (i) => (i === 0 ? RED : null),
    unit: 0.5, gap: 0.22, camera: { move: 'dolly', travel: 2.0, lag: 0.24 },
    rhythm: { window: [0.1, 0.6], lag: 0.13, perItem: 0.6 },
    glow: { tint: { inner: 'rgba(255,90,110,0.30)', outer: 'rgba(200,70,95,0.08)' },
            size: [6, 6], pos: [-1.6, -1.4, -5.5], opacity: 0.34 },
  }),

  // 3.11 Cost - 6x AI infra since 2024, productivity flat (outline 3.11).
  // The ramp in amber, the flat productivity line in steel behind it.
  makeLedgerScene({
    id: '3.11', label: 'the cost ramp',
    layout: 'bars', data: [2, 3, 5, 8, 12, 12, 12, 12],
    accent: (col) => (col < 5 ? AMBER : STEEL),
    unit: 0.38, camera: { move: 'dolly', travel: 1.2, lag: 0.28 },
    rhythm: { window: [0.08, 0.66], lag: 0.11, perItem: 0.7 },
    glow: { tint: { inner: 'rgba(232,180,92,0.30)', outer: 'rgba(210,160,80,0.09)' },
            size: [13, 7], pos: [-0.6, -0.8, -6], opacity: 0.30 },
  }),

  // 5.3 The ladder - Google's L0..L4 autonomy levels ascending, credited
  // on the slide DOM; practitioner reality (L1-L2) carries the accent.
  makeLedgerScene({
    id: '5.3', label: 'the ladder and its mirror',
    // Was green bars, which made it a colour-swap twin of 3.11 (the closest
    // pair on the contact sheet). A ladder is vertical, ordered, about what
    // sits above what: five rungs L0..L4, rails first, rungs bottom-up.
    // Occupancy is the accent - practitioners live at L1-L2 (green), the
    // rungs above exist but stand empty (dim). The camera climbs it.
    layout: 'ladder', data: [1, 1, 1, 1, 1],
    accent: (i) => (i === 1 || i === 2 ? GREEN : i === 0 ? STEEL : DIM),
    unit: 0.5, gap: 0.24, camera: { move: 'rise', travel: 1.4, lag: 0.36 },
    rhythm: { window: [0.08, 0.6], lag: 0.12, perItem: 0.55 },
    glow: { tint: { inner: 'rgba(94,230,160,0.28)', outer: 'rgba(80,205,145,0.08)' },
            size: [6, 14], pos: [1.8, 0.4, -6.5], opacity: 0.30 },
  }),
];
