# The five visual families

Defined in site-v4/src/core/families.js. Every scene belongs to exactly one family; the family supplies geometry vocabulary, material set, environment bake and grade profile. A scene author writes `family('ledger', ctx.renderer)` and gets all of it; an unfinished scene calls `defaultTreatment()` and still looks composed. Five families means five PMREM bakes for the whole talk, cached by name.

| family | for | geometry vocabulary | materials | grade |
|---|---|---|---|---|
| ledger | growth series, metrics, counts | instanced axis-aligned primitives, grids, stacked units | brushed steel unit + green accent | cool blue tint, contrast 1.04, vignette 0.28 |
| artifact | platform and product beats | one bevelled hero object, seams, seated rings, one emissive detail | aluminum, dark polymer, green emissive | warm amber, contrast 1.07, vignette 0.38 |
| web | MCP graphs, the swarm, propagation | thin lines, node points, curved links, additive glows | indigo lines, ink nodes, glow points | indigo tint, contrast 1.03 |
| fracture | April 23, outage mirror, failure modes | sheared planes, inverted curves, red emissive edges | near-black bodies, red emissive edge | red tint, contrast 1.10, vignette 0.45, crushed lift |
| prose | quotes, act dividers, intro, close | DOM typography over drifting color fields, near-zero geometry | dust points only | violet wash, lifted blacks, gentle contrast |

Assignment of the 44 outline scenes to families is still open (next round); the mapping rule of thumb: act 0 and dividers are prose, act 1 is ledger with artifact for the platform beats, act 2 is fracture with web for the connected-everything pair, act 3 is artifact/web alternating, act 4 close is prose.

Wiring note: gradeProfile is read by the engine AFTER build() runs, so a scene can assign `this.gradeProfile = fam.grade` inside build once it has a renderer to bake the family environment with. Registering the grade at module-definition time forced every scene to duplicate profile literals, which is exactly the drift families exist to prevent.
