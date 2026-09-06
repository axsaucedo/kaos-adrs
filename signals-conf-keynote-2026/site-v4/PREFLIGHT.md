# Preflight - run this in the room, in this order

Print this. Takes about five minutes. Everything here has bitten someone.

## The night before

- [ ] Rebuild and re-export the fallback against the final content:
      `npx vite build && npx vite preview --port 5299` then
      `python3 tools/frametime.py` (want: p95 close to 10 ms, no new spikes) and
      `python3 tools/export_fallback.py`
- [ ] Open `fallback/index.html`, walk it end to end once with the arrow
      keys. Every scene present, captions right, nothing mid-build.
- [ ] Charge the laptop.

## In the room, before the audience

- [ ] Plug into POWER. Battery = dimming + throttling; a dimmed display
      has frozen rAF outright before.
- [ ] Plug in the projector, MIRROR the display (do not extend).
      Glance at the projector: whole frame visible, nothing cut off at
      the edges. 16:9, 16:10 and even 4:3 are all verified fine.
- [ ] Wifi OFF. The site needs nothing, and this kills captive-portal
      popups, sync dialogs and update prompts at the source.
- [ ] `caffeinate -dis` in a terminal, leave it running (or Amphetamine).
- [ ] Do Not Disturb ON (Control Center -> Focus). Check Slack, Teams
      and Zoom are actually QUIT, not just closed - they also fight for
      the GPU.
- [ ] Start the site: `npx vite preview --port 5299` and open
      `http://localhost:5299` in a fresh browser window.
- [ ] Cmd+0. Page zoom must be exactly 100% - zoom rescales every
      clamp() and vw unit in the deck.
- [ ] Reduce Motion: no action needed either way. Verified: the site
      scrolls identically with it on.
- [ ] Open `fallback/index.html` in a SECOND TAB of the same window.
      Press F once to test fullscreen, Esc, leave it on frame 1.
- [ ] WARM PASS: scroll the whole talk once, top to bottom, at talking
      pace. This uploads every texture and compiles every scene so the
      first real entry does not hitch. Scroll back to the top.

## If the canvas dies mid-talk

Black canvas, text still visible, no error: this is WebGL context loss.
It does NOT come back on its own.

1. Ctrl+Tab (or Cmd+`) to the fallback tab.
2. F for fullscreen.
3. DOWN arrow jumps a scene at a time - read the caption bottom-left,
   land on where you were.
4. Keep talking. Right arrow / space advances a frame, up/down moves by
   scene. Nobody in the audience knows this was not the plan.

First try after the talk, not during: reload the site tab (Cmd+R) - a
fresh page gets a fresh GL context and the scroll position is one flick
away.
