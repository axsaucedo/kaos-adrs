// The prose-family rollout, one factory over the verified treatment. The
// title scene (0.2, scenes/title.js) is the reference wiring; this module
// is the same wiring parameterized, so every prose scene differs only in
// {seed, side, palette} and its DOM copy - the levers the treatment
// verified. Two scenes for now, chosen to make the family question
// decidable on the contact sheet (all three palettes, both column sides,
// three seeds, in real deck copy): whether prose reads as the deck's
// second voice or as a different project spliced in is the OWNER's call,
// made from that sheet, before the remaining thirteen are wired.

import { channelGroup } from '../core/motion.js';
import { family } from '../core/families.js';
import { createProseScene, NIGHT, DAWN } from '../treatments/prose.js';

export function makeProseScene({ id, seed, side, palette }) {
  let prose, channels, copy;
  return {
    id,
    fullBleed: true, // the drawn landscape is full-bleed by design
    grain: true,     // the page-shell grain overlay tracks this weight

    build(ctx) {
      const fam = family('prose', ctx.renderer);
      this.gradeProfile = fam.grade;
      prose = createProseScene({
        seed, side, palette, aspect: innerWidth / innerHeight,
      });
      ctx.root.add(prose.group);
      copy = ctx.el.querySelector('.prose-copy');

      channels = channelGroup({
        cam:     { window: [0.0, 1.0],   ease: 'sineInOut',  lag: 0.34, travel: 1 },
        copyIn:  { window: [0.10, 0.38], ease: 'smoothstep', lag: 0.12, travel: 1 },
        copyOut: { window: [0.80, 0.97], ease: 'sineInOut',  lag: 0.10, travel: 1 },
      });
    },

    update(p, dt, ctx) {
      channels.setProgress(p);
      channels.tick(dt);
      const cam = channels.v('cam');
      ctx.camera.position.x = (cam * 2 - 1) * prose.cameraTravel
        + ctx.pointerX.tap('wobble').value * 0.12;
      ctx.camera.position.y = 0;
      ctx.camera.position.z = 8;

      const tin = channels.v('copyIn');
      const tout = channels.v('copyOut');
      if (copy) {
        copy.style.transform = `translateY(${((1 - tin) * 46 - tout * 60).toFixed(1)}px)`;
        copy.style.opacity = (tin * (1 - tout)).toFixed(3);
      }
    },

    dispose() {
      prose.group.traverse((o) => {
        if (o.geometry) o.geometry.dispose();
        if (o.material) { o.material.map?.dispose(); o.material.dispose(); }
      });
    },
  };
}

// Copy comes from 01-outline.md on-slide text; ids from scene-families.js.
export const PROSE_SCENES = [
  {
    mod: makeProseScene({ id: '3.12', seed: 23, side: 'right', palette: NIGHT }),
    label: 'slide 3.12 / prose / the refrain',
    copyHTML: `
      <div class="prose-copy right">
        <div class="prose-kicker">The refrain</div>
        <h2>Carry provenance and meaning alongside the value.</h2>
        <div class="prose-sub">Traces. SLIs. Memory. Identity. Cost.
          That is the whole repair, five times.</div>
      </div>`,
  },
  {
    mod: makeProseScene({ id: '5.6', seed: 47, side: 'left', palette: DAWN }),
    label: 'slide 5.6 / prose / close',
    copyHTML: `
      <div class="prose-copy">
        <h2>We spent the last ten years teaching machines to act.</h2>
        <div class="prose-sub">The next ten are about making sure we can
          see what they're doing.</div>
      </div>`,
  },
];
