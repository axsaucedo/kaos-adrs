# The form should argue the point, not display the numbers

The contact sheet showed seven of fifteen cells as cube-or-bar grids, and
the two closest cells (3.11 and 5.3, diff 3.92) were the same bar chart in
two colours. The fix that worked was not another layout variant; it was
asking, per scene, what shape the IDEA has:

- A ladder of autonomy levels is vertical, ordered, and about what sits
  above what. Built as an actual ladder (rails first, rungs bottom-up,
  occupancy accent stopping at L2 while the structure rises past it), the
  scene's argument - levels exist that nobody has reached - is the
  silhouette itself. As bars it was just five heights.
- A count of failures invisible to telemetry is about absence, and cubes
  PRESENT for each failure said the opposite of the slide. As a field with
  four holes rimmed red, the failures are on screen only as missing
  matter. Mass accumulating says volume; holes in a field say blindness.

After the pass the 3.11/5.3 diff is 7.05 and neither new form resembles
anything else in the deck.

Two mechanical notes for whoever touches the family next:

- The frustum fit must subtract camera travel it cannot scale away. The
  rise move lifts the camera in unscaled world units while fitScale only
  shrinks the composition, so the ladder cleared the fit and still clipped
  the bottom strip at p=0.85. fitScale now takes a lift parameter that
  comes off the available half-height (the third recurrence of "fit
  against the maximum extent, not the convenient one").
- The verification tools sys.path-inject the pyenv 3.12.4 site-packages
  but `python3` resolves to the 3.13.6 shim, where 3.12's compiled
  greenlet fails to import. Run them with
  `~/.pyenv/versions/3.12.4/bin/python3` directly.
