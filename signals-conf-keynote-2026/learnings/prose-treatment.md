# Prose treatment: the inherited work was good art with a live trap in it

Verified 2026-09-06 via `spikes/spike-prose-scene.html` (headless Chromium, numeric). The prose family carries sixteen of the forty-four scenes, so this treatment was verified to the house standard before the engine builds on it.

## Verdict on the inherited work (commit 8930eac)

Mixed, and the mix is instructive. The opinionated design was right and its own four checks passed on first run: the quiet column really is quiet (0 strong edges vs 16 in the art column), type contrast 4.85, relative parallax 0.112 NDC, seed-deterministic art. But the two traps the dead agent had handled carefully in flat-art elsewhere were NOT handled here, exactly as suspected:

1. **Slice-line duplication, live.** All three layers were slices of one canvas with `allowOverlap: true`, on the theory that overlap fell only inside solid ridge fill. Measured: the far/mid overlap band [0.77, 0.84] contained 12 strong art edges - the mid ridge silhouette against the bright sky sat inside the overlap, rendered on both layers, and separated into a visible ghost outline at travel extremes (confirmed in frame captures). The mid/near overlap had the same structure hiding at a luminance step of ~25 against the 26 detection threshold - dark-on-dark made it nearly invisible, not absent.
2. **Undersized coverage under yaw.** The spike camera does `lookAt` while travelling. Yaw lengthens the corner ray's path to deep planes, so the 2x-travel lateral oversize and 1.05 vertical margin both leaked: ~131 px of page background along the top border row at each travel extreme.

`allowOverlap` is the moral of the story: an escape hatch that silences a guard turns a construction-time throw into a render-time ghost. The guard existed and was correct; opting out of it was the bug.

## The fix: per-layer canvases, not careful bands

`drawProseArt` now draws one canvas per depth layer (deep: sky + sun + far ridge with fill running to the bottom edge; mid: its ridge only; near: its ridge only), and `createFlatArtStack` accepts a per-layer `art` override (exempt from the shared-band overlap guard, since nothing is sliced). Duplication is gone by construction rather than by band placement - a feature cannot straddle a slice line that does not exist. Dither is applied per layer with `source-atop` so the speckle field does not double where layers overlap. Coverage: `overscan: 1.6` on the lateral margin and 1.12 vertical.

Two checks were added to the harness for exactly these failure modes and should ride along on any flat-art scene:

- **No duplicated features:** at each nearer layer's silhouette line, the farther layer must be locally smooth (max luminance step < 26 within +-6 px). Inherited version: fails. Fixed: 0/32 columns.
- **Full border coverage:** zero page-background pixels along all four frame borders at both travel extremes (`window.__runFrameChecks()`). Inherited: 9.4% of the top row. Fixed: 0.

## What a good prose scene is (the opinion, kept from the inherited work)

Type owns a quiet column (42% of frame, ridges flatten and dip inside it, sun and contrast live on the other side, no scrim ever); the art is drawn, not loaded (procedural dusk parameterized by seed/palette/side, deterministic per seed); depth is modest (three layers, ~1.2 units of travel at cameraZ 8, 0.112 NDC relative parallax - felt, not carnival); grain fuses the layers and belongs to the page shell (`GRAIN` exports the settled parameters). The engine consumes `createProseScene({seed, side})`, adds `.group`, slides the camera by `.cameraTravel` on progress, and places copy inside `.typeColumn`.

## The family parameter space is verified, not assumed

Sixteen scenes will pull on `{palette, side, seed}`, so the whole space was swept (device-independent canvas checks, 3 palettes x 2 sides x 3 seeds = 18 combos): quiet column 0 strong edges in all 18, type contrast DUSK 4.81 / NIGHT 12.87 / DAWN 5.71. `side: 'right'` exercises real side-dependent code paths (envelope, sun placement, column rect) and had never been run before this sweep. DAWN failed its first draft at 4.14 contrast - the rose mid-sky was too bright where the headline sits - and was darkened to pass; that is the palette-authoring rule: any new palette must clear 4.5 contrast against #e8e6df in the headline area of the quiet column before it ships.

## What did not work

- Trusting "overlap only lands in solid fill" as a design argument. It was falsifiable in one measurement and false.
- Luminance-variance-style eyeballing of the ridges: the mid/near duplication sat one unit below the edge threshold. The pairwise silhouette-vs-smoothness check catches structure the threshold scan misses.
- The 1.05 vertical frustum margin from the lattice work does not transfer to a yawing camera; margins must be derived against the worst camera pose the scene contract allows, not the hero pose.

## The family question (engine track, after wiring three)

Three prose scenes are live - 0.2 title (DUSK, left), 3.12 refrain
(NIGHT, right), 5.6 close (DAWN, left) - deliberately spanning the
treatment's whole range so the contact sheet makes one question
decidable: does prose read as the deck's second voice or as a different
project spliced in? What the sheet shows: the three are unmistakably one
family (same drawn language, same sun disc, three moods), NIGHT sits
closest to the deck's near-black voice, DUSK is the warmest and furthest
from it. The remaining thirteen are blocked on the owner's call from
that sheet - wiring them first would have built sixteen scenes on an
unsettled register.

Mechanical: the page-shell grain contract is now honoured (core/grain.js);
overlay opacity follows the strongest grain-tagged scene weight, since a
constant page-wide film reads as dirt on the machined-metal scenes.
