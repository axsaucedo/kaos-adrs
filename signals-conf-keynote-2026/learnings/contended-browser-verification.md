# When the verification browser becomes contended, move to headless

Mid-round the shared Chrome MCP tab group became actively contended: another session's research kept navigating the tab this session had used all day (to Gartner, METR, OpenAI pages), and JavaScript execution permission for localhost was revoked at the extension level. Fighting another agent for a tab wastes rounds and touching a human's active browser is wrong anyway.

The uncontended path that worked: Python Playwright (installed under pyenv 3.12.4, not as an npm package - `npx playwright --version` answers from a shim and misleads; check `import playwright` per pyenv version). Headless Chromium loads the Vite page fresh, `window.__xp` gives the same forced-tick driving as the extension console did, screenshots go to files, and pixel assertions run either in-page via readPixels or on the saved PNG with PIL. No visibility throttling, no stale compositor frames, no permission prompts, fully repeatable. `site-v4/tools/verify_chain.py` is the template.

Assertion gotcha found here: 1px row scans miss thin hollow geometry (a stamp ring's stroke is 3-4px and a horizontal row can pass through its hollow center). When asserting on thin strokes, count over a 2D region or the whole saved frame, not single rows.

Rule: the extension loop is for judging feel in the owner's real browser; the Playwright loop is for assertions. Do not use the shared tab group for assertions again.
