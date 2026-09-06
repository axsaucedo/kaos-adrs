# Data-driven geometry needs a fitting pass before anything else

The lattice scene first shipped with 1 cube per 8M pushes and 0.5-unit row spacing: the 2026 column was 20 world units tall against a ~7-unit visible frustum height (fov 38 at z 10). It overflowed the frame and the first screenshot looked broken. Second mistake: the end-of-scene camera dolly (travel 3.0) pushed in close enough to clip the completed chart.

Fix pattern for any data-driven scene: compute the max extent from the data, then pick unit size and group scale so the extreme value fits the frustum at the closest camera position the dolly reaches, not the rest position. Visible height = 2 * z * tan(fov/2); budget the tallest element to ~75% of that.

This bit a second time even after being written down: the first fit was tuned by eye against an early frame, and at full build the 2026 spike (4x the 2020 column) clipped the top at the dolly's closest z. Fit is now COMPUTED in build() from max(counts), closest camera z and fov, with a margin for camera look wobble, and verified by a pixel assertion (top 3 percent strip of the frame must stay background-dark at full progress). Every data-driven scene gets the same computed fit plus strip assertion: the incident mirror and the cost ramp will hit the identical trap otherwise. Judging one scroll depth by eye is not a fit.

Also: a metal object in a dark studio environment is a dark object. The hero slab read as black plastic until the env shell went from 0x0a0a0a to 0x17191c, card intensities went up ~50%, and envMapIntensity to 1.5. Tune the environment before touching the material.
