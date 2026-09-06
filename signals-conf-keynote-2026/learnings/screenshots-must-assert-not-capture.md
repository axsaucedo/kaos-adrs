# A screenshot that renders is not a screenshot that is correct

Phase 1 shipped with the page background rendering mid-grey (~rgb(70,74,74)) instead of palette #131414. The verification loop captured a dozen screenshots of it and never caught it, because every check asked "does something render, does it look composed" and never "is this pixel the value the palette says it must be". The owner caught it by eye in one pass. Worse, the one pixel assertion that did exist sampled only the intro section, where the bug did not express (no scene grade active), and the grey in scene screenshots got explained away as an OS dim overlay. A wrong explanation that fits is more dangerous than no explanation.

What the bug actually was, three stacked color-space errors in the postprocessing chain:

1. The renderer clear color path into the composer's buffer skips sRGB-to-linear conversion, so the background got encoded twice and came out ~4x brighter. Fix: set `scene.background` (which converts correctly) instead of relying on `setClearColor` under an EffectComposer.
2. Three skips `renderer.toneMapping` when rendering into a render target, so the composed frame was never ACES tone mapped at all. Fix: an explicit `ToneMappingEffect(ACES_FILMIC)` in the effect pass.
3. The grade shader ran display-space ops (lift, 0.5-pivot contrast) on linear buffer values; a 0.5 pivot in linear is ~73% display grey and crushes shadows. Fix: convert to sRGB inside the effect, grade, convert back, let the final pass encode once.

After the fixes, raw #131414 as scene.background renders (3,3,4) because ACES darkens the deep end; the committed background is a compensated linear color fitted by readPixels so the final pixel lands on rgb(19,20,20) within 1/255.

Rules for every future verification pass:

- Assert on specific pixel values against palette tokens, at multiple scroll positions, in every scene state - not just where it is convenient.
- `drawImage`/`readPixels` of a WebGL canvas in a hidden tab returns stale compositor frames; only readPixels in the same JS task as an explicit render is trustworthy, and after touching raw GL state call `renderer.resetState()` or all subsequent probes lie.
- Toggling `pass.enabled` on a postprocessing composer at runtime does not reassign renderToScreen; bisect by rebuilding the chain, not by flipping flags.
- When a measurement contradicts the eye, distrust the measurement path before inventing an environmental explanation.


## Addendum (phase 4): the silent no-op patch

A python `str.replace` patch whose anchor string no longer matches does nothing and says nothing; the bar-chart variant shipped visually broken (uniform unit cubes) because the update-loop half of the patch anchored on text a previous edit had already rewritten. The verifier caught it ("frame looks empty"), but only because it runs per batch. Rule: every scripted patch asserts its anchor exists (`assert old in s`) before replacing - the same discipline Edit-tool uniqueness gives for free.

Also two verifier calibrations from the ledger batch: presence checks must sample a band of rows, not one row (cube grids have gaps a single scanline falls into), and per-batch runs while Vite's watcher is settling can lose `window.__xp` to an HMR reload mid-suite - re-run once before believing a crash.
