#!/usr/bin/env python3
"""Sustained frame time across a FULL wheel-driven scroll, on this machine.

Usage:
  python3 tools/frametime.py [--url http://localhost:5299] \
      [--width 1920] [--height 1080] [--dpr 2] [--wheel 800] [--gap 60]

Not a static frame and not a forced-tick benchmark: real wheel events
drive Lenis and the scrub while an rAF recorder captures every frame
delta, attributed to whichever scenes are active (progress in (0,1)).
Reports overall mean / p95 / worst and a per-scene table.

GPU trap, learned here: Playwright Chromium on macOS renders WebGL on
SwiftShader (CPU) by DEFAULT, headed or headless - numbers from that are
fiction. --use-angle=metal (passed by this tool) selects the real GPU;
the tool prints the UNMASKED_RENDERER string and refuses to report if it
still says SwiftShader.

Caveat that stays true no matter what: this is Playwright's Chromium,
not the stage browser, and headless vsync pacing is not a projector.
Treat the numbers as a per-scene cost ranking and a regression tripwire;
the final go/no-go pass belongs on the presenting browser by hand.
"""
import argparse, json, os, statistics, sys
sys.path.insert(0, os.path.expanduser('~/.pyenv/versions/3.12.4/lib/python3.12/site-packages'))
from playwright.sync_api import sync_playwright

ap = argparse.ArgumentParser()
ap.add_argument('--url', default='http://localhost:5299/')
ap.add_argument('--width', type=int, default=1920)
ap.add_argument('--height', type=int, default=1080)
ap.add_argument('--dpr', type=float, default=2)
ap.add_argument('--wheel', type=int, default=800, help='wheel delta px per burst')
ap.add_argument('--gap', type=int, default=60, help='ms between bursts')
args = ap.parse_args()

with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=metal'])
    ctx = b.new_context(viewport={'width': args.width, 'height': args.height},
                        device_scale_factor=args.dpr)
    pg = ctx.new_page()
    errors = []
    pg.on('pageerror', lambda e: errors.append(str(e)))
    pg.goto(args.url, wait_until='networkidle')
    pg.wait_for_function("document.body.dataset.ready === '1'", timeout=20000)
    pg.wait_for_timeout(2000)

    renderer = pg.evaluate("""() => {
      const gl = document.createElement('canvas').getContext('webgl2');
      const ext = gl.getExtension('WEBGL_debug_renderer_info');
      return gl.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER);
    }""")
    if 'SwiftShader' in renderer:
        print(json.dumps({'error': 'software renderer - numbers would be fiction',
                          'renderer': renderer}))
        sys.exit(1)

    pg.evaluate("""() => {
      window.__ft = { frames: [], last: performance.now(), on: true };
      const tick = (t) => {
        const xp = window.__xp;
        let label = 'none';
        if (xp && xp.scenes) {
          const act = xp.scenes.filter(s => s.progress > 0 && s.progress < 1)
                               .map(s => (s.mod && s.mod.id) || '?');
          if (act.length) label = act.join('+');
        }
        window.__ft.frames.push([t - window.__ft.last, label]);
        window.__ft.last = t;
        if (window.__ft.on) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }""")

    pg.mouse.move(args.width // 2, args.height // 2)
    max_y = pg.evaluate("() => document.body.scrollHeight - innerHeight")
    stalled = 0
    while True:
        pg.mouse.wheel(0, args.wheel)
        pg.wait_for_timeout(args.gap)
        y = pg.evaluate("() => scrollY")
        if y >= max_y - 4:
            break
        stalled = stalled + 1 if y == 0 else 0
        if stalled > 50:
            break
    pg.wait_for_timeout(1200)  # let the tail settle while still recording
    frames = pg.evaluate("() => { window.__ft.on = false; return window.__ft.frames; }")
    b.close()

frames = frames[5:]  # discard recorder warm-up
dts = sorted(f[0] for f in frames)
def pct(q):
    return dts[min(len(dts) - 1, int(q * len(dts)))]
per = {}
for dt, label in frames:
    per.setdefault(label, []).append(dt)
table = sorted(
    ({'scene': k, 'frames': len(v), 'mean': round(statistics.mean(v), 2),
      'p95': round(sorted(v)[min(len(v) - 1, int(0.95 * len(v)))], 2),
      'worst': round(max(v), 2)} for k, v in per.items()),
    key=lambda r: -r['worst'])
print(json.dumps({
    'renderer': renderer,
    'resolution': f"{args.width}x{args.height}@{args.dpr}x",
    'frames': len(dts),
    'meanMs': round(statistics.mean(dts), 2),
    'p95Ms': round(pct(0.95), 2),
    'worstMs': round(dts[-1], 2),
    'over33ms': sum(1 for d in dts if d > 33.4),
    'perScene': table,
    'pageErrors': errors[:5],
}, indent=1))
