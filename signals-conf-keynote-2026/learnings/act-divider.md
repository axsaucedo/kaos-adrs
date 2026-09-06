# Act dividers: the hue shutter, or why a divider must be the opposite of a handover

Spike: `spikes/spike-act-divider.html`. Module: `site-v4/src/treatments/divider.js`. Verified 2026-09-06, headless Chromium, numbers plus watched frames.

## The design position

The dress rehearsal found two facts that together dictate the divider's shape: the act structure does not read at all (no divider, no palette shift, no rhythm change), and every scene handover is the SAME subtractive beat - a dip through near-black with a tiny seed object. So a divider that dims, fades, or holds an empty frame would just be a longer handover, and length is the one thing the timing audit says we cannot spend.

The divider is therefore additive, never dark, by construction: a full-bleed field of the incoming act's hue sweeps across the frame, holds one beat with a giant act numeral, and sweeps off in the same direction, revealing the next scene already wearing the new grade. Measured: the deck's handover dips bottom out around 0.02 mean luminance; the divider's floor across its whole window is whatever the neighbouring scenes are (0.085 in the spike) because the field itself only ever adds light. That is "different in kind", numerically.

Three more opinions encoded in the module:

- **The hue lands here.** `gradeAt(p)` ramps the act tint from 0 to full strength under cover of the shutter and leaves it there, so the engine hands the palette shift to the divider instead of letting it drift in unnoticed mid-act (the rehearsal's exact complaint). Hues align with families.js so the divider speaks the house language: green #5ee6a0 (acts 1 and 5), red #ff5a6e (act 2), blue #4ac7ff leading act 3, dimmed amber #a87f3f (act 4).
- **One beat, decisive.** Cover completes at 30 percent of the window, full bleed occupies 0.398 of it, gone by 95 percent. Under timing pressure the whole divider is one scroll flick.
- **Identity without words.** D2, the title act, drops top-down like a curtain in red; D3 enters as five vertical bands, one per broken contract, revealing sequentially under the sweep and pre-echoing the 3.0 map slide; the horizontal acts alternate sweep direction.

## What did not work, and what the eye vetoed

- **First cut held full bleed for 0.47 of the window.** In the frame sweep it read as a set piece, not a beat. TIMING tightened to 0.398; the constants are exported so the engine and verifier share one source of truth.
- **Band axis bug: bands ran perpendicular to the sweep**, producing horizontal stripes; all five probe columns sampled the same amber (delta 0). The assertion caught the symptom, the frames explained it. Along-the-sweep is also the better design, since contracts appear one at a time.
- **Cost's gold #d9a441 passed the distinctness assertion (delta 27/255) and still read as "amber appearing twice"** at hold, exactly the passed-assertion-wrong-to-eye failure the house method exists for. Cost is now teal #3fd8c7, the one hue family the deck does not use; delta 61 and the frame reads as five colors.
- **The trailing edge read muddy** next to the leading edge's scanning rim; it now carries a half-strength rim echo. Found only by watching.

## How the engine should sequence it

- Give each divider a SHORT scroll window (about a third of a scene's), placed between the acts' scenes. Do NOT also run the standard dip-through-background handover at that boundary - the divider replaces it; run the neighbouring scenes' weights so the outgoing scene is still visible when the lead edge enters and the incoming scene is visible before the trail edge exits. The shutter needs content on both sides to cover and reveal.
- Drive `div.update(progress, elapsedSeconds)` per frame and feed `div.gradeAt(progress)` into the grade blend as the boundary's target; after the divider, the act's scenes inherit the tint it landed on. This also solves half of the "identical blue backglow" complaint for the act-3/4 ledger scenes, since the act tint now differs per act.
- The mesh is a camera-independent fullscreen triangle (clip-space vertex shader, renderOrder 999, no depth); add it to any scene root, or a dedicated overlay scene, and it covers the frame regardless of camera.
- `coverAt(progress)` is exported for sequencing and for verify.py assertions (for example: assert cover 1.0 at the divider midpoint, 0 outside its window).
- Cost per frame is one fullscreen transparent draw while visible; `update` hides the mesh outside the cover window, so idle cost is zero.
