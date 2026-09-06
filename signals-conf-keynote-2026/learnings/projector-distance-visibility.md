# Projector-distance visibility: opacity is the only lever once geometry goes sub-pixel

From spikes/spike-chain-stamp-visibility.html, investigating the dress rehearsal's "actor stamps invisible at viewing distance" finding on the delegation chain (3.10).

## The findings

1. **At distance, thin geometry stops existing and only opacity remains.** Downsampled 8x (the projector-distance proxy), a torus ring subtends about one pixel and antialiasing integrates it; tripling the tube width (0.02 -> 0.05) changed measured visibility by ZERO at every opacity, while opacity moved it linearly (0.55 -> 39/255, 1.0 -> 70/255 green dominance). Any "make it slightly bolder" fix that touches geometry instead of opacity does nothing for the back row.
2. **The rehearsal's instinct was directionally right and quantitatively wrong twice.** The note said the STAMPS sit at 0.18 - in the scene, 0.18 is the PRINCIPAL's deliberate fade endpoint, which is the scene's argument and measures 41/255 at distance (faint but present - correct, untouched). And "one notch up" (0.7) measures 49/255, visibly better and still illegible. The recommendation is full opacity: stamps at 1.0 match the token's own visibility (70/255), which is the right semantic anyway - each stamp IS the token, re-minted.
3. **Measurement path failure, again:** the first sweep reported 203/255 for every configuration, because max|px - bg| around a stamp measures the bright white NODE the stamp encircles. The working metric is g - max(r,b), which white nodes and blue links cannot raise. Same lesson as learnings/distrust-the-measurement-path-first.md: when every row of a sweep agrees, the instrument is measuring something else.

## Handoff (engine owner, scenes/chain.js)

Stamp material: `opacity: 0.55` -> `1.0` (and drop `transparent`); stamp geometry tube `0.02` -> `0.035` - not for distance (no effect there) but so the re-stamp rhymes with the token's ring weight at full resolution instead of reading wiry beside it. No halo object: measured +6/255 over the winner at the cost of an extra mesh per hop and bloom risk into the links. Leave the principal fade exactly as it is.
