#!/usr/bin/env python3
"""Ledger glow distinctness assertion (dress rehearsal finding #1).

Seven consecutive ledger scenes shared ONE identical blue radial glow, which
read as one slide repeated seven times. This asserts the fix stays fixed:
for every ledger scene at mid progress, the glow band (dim non-background
pixels, i.e. the wash rather than the bright cubes) must differ from every
other ledger scene in EITHER chroma (normalized rgb) or seat (centroid),
and the glow must not be brighter than the brightest object pixels.

Run with the dev server up on :5199. Exit 1 on any failure.
"""
import json, os, sys
sys.path.insert(0, os.path.expanduser('~/.pyenv/versions/3.12.4/lib/python3.12/site-packages'))
from playwright.sync_api import sync_playwright

LEDGER = ['0.1', '1.2', '2.7', '3.5', '3.7', '3.11', '5.3']
failures = []

with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_page(viewport={'width': 1400, 'height': 900})
    pg.goto('http://localhost:5199/', wait_until='networkidle')
    pg.wait_for_function("document.body.dataset.ready === '1'", timeout=20000)
    pg.wait_for_timeout(1500)

    stats = {}
    for sid in LEDGER:
        r = pg.evaluate("""(sid) => {
          const xp = window.__xp; const gl = xp.renderer.getContext();
          for (const s of xp.scenes) s.progress = 0;
          const sc = xp.scenes.find(s => s.mod.id === sid);
          if (!sc) return { missing: true };
          sc.progress = 0.55;
          for (let i = 0; i < 160; i++) xp.tick(performance.now()/1000 + i*0.0167, 16.7);
          const w = gl.drawingBufferWidth, h = gl.drawingBufferHeight;
          const buf = new Uint8Array(w * h * 4);
          gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, buf);
          // Glow band: above background, below object brightness. Sample a
          // coarse grid; centroid in frame fractions, chroma normalized.
          let n = 0, sr = 0, sg = 0, sb = 0, sx = 0, sy = 0, glowMax = 0, objMax = 0;
          for (let y = 0; y < h; y += 6) for (let x = 0; x < w; x += 6) {
            const i = (y * w + x) * 4;
            const r = buf[i], g = buf[i+1], bl = buf[i+2];
            const lum = r*0.3 + g*0.6 + bl*0.1;
            if (lum > objMax) objMax = lum;
            if (lum < 30 || lum > 110) continue;
            n++; sr += r; sg += g; sb += bl; sx += x / w; sy += y / h;
            if (lum > glowMax) glowMax = lum;
          }
          if (!n) return { empty: true };
          const t = sr + sg + sb;
          return { cr: sr/t, cg: sg/t, cb: sb/t, cx: sx/n, cy: sy/n,
                   glowMax, objMax, band: n };
        }""", sid)
        if r.get('missing'): failures.append(f'{sid}: not registered'); continue
        if r.get('empty'): failures.append(f'{sid}: no glow band pixels at all'); continue
        stats[sid] = r
        # The glow must not be the brightest thing in frame: the data is the
        # subject, the wash is furniture.
        if r['glowMax'] >= r['objMax']:
            failures.append(f'{sid}: glow band ({r["glowMax"]:.0f}) outshines objects ({r["objMax"]:.0f})')
    b.close()

ids = [s for s in LEDGER if s in stats]
for i in range(len(ids)):
    for j in range(i + 1, len(ids)):
        a, c = stats[ids[i]], stats[ids[j]]
        chroma = abs(a['cr']-c['cr']) + abs(a['cg']-c['cg']) + abs(a['cb']-c['cb'])
        seat = ((a['cx']-c['cx'])**2 + (a['cy']-c['cy'])**2) ** 0.5
        if chroma < 0.04 and seat < 0.06:
            failures.append(
                f'{ids[i]} vs {ids[j]}: glows indistinct (chroma {chroma:.3f}, seat {seat:.3f})')

print(json.dumps({'stats': {k: {kk: round(vv, 3) for kk, vv in v.items()} for k, v in stats.items()},
                  'failures': failures}, indent=1))
sys.exit(1 if failures else 0)
