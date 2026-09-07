import * as THREE from 'three';
import gsap from 'gsap';
import { Experience } from './core/experience.js';
import { mountGrain } from './core/grain.js';
import { family, defaultTreatment, FAMILIES } from './core/families.js';
import { SCENE_FAMILIES } from './core/scene-families.js';
import { SCREENPLAY, HUES } from './data/screenplay.js';
import { updateCopy } from './core/copy-layer.js';
import { mountNav } from './core/nav.js';
import lattice from './scenes/lattice.js';
import incidents from './scenes/incidents.js';
import hero from './scenes/hero.js';
import type from './scenes/type.js';
import spans from './scenes/spans.js';
import chain from './scenes/chain.js';
import reconcile from './scenes/reconcile.js';
import citadel from './scenes/citadel.js';
import title from './scenes/title.js';
import { PROSE_SCENES } from './scenes/prose-batch.js';
import { LEDGER_SCENES } from './scenes/ledger-batch.js';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { createActPlate } from './core/act-plate.js';

const xp = Experience.get();
mountGrain(xp);

const params = new URLSearchParams(location.search);
const main = document.querySelector('main');
const outro = main.querySelector('.outro');

// The talk order and the copy now come from one place: the screenplay
// (src/data/screenplay.js), v3's 44-entry manifest ported as data. Where a
// built three.js scene exists for a slide id it renders; everywhere else the
// slide's family default treatment composes the background, so every slide
// has words on it and none looks broken.

// A divider is an overlay scene: its fullscreen shutter draws over the
// neighbouring scenes (engine keeps the runner-up visible beneath it), it
// never dips (dipFloor 1 - the divider REPLACES the handover dip), and its
// grade profile is mutated per frame from gradeAt(p) so the act tint ramps
// in under cover of the sweep, per learnings/act-divider.md.
// Divider identity comes from the screenplay entry, so the plate can
// never drift from the manifest when the outline renumbers.
const divEntry = (id) => SCREENPLAY.find((e) => e.id === id) || {};
const makeDividerScene = (id, act) => ({
  id,
  overlay: true,
  dipFloor: 1,
  // Intentional full-bleed wash: the shutter reaching the frame edges IS
  // the design, so the verifier's anti-clipping strip check does not apply.
  fullBleed: true,
  build(ctx) {
    const e = divEntry(id);
    this.div = createActPlate({ act, name: e.name || '', sub: e.sub || '' });
    ctx.root.add(this.div.mesh);
    this.gradeProfile = {
      tint: new THREE.Color('#ffffff'), tintStrength: 0,
      contrast: 1.0, vignette: 0.15, lift: 0.0,
    };
    this.t = 0;
  },
  update(p, dt) {
    this.t += dt;
    this.div.update(p, this.t);
    const g = this.div.gradeAt(p);
    this.gradeProfile.tint.copy(g.tint);
    this.gradeProfile.tintStrength = g.tintStrength;
  },
  dispose() { this.div.dispose(); },
});

// D4 exists now that the screenplay carries act-4 slides (4.1, 4.2).
const DIVIDERS = {
  D1: makeDividerScene('D1', 1),
  D2: makeDividerScene('D2', 2),
  D3: makeDividerScene('D3', 3),
  D4: makeDividerScene('D4', 4),
  D5: makeDividerScene('D5', 5),
};

const STATIC_MODS = {
  '0.1': title, '1.3': lattice, '1.4': incidents, '2.3': citadel,
  '3.3': spans, '3.10': chain, '5.2': reconcile,
};
const ledgerById = Object.fromEntries(LEDGER_SCENES.map((m) => [m.id, m]));
const proseById = Object.fromEntries(PROSE_SCENES.map((e) => [e.mod.id, e]));

// Fallback scene for a slide with no built three.js scene yet: the family
// default treatment, so the slide still has a composed, moving background.
const makeFallbackScene = (id) => {
  const famName = SCENE_FAMILIES[id] || 'prose';
  return {
    id,
    build(ctx) {
      const fam = family(famName, ctx.renderer);
      this.gradeProfile = fam.grade;
      this.treatment = defaultTreatment(fam, ctx.root);
    },
    update(p, dt, ctx) { this.treatment.update(p, dt, ctx); },
    dispose() {},
  };
};

