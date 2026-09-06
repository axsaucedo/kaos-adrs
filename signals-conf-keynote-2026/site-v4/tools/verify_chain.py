import json, os
from playwright.sync_api import sync_playwright

SP = os.environ['SP']
errors = []
with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_page(viewport={'width': 1400, 'height': 900})
    pg.on('pageerror', lambda e: errors.append(str(e)))
    pg.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
    pg.goto('http://localhost:5199/', wait_until='networkidle')
    pg.wait_for_function("document.body.dataset.ready === '1'", timeout=15000)

    def drive(sid, progress, ticks=160):
        pg.evaluate("""([sid, progress, ticks]) => {
          const xp = window.__xp;
          const sc = xp.scenes.find(s => s.mod.id === sid);
          sc.progress = progress;
          for (let i = 0; i < ticks; i++) xp.tick(performance.now()/1000 + i*0.0167, 16.7);
        }""", [sid, progress, ticks])

    drive('chain', 0.62)
    pg.screenshot(path=f'{SP}/chain-mid.png')
    drive('chain', 0.92, 200)
    pg.screenshot(path=f'{SP}/chain-end.png')

    result = pg.evaluate("""() => {
      const xp = window.__xp;
      const gl = xp.renderer.getContext();
      for (let i = 0; i < 5; i++) xp.tick(performance.now()/1000 + i*0.0167, 16.7);
      const w = gl.drawingBufferWidth, h = gl.drawingBufferHeight;
      let green = 0;
      for (const fy of [0.42, 0.48, 0.52, 0.58]) {
        const row = new Uint8Array(w*4);
        gl.readPixels(0, Math.round(h*fy), w, 1, gl.RGBA, gl.UNSIGNED_BYTE, row);
        for (let x = 0; x < w; x++) {
          const r = row[x*4], g = row[x*4+1], bl = row[x*4+2];
          if (g > 120 && g > r*1.5 && g > bl*1.2) green++;
        }
      }
      const sc = xp.scenes.find(s => s.mod.id === 'chain');
      const principal = sc.ctx.root.children[0].children[0].material.opacity;
      return { greenPx: green, principalOpacity: +principal.toFixed(2) };
    }""")
    print(json.dumps({'result': result, 'errors': errors}))
    b.close()
