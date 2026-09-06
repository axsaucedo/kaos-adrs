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

// ?gallery=1 renders each family's defaultTreatment as its own scene: the
// insurance policy view. Judge every family here before building scenes.
if (new URLSearchParams(location.search).has('gallery')) {
  const main = document.querySelector('main');
  main.querySelectorAll('.scene').forEach((el) => el.remove());
  const outro = main.querySelector('.outro');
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
} else {
  // Phase-4 batches register dynamically created sections, appended before
  // the outro; final narrative ordering happens in the assembly phase.
  const main = document.querySelector('main');
  const outro = main.querySelector('.outro');
  const addSection = (id, label, extraHTML = '', pinClass = 'pin') => {
    const sec = document.createElement('section');
    sec.className = 'scene';
    sec.dataset.scene = id;
    sec.innerHTML = `<div class="${pinClass}">${extraHTML}<div class="label">${label}</div></div>`;
    main.insertBefore(sec, outro);
  };
  for (const mod of LEDGER_SCENES) {
    addSection(mod.id, `slide ${mod.id} / ledger`);
    xp.register(mod);
  }
  for (const { mod, label, copyHTML } of PROSE_SCENES) {
    addSection(mod.id, label, copyHTML, 'pin prose-pin');
    xp.register(mod);
  }
  xp.register(title);
  xp.register(lattice);
  xp.register(incidents);
  xp.register(hero);
  xp.register(spans);
  xp.register(chain);
  xp.register(reconcile);
  xp.register(citadel);
  xp.register(type);
}

// Compile every scene ahead of the playhead so first entry never hitches.
xp.warm().then(() => {
  ScrollTrigger.refresh();
  document.body.dataset.ready = '1';
});
