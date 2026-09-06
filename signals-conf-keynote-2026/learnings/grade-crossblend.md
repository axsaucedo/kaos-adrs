# Grade cross-blend: one effect, lerped uniforms, done

Spike: `spikes/spike-grade-crossblend.html`, verified in Chrome 2026-09-06 by pixel readback rather than eyeballs.

## Verdict

Per-scene colour grading that cross-blends needs exactly one shared lift-gamma-gain `Effect` (postprocessing package) whose three uniform vectors lerp between scene profiles. No per-scene passes, no LUT textures, no composer rebuilds at boundaries.

Measured at a fixed probe pixel: warm profile [160,156,157] -> 50% blend [153,155,165] -> cold profile [145,153,172]. The midpoint sits strictly between the endpoints on every channel; endpoints differ by up to 15/255 at the probe (a lit grey box), and the scene background swings far harder (warm brown to navy). Blend cost per frame is three Vector3 lerps.

## Shape for site-v4

Scene profiles as plain `{lift: [r,g,b], gamma: [...], gain: [...]}` objects on the scene module; one `GradeEffect` instance in the composer; blend weight taken from the per-scene ramp weight the engine already computes. This matches what the engine's grade blending already sketches, and this spike is the isolated proof that the approach holds up numerically.
