# The Sleep Well trick: flat art on low-poly geometry works, and costs nothing

Spike: `spikes/spike-uv-flat-art.html`, verified in Chrome 2026-09-06. Question: can 2D illustrated art gain real parallax by planar-projecting it onto cheap low-poly geometry, fused by a grain overlay?

## Verdict

Yes, and it is the cheapest treatment tested so far: three planes (max 24x24 segments), one procedurally drawn canvas texture, and a half-res animated grain canvas in CSS `mix-blend-mode: overlay`. From the hero camera the stack reads as one flat illustration because planar UVs (PlaneGeometry defaults) keep the art undistorted. Across the camera travel the foreground drifts 251 px relative to the sky (measured by projecting probe points through the camera at both travel extremes, not eyeballed), and the faceted relief gives silhouettes genuine occlusion edges rather than sliding-cardboard parallax.

## The mechanism in one line

Draw or slice the artwork in front-view coordinates, keep PlaneGeometry's default UVs, displace vertices in z only. The art stays pixel-faithful from the front; depth exists everywhere else.

## Traps

1. **Slicing one artwork across depth layers duplicates any feature crossing the slice line.** The sun appeared twice until the mid-layer mask cut moved from 0.45 to 0.38. Either route slice lines through quiet regions of the art, or draw per-layer art.
2. **Layers must be oversized relative to camera travel**, or plane edges enter frame at the extremes (left visible in the spike deliberately).
3. The grain overlay at ~0.5 opacity is what fuses geometry facets and flat art into one print-like medium; without it the facets read as cheap 3D.

## Where it applies

A real treatment family for scenes that should not read as machined metal: act-opening beats, the MLOps callback act, any narrative-illustration moment. Near-zero GPU cost leaves the whole frame budget for the metal scenes either side.
