# Citadel: code composition beats a modelling step

Spike: `spikes/spike-citadel-compose.html`, verified in Chrome 2026-09-06. Question: can the flat modular_fort_01 kit be composed into an assembled fortified structure in code, or does the act-2 citadel need Blender?

## Verdict

Code composition works and looks genuinely convincing: four round corner towers, crenellated wall runs, an arched gate front and center. The layout is ~25 lines on top of one helper that wraps each cloned part so its footprint center sits at the wrapper origin with the base at y=0. The exploded-view logic from the earlier spike drops in unchanged. No modelling step needed.

## The numbers the layout depends on (measured in-browser, not assumed)

- Kit walls run along LOCAL Z. `wall_thick_straight_01` is 4.17 x 8.53 x 14.56; a wall run along world X needs `ry = PI/2`. Assuming X cost one full iteration where every part interpenetrated.
- The gate (`wall_thin_gate_01`) is a HALF-length thin piece: 7.41 long, 2.55 thick. Pair it with `wall_thin_straight_04` (also 7.41) to fill one 14.56 slot. The 2.55-vs-4.17 thickness step on the front run reads as gatehouse detailing, not as a bug.
- `tower_round` is 15.84 across and absorbs all corner slack.
- Seam verification: adjacent AABBs along each run abut with max positive gap 0.0 and small overlaps (-0.06 to -0.13), checked numerically per run rather than by eyeball.

## Reusable pattern

Wrap-and-recenter helper: clone the named node, zero its transform, measure Box3, then offset the clone inside a fresh Group by (-center.x, -min.y, -center.z). All placement then happens in wrapper space with sane pivots, and each part stays individually addressable - which the breach scene needs, since conduits between towers (emissive Line2 along the wall tops) burn out per segment. Clones share geometry; 21 placed parts cost no extra GPU memory.

## Follow-up queued

Framing the exploded state needs roughly 3.4x the fort half-width; the spike frames at 2.6x and lets peak explosion exit frame slightly.
