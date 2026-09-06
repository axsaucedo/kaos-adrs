#!/usr/bin/env python3
"""Static fallback exporter: if WebGL dies on stage, the talk continues.

Usage:
  python3 tools/export_fallback.py [--url http://localhost:5299] \
      [--width 1920] [--height 1080] [--frames 0.5,0.85]

Scrolls the REAL page (not forced scene ticks) to fixed depths inside
every <section>, waits for the scrub to settle, and screenshots the
composed result - canvas AND the DOM copy layer, exactly what the
audience would have seen at that depth. Writes:

  fallback/NN-<scene>-<frame>.png   one per section per depth
  fallback/index.html               self-contained slideshow, works from
                                    file:// with zero network and zero JS
                                    dependencies; right/space/click
                                    advance, left goes back, UP/DOWN jump
                                    a whole scene, F for fullscreen

Depths default to 0.5 and 0.85 - a rehearsal walk of the exported deck
found every 0.2-depth frame lands mid-build (scene barely entered,
near-empty) and wastes a keypress under stress. Two settled frames per
scene tell the story; pass --frames to override.

THE TEN-SECOND DRILL (rehearse once before Thursday):
  BEFORE the talk: open fallback/index.html in a second tab of the same
  browser, press F once to test, leave it on frame 1.
  If the canvas dies mid-talk: Cmd+Tab is wrong (same browser) - it is
  Cmd+` or Ctrl+Tab to the fallback tab, F, DOWN-arrow to the current
  scene by its caption. That is the whole drill.
  Backup if the tab is gone: Cmd+O, site-v4/fallback/index.html.

Run this after every content change; stale fallback frames are worse
than none, because nobody checks them until the moment they are needed.
"""
import argparse, json, os, re, sys
sys.path.insert(0, os.path.expanduser('~/.pyenv/versions/3.12.4/lib/python3.12/site-packages'))
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.normpath(os.path.join(HERE, '..', 'fallback'))

ap = argparse.ArgumentParser()
ap.add_argument('--url', default='http://localhost:5299/')
ap.add_argument('--width', type=int, default=1920)
ap.add_argument('--height', type=int, default=1080)
ap.add_argument('--frames', default='0.5,0.85')
args = ap.parse_args()
FRACS = [float(f) for f in args.frames.split(',')]

os.makedirs(OUT, exist_ok=True)
for f in os.listdir(OUT):
    if f.endswith('.png'):
        os.remove(os.path.join(OUT, f))

shots, errors = [], []
with sync_playwright() as p:
    b = p.chromium.launch()
    pg = b.new_page(viewport={'width': args.width, 'height': args.height})
    pg.on('pageerror', lambda e: errors.append(str(e)))
    pg.goto(args.url, wait_until='networkidle')
    try:
        pg.wait_for_function("document.body.dataset.ready === '1'", timeout=20000)
    except Exception:
        pass  # export what renders anyway - a degraded frame beats none
    pg.wait_for_timeout(2000)  # async assets (gltf)

    sections = pg.evaluate("""() =>
      [...document.querySelectorAll('section')].map((s, i) => ({
        i,
        id: s.dataset.scene || s.className.split(' ')[0] || ('section' + i),
        top: s.offsetTop,
        height: s.offsetHeight,
      }))""")

    n = 0
    for sec in sections:
        travel = max(0, sec['height'] - args.height)
        fracs = FRACS if travel > 0 else [0.0]  # intro/outro: one frame
        for f in fracs:
            y = sec['top'] + travel * f
            pg.evaluate("(y) => window.scrollTo(0, y)", y)
            pg.wait_for_timeout(900)  # scrub 0.6 catch-up + springs settle
            slug = re.sub(r'[^a-z0-9-]', '-', sec['id'].lower())
            name = f"{n:02d}-{slug}-{int(f*100):02d}.png"
            pg.screenshot(path=os.path.join(OUT, name))
            shots.append({'file': name, 'scene': sec['id'], 'frac': f,
                          'first': f == fracs[0]})
            n += 1
    b.close()

html = """<!doctype html>
<html><head><meta charset="utf-8"><title>Signals 2026 - fallback</title>
<style>
  html, body { margin: 0; height: 100%; background: #131414; }
  img { position: fixed; inset: 0; width: 100%; height: 100%;
        object-fit: contain; display: none; }
  img.on { display: block; }
  #n { position: fixed; right: 12px; bottom: 8px; z-index: 2;
       font: 12px monospace; color: rgba(244,242,238,.35); }
</style></head><body>
""" + "\n".join(
    f'<img src="{s["file"]}" alt="{s["scene"]} {s["frac"]}">' for s in shots
) + """
<div id="n"></div>
<script>
  var imgs = document.querySelectorAll('img'), i = 0;
  function show(k) {
    i = Math.max(0, Math.min(imgs.length - 1, k));
    for (var j = 0; j < imgs.length; j++) imgs[j].className = j === i ? 'on' : '';
    document.getElementById('n').textContent =
      (i + 1) + ' / ' + imgs.length + '  ' + imgs[i].alt;
  }
  var starts = STARTS;  // first-frame index of every scene
  function jumpScene(dir) {
    if (dir > 0) {
      for (var k = 0; k < starts.length; k++)
        if (starts[k] > i) return show(starts[k]);
      return show(imgs.length - 1);
    }
    for (var k = starts.length - 1; k >= 0; k--)
      if (starts[k] < i) return show(starts[k]);
    return show(0);
  }
  addEventListener('keydown', function (e) {
    if (e.key === 'ArrowRight' || e.key === ' ' || e.key === 'PageDown') show(i + 1);
    else if (e.key === 'ArrowLeft' || e.key === 'Backspace' ||
             e.key === 'PageUp') show(i - 1);
    else if (e.key === 'ArrowDown') jumpScene(1);
    else if (e.key === 'ArrowUp') jumpScene(-1);
    else if (e.key === 'f' || e.key === 'F')
      document.documentElement.requestFullscreen();
    else if (e.key === 'Home') show(0);
    else if (e.key === 'End') show(imgs.length - 1);
    else return;
    e.preventDefault();
  });
  addEventListener('click', function () { show(i + 1); });
  show(0);
</script></body></html>
"""
starts = [k for k, s2 in enumerate(shots) if s2['first']]
html = html.replace('STARTS', json.dumps(starts))
with open(os.path.join(OUT, 'index.html'), 'w') as fh:
    fh.write(html)

print(json.dumps({'frames': len(shots), 'out': OUT, 'pageErrors': errors[:5]},
                 indent=1))
