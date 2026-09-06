import { Experience } from './core/experience.js';
import lattice from './scenes/lattice.js';
import hero from './scenes/hero.js';
import type from './scenes/type.js';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

const xp = Experience.get();
xp.register(lattice);
xp.register(hero);
xp.register(type);

// Compile every scene ahead of the playhead so first entry never hitches.
xp.warm().then(() => {
  ScrollTrigger.refresh();
  document.body.dataset.ready = '1';
});
