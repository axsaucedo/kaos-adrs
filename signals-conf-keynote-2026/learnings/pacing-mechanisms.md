# Pacing mechanisms: two-rate shake and asymmetric snap, measured

Spikes: `spikes/spike-camera-shake.html` and `spikes/spike-snap-padding.html`, verified in Chrome 2026-09-06. These are the last two teardown items that bear on pacing (rate separation and arrival softness) rather than look.

## Two-rate camera shake

Position noise at speed 0.15 / strength 0.5 and rotation noise at speed 0.30 / strength 0.003, on independent ImprovedNoise channels. Measured over 30 simulated seconds: 55 rotation mean-crossings vs 25 position - rate ratio 2.2 against the intended 2. Channel independence: Pearson 0.042 between position and rotation traces, while the lazy implementation (one noise channel reused) measures 1.0 - keep that contrast as the integration test. Amplitudes are the real lesson: peaks of 0.28 world units and 0.0017 rad are at the threshold of notice. This is idle life ("the frame is alive"), not visible wobble. Cost: four noise lookups per frame.

## Asymmetric snap padding

Snap entries `{pixel, paddingLeft, paddingRight}` on top of the Oryzo friction integrator, with an engage threshold (40 px/s) and an exponential pull. Measured: capture windows equal the paddings exactly (320 px from above, 90 px from below; 3.55x asymmetric), and escape velocity is 2.01x higher against the deep padding (1331 vs 663 px/s) - sticky on approach, loose on exit, as advertised.

**The defect the spike caught:** the naive exponential pull (lambda 6, uncapped) arrives at 1418 px/s across a 320 px window - the snap itself was a more aggressive transition than any flick, which is the exact complaint the mechanism exists to soften. The fix is a pull-velocity cap at scroll-comfort speed (250 px/s): arrival becomes a glide, and escape thresholds drop ~2.5x as a side effect because the pull no longer overpowers outbound flicks.

## Adoption rules for the engine

1. Shake: four independent noise channels, two speeds, teardown amplitudes; assert channel decorrelation in the verification loop.
2. Snap: cap pull velocity at scroll-comfort speed before tuning anything else; then use padding asymmetry narratively - deep padding entering a section that deserves dwell time, shallow padding on its exit. A reading-plateau slide (the quote, the pattern table) wants 300+/100; a divider wants symmetric shallow padding or none.