// Build one section per screenplay entry: the stage carries the slide copy
// (the v3 layer, reveals driven by --p), the hidden label feeds the caption.
const sectionOf = (entry) => {
  const el = document.createElement('section');
  el.dataset.scene = entry.id;
  if (entry.div) {
    el.className = 'scene divider';
    el.innerHTML = `<div class="pin"><div class="label">act ${entry.div} / ${entry.name.toLowerCase()}</div></div>`;
  } else {
    el.className = `scene ${entry.L || 'Ll'}`;
    el.style.height = entry.vh + 'vh';
    if (entry.fx) el.dataset.fx = entry.fx;
    el.innerHTML =
      `<div class="stage">${entry.act ? `<p class="rv eyebrow" style="--d:0">${entry.act}</p>` : ''}${entry.h}</div>` +
      `<div class="label">slide ${entry.id}${entry.act ? ' · ' + entry.act : ''}</div>`;
  }
  return el;
};

if (params.has('gallery')) {
  // ?gallery=1: each family's defaultTreatment side by side - the insurance
  // policy view. Judge every family here before building scenes.
  main.querySelectorAll('.scene').forEach((el) => el.remove());
  for (const name of Object.keys(FAMILIES)) {
    const sec = document.createElement('section');
    sec.className = 'scene';
    sec.dataset.scene = `default-${name}`;
    sec.innerHTML = `<div class="pin"><div class="label">default / ${name}</div></div>`;
    main.insertBefore(sec, outro);
    xp.register({
      id: `default-${name}`,
      build(ctx) {
        const fam = family(name, ctx.renderer);
        this.gradeProfile = fam.grade;
        this.treatment = defaultTreatment(fam, ctx.root);
      },
      update(p, dt, ctx) { this.treatment.update(p, dt, ctx); },
      dispose() {},
    });
  }
} else if (params.has('demo')) {
  // ?demo=1: the engine demos retired from the narrative (hero is still the
  // best-looking frame in the build; type is the multi-rate drift study).
  xp.register(hero);
  xp.register(type);
} else {
  // The talk. Hero and type are engine demos, not slides: drop their
  // sections, then build every screenplay section in slide order.
  main.querySelector('[data-scene="hero"]')?.remove();
  main.querySelector('[data-scene="type"]')?.remove();

  const records = [];
  for (const entry of SCREENPLAY) {
    const mod = DIVIDERS[entry.id] || STATIC_MODS[entry.id]
      || ledgerById[entry.id] || proseById[entry.id]?.mod
      || makeFallbackScene(entry.id);
    const el = sectionOf(entry);
    main.insertBefore(el, outro);
    records.push({ entry, el, mod });
    xp.register(mod);
  }

  // The copy layer: near sections get --p, counters and chart fx per frame.
  // The act hue rides the frontmost slide (v3's --acc retarget).
  const hexToRgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  let curHue = '';
  gsap.ticker.add(() => {
    const h = innerHeight;
    let frontmost = null;
    for (const r of records) {
      const rect = r.el.getBoundingClientRect();
      if (rect.bottom < -h || rect.top > 2 * h) continue;
      if (!r.entry.div) updateCopy(r.el, r.entry.fx);
      if (rect.top < h * 0.5 && rect.bottom > h * 0.5) frontmost = r;
    }
    const hue = HUES[frontmost?.entry.hue || 'g'];
    if (hue !== curHue) {
      curHue = hue;
      const [cr, cg, cb] = hexToRgb(hue);
      const s = document.documentElement.style;
      s.setProperty('--acc', hue);
      s.setProperty('--acc-line', `rgba(${cr},${cg},${cb},.28)`);
      s.setProperty('--acc-wash', `rgba(${cr},${cg},${cb},.07)`);
    }
  });

  // Navigation: left/right slide, up/down act, spring snap gravity.
  const sections = records.map((r) => r.el);
  mountNav(xp, sections, (i) => !!records[i].entry.div);
}

// Compile every scene ahead of the playhead so first entry never hitches.
xp.warm().then(() => {
  ScrollTrigger.refresh();
  document.body.dataset.ready = '1';
});
