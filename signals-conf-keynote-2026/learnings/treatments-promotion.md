# Treatments promotion: the spikes survived becoming modules unchanged

Verified 2026-09-06 via `spikes/spike-treatments-verify.html`, which imports the production modules and re-runs the source spikes' numeric checks on three 0.185.1, the version site-v4 actually pins (the spikes had run on 0.169/0.180 - no API friction appeared in the jump).

## What now exists, owned by the spike track

- `site-v4/src/treatments/explode.js` - `collectAssemblyParts()` (returns named nodes, never material primitives, and does not descend into a collected part) + `createExplosion()` (attach()es every part into a clean explode root before capturing rest poses, staggered windows, smootherstep, deterministic from rest pose). Verified: worldErr 0.0 under a hostile 1.7x/0.6-rad ancestor, reverse determinism 0.0.
- `site-v4/src/treatments/citadel.js` - `composeCitadel()` with every placed part individually addressable (role/side/index), `auditSeams()` kept from the spike so integration can assert layout health, and `conduitAnchors()` returning wall-top points per segment for the act-2 conduit burn-out. Verified: 17 parts, seam max gap 0.0, 13 anchors matching wall+gate segments. (The citadel spike's "21 placed parts" was a miscount; 17 is correct.)
- `site-v4/src/treatments/flat-art.js` - `createFlatArtStack()` with both spike traps encoded in the API: explicit per-layer keep-bands that THROW on accidental overlap (the doubled-sun failure), and travel-proportional plane oversizing with UV rescale so art density is preserved. Verified: overlap guard throws, oversize exactly width + 2*travel, relative parallax 0.132 NDC.

## Integration notes for the engine owner

All three are side-effect-free ESM modules importing only `three`. None loads assets; callers pass a loaded glTF root or an art canvas. The grain overlay that fuses flat-art layers is deliberately NOT in the module - it is a DOM/CSS concern (`mix-blend-mode: overlay` on a half-res canvas at ~0.5 opacity) and belongs to the page shell. `auditSeams()` and `measureParallax()` exist so the verification loop can assert treatment health per build rather than per eyeball.
