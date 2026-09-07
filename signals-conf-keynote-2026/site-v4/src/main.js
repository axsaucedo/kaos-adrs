import { Experience } from './core/experience.js';
import { mountGrain } from './core/grain.js';
import { family, defaultTreatment, FAMILIES } from './core/families.js';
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

const xp = Experience.get();
mountGrain(xp);

const params = new URLSearchParams(location.search);
const main = document.querySelector('main');
const outro = main.querySelector('.outro');

// The talk, in slide order. 16 of the outline's 44 slides have scenes; the
// gaps are deliberate - this round exists to see the arc formed by what is
// built, not to paper over what is not.
const TALK_ORDER = [
  '0.1', '0.2',
  '1.1', '1.2',
  '2.1', '2.4', '2.7',
  '3.3', '3.5', '3.7', '3.10', '3.11', '3.12',
  '5.2', '5.3', '5.6',
];

const STATIC_MODS = {
  '0.2': title, '1.1': lattice, '2.1': incidents, '2.4': citadel,
  '3.3': spans, '3.10': chain, '5.2': reconcile,
};
const ledgerById = Object.fromEntries(LEDGER_SCENES.map((m) => [m.id, m]));
const proseById = Object.fromEntries(PROSE_SCENES.map((e) => [e.mod.id, e]));

// Find the static section for an id, or create one for the batch scenes.
// insertBefore MOVES an existing element, so iterating TALK_ORDER both
// creates and orders: the DOM section order is what drives ScrollTrigger.
const sectionFor = (id) => {
  let el = main.querySelector(`[data-scene="${id}"]`);
  if (el) return el;
  el = document.createElement('section');
  el.className = 'scene';
  el.dataset.scene = id;
  if (proseById[id]) {
    const { label, copyHTML } = proseById[id];
    el.innerHTML = `<div class="pin prose-pin">${copyHTML}<div class="label">${label}</div></div>`;
  } else {
    el.innerHTML = `<div class="pin"><div class="label">slide ${id} / ledger</div></div>`;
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
  // Kept whole so they can be judged - or brought back - at any time.
  main.querySelectorAll('.scene').forEach((el) => {
    if (el.dataset.scene !== 'hero' && el.dataset.scene !== 'type') el.remove();
  });
  xp.register(hero);
  xp.register(type);
} else {
  // The talk. Hero and type are engine demos, not slides: drop their
  // sections, then build every narrative section in slide order.
  main.querySelector('[data-scene="hero"]')?.remove();
  main.querySelector('[data-scene="type"]')?.remove();
  for (const id of TALK_ORDER) {
    const mod = STATIC_MODS[id] || ledgerById[id] || proseById[id]?.mod;
    if (!mod) throw new Error(`talk order names unknown scene "${id}"`);
    main.insertBefore(sectionFor(id), outro);
    xp.register(mod);
  }
}

// Compile every scene ahead of the playhead so first entry never hitches.
xp.warm().then(() => {
  ScrollTrigger.refresh();
  document.body.dataset.ready = '1';
});
