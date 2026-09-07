# Scroll jitter: the double dt-compensated Lenis lerp

Investigated 2026-09-07 after the owner reported the live build feels
jittery. Smoothness was the original brief, so this was run as a
hypothesis sweep with measurements, not a tuning pass. Probe script:
synthetic wheel burst, scroll position recorded per rAF, roughness =
RMS of the second difference of position normalized by mean per-frame
travel (jitter is a variance problem; a good mean hides it).

## The finding (hypothesis 3's shape, via the lerp path)

Lenis 1.3 dt-compensates its lerp internally: `damp(x, y, lerp * 60,
deltaTime)`. Its `lerp` option is a per-60fps FRACTION and Lenis makes
it frame-rate independent itself. The engine's friction line was ALSO
pre-compensating: `options.lerp = 1 - exp(-lambda * dt)`. Composed, the
effective damping constant became `60 * (1 - exp(-lambda * dt))`, which
for small dt is ~`60 * lambda * dt` - nearly PROPORTIONAL to frame
time. Two consequences:

- Every frame-pacing wobble modulated the scroll smoothing constant
  directly, so timing noise landed in scroll position as micro-jitter.
- On a 120Hz display (this machine is one) the damping ran at about
  half the tuned strength: lambda 9 tuned, ~4.7 effective. The tuned
  feel was never actually shipping on ProMotion.

Fix: `options.lerp = lambda / 60`, one line, and let Lenis do the
single correct compensation. Measured before/after on the same probe:
roughness 0.955 -> 0.21-0.32 (three runs), jerk RMS 14.4 -> 4.4-6.9 px
while tracking speed went UP (21.5 vs 15.1 px/frame - the real lambda 9
finally applies, so the scroll tracks the input more tightly and
settles faster).

## Hypotheses cleared, with evidence

1. DOUBLE-DRIVEN FRAME LOOP - not it. Lenis 1.3.26 defaults
   `autoRaf: false`, the engine does not enable it, and the only driver
   is `lenis.raf(time * 1000)` inside the gsap.ticker callback, with
   `lagSmoothing(0)` set. Single clock. This was already right.
2. SMOOTHERS IN SERIES (lenis lerp -> scrub 0.6 -> per-layer lag) -
   composing, not fighting. They are cascaded low-pass filters with no
   feedback path, so they can only add LAG, not oscillation. If the
   build ever feels sluggish rather than jittery, this chain is where
   the latency lives; it cannot produce jitter.
3. VELOCITY-FED FRICTION - the recompute is per frame from
   `lenis.velocity`, which is a per-frame delta (dt-dependent, worth
   knowing), but the swing it modulates is only lambda 9.0 -> 8.3, a
   lerp fraction range of 0.150 -> 0.138. Noise through that window is
   negligible. The REAL noise path was the dt in the same line, above.
4. FRAME TIMING - cleared by measurement on the real GPU
   (tools/frametime.py, ANGLE Metal, 1920x1080@2x): mean 8.34 ms, p95
   9.2 ms, worst 25 ms once, ZERO frames over 33 ms, per-scene means
   all within 0.1 ms of each other, dividers included. Not dropped
   frames, and variance is small too.
5. PER-FRAME LAYOUT READS - `sceneWeight` reads `el.offsetHeight` for
   every scene every frame, but nothing in the tick dirties layout
   (canvas opacity and caption swaps are compositor/rare), so these are
   cached-layout reads, not forced reflows. Cleared by reasoning, not
   measurement; if jitter is ever reported again on a page that DOES
   animate layout, cache section heights on refresh.

## What only the owner can verify

The probe is headless Chromium; trackpad feel on the stage browser is
the real test, per the house rule that a passing check is not the same
as looking right. Prediction to test by hand: scrolling should now feel
both smoother AND slightly tighter (less coast), because the tuned
lambda finally applies. If it feels too tight, lower frictionLambdaRest
toward 8 rather than reintroducing any dt into the lerp line.
