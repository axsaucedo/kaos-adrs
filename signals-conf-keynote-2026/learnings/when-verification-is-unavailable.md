# When verification is unavailable, stop building

Recorded 2026-09-07, about 01:30, when the loop stopped producing work rather than producing unverified work.

## What happened

Three things failed within a few minutes of each other, all downstream of one cause: the machine's display went to sleep.

- The Chrome extension disconnected, so the interactive browser path was gone.
- Headless Playwright began timing out before it could even report its renderer, because the graphics stack is unavailable while the display sleeps. An earlier session hit the same thing and described it as the display dimming and freezing requestAnimationFrame.
- An engine agent stalled with no progress for ten minutes and was killed by its watchdog, most likely waiting on exactly that.

The dev server kept answering 200 throughout, which is the trap: the thing that is easiest to check was the thing that was still working.

## Why the loop stopped rather than continued

The instruction driving this session was to keep working and not stop. The judgement call was that continuing would have meant producing unverified changes, and this project has spent the whole night learning what unverified changes cost here.

Seven times in one session, a check passed while measuring the wrong thing:

1. A screenshot that rendered correctly while the background was the wrong colour.
2. Frame timings measured on a software renderer that Playwright silently substitutes on macOS.
3. Prose treatment assertions that passed while the ghosting defect they targeted was live.
4. A WebGL context restore that put geometry back on screen with all the lighting gone.
5. A spans outline assertion satisfied by an outline that was itself incomplete.
6. A stamp-visibility metric that measured the white nodes beside the stamps rather than the stamps.
7. A contact sheet whose frames all carried the hero's title, because the harness set scene progress directly and bypassed ScrollTrigger.

Every one of those was caught by looking. None was caught by the check that was supposed to catch it. A build session that cannot look is not a build session that goes slower - it is one that accumulates plausible, confident, wrong work, and the seventh item on that list was written by the coordinator, so seniority is no protection.

## The rule

When the ability to verify goes away, stop changing things that need verifying. Write, plan, reconcile and document instead, and resume building when it comes back. An idle hour is cheap. An hour of unverified changes to a keynote three days out is not, because the cost lands on stage rather than in the queue.

## Resuming

The hourly monitor is still armed and the queue is current. When the machine is awake, `~/.pyenv/versions/3.12.4/bin/python3 spikes/contact_sheet.py` with the dev server up is the fastest way to confirm rendering works again: it refuses to run on a software renderer, so if it produces a sheet at all, the verification path is trustworthy.
