#!/usr/bin/env python3
"""Offline regression check: the talk must run with the network cable cut.

Usage: python3 tools/offline_check.py [--url http://localhost:5299/]
Exit 0 = clean. Exit 1 = a remote dependency crept back in.

Loads the built site with every non-localhost request aborted, scrolls a
few screens, and fails on:
  - any attempted remote request (fonts, CDNs, analytics, remote assets);
  - any failed request or console/page error;
  - fewer than 4 loaded webfonts (document.fonts is the only honest
    check - document.fonts.check() returns true on fallback fonts).

History: the Google Fonts stylesheet was found as the site's only remote
dependency on 2026-09-06 and self-hosted. This tool exists because the
next remote dependency will also work in every rehearsal on wifi and
fail on stage. Run it after any change to index.html or asset loading.
"""
import argparse, json, os, sys
sys.path.insert(0, os.path.expanduser('~/.pyenv/versions/3.12.4/lib/python3.12/site-packages'))
from playwright.sync_api import sync_playwright

ap = argparse.ArgumentParser()
ap.add_argument('--url', default='http://localhost:5299/')
args = ap.parse_args()

remote, failed, errors = [], [], []
with sync_playwright() as p:
    b = p.chromium.launch()
    ctx = b.new_context(viewport={'width': 1728, 'height': 1080})
    def route(r):
        if r.request.url.startswith(('http://localhost', 'http://127.0.0.1')):
            r.continue_()
        else:
            remote.append(r.request.url)
            r.abort('internetdisconnected')
    ctx.route('**/*', route)
    pg = ctx.new_page()
    pg.on('pageerror', lambda e: errors.append(str(e)))
    pg.on('console', lambda m: errors.append(m.text) if m.type == 'error' else None)
    pg.on('requestfailed', lambda r: failed.append(r.url))
    pg.goto(args.url, wait_until='load')
    try:
        pg.wait_for_function("document.body.dataset.ready === '1'", timeout=20000)
    except Exception:
        errors.append('body[data-ready] never set')
    pg.wait_for_timeout(2500)
    # scroll a few screens so lazily-loaded assets get requested too
    for k in range(6):
        pg.evaluate("(k) => window.scrollTo(0, k * innerHeight * 4)", k)
        pg.wait_for_timeout(400)
    fonts = pg.evaluate(
        "() => [...document.fonts].filter(f => f.status === 'loaded').length")
    b.close()

ok = not remote and not failed and not errors and fonts >= 4
print(json.dumps({'ok': ok, 'remoteAttempts': remote, 'failedRequests': failed,
                  'loadedWebfonts': fonts, 'errors': errors[:10]}, indent=1))
sys.exit(0 if ok else 1)
