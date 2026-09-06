# The fork question: verdict against forking, now with evidence

Spike: `spikes/spike-fork-question.html`, verified in Chrome 2026-09-06. The owner asked that "forking three.js is too much for four days" be tested rather than asserted, since Oryzo self-reports a modified three.js with hand-rolled TAA and a custom composer. Tested. The claim survives, and the reasons are now specific.

## What stock three + pmndrs postprocessing delivers, measured

One file reproduces the visible Oryzo post stack minus TAA and splats: SMAA, bloom, bokeh DoF, chromatic aberration, film grain, vignette, plus a hand-written lift-gamma-gain grade as a custom `Effect` subclass. About 40 lines of post configuration, zero engine work. Forced-tick benchmark with `gl.finish()` (GPU cost included) over 3000 instanced metallic boxes at 1400x850 dpr2: **1.1 ms/frame median, 8.1-8.5 ms p95**, stable across runs. There is no performance argument for a fork at our scene sizes.

The custom `Effect` subclass is the load-bearing fact: the extension point for bespoke shader work (grades, streaks, gobo-style projections) exists in userland. Writing the Oryzo anamorphic halo or a paint-sim pass is shader work inside this API, not engine surgery.

## What a fork would actually buy, concretely

Auditing the Oryzo bundle against what stock packages ship, only three things genuinely have no off-the-shelf equivalent:

1. **Motion-vector TAA with history reprojection.** Neither three nor postprocessing ships one (three's `TAARenderPass` is static accumulation supersampling, wrong for a scroll site). But TAA needs velocity buffers, achievable via `onBeforeRender` and custom materials in userland. A fork makes this *convenient* (engine-wide hooks), not *possible*.
2. **The Gaussian splat renderer.** `RawShaderMaterial` + a sort worker; explicitly does not require patching three (separate spike).
3. **The light-field / gobo volume.** Projected textures and 3D texture lookups in custom shaders; again userland.

So the honest statement is: a fork buys ergonomic engine-wide hooks for TAA-class techniques. It does not unlock any capability, and none of our 44 mesh-based scenes needs TAA when MSAA + SMAA hold up.

## What a fork costs

Maintaining a patched build, losing drop-in compatibility with every three addon (GLTFLoader, RoomEnvironment, examples), and re-verifying on every upgrade. On a four-day timeline the first day of that is the whole margin.

## Decision

Stock three + postprocessing. Revisit only if TAA becomes non-negotiable, and even then prefer a userland velocity-buffer pass over a fork. Oryzo's fork is the right call for a studio amortising an engine across client work; it is the wrong call for one keynote.

## Gotchas recorded on the way

- postprocessing throws `Convolution effects cannot be merged` at `addPass` when two convolution effects share an `EffectPass`. DoF, chromatic aberration and SMAA all count. One convolution effect per pass; pixel-wise effects (grade, noise, vignette) merge freely.
- The pmndrs package's current line is 6.x (`postprocessing@6.39.4` on jsdelivr); a wrong version 503s and the page hangs at a blank module load with nothing in the console.
- rAF throttling with a dimmed display struck again during this spike; the forced-tick `gl.finish()` benchmark from `learnings/verifying-webgl-with-occluded-display.md` is now built into the spike as `window.__bench()`.
