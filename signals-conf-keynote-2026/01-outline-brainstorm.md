# Outline brainstorm — working doc

Status: **Round 1 (spine) settled 2026-09-06; Round 2 (beat-by-beat) next.** Feeds `01-outline.md` (not yet drafted). Grounded in `research/research-findings-1..12`.

Slot: **opening keynote, Thu 2026-09-10 09:15, 45 minutes**, announced title "The New Failure Modes: Observability in the Age of AI Agents".

## Settled spine (speaker's original structure, sharpened by research)

### 1. Three situations (~8 min)

Research: [findings-2 throughput](research/research-findings-2-throughput-and-shadow.md) · [ref-2-3 verified PR sources + assets](research/research-ref-2-3-verified-pr-sources.md) · [findings-11 remote agent workplace](research/research-findings-11-remote-agent-workplace.md) · [findings-10 orchestration evidence](research/research-findings-10-orchestration-evidence.md)

Delegation deepens across the three: PRs → workflows → systems. Each situation ends by raising the stakes.

- **S1 — Throughput exploded.** The verified chart pair: GitHub "Record Acceleration" (90M merged PRs/mo) + Innovation Graph hard numbers (80.8M → 319.8M quarterly pushes, +80% in the last year) + the CTO's causal quote (10X → 30X capacity, "agentic development workflows have accelerated sharply"). Octoverse anchors spoken (35M → 43.2M monthly merged PRs).
- **S2 — The remote agent workplace, arriving in halves.** Evidenced half: remote sandboxes (Cursor 35% of internal PRs from Cloud Agents; MSR paper, 13.5M Copilot agent sessions in one month; Linear zero-human triage delegation). Extrapolated half: agent-to-agent teams — explicitly labeled near-future, with the twist that its failure modes are already demonstrated ("the failures arrived before the wins"). Sandboxing introduced here as the execution substrate.
- **S3 — End-to-end orchestration, positive-then-inverted.** Meta REA (full ads-ranking ML lifecycle, doubled accuracy iteration gains, 2-engineers-per-model → 3-across-8) and KernelEvolve (60% inference throughput, trillions of daily inferences). The inversion seed planted here, detonated later: every guardrail bespoke, nothing standard — "the wins are locked inside companies rich enough to build their own control plane; the failures are everyone's."

### 2. The new failure modes (~9 min) — the title act

Research: [findings-3 failure modes](research/research-findings-3-failure-modes.md) · [ref-3-1 HF incident](research/research-ref-3-1-huggingface-incident.md) · [ref-2-1 GitHub availability/incidents](research/research-ref-2-1-github-availability-and-incidents.md)

Mirrors, situation by situation:

- **M1**: the Apr 23 merge-queue incident — 2,092 PRs with wrong merge commits, missed "because the issue was about merge correctness rather than availability". Plus incident trajectory (257/48-major, Feb 2026 peak 37) with tracker caveat.
- **M2**: Replit prod-DB deletion, Amazon Q wiper-prompt, GitHub MCP exfiltration, MCP supply chain (postmark-mcp, Smithery), EchoLeak, memory poisoning (0.1% → 80%+ attack success).
- **M3**: the OpenAI/HF 700-agent swarm escape — told as a story; pivot quote (verify verbatim first): "some early signals... could have triggered an earlier response."
- Act closes on the pattern, not the anecdotes: **every failure was invisible to the telemetry that existed — each for a different reason.** Hinge into section 3.

### 3. The broken contracts (~15-16 min) — six beats

Research: [findings-5 component deep-dives](research/research-findings-5-component-deepdives.md) (+ refs 5-1/5-2/5-3) · [findings-1 own material](research/research-findings-1-own-material.md) (+ refs 1-1/1-2/1-3) · [findings-4 landscape](research/research-findings-4-landscape-trends.md) · [findings-12 code mode](research/research-findings-12-codemode-operator.md) · [findings-13 guardrails fold](research/research-findings-13-paging-guardrails.md)

Framing: each component is an assumption that broke; every repair has the same shape — carry provenance and meaning alongside the value.

