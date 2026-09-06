#!/usr/bin/env python3
"""Contact sheet: every scene at a settled progress, in one grid image.

Usage: python3 spikes/contact_sheet.py [progress]   (default 0.55)
Needs the dev server up on :5199. Writes spikes/contact-sheet.png.

Why this exists. The ledger block shipped seven consecutive scenes sharing one
identical blue glow - same size, same position, same tint - and it took a full
end-to-end watch-through by a person to notice. In a grid of thumbnails it is
obvious in about two seconds. A watch-through costs forty minutes and catches
runs of identical scenes; a grid costs one command and also catches scenes that
resemble each other while sitting far apart, which a watch-through does not,
because nobody holds scene 3 in their head by the time they reach scene 19.

It is deliberately not an assertion. There is no threshold at which two scenes
are "too similar" - that is a judgement, and the point of the grid is to put the
judgement in front of a person cheaply, not to automate it away. The similarity
numbers it prints are a reading aid for where to look first, nothing more.

--use-angle=metal is not optional: Playwright's Chromium defaults to the
SwiftShader software renderer on macOS, which produces a plausible image with
the wrong lighting, and a contact sheet made of subtly wrong frames is worse
than none.
"""
import os, sys
sys.path.insert(0, os.path.expanduser('~/.pyenv/versions/3.12.4/lib/python3.12/site-packages'))
from playwright.sync_api import sync_playwright
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, 'contact-sheet.png')
SHOTS = os.path.join(HERE, '.contact-frames')
os.makedirs(SHOTS, exist_ok=True)
PROG = float(sys.argv[1]) if len(sys.argv) > 1 else 0.55
COLS, CELL_W = 5, 384

frames = []
with sync_playwright() as p:
    b = p.chromium.launch(args=['--use-angle=metal'])
    pg = b.new_page(viewport={'width': 1400, 'height': 900})
    pg.goto('http://localhost:5199/', wait_until='networkidle')
    pg.wait_for_function("document.body.dataset.ready === '1'", timeout=20000)
    pg.wait_for_timeout(1500)

    renderer = pg.evaluate("() => { const g = window.__xp.renderer.getContext();"
                           " const d = g.getExtension('WEBGL_debug_renderer_info');"
                           " return d ? g.getParameter(d.UNMASKED_RENDERER_WEBGL) : 'unknown'; }")
    if 'SwiftShader' in renderer or 'Software' in renderer:
        sys.exit(f'refusing to build a sheet on a software renderer: {renderer}')
    print(f'renderer: {renderer}')

    ids = pg.evaluate("() => window.__xp.scenes.map(s => s.mod.id)")
    for sid in ids:
        # Scroll to the scene rather than setting its progress directly. Setting
        # progress bypasses ScrollTrigger, so the DOM copy layer never updates
        # and every cell carries the hero's opening title - which reads as a
        # glaring bug in the build and is entirely an artifact of the harness.
        # The frames have to be produced the way a viewer produces them.
        pg.evaluate("""([sid, prog]) => {
          const sec = document.querySelector(`section[data-scene="${sid}"]`);
          if (sec) {
            const run = Math.max(1, sec.offsetHeight - window.innerHeight);
            window.scrollTo(0, sec.offsetTop + run * prog);
          } else {
            const xp = window.__xp;
            const sc = xp.scenes.find(s => s.mod.id === sid);
            if (sc) sc.progress = prog;
          }
        }""", [sid, PROG])
        pg.wait_for_timeout(900)  # let the scrub and the reveal ramps settle
        path = os.path.join(SHOTS, f'{sid}.png')
        pg.screenshot(path=path)
        frames.append((sid, path))
    b.close()

rows = (len(frames) + COLS - 1) // COLS
cell_h = int(CELL_W * 900 / 1400)
sheet = Image.new('RGB', (COLS * CELL_W, rows * cell_h), (19, 20, 20))
thumbs = []
for i, (sid, path) in enumerate(frames):
    im = Image.open(path).convert('RGB').resize((CELL_W, cell_h))
    sheet.paste(im, ((i % COLS) * CELL_W, (i // COLS) * cell_h))
    thumbs.append((sid, im.resize((32, 20))))
sheet.save(OUT)
print(f'{len(frames)} scenes at progress {PROG} -> {OUT}')

# Reading aid only: nearest neighbour by mean absolute pixel difference on a
# 32x20 thumbnail. Says "these two look alike", never "this is wrong".
print('\nclosest pairs (look here first, then judge with your eyes):')
pairs = []
for i in range(len(thumbs)):
    for j in range(i + 1, len(thumbs)):
        a, b_ = list(thumbs[i][1].getdata()), list(thumbs[j][1].getdata())
        d = sum(abs(x[0]-y[0]) + abs(x[1]-y[1]) + abs(x[2]-y[2]) for x, y in zip(a, b_)) / (len(a) * 3)
        pairs.append((d, thumbs[i][0], thumbs[j][0]))
for d, x, y in sorted(pairs)[:8]:
    print(f'  {d:6.2f}  {x} / {y}')
