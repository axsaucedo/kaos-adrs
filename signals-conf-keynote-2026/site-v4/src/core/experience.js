// The Experience singleton: one renderer, one canvas, one gsap ticker, one
// Lenis scroller, one post stack. Scenes are modules with build / update /
// dispose and never touch the renderer or the scroll position directly.

import * as THREE from 'three';
import { clearEnvironmentCache } from './environment.js';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { SpringInput, TUNINGS } from './spring.js';
import { clamp01 } from './motion.js';
import { createPost, NEUTRAL_GRADE } from './post.js';

gsap.registerPlugin(ScrollTrigger);

let instance = null;

export class Experience {
  static get() {
    if (!instance) instance = new Experience();
    return instance;
  }

  constructor() {
    if (instance) throw new Error('Experience is a singleton; use Experience.get()');

    // Renderer
    this.canvas = document.querySelector('#gl');
    this.renderer = new THREE.WebGLRenderer({
      canvas: this.canvas,
      antialias: false, // postprocessing owns the buffers; SMAA later if needed
      powerPreference: 'high-performance',
      stencil: false,
      depth: true,
    });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.0;
    this.renderer.setClearColor(0x131414, 1);

    // Context-loss survival: without preventDefault() on webglcontextlost the
    // browser never fires webglcontextrestored, so a GPU reset mid-talk is a
    // permanent, silent black canvas. With it, three.js rebuilds GL state on
    // restore; we kick one render and log so the failure is at least visible.
    this.canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
      console.warn('[xp] webgl context lost - awaiting restore');
    });
    this.canvas.addEventListener('webglcontextrestored', () => {
      // three re-uploads geometries and image-backed textures itself, but
      // PMREM bakes and render-target contents are GPU-only: without a
      // re-bake every MeshStandardMaterial comes back a black silhouette.
      // Scenes are deterministic builds, so the honest restore is a rebuild.
      console.warn('[xp] webgl context restored - rebuilding scenes');
      clearEnvironmentCache();
      for (const s of this.scenes) {
        try { s.mod.dispose(); } catch { /* dead-context disposal noise */ }
        s.root.clear();
        s.mod.build(s.ctx);
      }
      this.post.composer.setSize(innerWidth, innerHeight);
      this.tick(performance.now() / 1000, 16.7);
    });

    // One shared world; each scene owns a root group inside it.
    this.world = new THREE.Scene();
    // Palette background as scene.background, NOT clear color: the clear
    // color path into the composer buffer skips color-space conversion and
    // double-encodes into mid grey. scene.background converts correctly.
    // Compensated so that after ACES tone mapping and the neutral grade the
    // rendered pixel equals palette #131414 = rgb(19,20,20). Fitted
    // empirically by readPixels; raw #131414 renders (3,3,4) under ACES.
    this.world.background = new THREE.Color(0.02188, 0.02099, 0.0191);
    this.camera = new THREE.PerspectiveCamera(38, 1, 0.1, 200);
    this.camera.position.set(0, 0, 10);
    this.world.add(this.camera);

    this.post = createPost(this.renderer, this.world, this.camera);

    // Scroller: Lenis. respectReducedMotion false on the presentation build,
    // since Aug 2026 Lenis honours the OS setting and forces lerp 1, which
    // would silently kill smooth scrolling on stage.
    this.lenis = new Lenis({ lerp: 0.1, respectReducedMotion: false });
    this.lenis.on('scroll', ScrollTrigger.update);

    // Velocity-dependent friction, lifted from the oryzo teardown: at rest
    // the follow is tight (high lambda), at speed it loosens so a hard flick
    // coasts further than a gentle nudge. That is where the weight lives.
    // Retuned against the spike's measurement: the reference's coefficient
    // change buys ~7 percent extra coast on a hard flick; the first cut here
    // (9 -> 5) bought ~80 percent and felt floaty. 9 -> 8.3 lands at ~7-8
    // percent; narrow toward 7.5 only if hard flicks feel dead in the live
    // feel pass. A number to tune, not a system to rebuild.
    this.frictionLambdaRest = 9.0;
    this.frictionLambdaFast = 8.3;
    this.scrollVelNorm = 0; // viewport heights per second, smoothed by Lenis

    // Pointer spring inputs with oryzo's three tunings pre-registered.
    this.pointerX = new SpringInput(0);
    this.pointerY = new SpringInput(0);
    for (const [name, [f, z, r]] of Object.entries(TUNINGS)) {
      this.pointerX.addTap(name, f, z, r);
      this.pointerY.addTap(name, f, z, r);
    }
    window.addEventListener('pointermove', (e) => {
      this.pointerX.set((e.clientX / innerWidth) * 2 - 1);
      this.pointerY.set((e.clientY / innerHeight) * 2 - 1);
    });

    // Camera mouse-look, damping tightened by scroll velocity so the view
    // never swims during fast travel (the oryzo one-liner).
    this.look = { x: 0, y: 0, lambda: 5, amount: 0.02 };

    this.scenes = [];
    this.activeScene = null;

    // Global caption: one fixed element owned by the experience, updated on
    // scene activation. Per-section sticky labels are data carriers only -
    // a sticky label un-pinning from a 320vh section travels across the whole
    // next scene, which is how stale captions ended up mid-frame over bars.
    this.caption = document.createElement('div');
    this.caption.id = 'caption';
    this.caption.style.cssText =
      'position:fixed;left:7vw;bottom:6vh;z-index:2;pointer-events:none;' +
      "font-family:'Geist Mono',monospace;font-size:12px;letter-spacing:.14em;" +
      'text-transform:uppercase;color:var(--ink-36);opacity:0;' +
      'transition:opacity .25s ease';
    document.body.appendChild(this.caption);
    this.captionScene = null;
    this.captionTimer = 0;

    // Scene-boundary crossfade: only the dominant scene renders, and the
    // canvas dips through the page background exactly at the handover point
    // (weight curves crossing), so there is never a visible hard cut. The
    // dip is driven by weight separation and smoothed with its own lag.
    this.fade = { value: 1, lag: 0.18 };

    // Frame stats for verification: sustained frame time across a scroll.
    this.stats = { frames: 0, totalMs: 0, worstMs: 0, samples: [], recent: [] };
    this.buildHud();
    window.__frameStats = this.stats;
    window.__xp = this; // debug handle for headless verification

    window.addEventListener('resize', () => this.resize());
    this.resize();

    gsap.ticker.lagSmoothing(0);
    gsap.ticker.add((time, deltaMS) => this.tick(time, deltaMS));
  }

  // Frame-time HUD, toggled with the F key.
  buildHud() {
    const el = document.createElement('pre');
    el.style.cssText =
      'position:fixed;top:10px;right:12px;z-index:9;margin:0;padding:6px 10px;' +
      'font:11px/1.5 "Geist Mono",monospace;color:rgba(244,242,238,.66);' +
      'background:rgba(15,16,15,.72);border:1px solid rgba(244,242,238,.18);' +
      'border-radius:4px;pointer-events:none;white-space:pre;';
    el.hidden = true;
    document.body.appendChild(el);
    this.hud = el;
    window.addEventListener('keydown', (e) => {
      if (e.key === 'f' || e.key === 'F') el.hidden = !el.hidden;
    });
  }

  resize() {
    const w = innerWidth, h = innerHeight;
    const dpr = Math.min(devicePixelRatio, 1.5);
    this.renderer.setPixelRatio(dpr);
    this.renderer.setSize(w, h);
    this.post.composer.setSize(w, h);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  // Scene contract: { id, gradeProfile, build(ctx), update(progress, dt, ctx),
  // dispose() }. One ScrollTrigger per scene, scrub 0.6 - never scrub: true.
  register(mod) {
    for (const k of ['id', 'build', 'update', 'dispose']) {
      if (!mod[k]) throw new Error(`scene module missing "${k}"`);
    }
    const el = document.querySelector(`[data-scene="${mod.id}"]`);
    if (!el) throw new Error(`no section element for scene "${mod.id}"`);

    const root = new THREE.Group();
    root.visible = false;
    this.world.add(root);

    const record = {
      mod, el, root,
      progress: 0,
      weight: 0,
      grade: NEUTRAL_GRADE,
      built: false,
    };

    const ctx = {
      root,
      camera: this.camera,
      renderer: this.renderer, // for env baking only; scenes must not render
      pointerX: this.pointerX,
      pointerY: this.pointerY,
      scrollVel: () => this.scrollVelNorm,
      el,
    };
    record.ctx = ctx;
    mod.build(ctx);
    record.built = true;
    // Read after build: scenes normally take their grade from their family.
    record.grade = mod.gradeProfile || NEUTRAL_GRADE;

    ScrollTrigger.create({
      trigger: el,
      start: 'top bottom',
      end: 'bottom top',
      scrub: 0.6,
      onUpdate: (self) => { record.progress = self.progress; },
    });

    this.scenes.push(record);
    return record;
  }

  // Compile everything ahead of the playhead so entering a scene never
  // hitches. compile() ignores visibility, so hidden roots are covered.
  async warm() {
    for (const s of this.scenes) s.root.visible = true;
    await this.renderer.compileAsync(this.world, this.camera);
    for (const s of this.scenes) s.root.visible = false;
  }

  // Visibility weight from scroll progress: how much of the viewport this
  // scene's section owns. Used for the grade cross-blend.
  sceneWeight(record) {
    const vh = innerHeight;
    const sh = record.el.offsetHeight;
    const ramp = vh / (sh + vh); // progress fraction spent entering/leaving
    const p = record.progress;
    return clamp01(Math.min(p / ramp, (1 - p) / ramp));
  }

  tick(time, deltaMS) {
    const dt = Math.min(deltaMS / 1000, 0.1);
    this.lenis.raf(time * 1000);

    // Velocity-dependent friction on the scroller.
    const velNorm = Math.abs(this.lenis.velocity || 0) / innerHeight; // vh per frame-ish
    this.scrollVelNorm = velNorm;
    const w = clamp01(velNorm / 0.05);
    const lambda = this.frictionLambdaRest + (this.frictionLambdaFast - this.frictionLambdaRest) * w;
    // Lenis 1.3 dt-compensates its lerp internally (damp(x, y, lerp * 60,
    // dt)), so it must be handed a per-60fps FRACTION, not a blend factor
    // already cooked for this frame's dt. The old line pre-compensated too
    // (1 - exp(-lambda * dt)), and composed the effective damping constant
    // became ~60 * lambda * dt: proportional to frame time, so every frame
    // pacing wobble modulated the scroll smoothing directly - measured as
    // micro-jitter (roughness 0.96 -> 0.71 on the synthetic wheel probe) -
    // and on a 120Hz display the smoothing ran at half the tuned strength.
    this.lenis.options.lerp = lambda / 60;

    // Springs
    this.pointerX.update(dt);
    this.pointerY.update(dt);

    // Camera look: lazy at rest, snapped tight while scrolling fast.
    let l = 1 - Math.exp(-dt * this.look.lambda);
    l = clamp01(Math.max(velNorm * 10, l));
    const lx = this.pointerX.tap('settle').value * this.look.amount;
    const ly = this.pointerY.tap('settle').value * this.look.amount;
    this.look.x += (lx - this.look.x) * l;
    this.look.y += (ly - this.look.y) * l;
    this.camera.rotation.y = -this.look.x;
    this.camera.rotation.x = -this.look.y;

    // Scenes: pick the dominant one to render, update near ones, blend grades.
    let best = null, bestW = -1, second = null;
    const gradeEntries = [];
    for (const s of this.scenes) {
      s.weight = this.sceneWeight(s);
      if (s.weight > 0) gradeEntries.push({ profile: s.grade, weight: s.weight });
      if (s.weight > bestW) { second = best; bestW = s.weight; best = s; }
      else if (s.weight > (second?.weight ?? 0)) { second = s; }
      const near = s.progress > 0 && s.progress < 1;
      if (near || s.weight > 0) s.mod.update(s.progress, dt, s.ctx);
    }
    // Past the last scene (the outro) every weight is 0; best must be null
    // there or the caption sticks on whichever scene registered first - the
    // stale "slide 0.1 / ledger" the dress rehearsal saw under the close.
    if (bestW <= 0) best = null;
    // Overlay scenes (the act dividers) break the one-visible-root rule in
    // both directions: their fullscreen shutter draws whenever they have any
    // weight (so the sweep enters OVER the outgoing scene), and while one is
    // dominant the runner-up scene stays visible beneath it - the shutter
    // needs content on both sides to cover and reveal.
    for (const s of this.scenes) {
      s.root.visible =
        (s === best && s.weight > 0) ||
        (s.mod.overlay && s.weight > 0) ||
        (best?.mod.overlay === true && s === second && s.weight > 0);
    }
    this.activeScene = best;
    if (best !== this.captionScene) {
      this.captionScene = best;
      this.caption.style.opacity = '0';
      clearTimeout(this.captionTimer);
      const text = best?.el.querySelector('.label')?.textContent ?? '';
      this.captionTimer = setTimeout(() => {
        this.caption.textContent = text;
        if (text) this.caption.style.opacity = '1';
      }, 250);
    }
    this.post.blendGrades(gradeEntries);

    // Crossfade: separation between the two strongest weights drives canvas
    // opacity. The dip depth varies per handover (dress rehearsal finding:
    // every swap dipped through the same near-black beat, monotony to the
    // point of one language). A scene module may declare dipFloor (0..1):
    // the swap only dims to that floor, so continuous-story handovers keep
    // the outgoing scene ghost-visible while act-scale resets still dip
    // fully to background.
    let w1 = 0, w2 = 0, s1 = null, s2 = null;
    for (const s of this.scenes) {
      if (s.weight > w1) { w2 = w1; s2 = s1; w1 = s.weight; s1 = s; }
      else if (s.weight > w2) { w2 = s.weight; s2 = s; }
    }
    const sep = w1 - w2;
    const floor = w2 > 0
      ? Math.max(s1?.mod.dipFloor ?? 0, s2?.mod.dipFloor ?? 0) : 0;
    const rawFade = sep <= 0 ? 0 : Math.min(1, sep / 0.3);
    const fadeTarget = floor + rawFade * (1 - floor);
    const fa = 1 - Math.exp(-dt / this.fade.lag);
    this.fade.value += (fadeTarget - this.fade.value) * fa;
    this.canvas.style.opacity = this.fade.value.toFixed(3);

    const t0 = performance.now();
    this.post.composer.render(dt);
    const ms = performance.now() - t0;

    // Sustained frame stats (JS-side; still catches hitches and GC spikes).
    const st = this.stats;
    st.frames++;
    st.totalMs += deltaMS;
    if (deltaMS > st.worstMs) st.worstMs = deltaMS;
    if (st.samples.length < 4000) st.samples.push(+deltaMS.toFixed(2));
    st.renderMs = +ms.toFixed(2);
    st.recent.push(deltaMS);
    if (st.recent.length > 120) st.recent.shift();
    if (this.hud && !this.hud.hidden && time - (this.hudAt || 0) > 0.25) {
      this.hudAt = time;
      const sorted = [...st.recent].sort((a, b) => a - b);
      const p95 = sorted[Math.floor(sorted.length * 0.95)] || 0;
      const avg = st.recent.reduce((a, b) => a + b, 0) / (st.recent.length || 1);
      const info = this.renderer.info.render;
      this.hud.textContent =
        `${(1000 / avg).toFixed(0)} fps  avg ${avg.toFixed(1)}ms  p95 ${p95.toFixed(1)}ms\n` +
        `render ${st.renderMs}ms  calls ${info.calls}  tris ${info.triangles}`;
    }
  }
}
