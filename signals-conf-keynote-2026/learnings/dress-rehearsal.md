# Dress rehearsal: the build watched start to finish as an audience

2026-09-06, full scroll at presenting pace (104 frames, real GPU, reviewed in sequence). Verified scene by scene this build is good; watched end to end it has one structural problem and a short list of moments that read wrong. Order as watched: intro, lattice, incidents, hero, spans, chain, reconcile, citadel, type, then the phase-4 ledger block (0.1, 1.2, 2.7, 3.5, 3.7, 3.11, 5.3), outro.

## The one thing I would change

**The ledger block's identical blue backglow.** The entire second half of the deck - seven consecutive scenes - is small cubes arranged differently over the SAME soft blue radial glow: same size, same position, same saturation, every scene. It is the brightest, biggest element in every one of those frames, so the eye rests on the glow and the data becomes decoration in front of it. Watched in sequence they read as one slide with its furniture rearranged seven times. This is the owner's original "same-ey" complaint reborn in a new form, and it lands on the half of the talk where audience attention is already declining. One change - vary the glow per scene (tint, position, scale) or shift it per act via the grade - would do more for the watched experience than any new scene.

## Where it drags

- **Hero material study: ~7 percent of the total scroll on one slab** that only rotates and dollies. It is the best-lit object in the deck, but as a beat it overstays by half.
- **Citadel: same duration, and the object is static after assembly** - the interesting part (parts flying together) is over in the first third, then four frames of wall.
- The ledger block as a whole drags by repetition rather than by length; see above.

## Where a beat arrives before you are ready

- Every scene handover dips through near-black with a tiny seed object (a dot, a line, three cubes). At presenting pace each dip is a visible "nothing is on screen" beat, and they are all the SAME dip - the transitions are not too aggressive (the v3 complaint), they are uniform to the point of monotony. The incidents entry is the worst: a single faint line on black for a full beat before the hung lattice fades up.

## Which scenes look unfinished next to their neighbours

- **Citadel, clearly.** Raw photoreal terracotta brick, flat uniform lighting, no grade integration - the only warm-saturated object in a cool near-monochrome deck. It reads as an asset dropped in from another product, sandwiched between the reconcile ring and the type scene which both speak the house language.
- **Chain.** A thin faint constellation; the actor stamps at 0.18 opacity are invisible at viewing distance. Weakest visual in the deck, directly after the spans scene's bold blue bars.
- **Ledger vs the material study (the flagged comparison): partially fixed.** The raised floor is there - cubes now sit on a shadow and read as grounded objects, bevels catch light. What still separates them is the lighting language: the hero's gobo is shaped, warm, directional; the ledger glow is a flat radial sprite. Next to the hero, ledger scenes read one generation older.

## Where the eye goes to the wrong thing

- Ledger block: to the glow, not the cubes (brightest and largest element).
- Incidents entry: the eye hunts an almost-empty frame for a beat.
- Type scene: the three colour blobs compete with the headline until it brightens; once bright, the headline wins - acceptable.

## Does the act structure read without the labels

**No.** Covering the captions, the first half reads as a sequence of distinct scenes with no grouping, and the second half reads as one long scene. There is no act-level punctuation anywhere - no divider, no palette shift, no change of rhythm at what should be act boundaries. The type scene ("Software is compounding again") is the only headline beat in the whole deck and it sits mid-stream. A viewer cannot tell when act 2 starts. (The outline has act dividers; they are not in the build yet - reported as watched, not as blame.)

## Reads as a bug to a viewer, whatever the intent

1. **Spans collapse endgame - confirmed, worse than suspected.** At full progress the frame is a pure-black rectangle with a PARTIAL blue outline (top edge and fragments) alone on a dark frame. The intent (nine spans swallowed by one opaque box) is invisible; what a viewer sees is an unstyled div or a failed texture. The pixel assertion "only the 2px outline survives" passes while the outline itself is incomplete at this depth. This is the strongest viewer-bug in the deck.
2. **Ledger scene entries** show three or four floating cubes plus the glow for a beat - reads as sprites failing to load rather than a build-in.
3. **The outro** is placeholder ("END OF SPINE TEST") with a stale ledger caption - the talk currently ends by petering out on the seventh glow scene into dev copy. Known placeholder, but as watched it means the deck has no close.

## What works, for the record

The first half is genuinely varied and confident: the lattice growth-then-collapse opener, the red mirror handover into incidents, the hero slab, the spans waterfall build, the reconcile ring drawing itself in. Nothing in the first half needs new material - it needs the five fixes above applied to what exists.
