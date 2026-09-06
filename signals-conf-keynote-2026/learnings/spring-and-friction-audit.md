# Spring registry and velocity friction: engine audit against the reference

Spike: `spikes/spike-spring-registry.html`, verified in Chrome 2026-09-06. A side-by-side harness drives one step input through the three Oryzo tunings simultaneously and simulates both friction models numerically.

## Springs: the engine is right

Measured step responses (fixed dt 1/120, deterministic):

- default/settle (1.35, 0.5, 1.25): 20.9% overshoot, settles in 0.87s
- drag/crisp (2.0, 1.0, 1.0): zero overshoot, settles in 0.33s
- gobo (1.0, 0.3, 2.0): 45.6% overshoot, settles in 2.07s with visible ringing

site-v4's `SecondOrderSpring` is the correct Juckett form (with a sensible dt stability clamp the reference lacks), and its two taps are the Oryzo tunings verbatim. No retuning needed.

## Finding 1: the missing third tap

Oryzo runs a third, slow-underdamped tap (1.0, 0.3, 2.0) for its projected lighting - that is what makes light wobble behind the cursor and keep moving after everything else has settled. The engine ships only crisp and settle. Adding a gobo-class tap and subscribing a lighting or background element to it is cheap and buys visible depth layering.

## Finding 2: the friction swing is ~12x the reference effect

- Oryzo: friction coefficient interpolates 2.1 -> 1.9 with velocity. Coast distance per unit velocity rises only +6.8% between a gentle (0.5 vh/s) and hard (8 vh/s) flick. The celebrated "heavier when pushed" effect is subtle.
- Engine: lenis lerp lambda interpolates 9 -> 5. Settle time for the same distance rises +80% when scrolling fast - an order of magnitude stronger, on a different mechanism (target-chasing lerp rather than velocity decay).

Not provably wrong - the mechanisms differ and feel is the judge - but the live-feel pass (already queued in TODO) should start knowing the engine's swing is ~12x the site it imitates. If hard flicks feel floaty, narrow frictionLambdaFast from 5 toward 7.5 before touching anything else.
