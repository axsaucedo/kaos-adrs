# Gaussian splatting: displaying is a day, authoring and animating are the moat

Spike: `spikes/spike-gaussian-splats.html`, verified in Chrome 2026-09-06. Oryzo's hero is skinned, animated 3D Gaussian splatting streamed as SOG files. Question: how much of that look is reachable in four days?

## What worked, measured

The Spark library (`@sparkjsdev/spark` 2.1.0) renders a real pre-trained splat (`butterfly.spz`, 4 MB, 177,132 splats, from the Spark demo assets, now vendored in `spikes/assets/`) on stock three.js in about 20 lines. Forced-tick `gl.finish()` benchmark at 1400x850 dpr2: **0.2-0.4 ms/frame median, p95 under 6 ms**, while composed in the same scene as an ordinary three mesh. Performance is a non-issue; the splat costs less than our post stack.

## The three traps, all cheap once known

1. **Spark 2.1.0 hard-requires three r179+.** On r169 `SparkRenderer`'s constructor throws `Spark requires THREE.js r179 or above`. site-v4 pins `three@^0.185.1`, so it is compatible.
2. **Nothing draws without `scene.add(new SparkRenderer({ renderer }))`, and nothing errors.** The docs' implicit auto-renderer did not activate under a manual `renderer.render()` loop; the splat loads, `initialized` resolves, `numSplats` reads correctly, and the screen stays empty. This silent-blank failure cost most of the spike's debugging time.
3. Spark imports from `three/addons/`, so the importmap (or bundler) needs that mapping.

## The honest gap to the Oryzo hero

- **Authoring our own splat**: multi-view capture of a physical subject plus a 3DGS training run (nerfstudio/gsplat or a paid service), hours per iteration. No keynote subject we could capture beats the authored-mesh look we already have.
- **Skinned animation**: Spark 2.x does expose a `skinning` hook on `SplatMesh` (bone-driven splat transforms), so the primitive exists off the shelf, which is more than expected. But there is no DCC-to-browser rigging pipeline for splats; rigging a trained splat is its own project. Oryzo built exactly that, and it is the moat.

## Decision

Not for this keynote as a hero technique. If a scene wants a volumetric one-off and a fitting CC-licensed pre-trained splat exists, dropping it in via Spark is a one-day add with known cost. Authoring or animating our own splat is out of scope, and now the reason is specific rather than vibes.

## If we spend the one day: spend it on Slide 0.2, the title

Decision recorded 2026-09-06 so it does not need working out later. The single scene worth the one-day static-splat spend is **Slide 0.2 - Title** (01-outline.md), for four reasons:

1. Slide 0.1 is mandated full-bleed GitHub chart, so 0.2 is the first free canvas, held for ~30 seconds while the room reads the title - the highest-attention slot in the talk.
2. A static pre-trained splat carries no semantic load there. Any evocative CC-licensed capture (an instrument, a statue, a workshop object) works as a title centerpiece, which is exactly the constraint a pre-trained asset imposes: we choose from what exists rather than authoring.
3. It does not compete with the six marquee scenes, which are all meshes and data and need the bespoke build days.
4. Measured cost is 0.2-0.4 ms/frame, so it runs under the full post stack and title typography without touching the budget.

The volumetric, photographic texture against the near-black `#131414` and the machined-metal scenes that follow would state "this talk is built differently" in the first minute. If no fitting CC splat asset can be found in an hour of searching, drop the idea entirely rather than training one.
