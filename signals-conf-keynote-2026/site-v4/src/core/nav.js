// Navigation, ported from v3 (site/index.html) and adapted to Lenis:
// left/right arrows move between slides, up/down between acts, and once
// input stops the snap gravity eases the page onto the nearest rest point.
// A rest point is the settled offset of a scene - the stage has pinned and
// every reveal has finished. One critically damped spring (~350ms) drives
// keys AND gravity; any real input cancels it instantly.

import gsap from 'gsap';
import { settledProgress } from './copy-layer.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export function mountNav(xp, sections, isDivider) {
  const lenis = xp.lenis;

  function restY(i) {
    const el = sections[i];
    const run = el.offsetHeight - innerHeight;
    const p = isDivider(i) ? 0.5 : Math.max(0.05, settledProgress(el) - 0.02);
    return Math.round(el.offsetTop + p * run);
  }
  const maxScroll = () => document.body.scrollHeight - innerHeight;
  function nearestRestY(y) {
    let best = 0, bd = 1e9;
    for (let i = 0; i < sections.length; i++) {
      const r = restY(i), d = Math.abs(r - y);
      if (d < bd) { bd = d; best = r; }
    }
    return best;
  }

  /* the one spring */
  let anim = null, lastInput = 0, hasInput = false, lastWritten = -1;
  function startSpring(target) { anim = { y: scrollY, v: 0, target }; }
  function stepSpring(dt) {
    if (!anim || dt <= 0) return;
    const om = 12, k = om * om;
    anim.v += (-k * (anim.y - anim.target) - 2 * om * anim.v) * dt;
    anim.y += anim.v * dt;
    if (Math.abs(anim.y - anim.target) < 1 && Math.abs(anim.v) < 8) {
      lastWritten = anim.target;
      lenis.scrollTo(anim.target, { immediate: true });
      anim = null;
      return;
    }
    lastWritten = anim.y;
    lenis.scrollTo(anim.y, { immediate: true });
  }
  const userInput = () => { anim = null; lastInput = performance.now(); hasInput = true; };
  addEventListener('wheel', userInput, { passive: true });
  addEventListener('touchstart', userInput, { passive: true });
  addEventListener('touchmove', userInput, { passive: true });
  addEventListener('pointerdown', userInput, { passive: true });
  /* a scroll we did not write = scrollbar drag or native jump: cancel too */
  addEventListener('scroll', () => {
    if (anim && Math.abs(scrollY - lastWritten) > 40) userInput();
  }, { passive: true });

  function goTo(target) {
    hasInput = true; lastInput = performance.now();
    startSpring(clamp(target, 0, maxScroll()));
  }
  function goScene(dir) {
    const y = scrollY;
    if (dir > 0) {
      for (let i = 0; i < sections.length; i++) { const r = restY(i); if (r > y + 8) { goTo(r); return; } }
      goTo(maxScroll());
    } else {
      for (let i = sections.length - 1; i >= 0; i--) { const r = restY(i); if (r < y - 8) { goTo(r); return; } }
      goTo(0);
    }
  }
  const actAnchors = [0, ...sections.map((_, i) => (isDivider(i) ? i : null)).filter((v) => v !== null)];
  function goAct(dir) {
    const y = scrollY;
    if (dir > 0) {
      for (const i of actAnchors) { const r = restY(i); if (r > y + 8) { goTo(r); return; } }
      goTo(maxScroll());
    } else {
      for (const i of [...actAnchors].reverse()) { const r = restY(i); if (r < y - 8) { goTo(r); return; } }
      goTo(0);
    }
  }

  addEventListener('keydown', (e) => {
    const k = e.key;
    if (k === 'ArrowRight' || k === 'PageDown' || k === ' ') { e.preventDefault(); goScene(1); }
    else if (k === 'ArrowLeft' || k === 'PageUp') { e.preventDefault(); goScene(-1); }
    else if (k === 'ArrowDown') { e.preventDefault(); goAct(1); }
    else if (k === 'ArrowUp') { e.preventDefault(); goAct(-1); }
    else if (k === 'Home') { e.preventDefault(); goTo(0); }
    else if (k === 'End') { e.preventDefault(); goTo(maxScroll()); }
    else userInput();
  });

  /* spring step + snap gravity, on the shared ticker */
  gsap.ticker.add((time, deltaMS) => {
    const dt = Math.min(deltaMS / 1000, 0.05);
    stepSpring(dt);
    if (!anim && hasInput && performance.now() - lastInput > 120
        && Math.abs(lenis.velocity || 0) < 1.2) {
      const r = nearestRestY(scrollY);
      if (Math.abs(r - scrollY) > 6) startSpring(r);
    }
  });

  return { goScene, goAct, goTo, restY };
}
