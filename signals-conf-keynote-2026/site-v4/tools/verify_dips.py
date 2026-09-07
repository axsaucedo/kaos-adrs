#!/usr/bin/env python3
"""Transition variety assertion (dress rehearsal finding #4).

Every scene handover used to dip through the same near-black beat; the
incidents entry held a single faint line on black for a full beat. Scenes
may declare dipFloor so continuous-story handovers only dim. This asserts
the three transition languages stay distinct at the swap moment:
shallow dip (ledger block), dim handover (incidents), and NO dip at act
boundaries - the divider hue shutter replaced the act-scale full dip
outright (learnings/act-divider.md: additive, never dark), so the third
assertion is that the canvas stays bright across a divider boundary.

Run with the dev server up on :5199. Exit 1 on any failure.
"""
import json, os, sys
sys.path.insert(0, os.path.expanduser('~/.pyenv/versions/3.12.4/lib/python3.12/site-packages'))
from playwright.sync_api import sync_playwright

failures = []
with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_page(viewport={'width': 1400, 'height': 900})
    errs = []
    pg.on('pageerror', lambda e: errs.append(str(e)))
    pg.goto('http://localhost:5199/', wait_until='networkidle')
    pg.wait_for_function("document.body.dataset.ready === '1'", timeout=20000)
    pg.wait_for_timeout(1000)

    def swap_opacity(a, bname):
        return pg.evaluate("""([a, bname]) => {
          const xp = window.__xp;
          for (const s of xp.scenes) s.progress = 0;
          xp.scenes.find(s => s.mod.id === a).progress = 0.995;
          xp.scenes.find(s => s.mod.id === bname).progress = 0.005;
          for (let i = 0; i < 400; i++) xp.tick(performance.now()/1000 + i*0.0167, 16.7);
          return +xp.canvas.style.opacity;
        }""", [a, bname])

    d = {'1.3->1.4': swap_opacity('1.3', '1.4'),
         '1.1->1.2': swap_opacity('1.1', '1.2'),
         '2.6->D3': swap_opacity('2.6', 'D3')}
    b.close()

if d['1.3->1.4'] < 0.3:
    failures.append(f"incidents entry dips to black again ({d['1.3->1.4']})")
if d['1.1->1.2'] < 0.25:
    failures.append(f"ledger block dips to black again ({d['1.1->1.2']})")
if d['2.6->D3'] < 0.8:
    failures.append(f"divider boundary dips - the shutter must replace the dip ({d['2.6->D3']})")
if errs:
    failures.append(f'page errors: {errs[:3]}')

print(json.dumps({'swaps': d, 'failures': failures}, indent=1))
sys.exit(1 if failures else 0)
