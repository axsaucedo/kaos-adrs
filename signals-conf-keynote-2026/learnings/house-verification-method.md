# House verification method

Two assertion habits drifted apart across tracks: the engine track sampled pixels from rendered frames, the spike track asserted numeric readouts in a live tab. Neither alone is sufficient - numeric state can be perfect while the render is grey (the color-space bug lived exactly there), and pixels can pass while the state is nonsense (a NaN grade renders as black and looks like a moody frame). The house method is BOTH, per scene, and it is implemented, not prose: `site-v4/tools/verify.py`.

The loop (headless Playwright on the dev server, uncontended by design):

1. Load fresh, wait for `body[data-ready]`, plus a beat for async assets (gltf).
2. For each scene at progress 0.25 / 0.55 / 0.85, drive `window.__xp` with forced ticks (the ScrollTrigger scrub is bypassed by setting scene progress directly - deliberate, since scrub catch-up needs wall-clock time).
3. Assert per frame:
   - zero page errors and zero console errors across the whole run;
   - framing: top and bottom 3 percent strips stay background-dark (the anti-clipping strip assertion, both edges);
   - presence: mid-progress frame is not empty;
   - numeric: scene weight and grade uniforms finite.
4. Screenshot every driven frame into tools/frames/ so a human can eyeball what the assertions passed.

A scene is not done until `verify.py <sceneId>` exits 0. Scene-specific assertions (stamp pixel counts, grade tint handover values, seam audits) live next to the scene or in its treatment and run on top.

Proof it earns its keep: on their very first run, both new marquee scenes failed it - the reconcile spokes and the citadel explode cloud clipped frame edges at progress values nobody had screenshotted by hand. Three tuning passes later both pass all three progress values. The verifier found in seconds what round 3 learned the slow way.

Also inherited into the verifier: readbacks only in the same JS task as a forced render; thin strokes asserted over regions, not 1px rows; the extension browser reserved for feel passes only.
