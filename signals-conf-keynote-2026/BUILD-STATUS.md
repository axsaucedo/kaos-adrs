# Build status - site v4

Written 2026-09-06, late. Companion to `MORNING-BRIEF.md`, which covers the talk's content. This one covers the website. Read the other one first: the content problems are worse than the build problems and they are on a shorter fuse.

## What exists

A real Vite plus Three.js project at `site-v4/`, run from your laptop over localhost. Ten scenes, five visual families, four treatment modules, six verification tools, and a static fallback if the whole thing dies on stage.

```
cd signals-conf-keynote-2026/site-v4
npm install
npm run dev          # then open the printed localhost URL
```

Press `F` for the frame-time HUD. `?gallery=1` shows the family default treatments side by side.

## What is good

The first half genuinely works. The lattice growing on the real GitHub push series and then collapsing, the handover into the red incident mirror, the span waterfall, the reconcile ring - a full watch-through judged these varied and confident. The material study under the forked studio environment is the best single frame in the build, and it got there by fixing a colour-space bug rather than by adding lights.

Underneath, the parts worth keeping regardless of what happens to the scenes:

- A motion system where scroll window, easing curve, lag and travel amplitude are all required per animated thing, so uniform motion is structurally impossible to write by accident.
- A spring registry and velocity-dependent scroll friction, both tuned against measurements taken from the reference site rather than by feel.
- One renderer, one canvas, one ticker, with per-family environment bakes and a grade stack that cross-blends between scenes.
- A verification suite that fails loose scenes automatically.

## What is not good yet

All of this came from watching the build end to end rather than from any test, and all of it is queued or in progress:

- **Seven ledger scenes share one identical blue glow.** Same size, position and tint, and it is the brightest thing in every frame, so the eye rests on the glow and the data becomes furniture. In sequence it reads as one slide repeated seven times. This is the same-ey complaint from the previous version, arrived at from a new direction.
- **The transitions are now uniform to the point of monotony**, which is the earlier complaint inverted. Every handover dips through the same near-black beat.
- **The act structure does not read without the captions.** No dividers exist in the build at all.
- **The spans scene reads as a failed render** at full progress rather than as a deliberate black box.
- **The talk ends in placeholder copy.** There is no close.

## Ready for the room

- Fonts are self-hosted, so the talk does not degrade to Times on dead conference wifi. `tools/offline_check.py` fails the build if a remote request ever creeps back in.
- WebGL context loss recovers fully, including the environment bakes, verified by comparing frames before and after rather than by checking that something is on screen.
- Sustained frame time on this machine is 8.7 ms mean, 10.3 ms p95, measured on the real GPU after catching that the test harness defaults to a software renderer.
- Reduce Motion changes nothing.
- `PREFLIGHT.md` is a one-page checklist for the room. `tools/export_fallback.py` builds a dependency-free slideshow of settled frames, and the switch to it has been rehearsed as a stage move rather than as a command.

## The lesson worth keeping

Four separate times tonight, a check passed while measuring the wrong thing: a screenshot that rendered but was grey, a frame time measured on a software renderer, prose assertions that passed while the defect they targeted was live, and a context restore that put pixels on screen with all the lighting gone. A fifth is in the queue now - a pixel assertion satisfied by an outline that is itself incomplete.

The rule that came out of it, and the reason the dress rehearsal was worth more than any test: **after a fix, ask whether it looks like it should, not whether something is on screen.** Everything a suite can check, it now checks. Everything it cannot, a person has to watch.

## Where the overnight loop ended

It ran from about 21:20 on 6 September to about 04:15 on 7 September: 124 commits, 12 scenes, 5 treatments, 9 verification tools, 26 learnings files, 15 spikes, 76 queue items closed.

It stopped early rather than running to the eight hour mark, because the machine began sleeping every few minutes and killed three agents mid-response. Each sleep takes the GPU with it, so nothing can be verified while it happens, and this project's whole lesson is what unverified work costs here. The last agent died having got only as far as the right diagnosis, which is recorded below.

**The two things worth picking up first**, both from looking at rendered frames rather than from any test, and both concerning the best ideas on the build:

- **Slide 2.7 does not read as absence, and inverts its own argument.** It is meant to show failures as holes in a telemetry field, rimmed where coverage stops. It reads as a grid with red cubes scattered through it, because the rim cells are filled red instanced cubes and a filled cube can only ever read as a thing that is present. The marker for absence is made of presence. The concept is right; swap the filled rim cells for thin frame slabs around a genuine void, make the holes large and rectangular rather than scattered single cells, and consider flattening the field so a hole reads as a hole rather than as foreshortening.
- **The chain half works.** The wake thickens behind the token and thins ahead, so record-behind and possibility-ahead lands. The trail row sits too far below the path to read as the ledger the stamps descend into. Move it close, or directly under each node.

## Where things are

- `TODO.md` - the queue, with the current work at the top
- `learnings/` - twenty files, one per topic, including what did not work
- `spikes/` - twelve experiments, each with a verdict block, including the fork question and Gaussian splatting
- `research/3d-build/` - the four research reports this was built from
- `MORNING-BRIEF.md` - the talk's content, which matters more than any of this
