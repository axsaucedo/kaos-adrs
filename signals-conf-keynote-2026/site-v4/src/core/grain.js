// Page-shell grain overlay at the prose treatment's exported parameters.
// prose.js states the contract: "The page shell owns the overlay; GRAIN
// exports the settled parameters so every prose scene uses the same
// medium." Nothing provided it until now. The overlay's opacity follows
// the strongest prose-tagged scene weight, so the medium fades in with
// the family and never sits over the machined-metal scenes (a film layer
// on the hero material study would read as dirt, not as medium).

import { GRAIN } from '../treatments/prose.js';

export function mountGrain(xp) {
  const c = document.createElement('canvas');
  c.id = 'grain';
  c.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;'
    + `mix-blend-mode:${GRAIN.blendMode};opacity:0;pointer-events:none;z-index:2;`;
  document.body.appendChild(c);
  const ctx = c.getContext('2d');

  const size = () => {
    c.width = Math.ceil(innerWidth / GRAIN.resolutionDivisor);
    c.height = Math.ceil(innerHeight / GRAIN.resolutionDivisor);
  };
  size();
  addEventListener('resize', size);

  const frame = () => {
    const w = Math.max(...xp.scenes.map((s) => (s.mod.grain ? s.weight : 0)), 0);
    const op = GRAIN.opacity * w;
    c.style.opacity = op.toFixed(3);
    if (op > 0.01) {
      const img = ctx.createImageData(c.width, c.height);
      const d = img.data;
      for (let i = 0; i < d.length; i += 4) {
        const v = 100 + Math.random() * 80;
        d[i] = v; d[i + 1] = v; d[i + 2] = v; d[i + 3] = GRAIN.alpha;
      }
      ctx.putImageData(img, 0, 0);
    }
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
