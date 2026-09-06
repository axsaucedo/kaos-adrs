#!/usr/bin/env python3
"""Spans endgame assertion (dress rehearsal finding #2).

The old check ("only the 2px edge outline survives") passed while the
outline itself was broken, because a partly-missing outline also leaves few
bright pixels. This asserts the collapsed execute_code box reads as an
OBJECT at full progress: an indigo outline present on ALL FOUR sides of its
bounding box, an opaque near-black interior, and the swallowed spans gone.

Run with the dev server up on :5199. Exit 1 on any failure.
"""
import json, os, sys
sys.path.insert(0, os.path.expanduser('~/.pyenv/versions/3.12.4/lib/python3.12/site-packages'))
from playwright.sync_api import sync_playwright

failures = []
with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_page(viewport={'width': 1400, 'height': 900})
    pg.goto('http://localhost:5199/', wait_until='networkidle')
    pg.wait_for_function("document.body.dataset.ready === '1'", timeout=20000)
    pg.wait_for_timeout(1500)

    r = pg.evaluate("""() => {
      const xp = window.__xp; const gl = xp.renderer.getContext();
      for (const s of xp.scenes) s.progress = 0;
      const sc = xp.scenes.find(s => s.mod.id === 'spans');
      sc.progress = 0.95;
      for (let i = 0; i < 200; i++) xp.tick(performance.now()/1000 + i*0.0167, 16.7);
      const w = gl.drawingBufferWidth, h = gl.drawingBufferHeight;
      const buf = new Uint8Array(w * h * 4);
      gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, buf);
      // Outline pixels: indigo-bright (blue-led, clearly above background).
      const pts = [];
      for (let y = 0; y < h; y += 2) for (let x = 0; x < w; x += 2) {
        const i = (y * w + x) * 4;
        const rr = buf[i], g = buf[i+1], bl = buf[i+2];
        if (bl > 120 && bl > rr && bl >= g) pts.push([x, y]);
      }
      if (pts.length < 40) return { outlinePts: pts.length };
      let x0 = 1e9, x1 = -1, y0 = 1e9, y1 = -1;
      for (const [x, y] of pts) {
        if (x < x0) x0 = x; if (x > x1) x1 = x;
        if (y < y0) y0 = y; if (y > y1) y1 = y;
      }
      const band = 14;
      const sides = { top: 0, bottom: 0, left: 0, right: 0 };
      for (const [x, y] of pts) {
        if (y - y0 < band) sides.top++;
        if (y1 - y < band) sides.bottom++;
        if (x - x0 < band) sides.left++;
        if (x1 - x < band) sides.right++;
      }
      // Interior: inset well past the edge, must be opaque near-black.
      let inLum = 0, inN = 0;
      for (let y = y0 + 40; y < y1 - 40; y += 6) for (let x = x0 + 60; x < x1 - 60; x += 6) {
        const i = (y * w + x) * 4;
        inLum += buf[i]*0.3 + buf[i+1]*0.6 + buf[i+2]*0.1; inN++;
      }
      return {
        outlinePts: pts.length, bboxW: x1 - x0, bboxH: y1 - y0,
        sides, interiorMeanLum: inN ? +(inLum / inN).toFixed(1) : null,
        barsVisible: sc.ctx.root.children[0].children
          .slice(0, 9).filter(m => m.visible).length,
      };
    }""")
    pg.screenshot(path=os.path.join(os.path.dirname(os.path.abspath(__file__)),
                                    'frames', 'spans-95.png'))
    b.close()

if r['outlinePts'] < 40:
    failures.append(f'outline missing: only {r["outlinePts"]} indigo pixels in frame')
else:
    if r['bboxW'] < 250 or r['bboxH'] < 60:
        failures.append(f'outline bbox too small: {r["bboxW"]}x{r["bboxH"]}')
    # The check the old assertion lacked: every side of the box must carry
    # real outline coverage, in proportion to its length (2px sampling).
    need_h = r['bboxW'] / 2 * 0.55
    need_v = r['bboxH'] / 2 * 0.55
    for side, need in [('top', need_h), ('bottom', need_h), ('left', need_v), ('right', need_v)]:
        if r['sides'][side] < need:
            failures.append(f'outline broken on {side}: {r["sides"][side]} < {need:.0f}')
    if r['interiorMeanLum'] is None or r['interiorMeanLum'] > 14:
        failures.append(f'interior not opaque black (mean lum {r["interiorMeanLum"]})')
    if r['barsVisible'] > 0:
        failures.append(f'{r["barsVisible"]} spans still visible at full collapse')

print(json.dumps({'result': r, 'failures': failures}, indent=1))
sys.exit(1 if failures else 0)
