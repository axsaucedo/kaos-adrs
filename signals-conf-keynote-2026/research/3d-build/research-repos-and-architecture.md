# Research: open-source repos worth lifting from for a 44-scene scroll-driven three.js keynote

Vanilla three.js + Vite, localhost presentation, no CSP/size limits. Visual reference oryzo.ai.
All version, licence and last-push data verified against the GitHub and npm APIs on 2026-09-06.

---

## Index

**A. The recommended stack (install these)**
1. [three.js r185](#1-threejs) — MIT
2. [Lenis](#2-lenis) — MIT
3. [GSAP 3.15 + ScrollTrigger](#3-gsap--scrolltrigger) — free, including commercial
4. [pmndrs/postprocessing](#4-pmndrspostprocessing) — Zlib
5. [N8AO](#5-n8ao) — CC0
6. [three-custom-shader-material](#6-three-custom-shader-material) — MIT

**B. Copy the source, don't add the dependency**
7. [`@pmndrs/vanilla` MeshTransmissionMaterial + Grid](#7-pmndrsvanilla-drei-vanilla) — MIT
8. [three.js `RoomEnvironment`](#8-roomenvironment--procedural-studio-lighting) — MIT — *highest-leverage single item*
9. [brunosimon/folio-2025 and folio-2019](#9-brunosimonfolio-2025--folio-2019) — MIT — the 44-scene architecture spine
10. [bobbyroe exploded-view + camera-path repos](#10-bobbyroe-exploded-view--camera-path) — MIT — the exploded-view mechanism
11. [bernhard-42/three-cad-viewer](#11-three-cad-viewer) — MIT — production exploded assemblies
12. [Codrops demos](#12-codrops-worth-taking) — MIT (code only)

**C. Reference material**
- [What oryzo.ai actually is](#what-oryzoai-actually-is)
- [Architecture recommendation for 44 scenes](#architecture-recommendation-for-44-scenes)
- [Exploded view: there is no library, here is the recipe](#exploded-view-there-is-no-library)

**D. [Licence red flags — do not use](#licence-red-flags)**
- LYGIA (noncommercial), nidorx/matcaps (unlicensed), most of brunosimon's account (no licence), Three.js Journey lesson repos (not the students' to license)

**E. [Evaluated and rejected](#evaluated-and-rejected)**

---

# A. The recommended stack

## 1. three.js
`three@0.185.1` · https://github.com/mrdoob/three.js · **MIT** · pushed 2026-09-06 · maintained

Pin it. `postprocessing`'s peer range is `>= 0.168.0 < 0.186.0`, and `three-custom-shader-material` string-patches three's internal `ShaderChunk`s — a three bump mid-build is the single most likely thing to break the site.

**Take:** `MathUtils.damp(current, target, lambda, dt)` — frame-rate-independent exponential smoothing. Naive `lerp(a, b, 0.1)` behaves differently at 60Hz vs 120Hz, and you are driving an unknown external display on stage. This is not academic.

## 2. Lenis
`lenis@1.3.26` · https://github.com/darkroomengineering/lenis · **MIT** · published 2026-08-05 · 15.7k★, 22 open issues, zero runtime deps · actively maintained

Not a virtual scroller — it wraps and animates the browser's *native* scroll, so `position: sticky`, anchor links, native scrollbar and find-in-page keep working. That is the whole reason it displaced Locomotive.

**Take:** the canonical wiring that makes `gsap.ticker` the single rAF for the entire app —

```js
const lenis = new Lenis()
lenis.on('scroll', ScrollTrigger.update)
gsap.ticker.add((time) => lenis.raf(time * 1000))
gsap.ticker.lagSmoothing(0)
```

Your `renderer.render()` goes on the same ticker. Scroll → ScrollTrigger → WebGL resolve in one ordered frame. `lagSmoothing(0)` is not optional: without it GSAP fabricates time on dropped frames and scroll desyncs from the render.

**Gotchas:**
- Anchor links are **prevented by default** — pass `anchors: true`. For a keynote you want this, so you can jump back to a scene if you lose your place live.
- **Stage risk:** as of the 2026-08-05 release Lenis honours `prefers-reduced-motion` by default, forcing `lerp: 1`. If the presenting Mac has Accessibility → Reduce Motion on (easy to have unknowingly), **your smooth scroll silently dies on stage**. Set `respectReducedMotion: false` on the presentation build.
- Use `lerp` *or* `duration`/`easing`, never both — `duration`/`easing` are ignored when `lerp` is set.
- No CSS `scroll-snap`; needs the separate `lenis/snap` package.

## 3. GSAP + ScrollTrigger
`gsap@3.15.0` · https://github.com/greensock/GSAP · **Standard "no charge" licence** (https://gsap.com/standard-license) · published 2026-04-13 · maintained

**The licence question is settled and the answer is good.** Since GSAP 3.13 / 30 April 2025 (post-Webflow acquisition) the entire toolset is free including for commercial use. Verified three ways: the npm `license` field reads `Standard 'no charge' license: https://gsap.com/standard-license`; the licence page states it explicitly; and the public npm tarball actually contains `ScrollTrigger.js`, `ScrollSmoother.js`, `SplitText.js`, `MorphSVGPlugin.js`, `Flip.js`, `Observer.js`, `Draggable.js`. The old `npm.greensock.com` private registry is deprecated. `npm install gsap` is all of it.

The only two restrictions: you may not build a visual animation builder competing with Webflow, and you may not reverse-engineer it to build a competitor. A keynote site is unambiguously fine.

⚠️ **One practical flag:** this is a bespoke, non-SPDX licence string. If Zalando runs automated licence scanning with an SPDX allowlist, `Standard 'no charge' license: ...` may trip a policy gate. Not a legal problem, a tooling one — but it surfaces late if nobody warns you.

**Take:** `scrub` + `pin` + `onUpdate(self.progress)` as the per-scene contract. One ScrollTrigger per scene emitting a normalised 0→1; three.js reads that number and nothing else. And use **`scrub: 0.6`, not `scrub: true`** — momentum rather than rigid 1:1 is a real craft difference (see Trionn, below).

*Also free now: ScrollSmoother, GSAP's own Lenis-equivalent, natively integrated with ScrollTrigger with no bridging. It uses a transform wrapper so it is worse with `position: sticky`. Lenis is still the better pick, but this is a legitimate way to drop a dependency if you want one fewer moving part.*

## 4. pmndrs/postprocessing
`postprocessing@6.39.4` · https://github.com/pmndrs/postprocessing · **Zlib** · published 2026-07-27 · 2.8k★, 32 open issues · very actively maintained (pushed 2026-09-06)

Use the **6.x** line, not the `7.0.0-beta`.

What it does that three's own `EffectComposer` does not: `EffectPass` compiles an arbitrary list of `Effect`s into a **single fragment shader** with per-effect blend functions. three's composer costs one full-screen pass plus one framebuffer round-trip per effect. Across 44 scenes each wanting bloom + chromatic aberration + vignette + grain, that is one pass versus four. It also uses a full-screen triangle rather than a quad, and gets the `HalfFloatType` + `ToneMappingEffect` colour workflow right by construction rather than leaving you to get it wrong.

**Take:** `EffectPass` merging, plus a per-act `LUT3DEffect` loading a `.cube` file. A colour-grade LUT over matcap/env-lit geometry is the highest look-per-unit-effort move available, and it is how you give 44 scenes distinct acts without rebuilding materials. `SelectiveBloomEffect` is the other one — it makes emissive geometry sing without washing the frame.

## 5. N8AO
`n8ao@2.0.1` · https://github.com/N8python/n8ao · **CC0-1.0** (repo LICENSE; npm metadata says ISC — mismatch, both permissive) · published 2026-08-10 · 492★, 2 open issues · maintained

Ambient occlusion built for **temporal stability** under camera motion — precisely the failure mode of scroll-driven camera moves, and precisely where `postprocessing`'s own `SSAOEffect` is weakest. Ships `N8AOPostPass` for the pmndrs composer (use that, not `N8AOPass`).

**Take:** drop-in crevice darkening that stops procedural geometry reading flat. Pair with SMAA — hardware AA breaks AO.

## 6. three-custom-shader-material
`three-custom-shader-material@6.4.0` · https://github.com/FarazzShaikh/THREE-CustomShaderMaterial · **MIT** · published 2025-10-12 · 1.3k★, 1 open issue

*(Note: the `THREE.CustomShaderMaterial` URL 404s — the repo is `THREE-CustomShaderMaterial`, dash not dot.)*

Low release velocity (~11 months) but it is a small finished library, not abandoned-with-bugs.

**Does it beat `onBeforeCompile`? Decisively, yes.** `onBeforeCompile` hands you a raw string and you hand-write `.replace()` against three's internal chunk names, per material, per three version. CSM gives you declared outputs against any base material: `csm_Position`, `csm_Normal`, `csm_DiffuseColor`, `csm_Roughness`, `csm_Metalness`, `csm_Emissive`, `csm_Transmission`, `csm_FragNormal`, plus `patchMap` as an escape hatch.

**Take:** `csm_DepthAlpha` — it keeps `customDepthMaterial` in sync so **vertex-displaced geometry casts a correct shadow**. That is the thing everyone gets wrong hand-rolling this. Write one noise-displacement vertex shader and keep three's full PBR lighting, shadows, transmission and env reflections.

**Packaging warts:** `peerDependencies` lists `react` and `@react-three/fiber`, but the `three-custom-shader-material/vanilla` subpath has zero React at runtime — install with `--legacy-peer-deps` or an npm `overrides` entry. Bump mapping was removed in 6.4.0 (use `csm_FragNormal`). Some outputs need the base material to already have the corresponding map (`csm_Roughness` needs a `roughnessMap`) — assign a 1×1 white texture to unlock them.

---

# B. Copy the source, don't add the dependency

## 7. `@pmndrs/vanilla` (drei-vanilla)
https://github.com/pmndrs/drei-vanilla · npm **`@pmndrs/vanilla`** (not "drei-vanilla") · **MIT** · v1.25.0 published 2025-09-17, last commit 2026-02-20

**Semi-maintained — treat it as a source of code, not a runtime dependency.** Nine open issues, oldest from 2023 and never triaged, including *"Import Issues Referencing Pass.js and ESM / CJS Mismatch"* (2025-04) — exactly the kind of thing that bites a Vite build. Peer is `three >= 0.137` with no upper bound and nobody has verified it against r185.

Everything in it is framework-free TypeScript: `MeshTransmissionMaterial`, `MeshReflectorMaterial`, `MeshDistortMaterial`, `Grid`, `AccumulativeShadows`, `Caustics`, `Outlines`, `Sparkles`, `pcss`, `shaderMaterial`, `useFBO`.

**Take:** copy `src/materials/MeshTransmissionMaterial.ts` and `src/core/Grid.ts` into the repo under their MIT notice. `MeshTransmissionMaterial` is the exact drei glass — chromatic aberration, noise-based roughness blur, anisotropic blur, and a backside buffer pass so transmissive objects can see *other* transmissive objects. That last property is what separates "drei glass" from stock `transmission: 1`. `Grid` is the infinite anti-aliased shader grid, a keynote staple.

*`pmndrs/drei` itself (MIT, very active) is React-coupled at essentially every entry point. Its non-React logic **is** drei-vanilla. Nothing to take from drei directly.*

## 8. `RoomEnvironment` — procedural studio lighting
https://github.com/mrdoob/three.js/blob/dev/examples/jsm/environments/RoomEnvironment.js · **MIT** (part of three)

**This is the highest-leverage single item in this report.**

`RoomEnvironment` is a procedurally-built `Scene` of emissive boxes — softboxes and strip lights, `MeshStandardMaterial` with `emissiveIntensity` well above 1 — fed through `PMREMGenerator.fromScene()`. It is **exactly the pmndrs Lightformer pattern, in vanilla, with zero dependencies and no HDR file to load.** Derived from Google's `model-viewer` EnvironmentScene. It is the reason the three.js editor's default materials look good.

Also in the same folder and less known: **`ColorEnvironment.js`** — uniform-colour ambient IBL, the cheapest way to give each act a different ambient tint.

**Take:** fork the file, replace its box layout with your own rig per act — key light plane, rim strip, low bounce card — then `scene.environment = pmremGenerator.fromScene(ourRig).texture`. This gives the "expensive product-shot metal" look for free and is what will most cheaply make 44 scenes read as one coherent piece.

**Cost note:** `fromScene()` is a few ms. Bake one PMREM per *act* at load, never per scroll frame.

Companion reading: [Live envmaps and getting realistic studio lighting almost for free](https://discourse.threejs.org/t/live-envmaps-and-getting-realistic-studio-lighting-almost-for-free/35627) (three.js forum) explains *why* — emissive RGB has to be pushed well past 1.0 to act as an HDR emitter. Concept and intensity numbers only; the linked sandbox has no stated licence. Also `examples/webgl_lights_rectarealight.html` for the `RectAreaLightUniformsLib` init everyone forgets.

## 9. brunosimon/folio-2025 + folio-2019
- https://github.com/brunosimon/folio-2025 · **MIT** · 1,812★ · pushed 2026-04-07
- https://github.com/brunosimon/folio-2019 · **MIT** · 4,738★ · pushed 2024-05-25

**These are the two Bruno Simon repos that are actually MIT.** Most of his account is not — see red flags.

**Take from folio-2025:** the `Experience` singleton architecture — Renderer / Camera / Resources / Time / Sizes as sibling modules with an event-driven tick. This is the cleanest known way to hold many scenes without the entry file turning into a swamp, and it is his newest MIT code.

**Take from folio-2019:** the `src/javascript/World/Sections/` pattern — `IntroSection.js`, `ProjectsSection.js`, `CrossroadsSection.js`, `DistinctionA…D`, `PlaygroundSection.js`, each owning its own sub-scene-graph, resources and lifecycle. This is a real, shipped answer to "how do I hold N sections without one 4,000-line file." Also the canonical proof that **matcaps + flat-shaded procedural geometry read as more premium than PBR when the art direction is committed**, and cost nothing per frame.

## 10. bobbyroe — exploded view + camera path
All **MIT**, all small, self-contained, unmaintained-but-finished. This account is unusually well-licensed for this corner of the ecosystem.

- https://github.com/bobbyroe/interactive-exploding-model — MIT, pushed 2024-08-18
- https://github.com/bobbyroe/explode-transition — MIT, pushed 2024-05-29
- https://github.com/bobbyroe/flythru-wireframe-wormhole — MIT, 53★, pushed 2024-08-21
- https://github.com/bobbyroe/realistic-rendering-with-env-maps — MIT
- https://github.com/bobbyroe/getting-started-threejs — MIT, vanilla Vite template

**Take:** from `interactive-exploding-model`, the offset-along-normal explode driven by **a single 0→1 scalar** — bind that scalar to scroll progress and the machine-assembly act is done. From `flythru-wireframe-wormhole`, camera-following along a `CatmullRomCurve3`, which is the mechanism for scroll-driving a camera through a long sequence.

## 11. three-cad-viewer
https://github.com/bernhard-42/three-cad-viewer · **MIT** · 388★ · pushed 2026-08-27 · actively maintained, 1,635 commits

The only *production-grade, maintained* exploded-view implementation I found. Ships a real explode toggle (`x` key) wired through `src/core/viewer.ts` / `viewer-state.ts` / `ui/toolbar.ts`.

Crucially, **it is not CAD-format-coupled** — it consumes low-level tessellated three.js objects (vertices, triangles, normals, edges), so hand-built procedural geometry feeds it directly.

**Take:** read its explode state handling for how a real assembly tree manages per-part offsets and nesting. Don't adopt the viewer — take the model.

## 12. Codrops — worth taking

**Licence position, verified.** [tympanus.net/codrops/licensing](https://tympanus.net/codrops/licensing/): *"Our downloadable demos are licensed under the MIT license, if not specifically mentioned otherwise."* Confirmed against real repos — plain unmodified MIT `LICENSE` files, no asset carve-out in the licence text.

**But the carve-out is real and de facto, not de jure.** It lives in the README `## Credits` block (e.g. 3DCarousel credits "Images generated with Midjourney"; others credit commercial fonts). Codrops does not own those fonts/images and therefore cannot sublicense them — the MIT text is simply ineffective as to those files. Practical rule:
- **Code (JS/GLSL/CSS/HTML): MIT, safe to lift with attribution.**
- **Anything under `img/`, `fonts/`, `assets/`, plus GLB/HDR: assume unlicensed. Swap for our own.**
- Codrops' separate "design freebies" no-redistribution terms apply to graphic freebies, **not** demos. Don't conflate them.
- ⚠️ **Third-party author repos hosted outside `github.com/codrops`** — which is most 2025-26 tutorials — carry whatever licence the author chose, and several have **none**. Check per demo.

**MIT and worth taking:**

**Trionn architecture writeup** — [article](https://tympanus.net/codrops/2026/07/15/the-architecture-behind-trionn-coordinating-gsap-three-js-lenis-and-web-audio/) (July 2026). Almost exactly your brief. They **deliberately rejected React Three Fiber** for "direct control over the shared render loop, resource management" — your vanilla choice matches award-winning practice rather than compromising from it. Concrete details worth copying: GSAP ticker as central heartbeat; one normalised 0–1 per section driving everything, "avoiding multiple timelines competing"; `scrub: 0.6` on pinned sections; `renderer.compile(scene, cam)` to pre-warm shaders before a scene becomes visible. **That last one matters enormously at 44 scenes** — uncompiled shaders cause a visible hitch on scene entry. Pre-compile ahead of the playhead.

**achrefelouafi/GeometryPainterThreeJS** — [article](https://tympanus.net/codrops/2026/08/11/exploring-procedural-geometry-with-three-js-and-webgpu/) · https://github.com/achrefelouafi/GeometryPainterThreeJS · **MIT** · 73★ · pushed 2026-08-08. GPU-instanced procedural geometry with shader-side culling and BVH picking. **Take:** the distance-driven growth pattern — animate thousands of instances from one uniform plus a per-instance distance attribute, no CPU bookkeeping. Directly applicable to procedurally assembling machine parts on scroll.

**WallabyMonochrome/WebGPU-clair-obscur-gommage-codrops** — [article](https://tympanus.net/codrops/2026/01/28/webgpu-gommage-effect-dissolving-msdf-text-into-dust-and-petals-with-three-js-tsl/) · https://github.com/WallabyMonochrome/WebGPU-clair-obscur-gommage-codrops · **MIT** · pushed 2026-01-28. **Take:** selective bloom via **MRT** — per-material output masks decide what glows, rather than bloom-everything-and-threshold. That selectivity is a large part of the "expensive" look. *(Its dependency `leochocolat/three-msdf-text-utils` has **no licence** — consume from npm if you must, don't vendor the source.)*

**Codrops org repos are consistently MIT** and recently maintained: `RotatingOnScrollAnimations` (2026-06), `CodropsTemplate` (2026-05), `ScrollTextMotion`, `3DCarousel`, `Staggered3DGridAnimations`, `OneElementScroll`.

---

# C. Reference material

## What oryzo.ai actually is

I pulled and inspected the live bundle (`https://oryzo.ai/_astro/hoisted.CRsATKbF.js`, 1.1 MB). It self-reports:

```
REVISION = "178 - modified by Lusion"
```

**oryzo.ai is a bespoke Lusion build on a forked three r178. It is not a stack you can adopt.** Concretely, the bundle contains:

- **No Lenis. No ScrollTrigger. No pmndrs/postprocessing. No drei. No R3F.** Zero occurrences of any of them.
- A hand-written `fboHelper`-based composer (227 refs) with its own `Postprocessing` singleton, float-texture/MSAA branching, and a `createHaltonSequence` + `applyJitter` **TAA** implementation with per-object previous-model-matrix uniforms.
- Effects in-bundle: bloom, FXAA, SMAA, vignette, **LUT (268 refs — very heavy colour grading)**, AgX and ACESFilmic tone mapping, motion blur.
- 63 `RawShaderMaterial`, 99 `ShaderMaterial`, ~193 "noise" refs — consistent with the procedural-geometry-plus-custom-shaders read.
- A custom `MathUtils` (`mix`, `cMix`, `unMix`, `cUnMix`, `saturate`, `fit`, `clamp`), 41 `lerp`, 17 `damp`, 19 `Tween` refs, 25 `wheel` handlers, and a `Stage`/`Component` scene-graph abstraction — i.e. their own wheel-driven smooth scroll.
- **No `PMREMGenerator`** — they light without IBL baking.
- GSAP is present, but essentially only as **SplitText** for typography.

**The practical read:** you cannot copy oryzo's stack because it is not a stack, it is a studio engine representing years of accumulated tooling. But its *shape* is instructive and two things are reachable: (a) the LUT-heaviness is where the premium colour comes from — `postprocessing`'s `LUT3DEffect` gets you that cheaply; (b) TAA with per-frame Halton jitter is what makes their motion read filmic rather than crunchy, and there is no good vanilla library for it. The pragmatic substitute is SMAA + N8AO's temporal stability.

## Architecture recommendation for 44 scenes

Architecture matters more than any effect here, so this is the actual recommendation:

1. **`gsap.ticker` is your only rAF.** Lenis on it, three.js render on it, `lagSmoothing(0)`.
2. **One ScrollTrigger per scene**, each exposing 0→1. **Never one 44-step master timeline** — you cannot debug scene 31 in that design, and any timing edit shifts everything downstream.
3. **A tiny scene registry:** `{ id, enter(), update(progress), leave(), dispose() }`. ScrollTrigger's `onEnter`/`onLeave` drive resource lifecycle; only scenes near the playhead hold GPU resources. Structure the modules folio-2019-style (one file per scene) inside a folio-2025-style `Experience` singleton.
4. **`scrub: 0.6`** on pinned scenes, per Trionn — noticeably more premium than `scrub: true`.
5. **`renderer.compile()` one or two scenes ahead of the playhead** to avoid shader-compile hitches on entry. At 44 scenes this is the difference between smooth and stuttery.
6. **One PMREM bake per act**, not per scene and never per frame.
7. Push DOM-only chrome (progress indicator, section counters, text reveals) to native `animation-timeline: view()` — Chrome 115+, and you control the browser — to free main-thread budget for WebGL.
8. `anchors: true` on Lenis so you can jump to a scene live.

**Rejected for the backbone:** native CSS scroll-driven timelines drive *CSS* animations off the main thread; reading their progress back into JS to feed a three.js uniform defeats the entire premise. Excellent for DOM chrome, wrong as a WebGL orchestration layer.

**Also rejected:** `nytimes/three-story-controls` (https://github.com/nytimes/three-story-controls, **Apache-2.0**, 272★). Its `CameraRig` + `ScrollControls`/`StoryPointControls`/`PathPointControls`/`ThreeDOFControls` API is genuinely the right *conceptual* model, and the docs are worth 20 minutes. But **last commit 2022-05-12** — four years dead, predating three's colour-management overhaul. Read the API design; do not install it. Same verdict on `theatre-js/theatre` (Apache-2.0, 12.6k★): a beautiful visual sequencer, but `@theatre/core` last published 0.7.2 in **May 2024** and the repo last pushed Aug 2024. Do not stake a live keynote on it.

**Also rejected:** `14islands/r3f-scroll-rig` (MIT, 965★, maintained) — architecturally excellent (single `GlobalCanvas`, DOM proxy elements tracked and mirrored into WebGL) but fundamentally React, nothing extractable for vanilla.

## Exploded view: there is no library

I searched GitHub exhaustively. **There is no maintained, reusable open-source exploded-view library for three.js.** The results are almost entirely low-star, unlicensed, recently-generated single-file demos. Do not build on any of them.

The good news is that the mechanism is genuinely small. Two approaches:

**Radial (the common one)**, as documented in [Adam Naili's writeup](https://blog.anaili.fr/articles/exploded) (no source repo, no licence — technique only): per part, `direction = partCenter.clone().sub(epicenter).normalize()`, magnitude scaled by `part.position.distanceTo(epicenter)`, precomputed once into a `Map`, then animated with GSAP with `scrub` bound to scroll.

**Axis-aligned (what you actually want)** — "internal parts separate along their axes" is not derivable from geometry, it is an authoring decision. So author it as data, not code:

```js
// per scene
parts: [
  { mesh: housing,  offset: new THREE.Vector3(0, 0.8, 0),  delay: 0.00 },
  { mesh: rotor,    offset: new THREE.Vector3(0, 0,  1.2), delay: 0.08 },
  ...
]
// update(t):  mesh.position.copy(rest).addScaledVector(offset, ease(clamp01((t - delay) / span)))
```

That plus a stagger is ~40 lines and gives you full art direction. Take the *structure* from bobbyroe's single-0→1-scalar approach (#10) and the *assembly-tree state management* from three-cad-viewer (#11).

**Leader lines to labels** — again no library worth adopting. The three viable routes, all MIT:
- **`CSS2DRenderer`** (three addons, `examples/css2d_label.html`) — HTML labels positioned in 3D space. Best typography, best for a keynote where the text should be crisp DOM.
- **`troika-three-text`** (https://github.com/protectwise/troika, MIT, `0.52.5` 2026-07-24, active) — SDF text in a worker, real kerning, no font-JSON preprocessing. Use `outlineWidth` for legibility over busy backgrounds. Take this only if labels must live in 3D space; it pulls four transitive deps and a worker.
- **Leader lines themselves:** `Line2`/`LineMaterial` from three addons (world-space width, unlike `LineBasicMaterial` whose `linewidth` is ignored everywhere), or `meshline` (MIT, 3.3.1, 2024). Animate `drawRange` or a dash offset for the line drawing itself.

---

# D. Licence red flags

| Item | Licence | Verdict |
|---|---|---|
| **patriciogonzalezvivo/lygia** | **Prosperity Public License 3.0.0** | ⚠️ **NONCOMMERCIAL — do not vendor.** Free only for noncommercial use, plus a **thirty-day commercial trial per company** (not per person). Educational/research/government are carved out as noncommercial; a company is not. A keynote presented by a commercial employer is commercial use. A paid patron licence exists from the author. Note the Notices clause: the licence text must travel with any copy, **including a copied snippet**. |
| **nidorx/matcaps** (3.3k★) and the `emmelleppi/matcaps` fork | **None — no LICENSE file at all** | ⚠️ **No rights granted.** Under default copyright that means nothing is permitted. Worse, the README states the textures were scraped from ZBrushCentral, Pixologic and BadKing and that the original authors could not be traced. This is an unlicensed aggregation of third-party assets. **Not usable.** |
| **JosephASG/codrops-cinematic-scroll-animations** | **No licence** | ⚠️ All rights reserved. Ironically the closest published match to the brief ([article](https://tympanus.net/codrops/2025/11/19/how-to-build-cinematic-3d-scroll-experiences-with-gsap/), GSAP ScrollTrigger + ScrollSmoother + CustomEase driving camera, lighting and typography). Read the *article* — it's readable without the repo — and reimplement. Also: demo 1 is OGL, demo 2 is R3F, so neither matched our stack anyway. |
| **prinzipiell/tsl** ("Volatile Nexus", [article](https://tympanus.net/codrops/2026/08/31/volatile-nexus-tinkering-with-glass-caustics-cubes-and-sound-in-three-js/)) | **No licence** | ⚠️ All rights reserved. Visually the closest thing found to "premium material work" — procedural caustics, iridescence, floor mirror reflections, mouse-driven displacement ripples on glass, all in TSL. Study the caustics-plus-iridescence-over-transmission layering; write it fresh. |
| **brunosimon/my-room-in-3d** (4.5k★) | **No licence** | ⚠️ All rights reserved. There is an [open issue explicitly requesting a licence](https://github.com/brunosimon/my-room-in-3d/issues/8) never actioned in three years — the omission is hard to read as accidental now. Study the baked-lightmap-as-texture idea, write it fresh. |
| **Most of brunosimon's account** | **No licence** | `three.js-tsl-sandbox` (208★, active), `infinite-world`, `organic-sphere`, `webgl-black-hole`, `three.js-tsl-particles-system`, `threejs-template-complex` — all unlicensed. **Only `folio-2025`, `folio-2019`, `matcap-studio` and `keppler` are MIT.** |
| **Three.js Journey lesson repos** | n/a | ⚠️ **There is no official public lesson repo.** Every `threejs-journey` repo on GitHub is a student's transcription of a paid course. The ones marked MIT are licensing something that is not theirs to license. Off-limits regardless of the badge. |
| **leochocolat/three-msdf-text-utils** | **No licence** (191★, active) | Consume from npm if needed; don't vendor the source. |

**Everything else in this report is MIT, Zlib, CC0, Apache-2.0, or the GSAP free licence. Nothing in the recommended stack blocks commercial or conference use.**

**Assets are where this actually bites.** Since the brief is procedural geometry with no loaded models, the only third-party asset risk is fonts, matcaps and HDRIs. Kill all three:
- **Matcaps:** generate your own with `brunosimon/matcap-studio` (https://github.com/brunosimon/matcap-studio, **MIT**, tiny, 2022) — or better, bake them procedurally at startup by rendering a `RoomEnvironment`-lit sphere into a render target and handing the texture to `MeshMatcapMaterial`. ~30 lines, unlimited tunable palette, zero licence exposure. Fallback: the two matcaps three.js itself ships in `examples/textures/matcaps/` with named provenance in sidecar `.txt` files.
- **HDRIs:** don't use any — `RoomEnvironment` (#8).
- **Fonts:** pick something with an explicit OFL or purchased commercial licence.

Do that and the asset-licence problem disappears entirely, leaving only MIT/Zlib code.

---

# E. Evaluated and rejected

| Item | Why not |
|---|---|
| `motiondivision/motion` (MIT, 33.5k★, v13.2.0 2026-09-02) | Its `scroll()` is 5.1kb and uses native `ScrollTimeline` where available — genuinely the most modern engineering in this space. But no true `scrub` equivalent and no pinning system; at 44 pinned scenes you'd re-implement ScrollTrigger's pin-spacer logic by hand. *(Motion+ is a paid tier but unlocks only extra examples/community — nothing needed is paywalled.)* |
| `scrollama` (MIT, 3.2.0, **2022-06-17**) | Dormant 4+ years. More importantly IntersectionObserver gives discrete enter/exit events, not the continuous sub-frame progress a scrubbed 3D morph needs. Wrong tool. |
| `tempus` (MIT, 1.0.0, 2026-07-29, darkroomengineering) | ~1KB rAF scheduler with explicit execution ordering, per-callback FPS throttling, frame-budget introspection, and a **live profiler overlay** (`tempus/profiler`). `gsap.ticker` already gives you one ordered loop, so don't add it up front — but keep it in your back pocket: if you hit frame-budget trouble across 44 scenes, the profiler tells you *which callback* is eating the frame. *(Note the rename: `@studio-freight/tempus` is the dead package.)* |
| `maath` (MIT, 0.10.8, **2024-07-07**; repo now pmndrs/math, publishing 1.0.0 canaries) | Usable in vanilla — plain ES modules, no React. `maath/easing` damps vectors, quaternions and colours in one call (`damp3`, `dampQ`, `dampC`). But stable npm is two years old and the package is mid-rename. **Vendor the ~40 lines you need**; don't pin a live keynote to a canary. |
| `d3-ease` (BSD-3-Clause), `popmotion` (MIT, 2022, superseded) | Redundant given GSAP's eases / deprecated lineage. |
| `three-mesh-bvh` (MIT, 0.9.14, very active) | Only relevant for fast raycasting against high-poly procedural meshes or CSG. For a mostly non-interactive scroll presentation: skip. |
| `three.quarks` (MIT, 0.17.1) / `three-nebula` | three.quarks is the maintained particle system (three-nebula is effectively dead — don't use it). But for this aesthetic you want GPU-instanced points driven by your own noise shader, not a CPU particle engine with an editor. |
| `hughsk/matcap` (MIT, dead 2017) | GLSL sampling functions, not textures. three has `MeshMatcapMaterial` built in. |

---

## Final recommended set

```
# install
three@0.185.1                        MIT       (PIN — postprocessing peer is < 0.186)
lenis@1.3.26                         MIT
gsap@3.15.0                          GSAP free (ScrollTrigger, SplitText included)
postprocessing@6.39.4                Zlib
n8ao@2.0.1                           CC0
three-custom-shader-material@6.4.0   MIT       (/vanilla subpath, --legacy-peer-deps)

# vendor the source, keep the notice
@pmndrs/vanilla  → MeshTransmissionMaterial.ts, Grid.ts        MIT
three addons     → RoomEnvironment.js, modified per act        MIT
```

**Spine:** folio-2025 `Experience` architecture + folio-2019 per-section modules → one ScrollTrigger per scene emitting 0→1, all on `gsap.ticker` with Lenis → `RoomEnvironment`-derived per-act lighting rig → matcaps for metal, `MeshTransmissionMaterial` for glass → data-driven per-part offset vectors for the exploded assemblies → `postprocessing` with SelectiveBloom + N8AO + per-act LUT.
