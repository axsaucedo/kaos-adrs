"""Context-loss restore check: force loseContext/restoreContext at visible
scenes and assert the after-restore frame MATCHES the before-loss frame.

The assertion shape matters: after any recovery path the question is "does it
look like it did before", not "is something on screen". A restore that brings
back geometry as black silhouettes (dead PMREM bakes) passes a non-black
check and still reads as a broken talk. Run with the dev server on :5199.
"""
import json, sys
from playwright.sync_api import sync_playwright

SCENES = sys.argv[1:] or ['incidents', 'hero', '0.1']
THRESHOLD = 3.0  # mean abs channel diff; identical runs measure ~0

FRAME = """((sid) => { const xp=window.__xp, gl=xp.renderer.getContext();
  for (const s of xp.scenes) s.progress = 0;
  xp.scenes.find(s=>s.mod.id===sid).progress = 0.55;
  for (let i=0;i<160;i++) xp.tick(1000 + i*0.0167, 16.7);
  const w=gl.drawingBufferWidth,h=gl.drawingBufferHeight; const out=[];
  for (const fy of [0.25,0.4,0.5,0.6,0.75]) { const row=new Uint8Array(w*4);
    gl.readPixels(0,Math.floor(h*fy),w,1,gl.RGBA,gl.UNSIGNED_BYTE,row);
    for (let x=0;x<w;x+=8) out.push(row[x*4],row[x*4+1],row[x*4+2]); }
  return out; })"""

failures = []
with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_page(viewport={'width': 1400, 'height': 900})
    pg.goto('http://localhost:5199', wait_until='networkidle')
    pg.wait_for_function("() => document.body.dataset.ready === '1'")
    pg.wait_for_timeout(500)
    for sid in SCENES:
        before = pg.evaluate(FRAME, sid)
        pg.evaluate("() => { window.__ext = window.__xp.renderer.getContext()"
                    ".getExtension('WEBGL_lose_context'); window.__ext.loseContext(); }")
        pg.wait_for_timeout(300)
        pg.evaluate("() => window.__ext.restoreContext()")
        pg.wait_for_timeout(1500)
        after = pg.evaluate(FRAME, sid)
        diff = sum(abs(a - c) for a, c in zip(before, after)) / len(before)
        if diff > THRESHOLD:
            failures.append(f'{sid}: restore diverges (meanAbsDiff {diff:.2f})')
    b.close()

print(json.dumps({'scenes': SCENES, 'failures': failures}, indent=1))
sys.exit(1 if failures else 0)