1. **Traces** (deep): span assumed bounded structured text. Pillar-debate verdict ("settled as architecture, unsettled as economics, re-opened by agents"), multi-modal payloads, semantic frontier (structured investigative primitives; MCP-vs-database fork). Frontier: A2A/MCP protocol telemetry + **code mode** — tool-call tracing collapsing into opaque sandboxed code execution (findings-12 pending). Whitespace claim #1: no multimodal telemetry convention (re-verify OTel repo date).
2. **Evals × telemetry** (deep): SLI assumed a decidable success predicate. Offline/online convergence, gen_ai.evaluation.result, quality-distribution SLO whitespace claim #2 (name futureagi as nearest prior art).
3. **Memory** (deep — speaker's series): stored state assumed to be fact. Poisoning temporally decoupled from injection; the no-attacker story (hallucination stored Tuesday → ground truth Friday → 11 days to recover); "fail soft on state, fail closed on trust".
4. **Identity** (deep — speaker's territory): caller assumed to be the principal. Three questions (Who are you? Whose agent? What can you do?); "the declaration is the authorization"; delegation chains as observable events (SPIFFE actor tokens — the security primitive and the trace are the same artifact); EU AI Act Art. 12 as one-line forcing function.
5. **Cost** (short ~2 min): billing assumed a human decided to spend. Uber 6x infra cost; Meta budget-confirmation guardrail; runaway-loop blowups (illustrative, flagged); cost as kill-switch telemetry. SREcon continuity: cost-per-token prediction filed under 2030.
6. ~~Guardrails as standalone beat~~ — **FOLDED per findings-13**: the material distributes instead — Anthropic's production constitutional classifiers (false-refusal 0.38%→0.05%, overhead →~1%) strengthens the evals beat's guardrail-as-control-and-monitor point; audit-trail tooling and Gartner's AI-governance Magic Quadrant become one-line strengtheners on the EU AI Act mention in identity; the alignment/deception angle (no operational deception monitor exists anywhere) becomes the sharper closing line on the Anthropic-swarm point. Frees ~2-3 min back into the buffer.

### 4. MLOps callback (~3-4 min)

Research: [findings-8 SREcon callback](research/research-findings-8-srecon-callback.md) · [transcript](research/research-mlops-talk-srecon.md)

- The stale-feature story (SPEAKER-SUPPLIED — not in any source): silently fixed → millions uplift — outage or improvement? Correctness is a distribution, not a status code. Sets up Khodadadi's "When 200 OK Is Not OK" later that day.
- Funnel-argument callback (SREcon 22:32): top-of-funnel tools exploded, bottom immature, "that's why we're not seeing productivity gains" — this talk is the bottom-of-funnel talk he called for. Pairs with Uber's flat-productivity finding.
- One-line stack-diagram callback: "I said this diagram would evolve — here's the observability box broken open."

### 5. Forward look + handoff (~7-8 min)

Research: [findings-6 forward + whitespace](research/research-findings-6-forward-and-whitespace.md) (+ refs 6-1/6-2/6-3) · [findings-12 operator pattern](research/research-findings-12-codemode-operator.md) · [findings-13 who-gets-paged](research/research-findings-13-paging-guardrails.md) · [findings-7 prior-art sweep](research/research-findings-7-prior-art-sweep.md)

- **Operator-pattern extrapolation** (visionary spine; speaker's own KAOS territory): declarative desired state + reconciliation loop extended to agentic systems; observability as the reconciler's sensing loop — the broken contracts are what the reconciler cannot yet sense (findings-12 pending on prior art).
- **Autonomy ladder**: cite Google's SRE AI Autonomy Levels (L0-L4); the mirror axis as the take-home — what you must be able to SEE before you may climb; trust research (each rung degrades the overseeing human). Findings-4 vendor mapping as the evidence layer.
- **Who gets paged?** — the human interface of the ladder, framed per findings-13 as an honest absence: no vendor publishes an actual escalation policy for agent failures; Meta built its agent to be quieter than its failure rate ("rather than surfacing routine interruptions to engineers"); no agent-attribution field in incident schemas; aviation's automation-complacency research never applied to agent on-call. One slide, and it seeds the Thu panel.
- One-line Gartner-vs-Gartner (85% adoption vs 40% cancellation; verify attribution or soften to "analyst projections").
- **Handoff ending** (opener obligation): name what Majors, Palcuie, Murphy, Kalache answer over the next two days. Echo device: "that's an entire talk in itself."

## Explicitly rejected

- Prediction-scorecard cold open (cost-peak claim unverified; assumes SREcon audience overlap).
- Predictions finale (Murphy owns the closing slot).
- Deterministic replay as a named component (unresearched — word deleted from target picture).
- Standalone "observability is the control plane" line (verbatim vendor cliché per findings-7).
- Re-showing the SREcon stack diagram as-is; DeLorean device; three-era arc as spine.

## Open items

Cross-cutting research: [findings-9 gap analysis + claim checklist](research/research-findings-9-gap-analysis.md) · [proposed-research (index of all areas)](research/proposed-research.md)

- [ ] Round 2: beat-by-beat pass per act (stories vs slides, the one line each act must land).
- [ ] Guardrails beat: proceed or compress (decide in Round 2 after findings-12).
- [ ] Verification chores: OpenAI/HF quote verbatim (browser), OTel GenAI repo date check, Uber cost contradiction (primary reread), Gartner attribution.
- [ ] Speaker-supplied: stale-feature story details; refreshed Zalando figures; how personal to make the KAOS identity beat.
- [ ] findings-12 (code mode + operator prior art) → fold into beats 3.1 and 5.

## Echo vocabulary (deliberate SREcon callbacks)

"50% none" · "flawed machine learning" · "the boring data" · "the future is not a chatbot" · "autonomops" · "let's please not make SQL injections cool again" · "that's an entire talk in itself" (as handoff device)
