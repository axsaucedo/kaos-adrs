# Motion spine: what the four required parameters plus springs actually measure as

The engine (site-v4/src/core/motion.js, spring.js, experience.js) makes window, ease, lag and travel required on every channel; construction throws if any is missing. This is deliberate: the v3 complaint (aggressive, uniform, backgrounds jumping) was four separate problems and defaulting any of them recreates uniform motion silently.

Verified numbers from the built engine, stepped at 60 fps:

- Spring taps (Juckett second-order, oryzo tunings): `crisp` (2, 1, 1) reaches 92% in 0.2 s, zero overshoot. `settle` (1.35, 0.5, 1.25) peaks at 121% and needs ~1.2 s to be still. `wobble` (1, 0.3, 2) peaks at 146% and is still ringing at 2 s. One pointer input, three genuinely different physics, no authored staggers.
- Velocity-dependent friction: implemented by modulating Lenis lerp per frame from lambda 9 (rest) to 5 (above 0.05 viewport-heights per frame), i.e. effective lerp 0.139 -> 0.08. A hard flick coasts roughly 1.7x further per unit decay than a nudge. Lenis has no native friction hook; per-frame `lenis.options.lerp` assignment works.
- Camera look: lambda 5 at rest, and `max(|scrollVel|*10, alpha)` snaps it tight during fast scroll so the view never swims. One line, works as advertised in the teardown.
- Channel lags used in the proof scenes: fg 0.10, mid 0.24-0.28, bg 0.50-0.55 s tau; bg travel 10-15% of fg travel. The type scene demonstrates the layering most clearly.

Trap encoded and hit once anyway: do not stack two strong easings. The lattice drives per-cube windows with smootherstep, so its master build channel must be linear; when both were eased the growth read as a long pause then a rush.
