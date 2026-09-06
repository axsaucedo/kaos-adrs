# Verifying WebGL motion when the display is dimmed or locked

What happened: mid-session the Mac display dimmed, `document.visibilityState` went `hidden`, and Chrome suspended requestAnimationFrame entirely. The sustained-scroll frame measurement returned 8 frames in 15 seconds with 8.3 s gaps, and screenshots came back black or washed grey. None of it was real: the grey wash was the OS dim overlay baked into the capture, and the black frames were the display asleep. The buffer itself was byte-exact correct (clear color read back as 19,20,20 = #131414).

What works headless:

- Expose the Experience singleton (`window.__xp`) and call `xp.tick(now, 16.7)` in a loop. WebGL renders fine with the display off; only rAF is suspended. Forced frames even reach the compositor, so MCP screenshots update.
- Force GPU sync with a 1x1 `gl.readPixels` after N renders to get honest per-frame cost. Result here: 0.4-0.7 ms per full tick+composite per scene.
- Verify motion numerically instead of by eye: step the spring inputs and record trajectories; assert overshoot and settle times per tap.
- Read pixels via `drawImage(glCanvas)` into a 2d canvas to check colors without trusting screenshots.

What does not work headless: anything driven by real gsap ticker time. ScrollTrigger `scrub: 0.6` catches up over wall-clock seconds, so after a reload plus synthetic ticks the scene progress lags far behind scrollY and you screenshot a mid-transition state that looks like a data bug (the lattice looked inverted; it was just mid-rise). Either wait real time with the screen awake, or accept that scrubbed progress is stale.

Rule: check `document.visibilityState` before believing any frame timing, exactly as the phase brief warned.
