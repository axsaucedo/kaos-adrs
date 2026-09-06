# Ref 5-3 — Quality-SLO whitespace: search trail and evidence

Supporting material for the bounded whitespace claim in [findings 5 §2](research-findings-5-component-deepdives.md):

> **As of September 2026 we found no rigorous published treatment of an SLO defined over a quality distribution.**

This doc records the search trail so the claim is falsifiable from the stage rather than asserted. If someone in the room names a source we missed, this is what we checked.

## Queries run (web search, Sep 2026)

1. `"SLO" for LLM systems quality distribution error budget probabilistic non-deterministic service level objective`
2. `"quality SLO" OR "SLO on quality" LLM agent eval score threshold error budget guardrails as monitors production`
3. `"error budget" for LLM quality regression eval score SLI definition site reliability engineering AI agents 2026 SRE`
4. `online evals production LLM-as-judge monitoring gap offline evals Braintrust Langfuse Arize "production traces" continuous evaluation 2026`

## What came back instead

**Overwhelmingly latency SLO engineering.** The dominant published body of "SLOs for LLM systems" work is inference-performance SLOs: TTFT (time to first token), ITL (inter-token latency), p99 tail budgets, capacity sizing and autoscaling triggers. Representative: *LLM Inference SLO Engineering: TTFT, ITL, and P99 Latency Budgets for Production AI (2026)*, Spheron. Its most useful contribution is a **breach taxonomy** — "LLM responses have a degradation spectrum": TTFT breach ≠ streaming interruption ≠ incomplete response ≠ hard timeout. That is genuinely new SLI vocabulary, but it is still classical SLO practice applied to a new workload, not SLO theory extended to a distribution.

**Generic SRE material.** Most results were standard SLI/SLO/error-budget explainers (Sumo Logic, Nobl9, Dash0, Datadog error-budget docs, Google's framing of the error budget as the tool balancing reliability against innovation pace) with no AI-specific extension at all.

**Vendor-blog assertion without formalism.** The strongest quality-budget statement found is unsupported by method: *"mature reliability programs are extending budgets to cover answer quality regression, fallback rate, policy compliance and other dimensions specific to AI-enabled components"*, paired with the useful framing that **AI systems can be 100% available and 100% on-latency while still failing semantically**. Assertion, not treatment.

**Patents, not literature.** Two USPTO "Service level objective platform" filings (11641314, 12101235) surfaced, defining occurrence-based error budgets — a target ratio of qualifying events to total events. Confirms the binary-predicate assumption baked into the standard model rather than challenging it.

**Academic near-misses.** *SRE-Llama* (arXiv 2511.08282) uses a fine-tuned Llama to *generate* SLIs/SLOs and configure alerting — an agent-for-observability paper, not a quality-SLO paper. *AI Observability for LLM Systems: A Multi-Layer Analysis of Monitoring Approaches from Confidence Calibration to Infrastructure Tracing* (arXiv 2604.26152) is the closest adjacent work — confidence calibration as a monitoring layer — but does not construct an SLO.

## The nearest actual attempt

*AI Agent Reliability Metrics 2026: Six SLOs, Not One Score* (futureagi.com) — a vendor blog, but the most concrete published decomposition found.

| # | SLO | Definition | Threshold | Error budget |
| --- | --- | --- | --- | --- |
| 1 | Task completion rate | "End-to-end success on the user goal, scored on the full trajectory rather than the final turn" | ≥ 90% | 1 − target |
| 2 | Tool-call success | Three-layer: tool selection, argument extraction, result utilization | ≥95% schema validity, ≥90% semantic correctness, ≥90% result utilization | Composite of three sub-checks, **gated per-metric, never in aggregate** |
| 3 | Recovery rate | "Fraction of trajectories with at least one transient tool failure where the agent eventually delivered the user goal" | ≥ 70% | 1 − target, applied only to the failure subset |
| 4 | p99 latency | "Tail latency users actually feel" | ≤30s chat, ≤5min batch, ≤2s autocomplete | Burns on threshold exceedance |
| 5 | Guardrail trip rate | "Rate at which gateway-layer guardrail scanners block requests or responses on production traffic" | 1–5% | **Delta-based** — the signal is change, not level |
| 6 | Trace-grounded score | 4-axis rubric 1–5: factual grounding, privacy/safety, instruction adherence, optimal plan execution | ≥ 4.0 per axis | Per-axis burn |

Its own caveat, and the honest one: **only the first five are classical SLOs.** The trace-grounded score is an AI-specific quality metric whose purpose is catching structurally broken trajectories that produce correct-looking outputs.

**Structural observation that supports the whitespace claim:** every published quality "SLO" — including this one — converts a distribution into a rate by **thresholding first**, then applies unchanged classic SLO machinery. Nobody has published an SLO expressed natively over a distribution, and nobody has addressed the error-budget consequence that quality regressions are **correlated** (one prompt/model/index change moves the whole distribution at once) rather than independent.

## Bounded claim wording for the stage

Safe: *"We went looking for a rigorous SLO over a quality distribution. As of September 2026 we couldn't find one — 'SLOs for LLM systems' almost universally means latency SLOs. If you have one, I want to see it."*

Unsafe: *"Nobody has done this."*

## Adjacent sources worth keeping

- https://www.braintrust.dev/articles/what-is-llm-monitoring — quality vs cost vs latency vs drift split; CI blocking on eval-score regression
- https://arize.com/resources/llm-evaluation/ — the "same evaluator, offline on curated data and online on sampled production traces" framing, plus production's extra constraints (latency, cost, privacy, monitoring, incident response)
- https://nhimg.org/articles/llm-evaluation-gaps-show-why-production-monitoring-still-fails/
- https://www.marktechpost.com/2026/08/09/top-llm-observability-and-evaluation-platforms-in-2026-langfuse-langsmith-braintrust-arize-and-more-compared/ — four-camp market split; AI-native platforms treat the LLM trace as the primary object and attach eval scores to production traffic
- OTel `gen_ai.evaluation.result` event (scoring + correlation fields) — the standards attempt to make eval results first-class telemetry; representation still contested, conventions still Development
