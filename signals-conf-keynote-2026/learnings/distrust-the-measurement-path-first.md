# When a measurement contradicts the eye, distrust the measurement path first

Promoted from the screenshots learning because it generalises beyond verification.

When an instrument reports something your eyes (or your reading of the code)
contradict, the cheapest and most likely explanation is that the measurement
path is broken - not that the environment is haunted. In this project alone
the pattern repeated three times before it was named:

- The "grey background" was the screenshot pipeline capturing before the
  renderer's first real frame - not a CSS bug.
- The "frozen rAF" was the driver page being backgrounded by the harness -
  not a scene deadlock.
- The inherited prose checks failed on scenes that were visibly fine because
  the check asserted the previous treatment's DOM - not because the scenes
  regressed.
- (Phase 4 addendum) "frame looks empty" fired on real content because the
  presence check sampled one scanline that fell in a gap between cube rows.

Discipline: before inventing an environmental explanation or "fixing" the
system under test, verify the instrument against a case you know to be good.
One known-good probe through the same path settles whether the tool or the
target is lying. Only after the instrument passes that probe may a failure be
attributed to the thing being measured.

The inverse discipline also holds: when the instrument is verified and still
disagrees with your expectation, believe it and go look - that is how the
spring-tap "audit finding" turned out to be wrong and the code right.


## Corollary: recovery checks compare against before, not against nothing

The context-loss fix "verified" with a non-black assertion and was still
wrong: geometry returned but every PMREM-lit material came back a black
silhouette, because GPU-only render-target textures have no CPU-side source
for three to re-upload. Non-black was true and the talk was still broken.
After any recovery path the assertion is "does it look like it did before"
- capture a reference frame first and diff against it (tools/verify_restore.py).
