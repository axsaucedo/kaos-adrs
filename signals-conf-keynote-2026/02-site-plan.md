# Site v4 - phase-gated plan

Status: **drafted 2026-09-06, awaiting go on phase 1.** Talk is Thursday 2026-09-10, 09:15. Four days.

The keynote website is rebuilt as a real Vite + Three.js project, run from the speaker's laptop over localhost, with all 44 scenes in genuine 3D. Decisions already taken: real project rather than a Claude artifact, full ambition rather than marquee-only, presented locally so there is no CSP and no size budget.

## The governing constraint

Four days, and the talk is not only a website. The outline still carries 11 verification items, 4 unsourced claims, and material only the speaker can supply. A beautiful site wrapped around soft claims is a worse outcome than a plainer site with solid ones, so the content track runs in parallel and takes precedence at every gate.

The build is therefore ordered so that **it degrades gracefully by construction**. Every scene inherits a family treatment from the engine, so an unfinished scene still looks composed rather than broken. Bespoke work is spent on the scenes that carry the talk. If we run out of time we end up with a coherent whole where some scenes are quieter, never with 12 finished scenes and 32 wrecks.

## Research inputs

All four reports are in `tmp/` and are the evidence base for what follows:

- `report-3d-consult.md` - Astra via Codex: dependency set, realism without assets, exploded-view mechanics, the four separate controls behind pacing, and the five ways this looks cheap.
- `research-3d-repos.md` - architecture for 44 scenes, licence checks, GSAP now free commercially, `RoomEnvironment` as the highest-leverage item.
- `research-site-teardowns.md` - what Oryzo actually does: the spring registry, velocity-dependent friction, per-scene colour grades.
- `research-3d-assets.md` - Poly Haven modular kits with function-named parts, the licence landmines, why AI 3D generation is out.

## Phases

### Phase 1 - the engine spine

The whole risk of this build sits here. If the spine is right, 44 scenes is content work; if it is wrong, nothing downstream saves it.

- Vite project under `signals-conf-keynote-2026/site-v4/`, dependencies `three` (pinned), `gsap`, `lenis`, `postprocessing`.
- An `Experience` singleton owning the single renderer, canvas and `gsap.ticker`, with a per-scene module contract taking a 0 to 1 progress scalar. One ScrollTrigger per scene, `scrub: 0.6`, never `scrub: true`.
- The multi-rate driver: every animated thing declares its own scroll window, easing curve, lag constant and travel amplitude. Foreground tight and late, background running the full section at roughly four times the lag.
- A spring registry on second-order dynamics, so one input can drive several followers at different tunings.
- Velocity-dependent friction on the scroller, so a hard flick coasts further than a gentle one.
- Studio lighting as a forked `RoomEnvironment` with the emissive box layout rewritten per act, PMREM re-baked once per act.
- `renderer.compile()` ahead of the playhead.
- `respectReducedMotion: false` on Lenis for the presentation build.

**Gate:** three scenes running end to end, looked at by the speaker on his own machine. This is a real stop. If the motion does not feel right here, we retune before building 41 more scenes on top of it.

### Phase 2 - visual families

Four or five families that all 44 scenes compose within, each with its own geometry vocabulary, material set and grade profile. This is what makes graceful degradation possible and what stops 44 scenes becoming 44 unrelated systems.

**Gate:** every scene in the outline assigned to a family, with the speaker agreeing the assignment.

### Phase 3 - marquee scenes

The scenes that carry the talk get bespoke work: the throughput lattice growing and then failing, the incident mirror, the code-mode span collapse, the delegation chain, the reconcile loop, and one exploded assembly built from `modular_fort_01`.

**Gate:** the speaker watches these six and says whether the look has landed.

### Phase 4 - the remaining scenes

Filled in against their families. Parallelisable across workers once the families are fixed.

### Phase 5 - pacing and grading pass

One pass over the whole thing for the complaint that started this: per-act colour grades cross-blending, per-element scroll windows with unequal in and out lengths, background drift on fBm with independent time seeds, and reading plateaus where the copy actually needs to be read.

### Phase 6 - presentation hardening

Non-negotiable and not to be cut:

- Sustained frame-time validation on the actual presenting laptop, including transitions.
- Reduce Motion checked and handled on that machine.
- Fully offline, no network dependency during the talk.
- A static fallback export, so a WebGL failure on stage is an inconvenience rather than a catastrophe.

## Steer triggers

Findings that force the next brief to be rewritten rather than issued as planned:

- Phase 1 gate fails on feel. Retune the driver before any scene work.
- Sustained frame time misses budget on the presenting laptop at any gate. Cut scene complexity immediately rather than at phase 6.
- The content track slips. The build yields time, not the other way round.
- An exploded assembly proves illegible in motion. Drop to a single hero assembly rather than spreading the technique.

## Content track, running in parallel

Owns the same four days and outranks the build:

- 11 verification items from the outline checklist.
- 4 claims with no source in the corpus.
- Speaker-supplied: the stale-feature story for 4.1, the SREcon deck for the funnel diagram, comfort level on the internal authz war story, refreshed Zalando figures.

## Delegation

Claude workers, one phase per brief, sessions kept long-lived so context carries. Codex is at 99% of its weekly limit and is not to be used again without the speaker's explicit say-so.

## The autonomous loop

The build runs as a continuous loop rather than as a sequence of requested tasks, at the speaker's instruction, for a minimum of 3 to 4 hours and a maximum of 8, stopping only when he stops it or when the exploration genuinely runs out.

**Where things live.** Everything stays in this repository rather than a new one, since the research, the outline and the plan already live here and splitting them costs more than a separate repo would buy. The Vite project is `site-v4/`, throwaway HTML experiments go in `spikes/`, what we learn goes in `learnings/` as one file per topic, and the research reports that started this are in `research/3d-build/`.

**How the loop runs.** Work is pulled from the top of the first unfinished section of `TODO.md`. Every task ends in a commit whether or not it succeeded, and anything learned gets written to `learnings/` - including, especially, what did not work. New tasks are appended to `TODO.md` as they are discovered, which is the mechanism by which the loop feeds itself. An hourly monitor wakes the session and resumes from the queue if it has gone idle.

**When the queue empties**, the loop does not stop. It moves to polish, and then to reproduction work: rebuilding the mechanisms behind the reference sites in isolation to see how close we can get.

**Spikes are first-class.** The claim that forking three.js and building a bespoke engine is too much for this timeline is my judgement, not a finding, and the teardown showed Oryzo does exactly that. It gets a spike rather than an assumption. The same goes for Gaussian splatting, which is what Oryzo's hero actually is.

**What the loop must not do.** Skip verification because a change looks obviously right; report frozen frame timings as real when the screen has locked and Chrome has stopped issuing animation frames; or let the build crowd out the content track, which still outranks it at every gate.
