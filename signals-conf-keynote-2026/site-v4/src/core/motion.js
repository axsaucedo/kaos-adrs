// The motion system. The owner's complaint about v3 was four independent
// problems: scroll window, easing curve, lag, and travel amplitude. Every
// animated thing declares all four. They are REQUIRED, not defaulted, so a
// scene author cannot accidentally produce uniform motion.
//
// Rule: a slow-fast-slow curve necessarily has a faster middle than linear.
// If the middle looks aggressive, widen the window or reduce travel. Never
// reach for a stronger curve.

export const clamp01 = (x) => Math.max(0, Math.min(1, x));

// Only true slow-fast-slow curves. No bezier tweens, no elastic, no bounce.
export const eases = {
  linear: (t) => t,
  sineInOut: (t) => 0.5 - 0.5 * Math.cos(Math.PI * t),
  smoothstep: (t) => t * t * (3 - 2 * t),
  smootherstep: (t) => t * t * t * (t * (t * 6 - 15) + 10),
  cubicInOut: (t) =>
    t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2,
};

export const damp = (a, b, lambda, dt) =>
  a + (b - a) * (1 - Math.exp(-lambda * dt));

const REQUIRED = ['window', 'ease', 'lag', 'travel'];

// A channel maps scene progress (0..1) to a displayed value with its own
// window, curve, inertia and amplitude.
//   window: [a, b]  slice of scene progress this action occupies
//   ease:   name in eases, or a function
//   lag:    time constant tau in seconds for the displayed value to chase
//           its target (0.08-0.15 fg, 0.18-0.30 mid, 0.35-0.55 bg)
//   travel: amplitude the eased 0..1 is scaled by (bg 5-15% of hero)
export function channel(spec) {
  for (const k of REQUIRED) {
    if (!(k in spec)) {
      throw new Error(
        `motion channel is missing required "${k}". All four of ` +
          `${REQUIRED.join(', ')} must be declared; uniform motion is a bug.`
      );
    }
  }
  const [a, b] = spec.window;
  if (!(b > a)) throw new Error('motion channel window must be [a, b] with b > a');
  const ease = typeof spec.ease === 'string' ? eases[spec.ease] : spec.ease;
  if (typeof ease !== 'function') {
    throw new Error(`unknown ease "${spec.ease}" (have: ${Object.keys(eases).join(', ')})`);
  }
  if (!(spec.lag > 0)) throw new Error('motion channel lag must be > 0 seconds');

  return {
    value: 0,
    target: 0,
    setProgress(p) {
      this.target = ease(clamp01((p - a) / (b - a))) * spec.travel;
    },
    tick(dt) {
      // Exact first-order response for a target held over this frame;
      // frame-rate independent, unlike a fixed per-frame lerp.
      const alpha = 1 - Math.exp(-dt / spec.lag);
      this.value += (this.target - this.value) * alpha;
      if (Math.abs(this.target - this.value) < 1e-5) this.value = this.target;
      return this.value;
    },
    snap() {
      this.value = this.target;
    },
  };
}

// Convenience: a group of channels ticked and progressed together.
export function channelGroup(specs) {
  const chans = {};
  for (const [name, spec] of Object.entries(specs)) chans[name] = channel(spec);
  return {
    channels: chans,
    setProgress(p) {
      for (const c of Object.values(chans)) c.setProgress(p);
    },
    tick(dt) {
      for (const c of Object.values(chans)) c.tick(dt);
    },
    snap() {
      for (const c of Object.values(chans)) c.snap();
    },
    v(name) {
      return chans[name].value;
    },
  };
}
