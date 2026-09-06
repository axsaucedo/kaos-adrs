# Presentation hardening: what would have broken the talk, checked in advance

Verified 2026-09-06 on the presenting machine (M1 Max), against the built site (vite preview), headless Chromium forced onto the real GPU. The talk is Thursday morning; this file is the go/no-go ledger, one verdict per item.

## 1. Offline - FAILED, FIXED, now proven clean

The built site had exactly one remote dependency: the Google Fonts stylesheet (Newsreader, Geist, Geist Mono). Proven by loading the build with all non-localhost traffic blocked: that single request fails, zero webfonts load, and the entire talk silently falls back to Times/Helvetica. Everything else (glTF, textures, JS) was already local. The failure is the treacherous kind - it cannot happen in any rehearsal on working wifi, and `document.fonts.check()` still returns true on the fallback, so only `document.fonts` status (loaded: 0) tells the truth.

Fixed: fontsource latin variable subsets self-hosted in `public/fonts/` (331 kB) under the same family names, index.html points at local CSS with a do-not-reintroduce comment. Offline re-run: zero blocked requests, zero failed requests, 4 fonts loaded, zero errors. **Verdict: the site now runs with the network cable cut.**

## 2. Static fallback - built and verified

`tools/export_fallback.py` real-scrolls the built site to three depths per section at presentation resolution and screenshots the composed result - canvas plus DOM copy, exactly what the audience would have seen. Output is `fallback/index.html`, a self-contained slideshow that runs from `file://` with no network and no dependencies (arrows advance, F fullscreen). Verified: 47 frames at 1920x1080, navigation works from file://, frames are honest (checked by eye), zero errors.

The ten-second drill, worth one rehearsal: canvas goes black -> Cmd+O -> `site-v4/fallback/index.html` -> F -> arrow to the current scene. Frames are gitignored run artifacts; **regenerate after every content change** - a stale fallback is worse than none because nobody looks at it until the moment it is needed.

## 3. Reduce Motion - PASS, verified end to end

`respectReducedMotion: false` is set on Lenis (src/core/experience.js:58) and there are no `prefers-reduced-motion` CSS paths anywhere. Verified empirically, not by reading config: with the OS preference emulated and `matchMedia` confirming it matches, a hard wheel burst produces the same smoothing trace as without (17-18 distinct scroll positions over ~20 settling frames, same landing point, zero errors). If the presenting Mac has Reduce Motion on, nothing changes.

## 4. Sustained frame time - PASS, with one first-entry hitch handed off

Measured with `tools/frametime.py`: a full wheel-driven scroll pass (not forced ticks), rAF deltas attributed per scene, at 1920x1080 DPR 2 on the real GPU. **The trap that almost faked this measurement: Playwright Chromium on macOS renders WebGL on SwiftShader (CPU) by default, headed or headless.** `--use-angle=metal` selects the M1 Max; the tool now refuses to report from a software renderer.

Numbers: 1564 frames, mean 8.7 ms, p95 10.3 ms, only 4 frames over 33 ms. Sustained cost is uniform (~8.3 ms mean in every scene, including the new phase-4 prose scenes). The worst frames are non-deterministic first-entry hitches, biggest at citadel entry: 199.7 ms in run 1, 41.7 ms in run 2, likely texture upload (the 9 fort JPGs) landing on first visibility - `renderer.compile()` compiles programs but does not upload textures. Handed off to the engine owner (see TODO). Caveat: headless vsync pacing is not a projector; the final go/no-go is a hand pass on the stage browser.

## 5. The rest of the ways a keynote dies

- **WebGL context loss - CONFIRMED KILLER, silent, engine fix handed off.** Forced `loseContext()` at a visible scene: the canvas goes black (655 -> 7 non-background samples) and NEVER recovers, even after `restoreContext()`, with zero console errors. Three.js only rebuilds if the page calls `preventDefault()` on `webglcontextlost`; the engine does not, so the browser never fires the restore path. A GPU reset mid-talk is a permanent black canvas with only DOM copy left. One-line fix in core (handoff written); until it lands, the answer is the fallback drill.
- **External display aspect ratios - PASS.** 16:10 laptop, 16:9 projector, and worst-case 4:3 (1024x768) all compose correctly: scene framed, no top/bottom clipping, captions present, zero errors. The frustum-fit work from the lattice bug is paying for itself.
- **Violent backward scroll (the questions scenario) - PASS.** 40 x -3000 px wheel bursts from the very bottom: lands at exactly scrollY 0, every scene progress finite, camera position finite, zero errors.
- **GPU switching - void on this machine.** The M1 Max is a single-SoC GPU; there is no integrated/discrete handover to go wrong. (Would be a real risk on an Intel MBP.)
- **Not testable in advance, so preflight ritual instead:** plugged into power (macOS dims and can throttle on battery; a dimming display froze rAF outright in an earlier session - see verifying-webgl-with-occluded-display.md), `caffeinate -dis` or Amphetamine for the duration, Do Not Disturb on, browser at exactly 100% zoom (Cmd+0 - page zoom rescales every clamp() and vw unit), close other GPU users (Zoom, Teams), and load the page BEFORE walking on stage so asset decode and first-entry compiles happen in the green room, then scroll one full pass to warm every scene.

## The fallback drilled as a presentation (round 2)

Walking the 47-frame deck as if giving the talk found three things the tool-level verification missed. Every 0.2-depth frame landed mid-build - the scene barely entered, near-empty - so a flustered presenter pays a dead keypress per scene; depths are now 0.5/0.85 (32 frames, both settled). Navigation was frame-only; up/down now jump a whole scene, which is what "get to where I was" actually needs. And the drill itself was wrong: Cmd+O plus a file dialog is not a move anyone performs well in front of an audience - the drill is now a pre-opened fallback tab in the same browser (one Ctrl+Tab away), with Cmd+O demoted to backup. Remaining flagged-dark frames are honest: the spans collapse to one outlined box IS that scene's point, the chain scene is a thin-stroke diagram that reads but carries its story weakly from a still (its stamps sit at 0.18 opacity - noted for the engine owner, not a fallback defect), and the outro is placeholder copy in the build itself.

The one-page ritual lives in `site-v4/PREFLIGHT.md`, ordered night-before -> in-the-room -> mid-talk failure.

## Reproduction and polish - the honest answer is none

Remaining unreproduced Oryzo effects: paint/fluid sim, motion-vector TAA, precomputed 3D light field. With the timing audit showing 60 minutes of content in a 45-minute slot, scenes will be cut, not added - the sim and the light field are new material, and TAA is exactly the fork-only hook the fork spike warned against taking three days before a talk. The polish budget went to durability instead: `tools/offline_check.py` makes the offline guarantee a one-command regression test (exit 1 on any remote request, failed request, console error, or missing webfont), because the next CDN link will also pass every wifi rehearsal and fail on stage.

## Measurement lessons kept

- Screenshots are the only honest readback outside a render task: `gl.readPixels` in a later task returns a cleared buffer with `preserveDrawingBuffer: false` and reports plausible-looking zeros (this bit item 5's first draft; the house method already knew - readbacks belong in the same JS task as a forced render).
- `document.fonts.check()` lies on fallback fonts; count `document.fonts` entries with status loaded instead.
- Any performance number from a browser whose UNMASKED_RENDERER says SwiftShader is fiction; assert the renderer string before believing anything.
