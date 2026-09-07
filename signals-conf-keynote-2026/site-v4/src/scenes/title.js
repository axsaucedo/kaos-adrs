// Slide 0.1 - Title (outline v3 numbering). The first REAL prose-family scene: sixteen of the
// forty-four scenes belong to this family, more than any other, and until
// now nothing consumed the verified treatment (the type proof scene rolls
// its own blobs). This is the reference wiring the other fifteen copy:
// createProseScene() owns the art, the scene owns only the camera slide
// and the DOM copy's enter/leave. Copy lives in the treatment's quiet
// column (side left here), directly on the scene - no card, no scrim.

import { channelGroup } from '../core/motion.js';
import { family } from '../core/families.js';
import { createProseScene, DUSK } from '../treatments/prose.js';

let prose, channels, copy;

export default {
  id: '0.1',
  // The drawn landscape is full-bleed by design; the strip assertion does
  // not apply, same declaration as the type scene's washes.
  fullBleed: true,
  // The page-shell grain overlay tracks this scene's weight (core/grain.js).
  grain: true,

  build(ctx) {
    const fam = family('prose', ctx.renderer);
    this.gradeProfile = fam.grade;
    prose = createProseScene({
      seed: 11, side: 'left', palette: DUSK,
      aspect: innerWidth / innerHeight,
    });
    ctx.root.add(prose.group);
    copy = ctx.el.querySelector('.prose-copy');

    channels = channelGroup({
      // The whole scene is one slow lateral travel; parallax does the work.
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
