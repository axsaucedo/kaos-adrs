# Exploded view: the attach() trap is real, and the fort is not a fort

Spike: `spikes/spike-exploded-view.html`, verified in Chrome 2026-09-06 with numeric checks, not eyeballs.

## The trap, measured

The research claim holds exactly. Adding a world-space explosion offset to `node.position` (which lives in parent space) under a rotated, scaled ancestor produces displacement scaled by the ancestor's scale and rotated by its rotation. With a wrapper at 1.7x scale and 0.6 rad y-rotation, an intended 14-unit displacement measured 23.8 actual (14 x 1.7) at 0.577 rad off the intended axis. Visually the parts shear off diagonally and overshoot.

The fix is one line per part: `explodeRoot.attach(node)` into a clean unrotated unit-scale group before capturing rest poses. attach() preserves the world transform while reparenting, so parent space becomes a sane frame and the naive math is then correct. Measured error after the fix: 0.0.

Core explode logic (rest pose + offset x smootherstep(window(progress)), staggered per-part windows) is about 35 lines. The 60-line estimate was honest.

## Rules that held

- Compute from the stored rest pose every frame, never accumulate. Reverse scroll is then deterministic for free.
- Staggered windows (`start = i/n * 0.55`, width 0.4) plus smootherstep give a legible cascade with no further machinery.
- Do not autofit the camera per frame; frame the union of assembled and exploded bounds once.

## Two findings the research missed, both matter for the citadel scene

1. **The 22 nice names are on parent nodes, not meshes.** Each named node holds two mesh primitives (one per material). A naive `traverse(o => o.isMesh)` explode tears every wall into its two materials. Explode the named nodes.
2. **`modular_fort_01` is a kit layout, not an assembled fort.** The 22 parts sit side by side on the ground across a ~90-unit-radius display area. There is no assembled pose in the file to explode from. Using it as the citadel means composing an assembly from the parts first (in code or Blender), then exploding that. Budget time for the composition, not just the explosion.
3. Camera far plane: the kit is big; a default-ish far plane of 200 silently clipped most of it and looked like a loading bug. Frame from the measured bounding sphere and set far accordingly.

## Asset pipeline notes

- 1k glTF variant fetched from the Poly Haven API works directly: `https://api.polyhaven.com/files/modular_fort_01`, gltf + bin + 9 jpg textures, ~3 MB total. All 22 named nodes survive `GLTFLoader`.
- No `gltf-transform optimize` was run and none must ever be: join merges the assembly and destroys separability.
