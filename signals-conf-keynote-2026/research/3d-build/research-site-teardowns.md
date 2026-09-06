# Site teardowns: what makes premium scroll-driven WebGL feel expensive

Research pass, 2026-09-06. Method: live browser scroll-through plus fetching and grepping the production JS bundles. Everything below is evidenced from shipped code unless explicitly flagged as inference.

## Index

1. [oryzo.ai](#1-oryzoai) — the reference. Gaussian-splat hero, hand-rolled physics scroller, second-order springs, per-scene colour grades.
2. [sleep-well-creatives.com](#2-sleep-well-creativescom) — Webflow DOM + separate Vite/three bundle, Lenis, illustration-as-texture.
3. [explore.ownprimland.com](#3-exploreownprimlandcom) — **premise did not hold**: no WebGL at all. Still one useful number.
4. [shopify.com/editions/spring2026](#4-shopifycomeditionsspring2026) — one persistent "instrument", re-parameterised per beat, driven by Theatre.js.
5. [cartier.com/watchesandwonders](#5-cartiercomwatchesandwonders) — **partially blocked** (Akamai 403 on curl, preloader never resolved). Architecture from credited studio, flagged as such.
6. [What to apply to ours](#what-to-apply-to-ours) — ranked fixes for the aggressive / uniform / same-ey complaint.

---

## 1. oryzo.ai

**Stack.** Astro shell, one 1.1 MB `_astro/hoisted.CRsATKbF.js`. three.js core. **GSAP is NOT bundled** — the only GSAP artefact present is a standalone **SplitText v3.14.2** that registers against `window.gsap`. There is **no ScrollTrigger, no ScrollSmoother, no Lenis**. Every scroll-driven behaviour on this site is hand-written. Also bundled: **Rive WASM** (vector animation, used for `#sustainability-rive-canvas-text`) and a 2D canvas renderer for `#features-curve-canvas`.

### What the hero object is actually made of

Not a mesh. It is **3D Gaussian splatting**, streamed from `/splats/props.sog` and `/splats/table_reflection.sog` (PlayCanvas SOG compressed format), sorted per-frame in a Web Worker (`/_astro/SplatsWorker-DSMxtdkh.js`).

Evidence in the bundle — uniforms `u_splatCount`, `u_sh0Codebook[64]`, `u_shNCodebook`, `u_shNCentroidsTexture`, `u_shNLabelsTexture`, `u_scalesCodebook`, `u_quatsTexture`, `u_positionTexture`, `u_meansMin`/`u_meansMax`; a `Splats` class with `centers`, `indexTexture`, `splatTextureSize`; and a vertex shader that fetches `usampler2D splatTexture` by `gl_VertexID/4` with a `cornerID` quad expansion. The splats are **skinned and animated** — `u_skinPositionTexture`, `u_skinOrientTexture`, `u_boneDataTexture`, `u_animTexture`, `u_animBlendParams`, `u_boneCount`. Animated Gaussian splats is the whole trick.

A **second splat pass** renders a mirrored copy into a render target for the table reflection (`_reflectionSplats.opacity = .5`, `.colorMultiplier = .5`).

The single `InstancedMesh` the earlier pass found is incidental. The 28 `ShaderMaterial` + 14 `RawShaderMaterial` are the splat renderer plus a large post stack: SMAA (`u_areaTexture`, `u_edgesTexture`, `u_searchTexture`), TAA (`u_historyTexture`, `u_historyWeight`), bokeh DOF (`u_cocTexture`, `u_fNumber`, `u_focusDistance`, `u_maxCoC`), bloom with selective/luma weighting, anamorphic halo with RGB shift, gobo projected lights (`u_goboProjectionMatrix`, `u_goboTexture`), blue-noise dithering, a curl-noise field, and a screen-space paint/fluid sim (`u_currPaintTexture`, `u_prevPaintTexture`, `u_dissipations`). Also a precomputed **light field** (`u_lightFieldTexture3D`, `u_lightFieldSlicedTexture`, `u_lightFieldGridCount`, `u_lightFieldVolumeSize`) and spherical harmonics (`u_harmonics0Texture`, `u_harmonicsFreq`). That combination — volumetric lighting lookups over animated splats — is where the "expensive" comes from before any motion is considered.

### How scroll drives it

A bespoke scroll engine class. The whole thing is worth reading:

```js
frictionCoeffFrom = 2.1;  frictionCoeffTo = 1.9;  frictionCoeffWeightDivisor = 5;
wheelEaseCoeff = 12;  minScrollPixel = .1;  dragHistoryMaxTime = .1;
domRanges = new Map();  snapList = [];
```

Integration step:

```js
let c = -math.mix(
          this.frictionCoeffFrom, this.frictionCoeffTo,
          math.clamp(Math.abs(this.velocityPixel / this.viewSizePixel
                              / this.frictionCoeffWeightDivisor), 0, 1)
        ) * this.velocityPixel;
this.velocityPixel += c * dt;
offset = this.velocityPixel * dt;
```

**The friction coefficient is a function of velocity.** At rest the coefficient is 2.1 (fast decay, tight). Once you exceed roughly 5 viewport-heights per second it interpolates down to 1.9 (slower decay, longer glide). Scrolling hard therefore *coasts further per unit of decay* than scrolling gently. That is the entire source of the sense of mass — the page feels heavier the harder you push it. Flick velocity comes from `dragHistory` averaged over the last 100 ms, not from the last event.

`snapList` entries carry **asymmetric padding** (`{pixel, paddingLeft, paddingRight}`), so a section can be sticky on approach and loose on exit, or vice versa.

### Where the weight and inertia come from — the single best find

`SecondOrderDynamics`, a textbook Ryan Juckett / t3ssel8r second-order system, tuned per consumer:

```js
setFZR(f, z, r) {
  const w = 2*Math.PI*f;
  this.k1 = z/(Math.PI*f);        // damping term
  this.k2 = 1/(w*w);              // inertia term
  this.k3 = r*z/w;                // response / anticipation term
}
_updateNumber(dt, target) {
  const targetVel = (target - this.prevTarget)/dt;
  this.value    += this.valueVel*dt;
  this.valueVel += (target + this.k3*targetVel - this.value
                    - this._k1Stable*this.valueVel) * (dt/this._k2Stable);
}
```

- `f` = natural frequency, how fast it responds
- `z` = damping ratio: `<1` overshoots and settles, `1` is critically damped
- `r` = initial response: `r>1` leads the target (eager), `r<0` winds up backwards first (anticipation)

Then the crucial bit — **one pointer, three differently-tuned followers running simultaneously**:

```js
input.addEasedInput("default",    1.35, 0.5,  1.25);
input.addEasedInput("dragScroll", 2,    1,    1);
input.addEasedInput("gobo",       1,    0.3,  2);
new SecondOrderDynamics(0, 1.5, 0.5, 3);   // a scalar one, strong anticipation
```

`default` is moderately quick and underdamped so it overshoots and settles. `dragScroll` is fast and critically damped — no overshoot, because drag has to feel precise. `gobo` (the projected light) is **slow and heavily underdamped, z=0.3**, so the lighting wobbles well behind the cursor and keeps moving after you stop. Different elements subscribe to different taps of the same input. That is "elements moving at different rates" reduced to one primitive.

### Easing

Two flavours, no bezier tweens anywhere:

- `smoothstep(a,b,x)` — 66 uses. Cubic, slow-fast-slow, zero first derivative at both ends.
- `smootherstep(a,b,x)` — Perlin quintic, `x³(x(6x−15)+10)`. Zero *second* derivative at the ends too. Even gentler entry and exit.
- `damp(a,b,λ,dt) = lerp(a, b, 1 − exp(−λ·dt))` — frame-rate-independent exponential follow.
- `fit(x, inMin, inMax, outMin, outMax, easeFn)` — remap with an **optional per-call easing function**. Every remap can carry its own curve.

The camera has the sharpest trick on the site:

```js
let l = 1 - Math.exp(-dt * properties.cameraLookEaseFactor);          // λ = 5
l = math.saturate(Math.max(Math.abs(scrollManager.scrollViewDelta)*10, l));
properties.cameraLookX += (target - properties.cameraLookX) * l;
```

**Scroll velocity tightens the mouse-look damping.** Standing still, the camera drifts lazily toward the pointer at λ=5. Scrolling fast, `|scrollViewDelta|*10` dominates and the camera snaps to target instantly, so the view never swims or lags during a fast scroll. One line, and it removes the single ugliest artefact of damped cameras.

### How many motion rates are in play at once

At minimum seven, all independent:

1. Scroll position, integrated with velocity-dependent friction.
2. Per-element `showRatio` / `hideRatio` windows (49 of each in the bundle) — every animated thing has its own separate in-curve and out-curve.
3. `SecondOrderDynamics` mouse taps at three different (f, z, r) tunings.
4. Camera look damping, λ=5 modulated by scroll speed.
5. Camera Perlin shake, **two rates on the same camera**: `cameraShakePositionSpeed=.15` strength .5, `cameraShakeRotationSpeed=.3` strength .003. Rotation shakes twice as fast as position.
6. `BrownianMotion` per object (below).
7. `WiggleSystem` secondary bone motion (below).

### How the background behaves — drift, never jump

Two systems, both procedural:

`BrownianMotion` — every object can carry one:

```js
_positionFrequency = .25;  _positionAmplitude = .3;   _positionFractalLevel = 3;
_rotationFrequency = .25;  _rotationAmplitude = .003; _rotationScale = (1,1,0);
_times = new Float32Array(6);
rehash() { for (let i=0;i<6;i++) this._times[i] = Math.random() * -1e4; }
_fbm(t, levels) { let s=0, a=.5; for (...) { s += a*noise(t); t*=2; a*=.5; } return s; }
```

Three-octave fBm value noise, **six independent time seeds** (three position axes, three rotation axes), and `rehash()` randomises each instance's phase by up to 10,000 units. No two objects are ever in sync, and no object ever repeats visibly. Rotation amplitude is tiny (0.003 rad) and roll is disabled (`rotationScale.z = 0`) — the drift reads as float, not spin.

`WiggleSystem` — a Verlet bone chain for secondary motion:

```js
_wiggleSystem.stiffness = 2;  _wiggleSystem.damping = 10;
// per joint: mass, stiffnessMultiplier, dampingMultiplier
v.copy(strictWorldPos).sub(worldPos).multiplyScalar(stiffness*stiffnessMultiplier*dt);
prev.copy(worldPos).sub(previousWorldPosition).multiplyScalar(Math.max(1 - damping*dampingMultiplier*dt, 0));
```

Joints lag the rig, each with its own stiffness and damping multiplier, and each joint *also* gets its own `BrownianMotion`. Drift on top of lag on top of the driven motion.

### How sections transition

Two mechanisms.

**Per-element scroll windows.** `ScrollDomRange` takes `[fromDom, toDom]` — a window can span from the top of one element to the bottom of a *different* one — and carries independent `showScreenOffset` and `hideScreenOffset`. Elements are then driven by `math.fit(index, from, to, 0, 1)` with deliberately unequal windows, e.g. the last gallery item's hide window is stretched 2.2× longer than the others:

```js
x.showRatio = math.fit(this.index, i-1, i,               0, 1);
x.hideRatio = math.fit(this.index, i + (last ? 2.2 : 0),
                                   i+1 + (last ? 2.2 : 0), 0, 1);
```

Ratios also chain into each other: `math.fit(waterBear.activeRatio, 0, 1, 1, .15)`.

**Per-scene colour grades that cross-blend.** `PostProfile` holds ~40 grading parameters (bloom amount / radius / threshold / luma / selective / saturation, halo width and RGB shift and three colours, vignette from/to/colour, saturation, contrast, brightness, tint colour and opacity, bokeh f-number / focus distance / focal length, camera motion blur, screen-paint distortion, SMAA threshold). Each scene declares its own:

```js
new PostProfile({bloomAmount:1.4, bloomLumaStrength:.2})                      // hand scene base
new PostProfile({bloomAmount:3,   bloomSelectiveStrength:1})                  // its highlight state
new PostProfile({bloomAmount:2,   bloomLumaStrength:.2, bloomSaturation:1.5,
                 vignetteFrom:.5, vignetteTo:1.3, tintColorHex:"#ef009d", tintOpacity:.015})
new PostProfile({bloomAmount:6,   bloomSelectiveStrength:4, bloomSaturation:2})
new PostProfile({bloomAmount:0,   bokehAmount:1, bokehFocusDistance:.75, bokehFocalLength:.25})
```

and they are **stacked as weighted blends, each on its own ratio, every frame**:

```js
postprocessing.blendProfile(POST_PROFILE, math.fit(t, 0, .1, 0, 1)); // base grade fades in over first 10% of the scene
postprocessing.blendProfile(APPLE_PROFILE, this.highlightRatio);     // second grade on an unrelated ratio
```

Bloom goes 0 → 6 across the site, vignette tightens from (2,3) to (0.5,1.3), one scene is tinted magenta, one drops bloom entirely and switches to shallow DOF. The sections do not just show different content — they are graded like different scenes in a film.

Separately, camera and objects are sampled from **baked keyframe animations at different ratios**: `cameraAnimation.applyTransformByRatio(t)` while `coasterAnimation.applyTransformByRatio(this.animationRatio)` — same frame, two different clocks.

**Each section also changes medium.** The class list is not variations on a theme: `HeroScene`, `HandScene` (skinned hand, frames 71→116), `TableScene`, `TableGripMicroWaterBear` (a microscope view of a tardigrade), `ThermodynamicOverlay` (thermal-imaging shader), `WearableGallery` / `WearableMagazine` (a draggable editorial spread), `StackScene`, `SustainabilityScene` (Rive vector canvas), `FeaturesSectionCurve` (2D canvas), `VideoOverlay`, plus a live text input at `#encryption-field-input`. Renderer, interaction model and grade all change together.

### Single most stealable idea

**One input, N differently-tuned second-order springs.** Feed pointer and scroll into a small `SecondOrderDynamics` registry with per-consumer `(f, z, r)`, and give every layer its own tap. Foreground gets `f≈2, z≈1` (crisp, no overshoot); midground `f≈1.35, z≈0.5` (settles with a small overshoot); background and lighting `f≈1, z≈0.3, r=2` (slow, wobbly, arrives late and keeps moving). It is about 30 lines and it produces genuine differential motion for free, permanently, without hand-authoring a single stagger.

---

## 2. sleep-well-creatives.com

**Stack — and the architecture is the point.** The page is **Webflow** (jQuery, `webflow.js`, Webflow shared CSS) serving all DOM, copy, layout and 34 inline SVG illustrations. The 3D is a **separate Vite app hosted on Netlify**, injected as a module: `https://sleep-well-creatives.netlify.app/assets/index-8YjIcPvu.js` (1.03 MB) plus its own CSS. **Lenis 1.3.14 is loaded straight from unpkg.** `hls.js` handles streaming video, and a Bunny player is skinned in the injected CSS. They also shipped a stray `<script src="http://localhost:5173/main.js">` — a Vite dev-server tag left in production, which confirms the split-repo workflow.

Inside the Netlify bundle: 175 `THREE`, 24 `GLTFLoader`, 9 `DRACOLoader`, 5 `KTX2Loader`, 28 `gsap`, 33 `ScrollTrigger`, 13 `lenis`, 2 `SplitText`, plus `drawSVG`. Only **one** `ShaderMaterial` — unlike oryzo this is a conventional lit PBR pipeline with authored assets, not a shader site.

### How it blends illustrated art with a 3D stage

Real GLBs, named for exactly what you see:

```
IntroScene2.glb   SceneWoman.glb   SceneLamp.glb   AssetsPhoneScene.glb
HandsPhone.glb    CanCoffee2.glb   Pills.glb / Pills2.glb / Pills3.glb
BookRiggedwithTexture.glb   Butterfly.glb   Rope.glb
```

The blend works three ways:

1. **Illustration as texture on simple geometry.** The dune landscape and the woman are flat, hand-drawn artwork (contour hatching, dot-pattern coat) UV-mapped onto low-poly meshes, so 2D art inherits real perspective, parallax and camera moves. `BookRiggedwithTexture` says it plainly.
2. **One shared `<canvas class="webgl">`**, a single sibling of the Webflow content in the DOM. Content scrolls over it; Lenis keeps the two in lockstep.
3. **A paper-grain overlay across the whole viewport.** It is on the entry screen and on the 3D scene alike. It is the unifier — grain over both layers makes the flat illustration and the lit 3D read as one printed medium rather than as art pasted onto a render.

The SVG line art in the DOM is animated with GSAP **drawSVG at many partial ranges** — `"0% 0%"`, `"30% 50%"`, `"85% 85%"`, `"100% 80%"` — so strokes draw in and out from arbitrary points rather than all sweeping 0→100%.

### What scroll drives, observed live

There is a click gate: a cream paper screen with a moon glyph and "Enter Site". This is load-bearing — it lets them start the per-chapter audio (`audio-chapter` elements, `overheat.mp3`, `cant_dream_daylight.mp3` — each chapter has its own ambient track) and guarantees the first motion the visitor sees is a designed reveal, not a mid-load scroll.

After entering, I scrolled roughly 200 wheel ticks. The result is the most instructive thing on the site: **the hero barely advances.** In that distance —

- the headline types in one word per beat: `SLEEP` → `SLEEP WELL` → `SLEEP WELL CREATIVE`, letterspaced serif, one word per scroll increment;
- the star field flies **toward camera continuously and independent of scroll** — individual stars visibly enlarge and migrate radially outward, near stars fast, distant stars barely moving, so it is a real 3D particle cloud with per-star depth, not a parallax plate;
- the horizon aurora band rises and brightens slowly, so the camera *is* dollying, just very gently;
- the illustrated dunes do not move at all;
- the bottom-right scroll affordance morphs its own curve on its own clock;
- a six-dot "Insights" chapter indicator advances at the bottom left.

So the composition is **layered by motion rate, and one of the rates is zero.** Static illustrated foreground, slow rising glow, fast independent star field, scroll-driven typography, self-animating UI chrome.

### Motion rates in play

Five to six concurrently: Lenis-smoothed scroll → scrubbed camera dolly; non-scroll ambient star drift; per-chapter GSAP entrance timelines running on their own durations; drawSVG stroke reveals; CSS/Webflow UI transitions; per-chapter audio.

### Easing

18 distinct GSAP eases in the bundle, weighted toward long soft landings:

```
power3.out ×18   linear ×15   power4.out ×10   expo.out ×10   power1.out ×8
power3.inOut ×7  power2.inOut ×7  sine.out ×6  power3.in ×6  power4.inOut ×4
expo.inOut ×3    elastic.out(0.6, 0.4) ×1
```

The important structural choice is that they run **two motion regimes side by side**:

```js
// scrubbed — locked to scroll, slow, scenographic
scrollTrigger:{trigger:this.DOM.$trigger, start:"top top", end:"bottom -25%", scrub:true}
// triggered — fires once, then runs free on its own duration and ease
scrollTrigger:{trigger:e, start:"top 80%"}   // .from(n.chars,{opacity:0, duration:2, ease:"power1.out", stagger:.02})
```

Scrubbed things are the set and the camera. Triggered things are the type and the line art, which play a 2 s `expo.out` regardless of how fast you scroll past. Mixing the two is a large part of why nothing feels uniformly welded to the wheel. Staggers are everywhere and deliberately varied: `.02` for characters, `.1` for list items, `.2` for circles.

### How sections transition

Named scene DOM anchors with explicit pin spacers: `scene-tunnel` / `scene-tunnel__hold`, `scene-path-follow` / `scene-path-follow__hold`, `scene-woman`, `scene-lamp`, `scene-phone` / `scene-phone-before`, `scene-cans`, `scene-follow`, `section-reboot`. So: pin, scrub the scene through its beat, release, hand off to the next GLB. Chapter audio crossfades alongside.

### Single most stealable idea

**Spend the opening scroll on almost nothing, and put the life in a layer scroll does not control.** The first several viewport-heights buy one word of headline and a barely-perceptible dolly — but the star field is always moving, so it never reads as frozen. Restraint plus an always-on ambient layer is what makes it feel patient and expensive instead of slow. The corollary is the paper-grain overlay: one texture across both 2D and 3D, and the seam between media disappears.

---

## 3. explore.ownprimland.com

**The premise did not hold, and this is worth knowing.** Nuxt 3 SSR, one bundle `/_nuxt/CqkGMVXE.js` (694,858 bytes) plus 53 KB CSS. Grepping it returns **zero** hits for `THREE`, `PerspectiveCamera`, `GLTFLoader`, `DRACOLoader`, `KTX2Loader`, `CatmullRomCurve3`, `ShaderMaterial`, `InstancedMesh`, `FogExp2`, `displacementMap`, `terrain`, `heightmap`, or any `u_` uniform. No `<canvas>` and no `<video>` in the served HTML. The one mp4 in the bundle is a 200-byte silent clip used to feature-detect autoplay. All imagery is responsive DatoCMS JPEGs.

There is no camera flythrough and no terrain. It is DOM/CSS scrollytelling: GSAP + ScrollTrigger fading and translating sections over Lenis-smoothed scroll, with `power3` / `power4` / `expo` eases.

The one genuinely useful artefact is the Lenis tuning, which is a good baseline:

```js
new Lenis({ lerp: .15, wheelMultiplier: 1.25, autoResize: false })
// internal: value = damp(value, target, lerp*60, dt); touchInertiaExponent = 1.7
```

Given it is not down or blocked — just not what it was believed to be — I have reported it honestly rather than substituting. If you want a real camera-flythrough reference to replace it, that is a separate, short pass worth commissioning.

---

## 4. shopify.com/editions/spring2026

Live, HTTP 200, current release.

**Stack.** Not GSAP. **Theatre.js** drives the animation (`heroRingTheatreControls-*.js`, using `types.compound`, `useTheatreObject`, `subscribeWithInitial`) over a **React Three Fiber** scene, with **Lenis** (`lenisManager-BuYlhEBR.js`) and native CSS `scroll-snap-strictness: proximity`. 86 code-split chunks (Vite/rolldown), main entry ~200 KB, CSS ~170 KB. Chunk names are self-describing: `HeroRingObject`, `cameraAnimations`, `FluidField`, `colorAndNoise`.

**What scroll drives.** A Theatre.js timeline that moves a camera along a rig (`sectionSceneCameraRig`, `sectionSceneCameraRestMatrix`), morphs an **SDF torus** ("hero-ring-sdf", the primitive is a switchable parameter) that a particle field flows around, and drives GLSL colour/noise uniforms per section. One continuous 3D scene the page-scroll steers.

**Beats observed.** (1) Opening hero: "Everywhere" in cursive, mirrored upside-down beneath itself, both dissolving into a dense green/violet/pink point cloud with a motion-blurred fabric form. (2) A glass-morph pill nav (Agentic / Marketing / Finance) slides in and lets the same particle scene reconfigure per theme rather than cutting to a new page. (3) Per-category chunks swap the SDF shape and camera framing while the particle substrate stays constant.

**Easing — exact values.**

```css
cubic-bezier(.19, 1, .22, 1)    /* ×8  — ease-out-expo family, Shopify's signature settle */
cubic-bezier(.23, 1, .32, 1)    /* ×6 */
cubic-bezier(.16, 1, .3, 1) / (.215,.61,.355,1) / (.32,.72,0,1)   /* Tailwind UI set */
```

But the camera does **not** use a bezier. `cameraAnimations-dhQqw_sV.js` runs a hand-rolled exponential-decay correction on the scroll-driven position:

```js
s * (d + f * (1 - Math.exp(-(u - d) / f)))     // damping ratio F = .8
```

Asymptotic deceleration, so the camera settles physically instead of landing on a keyframe.

**Motion rates.** Four minimum: Theatre.js keyframed dolly; the independent exponential scroll-drift correction on top of it; per-particle simplex/Perlin jitter (`cnoise` in `colorAndNoise-*.js`); DOM/CSS transitions for nav and type on Tailwind's easing set.

**Background between beats.** Never resets. One continuous canvas whose SDF shape, particle HSL (`applyHsl`) and camera framing are re-keyed per section. Transitions are pinned continuous morphs, never cuts, with the DOM overlay crossfading independently of the WebGL timeline.

**Single most stealable idea.** Keep **one persistent WebGL instrument** alive for the entire scroll and re-parameterise it per section — shape, colour, camera — instead of authoring bespoke hero art per beat. Variety for the price of tuning a handful of uniforms. Note this is the *opposite* strategy to sleep-well's per-scene GLBs, and both work; see the closing note.

---

## 5. cartier.com/watchesandwonders

**Partially blocked — read with that caveat.** `curl` is refused outright by Akamai (HTTP 403, "Access Denied"). In the browser, after dismissing a shipping-country modal (a locale prompt, not a consent banner — nothing to decline), the page reaches a taupe preloader and never resolved to the 3D scene in repeated attempts. The preloader itself is worth noting: a morphing SVG outline cycling through gem-cut silhouettes (droplet, octagon, leaf-cut) with a counter inside that moves non-monotonically (40 → 35 → 09 → 39 → 56), so it is a decorative motif rather than a percentage.

**Architecture, from the credited studio (Immersive Garden) and the Awwwards listing — inference, not measured.** Six **self-contained 3D "alcoves"**, one per timepiece, entered and exited on scroll like rooms in an exhibition; the site's own term for the mechanic is "Universes". three.js + GLSL, assets authored in Blender, GSAP for animation, Lenis for scroll, Web Audio API for a continuous score threaded across the rooms. Awwwards scored Animations/Transitions **9.00/10**, the highest sub-score on the listing, so the room-to-room mechanic is the recognised standout.

**Not verifiable:** motion rates, damping constants, easing values, in-room environment behaviour, and the actual transition treatment between rooms. That last one is the question you most wanted answered and I could not answer it from evidence.

**Single most stealable idea (conceptual).** Treat scroll as a **portal between discrete universes** rather than a progress bar — each beat gets its own environment, lighting and material story, entered and exited as a unit, with a **persistent audio score threading continuity across the cuts**. The audio is what lets you get away with hard discontinuity in the visuals.

If a first-hand teardown of the transition mechanics matters, it needs a clean dedicated browser session and patience through the preloader.

---

## What to apply to ours

Ranked by impact on the specific complaint: aggressive, uniform, everything at one speed, backgrounds that jump, every scene treated the same.

### 1. Replace every lerp and tween with a per-element second-order spring registry

This is the highest-leverage change by a wide margin and it fixes three complaints at once. Port `SecondOrderDynamics` (about 30 lines, given in full in section 1) and give every driven value a `(f, z, r)` triple instead of a shared easing curve.

Suggested starting tunings, straight from oryzo's own:

| layer | f | z | r | reads as |
|---|---|---|---|---|
| cursor-precise UI, drag | 2.0 | 1.0 | 1.0 | crisp, no overshoot |
| foreground subject | 1.5 | 0.6 | 1.25 | responsive, small settle |
| midground | 1.35 | 0.5 | 1.25 | visible overshoot, arrives late |
| background / lighting | 1.0 | 0.3 | 2.0 | slow, wobbly, keeps moving after you stop |

Differential motion becomes structural rather than hand-authored. Nothing can move at the same speed as anything else, because nothing shares a spring.

### 2. Make scroll velocity modulate the damping, not just the position

One line, and it is the difference between a camera that swims and one that feels intentional:

```js
let l = 1 - Math.exp(-dt * LOOK_LAMBDA);              // λ ≈ 5
l = clamp01(Math.max(Math.abs(scrollDelta) * 10, l)); // fast scroll ⇒ tight tracking
value += (target - value) * l;
```

Then apply the same idea to the scroller itself: velocity-dependent friction (2.1 at rest → 1.9 at speed) so a hard flick coasts further than a gentle one. That is where "weight" lives. Together these give you the slow-fast-slow feel at the level of *input response*, not just at the level of keyframes.

### 3. Give every element its own scroll window, with unequal in and out lengths

Kill the single shared `progress`. Adopt the `showRatio` / `hideRatio` pattern: each element gets `fit(scroll, from, to, 0, 1)` against its own anchors, with independent lead-in and lead-out offsets, and windows of deliberately different lengths. Copy the trick of stretching one element's exit window 2.2× longer than its neighbours so it lingers while the rest have already gone. Elements arriving and leaving out of phase is most of what "same-ey" actually means.

Use `smootherstep` (quintic) for the slowest, largest elements and `smoothstep` (cubic) for the rest. Both are true slow-fast-slow; the quintic has zero second derivative at the ends so big background moves have no perceptible start or stop.

### 4. Give each scene its own colour grade, and cross-blend them

Build a `PostProfile` object — bloom amount / threshold / saturation, vignette from/to/colour, tint colour and opacity, contrast, saturation, DOF f-number and focus distance — and let each scene declare its own. Then blend as a weighted stack every frame, each profile on its own independent ratio:

```js
post.blendProfile(sceneBaseGrade, fit(t, 0, .1, 0, 1));
post.blendProfile(highlightGrade, someOtherRatio);
```

Oryzo runs bloom from 0 to 6 across the site, tightens vignette from (2,3) to (0.5,1.3), tints one scene magenta at 1.5% opacity, and drops bloom entirely on one scene in favour of shallow DOF. This alone will do more against "same-ey" than any change to the motion, because it makes the sections look like different scenes in a film rather than one set with different props.

### 5. Add always-on procedural drift so backgrounds never jump and never freeze

Port `BrownianMotion`: three-octave fBm, separate time seeds per axis, `rehash()` on construction so every instance is phase-randomised by up to 10,000 units. Frequency ~0.25, position amplitude ~0.3, rotation amplitude ~0.003, roll disabled. Attach one to every background object, every light, and the camera.

Layer camera Perlin shake with **two different speeds on the same camera** — position 0.15 at strength 0.5, rotation 0.3 at strength 0.003. And make sure this layer is *independent of scroll*, like sleep-well's star field: when the user stops scrolling, the scene must still be alive.

### 6. Run two motion regimes side by side: scrubbed and triggered

Not everything should be welded to the wheel. Scrub the set, the camera and the big background moves. Fire type, line art and UI as **triggered timelines that run free** on their own duration and ease (~2 s `expo.out` / `power3.out`) once their trigger passes, regardless of scroll speed. Sleep-well does exactly this and it is a large part of why the site does not feel like a scrubber. Vary staggers by content type: ~0.02 s for characters, ~0.1 s for list items, ~0.2 s for large shapes.

### 7. Make the background genuinely interactive, not just animated

Fan the pointer out into three differently-tuned taps (item 1) and wire the *slowest, wobbliest* one to the background and the lighting. A gobo/projected light at `f=1, z=0.3, r=2` that lags the cursor and keeps swinging after you stop is far more convincing as "interactive" than a fast, faithful parallax — because it has apparent mass. Add a mouse-driven curl-noise or screen-space paint field if budget allows; oryzo has one and it is the thing that makes the background feel like a substance.

### 8. Spend the opening scroll on almost nothing

Sleep-well buys one word of headline and a barely-perceptible dolly with the first several viewport-heights. Consider a click gate ("Enter") so the first motion is a designed reveal, audio can start, and nothing important happens mid-load. Then hold. The restraint is what reads as expensive; the ambient drift layer from item 5 is what stops the hold reading as broken.

### 9. Change the medium per section, not just the content

Oryzo's sections are not variations — one is a microscope view, one a thermal-imaging shader, one a draggable editorial magazine spread, one a Rive vector canvas, one a 2D curve canvas, one a live text input. Even two or three genuinely different modes across a keynote will do more for perceived variety than a dozen well-executed variations of the same treatment.

### 10. Unify the layers with one grain

A single film-grain / paper texture over the whole viewport, across both DOM and canvas. Cheap, and it is what makes sleep-well's flat illustration and lit 3D read as one medium instead of art pasted over a render. Blue-noise dithering in the post chain (oryzo has it) does the same job for gradient banding.

### A note on the two opposing strategies

Shopify keeps **one persistent instrument** and re-parameterises it; sleep-well and Cartier build **discrete self-contained scenes** and cut between them. Both produce premium results, and they fail differently: one instrument risks same-ey, discrete scenes risk incoherence. For a keynote, the hybrid is probably right — a persistent substrate (particles, grain, ambient audio) that never resets, carrying discrete foreground scenes with genuinely different grades and media on top. That combination directly targets the complaint from both sides.
