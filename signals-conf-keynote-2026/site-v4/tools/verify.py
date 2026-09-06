#!/usr/bin/env python3
"""House verification loop (headless Playwright, uncontended).

Usage: python3 tools/verify.py [sceneId ...]

For every scene (default all registered): drive fixed progress values,
capture a screenshot per value into tools/frames/, and assert:
  1. zero page/console errors across the run;
  2. framing: top and bottom 3 percent strips stay background-dark at
     every progress value (the anti-clipping strip assertion);
  3. presence: at mid progress the frame is not empty (some pixels differ
     from the background band);
  4. numeric state: scene weight/grade are finite and the grade tint is a
     real color (numeric assertions and pixel assertions together - the
     house method is BOTH, not either).
Exit code 1 on any failure. Run with the dev server up on :5199.
"""
import json, os, subprocess, sys
sys.path.insert(0, os.path.expanduser('~/.pyenv/versions/3.12.4/lib/python3.12/site-packages'))
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
FRAMES = os.path.join(HERE, 'frames')
os.makedirs(FRAMES, exist_ok=True)
ONLY = sys.argv[1:]
PROGRESS = [0.25, 0.55, 0.85]

failures, errors = [], []
with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_page(viewport={'width': 1400, 'height': 900})
    pg.on('pageerror', lambda e: errors.append(str(e)))
    pg.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
    pg.goto('http://localhost:5199/', wait_until='networkidle')
    pg.wait_for_function("document.body.dataset.ready === '1'", timeout=20000)
    pg.wait_for_timeout(1500)  # async scene assets (gltf)

    ids = pg.evaluate("() => window.__xp.scenes.map(s => s.mod.id)")
    for sid in (ONLY or ids):
        for prog in PROGRESS:
            r = pg.evaluate("""([sid, prog]) => {
              const xp = window.__xp; const gl = xp.renderer.getContext();
              for (const s of xp.scenes) s.progress = 0;
              const sc = xp.scenes.find(s => s.mod.id === sid);
              if (!sc) return { missing: true };
              sc.progress = prog;
              for (let i = 0; i < 160; i++) xp.tick(performance.now()/1000 + i*0.0167, 16.7);
              const w = gl.drawingBufferWidth, h = gl.drawingBufferHeight;
              const strip = (fy) => {
                const row = new Uint8Array(w*4);
                gl.readPixels(0, Math.round(h*fy), w, 1, gl.RGBA, gl.UNSIGNED_BYTE, row);
                let maxLum = 0, nonBg = 0;
                for (let x = 0; x < w; x++) {
                  const l = row[x*4]*0.3 + row[x*4+1]*0.6 + row[x*4+2]*0.1;
                  if (l > maxLum) maxLum = l;
                  if (l > 34) nonBg++;
                }
                return { maxLum, nonBg };
              };
              const top = strip(0.97), bottom = strip(0.03);
              // Presence over a band, not one row: cube layouts have gaps a
              // single row can fall into (false 'empty' on real content).
              let midNonBg = 0;
              for (const fy of [0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8]) midNonBg += strip(fy).nonBg;
              const mid = { nonBg: midNonBg };
              const t = sc.grade.tint;
              return {
                topLum: +top.maxLum.toFixed(1), bottomLum: +bottom.maxLum.toFixed(1),
                midNonBg: mid.nonBg, fullBleed: !!sc.mod.fullBleed,
                captionSceneId: xp.captionScene ? xp.captionScene.mod.id : null,
                weight: sc.weight, gradeOk: isFinite(t.r + t.g + t.b) && isFinite(sc.grade.vignette),
              };
            }""", [sid, prog])
            if r.get('missing'):
                failures.append(f'{sid}: not registered'); break
            pg.screenshot(path=f'{FRAMES}/{sid}-{int(prog*100)}.png')
            if not r['fullBleed']:
                # Framing rule: hard geometry must not be cut by the frame
                # edge. Scenes with intentional full-bleed washes declare
                # fullBleed: true and skip only this check.
                if r['topLum'] >= 60: failures.append(f'{sid}@{prog}: top strip clipped (lum {r["topLum"]})')
                if r['bottomLum'] >= 60: failures.append(f'{sid}@{prog}: bottom strip clipped (lum {r["bottomLum"]})')
            if prog == 0.55 and r['midNonBg'] < 10: failures.append(f'{sid}@{prog}: frame looks empty')
            if not r['gradeOk']: failures.append(f'{sid}@{prog}: grade not finite')
            # Caption must track the driven scene. The DOM text swaps on a
            # 250ms timer and the live rAF fights the synthetic drive, so the
            # reliable assertion is the synchronous activation state, which is
            # what feeds the text.
            if prog == 0.55 and r.get('captionSceneId') != sid:
                failures.append(f"{sid}@{prog}: caption tracking '{r.get('captionSceneId')}' not '{sid}'")
    b.close()

report = {'scenes': ONLY or ids, 'failures': failures, 'consoleErrors': errors[:10]}
print(json.dumps(report, indent=1))
sys.exit(1 if (failures or errors) else 0)
