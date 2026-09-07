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

- [x] BUG: lattice clipped at full progress (fixed in the shared fit helper against maximum extent, then recurred twice more - on the citadel and on the ladder's climbing camera - and now carries a lift parameter so it should not recur a fourth time)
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
- [x] The incident mirror: the same curve inverted into the outage series
- [x] Code-mode span collapse: nine spans becoming one opaque execute_code
- [x] Delegation chain with actor tokens stamped per hop (built; stamp opacity later corrected to the measured projector-distance prescription)
- [x] The reconcile loop assembling, observability drawn as its sensing half (split ring: aluminum actuating half, accent sensing half, five sensor spokes drawing in; passes the house verifier)
- [x] One exploded assembly from Poly Haven `modular_fort_01` as the citadel (composed via treatments/citadel, assembled on scroll via treatments/explode, seam audit clean, house verifier green; per-segment conduit burn-out still open for act 2)

## Phase 4 - ledger form and the prose family

- [x] Ledger form pass: 5.3 rebuilt as a climbable ladder (rails then rungs bottom-up, occupancy accent stops at L2), 2.7 rebuilt as absence in a field (four holes rimmed red in a telemetry field). Kills the 3.11/5.3 colour-swap pair, the closest on the contact sheet (3.92 -> 7.05)
- [x] First real prose scene: slide 0.2 title on createProseScene (seed 11, DUSK, left column), reference wiring for the other fifteen
- [x] Prose comparison set for the family question: 3.12 refrain (NIGHT, right, seed 23) and 5.6 close (DAWN, left, seed 47) next to 0.2 (DUSK, left, seed 11) on one sheet - all three palettes, both sides, real deck copy. OWNER DECIDES from the sheet whether prose is the deck's second voice before the remaining thirteen are wired
- [x] Page-shell grain overlay (core/grain.js at prose.js GRAIN params, opacity follows prose scene weight)
- [x] Chain rebuilt around custody and trail: wake rods solidify behind the token, stamps descend to a trail row, principal's identity thread persists (was the weakest visual per the rehearsal; spans/chain diff 6.11 -> 6.84)
- [ ] The remaining THIRTEEN prose scenes (D1-D5, 0.3, 1.3, 2.6, 3.4, 3.6, 5.4, 5.5, 5.7) via makeProseScene, BLOCKED on the owner's palette call from the comparison sheet
- [ ] Chain judge-by-feel at presenting pace: does the stamp-descends-to-ledger read land, and is the wake weight right live
- [ ] 2.7 judge-by-feel: the rim reveal at presenting pace - rims land last by design so the holes read as a reveal, confirm it does not read as cells failing to load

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
- [x] Spike: prose-family worked example (verdict: the inherited 8930eac work was NOT sound - its own 4 checks passed but the slice-line trap was live, 12 art edges in the far/mid overlap band ghosting under parallax, plus a border leak under camera yaw; fixed with per-layer canvases and overscan, all 6 checks green; see learnings/prose-treatment.md)
- [x] Re-verify inherited pacing spikes after the agent handover (both reproduce their recorded numbers exactly: shake 25/55 crossings ratio 2.2 corr 0.042, snap 320/90 capture, 2.01x escape, arrival capped 250 px/s)
- [x] Spike: compose modular_fort_01 kit parts into an assembled citadel (verdict: code composition works, ~25 lines, seams pass numerically, explosion drops in unchanged; walls run along local Z and the gate is a half-length thin piece; see learnings/citadel-code-composition.md)

## Treatments (spike track output, awaiting integration by the engine owner)

- [x] `site-v4/src/treatments/explode.js` - attach()-safe exploded view; collectAssemblyParts guards the parent-node-vs-primitive trap
- [x] `site-v4/src/treatments/citadel.js` - kit composition with per-part addressability, seam audit, and conduitAnchors() for the act-2 burn-out
- [x] `site-v4/src/treatments/flat-art.js` - planar-projected art on low-poly relief; band-overlap guard and travel-proportional oversizing built in
- [x] `site-v4/src/treatments/prose.js` - prose family default: per-layer canvas art (no slice-line duplication by construction), quiet type column, 3 contrast-verified palettes x 2 sides x seeds, GRAIN params; CLEARED for the engine to build the 16 prose scenes on (`createProseScene({seed, side, palette})`, slide camera by `.cameraTravel`, copy in `.typeColumn`)
- [x] `site-v4/src/treatments/divider.js` - act divider hue shutter: per-act hues aligned to families.js, D2 red curtain, D3 five contract bands, gradeAt() palette handover, exported TIMING; spike-act-divider.html all green on all five acts (see learnings/act-divider.md)
- [~] Integration: engine owner wires treatments into scenes (explode+citadel wired into the citadel scene; flat-art as non-metal family default still open; divider WIRED 2026-09-07: D1/D2/D3/D5 as overlay scenes with short 120vh windows, dipFloor 1 replaces the dip, gradeAt feeds the blend; D4 deliberately absent until act-4 scenes exist, else it lands back to back with D5)

## Assets

- [x] Pull `modular_fort_01` from Poly Haven and verify its 22 meshes survive import (done in spikes/assets/; 22 named nodes survive, each carrying 2 mesh primitives)
- [ ] Confirm no `gltf-transform optimize` anywhere in the pipeline, since join silently merges assemblies
- [ ] Generate matcaps procedurally rather than downloading, to sidestep the licence problem
- [ ] `monochrome_studio_02` HDRI as the fallback if the forked RoomEnvironment is not enough
- [ ] Brushed and anodised metal from ambientCG, since Poly Haven has none

## Presentation hardening (see learnings/presentation-hardening.md)

- [x] Fully offline, no network dependency during the talk (Google Fonts stylesheet was the only remote dep and silently degraded all type to system fonts; now self-hosted in public/fonts, offline load proven clean)
- [x] Static fallback export in case WebGL fails on stage (tools/export_fallback.py -> fallback/index.html slideshow, works from file://; drill: Cmd+O, open it, F, arrows)
- [x] Reduce Motion checked (respectReducedMotion false verified end to end with OS preference emulated: identical smoothing trace, no CSS motion queries)
- [x] Sustained frame time on this machine at 1920x1080@2x on the real GPU (tools/frametime.py: mean 8.7 ms, p95 10.3 ms over a full wheel-driven pass; NOTE Playwright renders on SwiftShader unless --use-angle=metal)
- [x] Aspect-ratio sweep 16:10 / 16:9 / 4:3 - all compose and frame correctly
- [x] Violent backward scroll from the bottom - lands at 0, all state finite, no errors
- [x] (engine, 2026-09-06, full fidelity) HANDOFF: WebGL context loss - restore now re-bakes PMREM envs and rebuilds scenes; tools/verify_restore.py asserts before/after frame similarity (~0 diff) is a silent permanent black canvas. Forced loseContext() never recovers because nothing calls preventDefault() on webglcontextlost, so the browser never fires the restore path. Fix in core: canvas.addEventListener('webglcontextlost', e => e.preventDefault()) plus a re-render kick on webglcontextrestored (three rebuilds GL state itself). Verified failing 2026-09-06.
- [ ] HANDOFF to engine owner: citadel first-entry hitch, 42-200 ms across runs at scene entry - renderer.compile() compiles programs but does not upload the 9 fort JPG textures; call renderer.initTexture() on them at load (or during the intro) to move the upload off the playhead.
- [x] Fallback drilled as a presentation: dead 0.2-depth frames cut (32 settled frames), scene-jump keys added, drill rewritten around a pre-opened tab; walked end to end
- [x] Offline guarantee is now a regression test: tools/offline_check.py exits 1 on any remote request, failed request, error, or missing webfont - run after any index.html or asset change
- [x] Printable preflight ritual written: site-v4/PREFLIGHT.md
- [x] Reproduction/polish decision: none of the remaining Oryzo effects (paint sim, TAA, light field) earns its cost with scenes being cut, not added; budget went to durability (see learnings/presentation-hardening.md)
- [x] HANDOFF to engine owner (measured, no longer minor): chain stamps - DONE, opacity 1.0 (transparent dropped) and tube 0.035 applied in scenes/chain.js. Swept in spike-chain-stamp-visibility.html: opacity is the only lever at projector distance (tube width has zero effect sub-pixel), 'one notch up' measures insufficient (49/255 vs token 70), full opacity matches the token which is the right semantic (each stamp IS the token re-minted). The 0.18 in the rehearsal note is the PRINCIPAL's deliberate fade - leave it. See learnings/projector-distance-visibility.md

## Outline reconciliation (done 2026-09-07 for outline v3; re-run whenever the owner edits 01-outline.md)

The screenplay (site-v4/src/data/screenplay.js) is a 1:1 mirror of the outline's
**On-slide** blocks, keyed by the outline's own slide ids. The outline is the
source of truth for titles, bullets, stats, quotes and footnotes; where a slide
has no On-slide entry for something, the screenplay's ported copy stands.

To re-run cheaply after an outline edit:

1. Diff the outline since the last reconcile commit (`git log --oneline -- 01-outline.md`),
   read only the changed **On-slide** blocks, and patch the matching `h` fields
   in screenplay.js. Slide ids now match the outline directly, so it is a
   per-slide lookup, not a remap.
2. If the outline RENUMBERS or adds/removes slides, the id maps must follow:
   screenplay ids, `src/core/scene-families.js`, the built-scene ids
   (`STATIC_MODS` in main.js plus each scene module's own `id:`), ledger-batch
   ids, and the hardcoded ids in tools/verify_glow.py, verify_dips.py,
   verify_restore.py. Grep the old id across src/ and tools/.
3. Divider names/subtitles come from the screenplay entries (`name`, `sub`),
   which main.js feeds to the act plate - so divider copy follows the manifest
   automatically.
4. Verify: `tools/verify.py` (all 44), then the contact sheet, then eyeball.

v3 delta applied this round: title 0.2->0.1, bio 0.3->0.2, lattice 1.1->1.3,
who's-writing 1.2->1.1, incidents 2.1->1.4, act 2 down one (citadel 2.4->2.3,
pattern 2.7->2.6), old cold-open 0.1 and old quote slide 1.3 retired, new 1.2
(Not just code) and 1.7 (The automated world) added, ~30 of 44 slides' copy
updated from the outline.

## Assembly (round 1 done 2026-09-07; merge round 1 done 2026-09-07)

- [x] MERGE R1: v3's 44-entry screenplay ported as data (site-v4/src/data/screenplay.js) - copy, layout variants Ll/Lr/Lc/Lf/Lw, per-slide vh runways, act labels, per-act hue. All 44 slides render with words on them; the 28 without built scenes fall back to their family default treatment. Verified on the contact sheet (44 frames, real GPU) and headless: zero console errors.
- [x] MERGE R1: v3 navigation ported (src/core/nav.js) - left/right slide, up/down act, rest points at settled reveal offsets, spring snap gravity on Lenis, input cancels the pull. Verified headless: arrows step rest points both ways, act jumps land on dividers, gravity settles 3300 -> 3177.
- [x] MERGE R1: copy layer (src/core/copy-layer.js) - --p reveals, counters, six chart fx (ig draw-on, incident morph, code-mode collapse, reconcile loop, step, cold-open minis)
- [x] D4 added to the talk (act-4 slides 4.1/4.2 exist now via screenplay + fracture/web defaults)
- [x] Divider redesign: hue shutter replaced by the index plate (src/core/act-plate.js) - obsidian panel, act colour only as scoring line/rule/ticks/label, numeral + act name + outline subtitle in house type; same overlay/dipFloor/gradeAt contract, treatments/divider.js left untouched per instruction
- [x] Prose default's white blob over quote copy - fixed: the two colour wells moved to the frame edges at 0.16 opacity, then pulled inside the verifier's 3 percent strips; prose fallback slides pass verify.py (2.5, 3.6, 5.4, 5.5, 5.7 green 2026-09-07)
- [ ] MERGE R2 candidates: live feel pass on arrows + gravity vs Lenis wheel; per-scene camera work for the fallback slides
- [ ] Fallback default treatments clip the verifier's frame strips on 15 slide/progress pairs (measured 2026-09-07, full verify.py run; all on ledger/artifact/web/fracture DEFAULTS, not built scenes - 5.1 among them is unchanged from before the v3 renumber, so this class predates it): 1.2@.55, 1.5@.25/.55, 1.7@.55/.85, 1.8@.25, 2.2@.25, 2.5 fixed, 3.1@.85, 3.8@.85, 3.9@.25, 4.1@.55/.85, 4.2@.55, 5.1@.25/.55, 5.7 fixed. Fold into the per-scene camera work item - the default treatments need the same fit-with-lift discipline the built scenes got
- [ ] Wire profile-face.jpg (owner dropped it at repo root, untracked) into slide 0.2 right half per the outline

- [x] Six dev-named scenes renamed to slide ids (lattice->1.1, incidents->2.1, citadel->2.4, spans->3.3, chain->3.10, reconcile->5.2); tools follow
- [x] DOM assembled in talk order (16 scenes: 0.1 0.2 1.1 1.2 2.1 2.4 2.7 3.3 3.5 3.7 3.10 3.11 3.12 5.2 5.3 5.6); hero/type retired behind ?demo=1
- [x] Act dividers D1/D2/D3/D5 integrated (hue shutter, overlay scenes)
- [ ] D4 when act-4 material exists (4.1 outage-or-improvement, 4.2 funnel)
- [ ] Round 2: judge the arc by feel, decide where the 32 missing slides hurt most

## Ledger form diversification (contact-sheet finding, deeper than the glow)

The repetition in the ledger block is in the FORM, not the lighting: one idea (cubes/bars in a grid) repeated. Glow variation landed but is the symptom fix. 3.7 now uses the new 'stack' layout (tower on the founding cube). Remaining:

- [ ] 5.3/lattice is now the most-similar pair on the contact sheet (4.37) - give 5.3 a non-grid form (candidates: ribbon/line, read against a horizon rule, field from above, negative space)
- [ ] Run spikes/contact_sheet.py after every scene batch and read the similarity list - it catches in seconds what the watch-through took forty minutes to find
- [ ] The prose family default (color blobs behind a headline) is a stand-in: treatments/prose.js createProseScene is CLEARED but no scene uses it yet; the 16 prose scenes and the type scene should build on the real treatment

## Dress rehearsal findings (watched start to finish; learnings/dress-rehearsal.md) - engine handoffs, priority order

- [x] Ledger block same-ness - fixed: per-scene glow keyed to data accent and act (tint/seat/size/level via lightProps levers); tools/verify_glow.py asserts pairwise chroma/seat distinctness and that no glow outshines the data
- [x] Spans collapse endgame reads as a RENDERING FAILURE - fixed: edge frame rebuilt as thin box meshes with real pixel width that brighten at full collapse, plus a dim indigo backglow silhouette; tools/verify_spans.py asserts outline coverage on ALL FOUR sides (the old few-bright-pixels check passed on a broken outline)
- [~] Citadel is off-palette: TREATMENT BUILT - restageMaterials() in treatments/citadel.js (albedo chroma 0.119->0.010, warmth gone, masonry detail 0.91x preserved, studio env wired; spike-citadel-restage.html green, frames watched). ENGINE: swap the manual envMap traverse in scenes/citadel.js for restageMaterials(citadel.group, { env: fam.env }); see learnings/citadel-restage.md
- [~] Act structure does not read without captions: TREATMENT BUILT (treatments/divider.js, the hue shutter - additive full-bleed act-hue sweep with numeral, never dark, gradeAt() lands the act tint; spike green, frames watched); awaiting engine integration per learnings/act-divider.md sequencing notes
- [x] All scene handovers dip through the same near-black beat - fixed: per-scene dipFloor (incidents 0.45, ledger block 0.35, act-scale swaps keep the full dip); tools/verify_dips.py asserts the languages stay distinct
- [ ] Hero and citadel each hold ~7 percent of total scroll with no development in their second half - candidates for the timing cut
- [x] Outro is placeholder - fixed: outro carries the outline 5.6 closing line in house type, and the caption clears past the last scene (activeScene nulls at zero weight) instead of sticking on 'slide 0.1 / ledger'
- [ ] Regenerate fallback frames after every content change and once more the night before (python3 tools/export_fallback.py against the final build) - stale fallback is worse than none
- [ ] Final hand pass on the stage browser: one full scroll on the presenting laptop, plugged in, caffeinate -dis, Do Not Disturb, Cmd+0 zoom, other GPU apps closed, page loaded and warmed before walking on
- [ ] Rehearse the ten-second fallback drill once

## Content track - outranks the build

- [ ] 11 verification items from the outline checklist
- [ ] 4 claims with no source in the corpus
- [ ] Speaker-supplied: stale-feature story for 4.1, SREcon deck for the funnel, authz war story comfort level, refreshed Zalando figures

## Findings queued from the orchestrator's own passes

- [x] Add the missing third spring tap - CORRECTION: the tap was never missing. TUNINGS.wobble = (1.0, 0.3, 2.0) has been registered on both pointer inputs since round 1, measured then at 46 percent overshoot and ~2 s settle (learnings/motion-spine-tunings.md), and consumed by lattice, incidents, type and chain. What WAS missing versus the reference is a light-like consumer of its lateness: the hero scene now drives a gobo glow plane through the wobble tap (2.6 units of travel on a far layer), and the reconcile scene rides it too. The spike audited the tap as absent; re-audit welcome, but measure against src/core/spring.js TUNINGS first.
- [x] Friction retuned to the measured reference: lambda swing now 9.0 -> 8.3 (~7-8 percent extra coast on a hard flick, matching the reference's ~7). Narrow toward 7.5 only if the live feel pass says hard flicks feel dead.
- [x] Reconcile the two verification loops: the house method is BOTH numeric and pixel assertions per scene, implemented as site-v4/tools/verify.py (headless Playwright) and written up in learnings/house-verification-method.md. It caught frame clipping in both new marquee scenes on its first run.

## Paused 2026-09-07 ~01:30 - verification unavailable

The display went to sleep, which took the Chrome extension, headless Playwright's
renderer and one agent with it. The dev server still answers, which is the trap.
Build work is paused rather than continued unverified; see
`learnings/when-verification-is-unavailable.md` for why that trade is the right way
round on this project.

- [ ] On resume: confirm rendering works with `~/.pyenv/versions/3.12.4/bin/python3 spikes/contact_sheet.py` (dev server up). It refuses to run on a software renderer, so a sheet appearing at all means the path is trustworthy again.
- [ ] Then: citadel first-entry hitch (initTexture on the nine fort textures, measured cold not warm), confirm no gltf-transform optimize in the pipeline, and the queued feel passes on 2.7's rim reveal and the chain's stamp descent.

## Waiting on the owner, not on us

- [ ] The prose palette mix. Three prose scenes are wired as a comparison - DUSK title, NIGHT refrain, DAWN close - and sixteen of forty-four scenes are assigned to that family. NIGHT sits closest to the deck's near-black language; DUSK and DAWN bring warm skies nothing else has. Thirteen scenes are blocked on this and should stay blocked.
- [ ] Where the fifteen minutes come from. The timing audit ranks cuts but says trims alone reach about 53 minutes, so this needs a structural decision. Cuts should happen before the citation patch is applied, or the morning goes on slides that will not survive.

## Feel-pass verdicts from the coordinator, 2026-09-07 ~02:30

Both scenes were read at full size from the contact frames during a window when
rendering was briefly available. Both were built to argue their scene's point
through form, and the question was whether the argument survives being looked at.

- [ ] 2.7 DOES NOT READ AS ABSENCE, and the specific worry was right. The intent is a telemetry field with holes carved out, rimmed red where coverage stops, so the failures exist only as absence. What it actually reads as is a grid of dark cubes with red cubes scattered through it - the red reads as PRESENCE, highlighted cells, which is the opposite of the intended argument. The gaps are ambiguous against the field's tilt, so they read as perspective rather than as deliberate holes, and the whole thing is close enough to "some cells failed to load" to be a problem. The idea is still the best one on the build; the execution inverts it. Suggestions: make the holes large and unmistakably rectangular rather than scattered single-cell gaps, and consider whether the rim wants to be a thin edge around a void rather than a filled red cube, since a filled cube can only ever read as a thing that is there.
- [ ] Chain reads as a line graph with a stray underline, not yet as custody. The good part works: the wake genuinely thickens behind the token and thins ahead, so chain-behind-is-record reads. What does not is the relationship between the path and the trail row - the green row below sits visually disconnected, so it reads as an unrelated axis rather than as the ledger the stamps descend into. Also very sparse: a lot of empty frame for one idea. Worth trying the trail row much closer to the path, or literally beneath each node, so the descent is short enough to be seen as a descent.
