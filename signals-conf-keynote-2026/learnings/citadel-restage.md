# Citadel restage: belonging to a palette is not wearing its color

The dress rehearsal called the citadel "an asset dropped in from another product": raw photoreal terracotta, flat-lit, the only warm-saturated object in a cool near-monochrome deck. The tempting act-2 fix - shift the stone toward red - would recreate the same problem in the act's own hue: a saturated albedo fights the grade no matter which direction it is saturated in.

The position taken in `restageMaterials()` (treatments/citadel.js): the stone becomes house material and the act supplies the color. Albedo maps are reprocessed per-pixel toward pure luminance (desaturate 0.78), then leaned toward the ledger unit grey a notch cool (tintStrength 0.30), roughness capped at 0.82 so studio light can model the surface, and the studio envMap wired at 0.9. Act 2's red then arrives exactly two ways: the fracture grade tinting the whole frame, and the emissive conduit burn-out - which become the only saturated things on screen, as the design always intended.

Measured on the real kit (spikes/spike-citadel-restage.html, all green first run at defaults):
- albedo mean chroma 0.119 -> 0.010 (0.084x) across the kit's 2 shared albedo maps
- rendered warmth mean(r-b) +31.7 -> +2.6/255; the residual is the act backdrop's spill on the stone, i.e. the act now tints the citadel instead of the citadel fighting the act
- luminance stddev 25.5 -> 23.1 (0.91x): the masonry survives as carved tonal detail, nowhere near the 0.5x grey-box floor

The function returns per-map before/after chroma stats so verify.py can assert the restage happened rather than trusting an eyeball - the failure mode this whole finding came from.

Integration note (engine owner): in scenes/citadel.js, replace the manual `traverse` that sets envMap 0.5 with `restageMaterials(citadel.group, { env: fam.env })`. Textures are processed once at load on canvas; zero per-frame cost. Glft texture conventions (flipY, wrap, colorSpace, anisotropy) are copied onto the replacement CanvasTextures - forgetting flipY inverts every face of the fort.
