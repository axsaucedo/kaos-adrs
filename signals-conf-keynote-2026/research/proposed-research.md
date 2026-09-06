# Proposed research — SignalsConf 2026 keynote

Status: **complete (2026-09-06)** — all six areas landed as `research-findings-1..6` plus ref docs, run as parallel subagents (opus for decision-heavy areas 2/5/6, sonnet for 1/3/4) orchestrated interactively from the main session. Gate next: structure choice + `01-outline.md`. Note discovered in Area 6: the slot is the **conference-opening keynote, Thu 2026-09-10 09:15**, already titled "The New Failure Modes: Observability in the Age of AI Agents" — opener-not-closer is a hard constraint on the closing act. Baseline: [00-exploration](../00-exploration.md) (candidate talk structures + topic framing).

Goal of the research stage: ground the keynote in evidence for its narrative arc — an opening frame of three escalating scenarios of agentic engineering, the new failure modes each one introduces, deep-dives into the architectural components (memory, identity/security, traces, evals×telemetry), and a forward look — so the outline stage picks beats backed by data, real incidents, and the speaker's own published work.

## The narrative frame the research serves

Opening: **three situations** of agentic engineering, each followed later by its failure modes:

1. **Throughput explosion** — global GitHub PR volume climbing, org-level agentic-engineering throughput wins (Uber, Zalando, Intercom/Fin, others). Failure-mode mirror: rising GitHub outages/incidents (or other correlating reliability metrics).
2. **The remote agent workplace** — developers no longer in local IDEs but in remote agent sandboxes wired to shared memory and task systems; teams collaborating agent-to-agent. Failure-mode mirror: all enterprise memory in one knowledgebase (poisoning, exfiltration), fully-connected dev ecosystems as attack surface, agents deleting databases.
3. **Agents orchestrating end-to-end systems** — real coordination beyond support chatbots. Failure-mode mirror: rogue-agent incidents (e.g. the HuggingFace rogue-agent case), cascading multi-agent failures.

Then component deep-dives (memory, identity, traces, evals), an MLOps-decade callback (the SRECon keynote; the "stale feature silently fixed → millions uplift — outage or improvement?" question), and a forward look.

Naming follows the RPI convention: `research-findings-<n>-<name>.md` (distilled, kept) and `research-ref-<n>-<m>-<name>.md` (captured source material). Each area independently runnable by a parallel subagent (sonnet/opus mix; web-heavy areas get opus).

## Area 1 — Internal: own publications and repo material (light-medium pass)

