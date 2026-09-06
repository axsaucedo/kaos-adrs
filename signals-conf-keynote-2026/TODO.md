# TODO - site v4 autonomous build queue

The work queue for the autonomous loop. Tasks are picked from the top of the first unfinished section. New tasks get appended as they are discovered. Every completed task gets a line in `learnings/` if it taught us anything, and a commit either way.

Conventions: `[ ]` open, `[x]` done, `[~]` in progress, `[!]` blocked with the reason inline.

## Phase 1 - engine spine

- [x] Scaffold the Vite project under `site-v4/` with three, gsap, lenis, postprocessing
- [x] `Experience` singleton: one renderer, one canvas, one `gsap.ticker`, resize and DPR handling
- [x] Scene module contract: each scene is a module taking a 0-1 progress scalar, with `build`, `update`, `dispose`
- [x] Scroll driver: one ScrollTrigger per scene, `scrub: 0.6`, never `scrub: true`
- [x] Multi-rate layer system: every animated thing declares scroll window, easing curve, lag constant, travel amplitude
- [x] Spring registry on second-order dynamics, so one input drives several followers at different tunings
- [x] Velocity-dependent scroll friction, so a hard flick coasts further than a gentle nudge
- [x] Studio environment: fork `RoomEnvironment`, rewrite the emissive box layout, re-bake PMREM per act
- [x] Post stack: EffectComposer with a per-scene grade profile that cross-blends between scenes
- [x] `renderer.compile()` ahead of the playhead so scene entry does not hitch
- [x] Lenis with `respectReducedMotion: false` for the presentation build
- [x] Frame-time HUD, toggleable, so we can see cost while building (F key)

- [x] BUG: page background rendered mid-grey, not #131414 (clear-color double encode into the composer buffer, missing tone mapping on render targets, grade ops in linear space; fixed and pixel-asserted to rgb(19,20,20))

- [ ] NOTE: extension JS permission for localhost was revoked and the shared tab group is contended; assertions now run through site-v4/tools/verify_chain.py (headless Playwright), extension loop reserved for feel passes

## Phase 1 verification

- [x] Dev server plus browser driving loop that scrolls and screenshots at fixed depths
- [x] Decide Playwright versus the Chrome extension for the sweep, and set the chosen one up
- [~] Sustained frame-time measurement across a full scroll, not just a static frame (blocked live: display dimmed and froze rAF mid-session; headless forced-tick benchmark instead shows 0.4-0.7 ms/frame per scene. Re-run live with the screen awake.)
- [x] Console error capture wired into the verification loop

- [ ] BUG: at full scroll progress the tallest lattice bar clips off the top of the viewport. The frustum is fitted against the scene's initial extent rather than its maximum, and the 2026 Q1 spike roughly quadruples the starting height. Will recur on every data-driven scene, so fix it in the framing helper rather than in the lattice.
- [ ] Live-feel pass with the screen awake: scroll by hand, judge friction and spring weight, tune frictionLambdaRest/Fast and look.amount
- [x] Cross-fade scene roots at boundaries (dip-through-background driven by weight separation, verified at the handover point)
- [x] Hero material still reads dark for aluminum (was the background color-space bug all along; env needed nothing further)
- [x] Three proof scenes built (lattice on real Innovation Graph data, bevelled material study, typography over multi-rate drift)

## Phase 2 - visual families

- [x] Define the four or five families and write them up in `learnings/` (ledger, artifact, web, fracture, prose in src/core/families.js)
- [x] Material set per family, built on the forked studio environment (per-family PMREM bake, cached by name)
- [x] Assign all 44 outline scenes to families
- [x] A family default treatment good enough that an unfinished scene still looks composed (five distinct signature treatments, judged by eye via ?gallery=1)

- [x] BUG: tallest lattice bar clipped the viewport at full progress (fit now computed in build from max extent at closest dolly z, pixel-asserted)

## Phase 3 - marquee scenes

- [x] Throughput lattice that grows on the real Innovation Graph series, then fails (collapse now lands in deterministic resting rows)
- [x] Incident mirror scene (2.1) - outage series hung downward from a ceiling rail, same cube language and mirrored camera, receives the red handover (monthly values interpolated between verified anchors to the exact 257 sum; swap exact monthlies if published)
- [x] Code-mode span collapse: nine-span waterfall swallowed by one opaque execute_code box (pixel-asserted: only the 2px edge outline survives)
- [x] Delegation chain (3.10): actor token stamped per hop, principal fades to 0.18 opacity (asserted headless via Playwright)
- [ ] Verify incident-mirror and new scenes by feel in the real browser once the tab group is uncontended
- [ ] The incident mirror: the same curve inverted into the outage series
- [ ] Code-mode span collapse: nine spans becoming one opaque execute_code
- [ ] Delegation chain with actor tokens stamped per hop
- [ ] The reconcile loop assembling, observability drawn as its sensing half
- [ ] One exploded assembly from Poly Haven `modular_fort_01` as the citadel

## Spikes

