// The copy layer: drives the screenplay's DOM reveals. Ported from v3
// (site/index.html): each section's stage exposes --p (sticky progress over
// the pinned range), .rv/.card3 reveal from it in CSS, .cnt counters count
// up, and the named fx animate the inline SVG charts. The engine's
// ScrollTrigger progress covers enter+pin+leave, so progress is recomputed
// here from the rect - the same formula the reveals were tuned against.

import { IG12, INC, pts, pathOf } from '../data/screenplay.js';

const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = (t) => (t < 0 ? 0 : t > 1 ? 1 : t * t * (3 - 2 * t));

const HUES_RGB = { g: [94, 230, 160], r: [255, 90, 110] };
const mixC = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

/* counters */
const fmt = {
  comma: (n) => Math.round(n).toLocaleString('en-US'),
  plain: (n) => Math.round(n),
  x: (n) => Math.round(n) + 'x',
  pct: (n) => Math.round(n) + '%',
  pctplus: (n) => Math.round(n) + '%+',
  from119: (n) => '119 -> ' + Math.round(n),
};
function counters(sc, p) {
  sc.querySelectorAll('.cnt').forEach((el) => {
    const d = +el.parentElement.style.getPropertyValue('--d') || 0.2;
    const t = ease(clamp((p - d) / 0.3, 0, 1));
    el.textContent = fmt[el.dataset.fmt](+el.dataset.n * t);
  });
}

/* content fx (the framed demos), carried over from v3 */
const igLen = {};
function fxIG(sc, p) {
  const l = sc.querySelector('#igLine'); if (!l) return;
  if (!igLen.ig) { igLen.ig = l.getTotalLength(); l.style.strokeDasharray = igLen.ig; }
  const d = ease(clamp((p - 0.08) / 0.55, 0, 1));
  l.style.strokeDashoffset = igLen.ig * (1 - d);
  sc.querySelector('#igArea').setAttribute('opacity', clamp((p - 0.45) / 0.2, 0, 1));
  sc.querySelector('#igChip').setAttribute('opacity', clamp((p - 0.62) / 0.1, 0, 1));
  fxCold(sc, p); // the anchor minis on 1.3 draw on with the main line
}
function fxMorph(sc, p) {
  const l = sc.querySelector('#moLine'); if (!l) return;
  const t = ease(clamp((p - 0.06) / 0.5, 0, 1));
  const Wd = 980, Hd = 340, pad = 46;
  const from = pts(IG12, Wd, Hd, pad), to = pts(INC, Wd, Hd, pad);
  const P = from.map((q, i) => [q[0], lerp(q[1], to[i][1], t)]);
  l.setAttribute('d', pathOf(P));
  const c = mixC(HUES_RGB.g, HUES_RGB.r, t);
  l.setAttribute('stroke', `rgb(${Math.round(c[0])},${Math.round(c[1])},${Math.round(c[2])})`);
  sc.querySelector('#moChip').setAttribute('opacity', clamp((p - 0.5) / 0.1, 0, 1));
}
function fxCode(sc, p) {
  const t = ease(clamp((p - 0.15) / 0.5, 0, 1));
  sc.querySelectorAll('.cmspan').forEach((g) => {
    const i = +g.dataset.i;
    const dx = (740 - 140) * t, dy = (155 - (37 + i * 32)) * t;
    g.setAttribute('transform', `translate(${dx},${dy}) scale(${1 - t * 0.7})`);
    g.setAttribute('opacity', 1 - t * 0.92);
  });
  sc.querySelector('#cmTarget').setAttribute('opacity', clamp((t - 0.55) / 0.3, 0, 1));
  sc.querySelector('#cmAfter').setAttribute('opacity', clamp((t - 0.7) / 0.3, 0, 1));
}
function fxLoop(sc, p) {
  sc.querySelectorAll('.lp').forEach((g) => {
    const d = +g.dataset.d;
    g.setAttribute('opacity', clamp((p - d) / 0.12, 0, 1));
  });
  const arc = sc.querySelector('.lpArc');
  if (arc) {
    if (!arc._l) { arc._l = arc.getTotalLength(); arc.style.strokeDasharray = arc._l; }
    arc.style.strokeDashoffset = arc._l * (1 - ease(clamp((p - 0.42) / 0.22, 0, 1)));
  }
}
function fxStep(sc, p) {
  const l = sc.querySelector('#stepLine'); if (!l) return;
  if (!l._l) { l._l = l.getTotalLength(); l.style.strokeDasharray = l._l; }
  l.style.strokeDashoffset = l._l * (1 - ease(clamp((p - 0.1) / 0.45, 0, 1)));
}
function fxCold(sc, p) {
  sc.querySelectorAll('.drawme').forEach((l, k) => {
    if (!l._l) { l._l = l.getTotalLength(); l.style.strokeDasharray = l._l; }
    l.style.strokeDashoffset = l._l * (1 - ease(clamp((p - 0.05 - k * 0.12) / 0.4, 0, 1)));
  });
}
const FX = { ig: fxIG, morph: fxMorph, codemode: fxCode, loop: fxLoop, step: fxStep, cold: fxCold, cards: () => {} };

// Sticky progress: 0 when the stage pins, 1 when it un-pins - the range the
// reveal delays (--d) were authored against.
export function stickyProgress(el) {
  const r = el.getBoundingClientRect();
  const run = el.offsetHeight - innerHeight;
  return run > 0 ? clamp(-r.top / run, 0, 1) : clamp((innerHeight - r.top) / innerHeight, 0, 1);
}

// Per-frame update for one section; cheap enough to run on every near scene.
export function updateCopy(el, fxName) {
  const p = stickyProgress(el);
  el.style.setProperty('--p', p.toFixed(4));
  counters(el, p);
  if (fxName) FX[fxName]?.(el, p);
  return p;
}

// The settled progress of a section: every reveal finished (largest --d plus
// the .28 reveal window). This is the rest point navigation snaps to.
export function settledProgress(el) {
  let m = 0;
  el.querySelectorAll('.rv, .card3').forEach((n) => {
    const d = parseFloat(n.style.getPropertyValue('--d')) || 0;
    if (d > m) m = d;
  });
  return clamp(m + 0.3, 0.6, 0.96);
}
