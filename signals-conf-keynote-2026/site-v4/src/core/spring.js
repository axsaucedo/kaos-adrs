// Second-order dynamics spring (Ryan Juckett / t3ssel8r form), lifted from the
// oryzo.ai teardown. One input can drive several followers at different
// tunings simultaneously; that is the whole point of the registry.
//
// f = natural frequency (how fast it responds)
// z = damping ratio (<1 overshoots and settles, 1 critically damped)
// r = initial response (>1 leads the target eagerly, <0 anticipates backwards)

export class SecondOrderSpring {
  constructor(initial, f, z, r) {
    this.value = initial;
    this.valueVel = 0;
    this.prevTarget = initial;
    this.setFZR(f, z, r);
  }

  setFZR(f, z, r) {
    const w = 2 * Math.PI * f;
    this.k1 = z / (Math.PI * f); // damping term
    this.k2 = 1 / (w * w);       // inertia term
    this.k3 = (r * z) / w;       // response / anticipation term
  }

  snap(target) {
    this.value = target;
    this.valueVel = 0;
    this.prevTarget = target;
  }

  update(dt, target) {
    if (dt <= 0) return this.value;
    const targetVel = (target - this.prevTarget) / dt;
    this.prevTarget = target;
    // Stability clamp on k2 so large dt (tab switch, hitch) cannot explode.
    const k2Stable = Math.max(
      this.k2,
      (dt * dt) / 2 + (dt * this.k1) / 2,
      dt * this.k1
    );
    this.value += this.valueVel * dt;
    this.valueVel +=
      (target + this.k3 * targetVel - this.value - this.k1 * this.valueVel) *
      (dt / k2Stable);
    return this.value;
  }
}

// A named input (pointer x, pointer y, scroll velocity...) with N taps, each
// its own (f, z, r). Consumers read their tap; the engine feeds the target.
export class SpringInput {
  constructor(initial = 0) {
    this.target = initial;
    this.taps = new Map();
  }

  addTap(name, f, z, r) {
    const s = new SecondOrderSpring(this.target, f, z, r);
    this.taps.set(name, s);
    return s;
  }

  tap(name) {
    const s = this.taps.get(name);
    if (!s) throw new Error(`spring tap "${name}" is not registered`);
    return s;
  }

  set(target) {
    this.target = target;
  }

  update(dt) {
    for (const s of this.taps.values()) s.update(dt, this.target);
  }
}

// Oryzo's own tunings, the source of the weight the owner responded to.
export const TUNINGS = {
  crisp: [2.0, 1.0, 1.0],   // cursor-precise UI, drag: no overshoot
  settle: [1.35, 0.5, 1.25], // midground: visible overshoot, arrives late
  wobble: [1.0, 0.3, 2.0],   // background / lighting: slow, keeps moving
};