- [x] Spike: exploded view, ~60 lines, with the `Object3D.attach()` parent-space trap handled (verified numerically in Chrome; see learnings/exploded-view-attach-trap.md - note modular_fort_01 is a kit layout, not an assembled fort)
- [x] Spike: forked three.js and a bespoke engine, to test the claim that it is too much - the owner wants this verified rather than assumed (verdict: claim survives with evidence; a fork buys convenience for TAA-class hooks, not capability; see learnings/fork-versus-stock-three.md)
- [x] Spike: Gaussian splatting, to see how close we can get to the Oryzo hero feel (verdict: displaying a pre-trained splat via Spark is a one-day add at 0.4 ms/frame; authoring and skinning our own is the out-of-reach part; see learnings/gaussian-splatting-reach.md)
- [x] Spike: reproduce the Oryzo spring registry and velocity friction in isolation (verdict: engine springs are verbatim Oryzo and correct; engine friction swing is ~12x the reference effect and the engine lacks Oryzo's third slow lighting tap; see learnings/spring-and-friction-audit.md)
- [x] Spike: reproduce the Sleep Well trick of UV-mapping flat art onto low-poly geometry (verdict: works, 251 px relative parallax while reading as one flat illustration; slice lines must avoid art features; see learnings/flat-art-on-lowpoly.md)
- [x] Spike: per-scene colour grading that cross-blends, in isolation (verdict: one shared effect with lerped lift/gamma/gain uniforms suffices, verified by pixel readback; see learnings/grade-crossblend.md)
- [x] Spike: asymmetric snap padding (verdict: capture windows equal the paddings, escape asymmetry 2x, and the naive exponential pull yanks at 1418 px/s until capped at scroll-comfort speed; see learnings/pacing-mechanisms.md)
- [x] Spike: two-rate camera shake (verdict: rate ratio 2.2 measured, channels independent at r=0.042, amplitudes are sub-notice idle life; see learnings/pacing-mechanisms.md)
- [x] Spike: gobo projected light on the slow (1.0,0.3,2.0) spring tap - the last distinctive Oryzo mechanism (verdict: SpotLight.map projects it outright, light keeps moving 2.73s after the crisp layer settles; see learnings/gobo-projected-light.md)
- [x] Spike: compose modular_fort_01 kit parts into an assembled citadel (verdict: code composition works, ~25 lines, seams pass numerically, explosion drops in unchanged; walls run along local Z and the gate is a half-length thin piece; see learnings/citadel-code-composition.md)

## Treatments (spike track output, awaiting integration by the engine owner)

- [x] `site-v4/src/treatments/explode.js` - attach()-safe exploded view; collectAssemblyParts guards the parent-node-vs-primitive trap
- [x] `site-v4/src/treatments/citadel.js` - kit composition with per-part addressability, seam audit, and conduitAnchors() for the act-2 burn-out
- [x] `site-v4/src/treatments/flat-art.js` - planar-projected art on low-poly relief; band-overlap guard and travel-proportional oversizing built in
- [ ] Integration: engine owner wires treatments into scenes (explode/citadel into the act-2 marquee, flat-art as the non-metal family default)

## Assets

- [x] Pull `modular_fort_01` from Poly Haven and verify its 22 meshes survive import (done in spikes/assets/; 22 named nodes survive, each carrying 2 mesh primitives)
- [ ] Confirm no `gltf-transform optimize` anywhere in the pipeline, since join silently merges assemblies
- [ ] Generate matcaps procedurally rather than downloading, to sidestep the licence problem
- [ ] `monochrome_studio_02` HDRI as the fallback if the forked RoomEnvironment is not enough
- [ ] Brushed and anodised metal from ambientCG, since Poly Haven has none

## Presentation hardening

- [ ] Sustained frame time validated on the actual presenting laptop
- [ ] Reduce Motion checked on that machine
- [ ] Fully offline, no network dependency during the talk
- [ ] Static fallback export in case WebGL fails on stage

## Content track - outranks the build

- [ ] 11 verification items from the outline checklist
- [ ] 4 claims with no source in the corpus
- [ ] Speaker-supplied: stale-feature story for 4.1, SREcon deck for the funnel, authz war story comfort level, refreshed Zalando figures

## Findings queued from the orchestrator's own passes

- [ ] Add the missing third spring tap. The spike found the engine implements two of Oryzo's three pointer followers but not the slow underdamped one (f 1.0, z 0.3, r 2.0 - 45.6 percent overshoot, 2.07 s settle). That tap is the depth-layering trick, and it is precisely the mechanism behind the owner's request that background things move at a different pace and arrive late. Missing it means the engine can produce multi-rate motion but not the specific lateness he responded to.
- [ ] Friction tuning is off by roughly an order of magnitude. The spring spike found the engine's spring implementation verbatim-correct against the reference, but measured our velocity-friction swing at about 12x the Oryzo effect. The mechanism is right and the tuning is wrong, which is the good version of that problem. Retune against the measured reference rather than by feel, then judge by hand. The spike gives the target: Oryzo's coefficient change buys only about 7 percent extra coast, ours buys 80 percent, so start at the measured number and narrow toward lambda 9-to-7.5 if hard flicks feel floaty.
- [ ] Reconcile the two verification loops. The engine track asserts on sampled pixels, the spike track verifies numerically in a live tab, and they have drifted into different habits. Pick the stronger of the two and write it up as the house method, so a scene cannot be called done under the weaker one.