- The 4-part agent-memory series (esp. [part 3 — failure modes](https://ethical.institute/blog/whose-memory-is-it-part-3/)); the published observability piece [Production observability for multi-agent AI](https://ethical.institute/blog/production-observability-multi-agent-ai/) (drafted in this repo's `otel-blogpost/`); the [KAOS authorization example](https://axsaucedo.github.io/kaos/v0.7.5/examples/authorization.html) for agent identity/permissions/access.
- This repo's own research: `memory/`, `duckmemory/`, `security-and-identity/` + `-2`, `evals/`, `otel-blogpost/`, `mcp-runtime-extensions/` — extract keynote-usable claims, diagrams, and failure stories already written up.
- Find the previous SRECon "last 10 / next 10 years of MLOps" keynote — slides, transcript, or recording. **Explicitly report if not retrievable** so the speaker can supply it. Capture its framing hooks and reusable failure-mode examples for the callback section.
- Output: `research-findings-1-own-material.md`.

## Area 2 — Throughput evidence and its reliability shadow

- Hard data for scenario 1: global GitHub PR/commit volume trends (Octoverse reports, GH Archive-derived charts, academic measurements of AI-authored code share); org throughput claims from agentic-engineering posts — the recent Uber one, Zalando, Intercom/Fin, Shopify, Google/Microsoft AI-code-share statements, others found.
- The mirror: GitHub incident history (githubstatus data, third-party trackers) — is there a measurable rise, and can it be honestly juxtaposed with PR growth? Also alternative metrics if the outage link is weak: change-failure-rate commentary, DORA 2025 findings on AI-assisted teams, review-bandwidth saturation.
- Chart-ready datasets preferred: capture numbers + sources so slides can be built directly.
- Output: `research-findings-2-throughput-and-shadow.md`.

## Area 3 — New failure modes, mapped to the three scenarios

- Scenario-2 failures: enterprise memory/knowledgebase poisoning and exfiltration, prompt injection across connected dev ecosystems (MCP supply-chain, tool-permission escalation), the Replit-style agent-deletes-production-database incidents, secrets leakage through agent context.
- Scenario-3 failures: rogue/runaway agents (verify and document the HF rogue-agent case), cascading multi-agent coordination failures, cost blowups, silent quality degradation, agents taking irreversible real-world actions.
- For each documented incident: what telemetry/observability signal would have caught it. Include failure taxonomies from research and regulatory logging obligations (EU AI Act) as forcing functions.
- Output: `research-findings-3-failure-modes.md`.

## Area 4 — Landscape trends, last 18–24 months (two lenses)

- **Lens A — observability FOR agents**: OTel GenAI semconv status/adoption; tracing/eval platforms (Langfuse, LangSmith, Arize Phoenix, Braintrust, W&B Weave, Datadog LLM Obs); what multi-agent traces capture; startups and OSS projects in the space and the patterns they converge on.
- **Lens B — agents FOR observability**: AI-SRE agents (Datadog Bits AI, PagerDuty, incident.io, Cleric, Traversal, Parity, Resolve.ai…), RCA/triage/remediation autonomy actually trusted in production, benchmarks (ITBench, AIOpsLab).
- Angle to prioritise: extract *patterns* (what capability categories keep re-emerging across startups/OSS) over exhaustive vendor lists — the keynote needs a landscape-shape slide, not a logo wall.
- Output: `research-findings-4-landscape-trends.md` + capability-pattern table.

## Area 5 — Component deep-dives (the middle acts)

- **Traces & multi-modality**: the (debated?) settlement on storing metrics/logs WITH traces — find the actual debate history (unified telemetry, trace-first vendors, wide-events/Observability-2.0 discourse); then the new frontier: payloads going multi-modal (json → image/voice/video) and the shift from structural to *semantic* understanding of telemetry.
- **Evals × production telemetry**: the gap between offline evals and prod monitoring, who is bridging it (online evals, LLM-as-judge in prod, guardrails-as-monitors); why probabilistic systems break classic SLO thinking — what is an SLO over a quality distribution.
- **Memory** and **identity/security** components lean on Area 1's own-material findings; here only fill external gaps (other memory-failure writeups, agent identity standards efforts — SPIFFE-for-agents, OAuth for agents, delegation chains).
- Output: `research-findings-5-component-deepdives.md`.

## Area 6 — Forward look and prior-art whitespace (light pass)

- Forward-looking approaches to weigh: predictions format (mirroring the SRECon keynote), an autonomy-ladder/maturity model, or an architectural target picture (the control plane for self-observing systems). Gather material for all three; recommendation made at gate time.
- Prior keynotes/talks on agentic observability (SRECon, KubeCon, Monitorama, o11yfest, QCon, past SignalsConf) — what's claimed, what whitespace remains.
- Output: `research-findings-6-forward-and-whitespace.md`.

## Proposed additional domains (not yet covered by the speaker's list — confirm/prune at gate)

- **Cost as first-class telemetry** — token/compute spend as an operational signal and kill-switch trigger; FinOps-for-agents.
- **Who gets paged?** — on-call and human-factors for agentic systems: escalation paths when an agent fails, accountability, the operator role shift.
- **Deterministic replay & simulation** — replaying agent traces for debugging/regression; environments-as-fixtures; the "time-travel debugger" for agents.
- **Agent-to-agent protocol observability** — MCP/A2A wire-level telemetry as the new distributed-tracing frontier.
- **Governance & audit** — compliance-driven observability (EU AI Act logging), agent action audit trails as a board-level concern.

## Execution

- Areas 1–6 run as parallel subagents, each writing findings + ref docs directly into `research/` here.
- Each landed doc gets its own `docs(signals-keynote): …` commit.
- Self-limit per area: ~30 min; an area that cannot finish reports where it got to as the finding.
- Gate after findings land: confirm/prune additional domains, choose forward-look format and talk structure, then draft `01-outline.md`.
