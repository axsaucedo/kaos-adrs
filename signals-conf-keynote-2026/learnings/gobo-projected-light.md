# Gobo projected light: the last Oryzo mechanism, reproduced in one SpotLight

Spike: `spikes/spike-gobo-light.html`, verified in Chrome 2026-09-06. Oryzo projects patterned light (`u_goboProjectionMatrix`, `u_goboTexture`) whose position rides the slow, heavily underdamped spring tap (1.0, 0.3, 2.0), so lighting wobbles behind the cursor and keeps moving after everything else settles.

## Verdict

Fully reproducible on stock three with zero shader work: `SpotLight.map` projects a procedural canvas gobo (blinds pattern) outright. Verified numerically:

- **Projection is real:** 4 light-dark transitions along a 48-pixel probe strip on the wall with the map, 1 without. (Measurement trap recorded: luminance *variance* is the wrong check - a bare spotlight's radial falloff has plenty of variance; *alternation count* is the signature only a pattern can produce.)
- **The lag regime has numbers:** on a step input the crisp tap (2.0, 1.0, 1.0) settles at 0.72 s while the gobo tap is still moving at 6.7 units/s, and it keeps moving for another 2.73 s. That sweep of patterned light past an already-settled subject is the "lighting arrives last" depth cue.

## Integration cost

One `SpotLight` with a canvas gobo texture, plus one extra spring tap at (1.0, 0.3, 2.0) subscribed to the pointer - both forms the engine already has. This closes the loop on the spring-audit finding: the missing third tap now has its intended consumer demonstrated.

## Teardown coverage status

Reproduced across the spike track: splats, spring registry, velocity friction, per-scene grades with cross-blend, flat-art-on-lowpoly, exploded assemblies, kit composition, gobo lighting. Remaining unreproduced from the Oryzo teardown, in descending distinctiveness: the screen-space paint/fluid sim, motion-vector TAA, the precomputed 3D light field, camera Perlin shake at two rates, snap points with asymmetric padding. None blocks the build; the shake and snap padding are cheap if wanted.
