# Research findings 5 — Component deep-dives (the middle acts)

Area 5 of the [proposed research](proposed-research.md). Scope: the architectural components the keynote deep-dives between the opening scenarios and the forward look — **traces & multi-modality**, **evals × production telemetry**, and external-only gaps on **memory** and **identity/security** (Area 1 owns the speaker's own material on those two).

Research window: web pass, September 2026. Refs: [ref-5-1 — the observability-2.0 debate corpus](research-ref-5-1-observability-2-0-debate.md), [ref-5-2 — agent identity standards](research-ref-5-2-agent-identity-standards.md), [ref-5-3 — quality-SLO search trail](research-ref-5-3-quality-slo-search-trail.md).

**Act framing that emerged from the research and should survive into the outline:** each component is *a contract that broke under agents*. Traces had a contract about what a span carries (structured text, bounded size, human reader). Evals had a contract that quality is checked before release. Memory had a contract that stored state is trustworthy. Identity had a contract that the caller is the principal. Agents broke all four, and each break is a middle act.

---

## 1. Traces & multi-modality

### 1a. The debate history behind "store metrics and logs WITH traces"

The story is older and more contested than the current vendor consensus suggests, and it has a satisfying shape for a keynote: the model everyone attacks was never proposed as a design in the first place.

**Origin — a taxonomy, not an architecture (2017).** Peter Bourgon's [*Metrics, tracing, and logging*](https://peter.bourgon.org/blog/2017/02/21/metrics-tracing-and-logging.html) (Feb 2017) drew the Venn diagram that became "the three pillars". It was a conceptual classification of signal shapes. The industry reified it into a purchasing model — three products, three stores, three invoices.

**The author reverses it (2018).** Bourgon's follow-up [*Observability signals*](https://peter.bourgon.org/blog/2018/08/22/observability-signals.html) (Aug 2018) proposed raw events de-multiplexed by shape into purpose-built backends: a **unified write path**, not necessarily unified physical storage. This nuance is the one most often lost — the earliest serious "unify it" position was about the *ingest* contract, not about one database.

**The first frontal attack (Dec 2018).** Ben Sigelman — Dapper co-author, OpenTracing co-founder — critiqued the pillars at KubeCon: metrics are cardinality-bound, logging costs run away, "all three signals are just bits" and shouldn't require three invoices.

**OpenTelemetry unifies collection and explicitly declines to unify storage (May 2019).** The OpenCensus/OpenTracing merger standardized the protocol and the wire format while leaving downstream storage separate. Its most underrated legacy is semantic conventions — industry-wide field naming — which is precisely the asset the GenAI work is now trying to extend (§1b).

**Observability 2.0 (late 2023 →).** Charity Majors proposed one source of truth — arbitrarily wide structured events — with metrics and traces as *derived views*. Honeycomb had bet on wide events with its own columnar store years earlier. Note that this is Bourgon's 2018 argument with a stronger storage claim attached.

**Majors walks back her own label (Oct 2025).** [*The pillar is a lie*](https://charity.wtf/2025/10/30/the-pillar-is-a-lie/) distinguishes **signal** (a technical term) from **pillar** (a marketing construct), and she has repeatedly said she is not fond of the "2.0" framing she is credited with.

**The victory lap and its concessions (Jul 2026).** [*Have you heard? ClickHouse is winning the observability wars*](https://charity.wtf/p/have-you-heard-clickhouse-is-winning) (8 Jul 2026) argues the win is **architectural, not economic** — columnar storage changes what observability can *be*, and lower price is "a consequence of better architecture". She calls the pillar model a swindle that Datadog's business model depends on, and lands the thesis line: *one powerful, context-rich data set is worth more than the sum of its pillars*. Her actual frustration is that columnar-native vendors market themselves as "Datadog, but cheaper" instead of claiming the architectural difference.

**What she concedes — and this is what makes the verdict honest:**
- Wide events cost **more** per request than metrics; full cardinality and dimensionality are preserved, so volume per request exceeds any single pillar.
- Metrics remain hard to displace for large-scale aggregation workloads.
- Datadog has run columnar storage (the Husky engine) since **2022** — the criticism is of architecture *decisions*, not of database technology.
- Infrastructure observability for third-party software is commoditized and doesn't need any of this.

**Market consolidation is real:** ClickHouse acquired HyperDX (Mar 2025), shipped ClickStack (May 2025) packaging OTel Collector + ClickHouse + query UI as one open-source stack, and acquired **Langfuse in Jan 2026** as part of a $400M Series D — repositioning LLM observability as a *feature of a database platform*.

### Verdict: is it settled?

**Settled as a data model. Unsettled as economics. And already re-opened by agents.**

- *Settled*: new observability startups have converged — wide structured events, OTel-native, on a columnar store. Nobody credible is designing a greenfield three-store architecture in 2026.
- *Unsettled*: the cost objection was never answered, it was traded. You pay more per request to stop paying the correlation tax. That trade is favourable for high-cardinality request-scoped debugging and unfavourable for cheap long-retention aggregate metrics. Anyone who tells a room this is a solved cost question is selling something.
- *Structurally incomplete*: OTel unified collection and left storage alone. The "unification" is a storage-vendor consensus sitting on top of a standard that deliberately declined to make that call.
- *Re-opened*: see §1b — the same unification question is now being asked for a non-human consumer.

### 1b. The new frontier: multi-modal payloads and structural → semantic telemetry

**Multi-modal payloads are already breaking the span.** Agent payloads have gone from JSON to images, audio, video and files (computer-use screenshots, voice agents, document pipelines). The engineering reality: a single base64 image is roughly **1.8 MB** inside a span, causing trace-database bloat, slow queries and UI lag. MLflow's answer is to detect binary content in spans, push it to an artifact store (S3/Azure Blob/GCS/DBFS) and keep only lightweight reference URIs in the trace store. OpenInference has added voice-specific span kinds — audio transcripts, time-to-first-token for audio agents.

**But there is no standard.** As of **17 Jul 2026**, no GenAI-specific span, event, metric or attribute is marked **Stable**; the conventions remain **Development** and have moved to their own repository (`open-telemetry/semantic-conventions-genai`, deprecated out of core semconv in v1.42.0), with no releases, tags or finalized schema URL yet. Multimodal content has **no standardized telemetry convention at all**. Embedding evaluation results into spans exists as an early convention (`gen_ai.evaluation.result`, with scoring and correlation fields) but its representation is contested. Content capture and privacy handling are unresolved.

**And the ground keeps moving.** Six major releases between Aug 2024 and Jun 2026 introduced breaking changes — most notably v1.37.0 renaming `gen_ai.system` → `gen_ai.provider.name` and restructuring message events. Instrumentations default to frozen v1.36-era behaviour; newer conventions require an explicit `OTEL_SEMCONV_STABILITY_OPT_IN=gen_ai_latest_experimental`. Frameworks emit multiple generations simultaneously, so consumers write dual-field queries and pin versions.

**The deeper shift: structural → semantic.** The strongest single finding in this area. ClickHouse, building agent-facing observability, found that **models perform noticeably better against structured investigative primitives than against raw SQL** — so they wrapped observability-specific operations (log pattern analysis, trace outlier investigation, cross-signal correlation) as *semantic primitives* exposed to agents rather than handing agents a query language. Access to data is not the same as understanding of data.

The 2026 agent-native moves that make this a trend rather than an anecdote:
- **SigNoz** (May 2026) — agent-native observability, MCP server plus Agent Skills teaching coding agents to work with the platform.
- **ClickHouse ClickStack** (late May 2026) — MCP server and AI Notebooks, explicitly positioned as "observability built for agents" rather than dashboard-first.
- **Grafana** (late Jul 2026) — six AI capabilities including Assistant Investigations that "forms hypotheses on its own" and investigates across signals in parallel.

**The unresolved fork — the best open question in this act:** should observability semantics live in the **tool layer** (MCP servers, notebooks, APIs) or **sink into the database** as first-class metadata? Related unknowns: agents fan out hundreds of parallel, frequently-abandoned queries where humans drill down linearly — does that reshape data layout and query planning? And how does an agent *discover* what data exists when it connects, with no UI to browse?

Research-side, `AgentTrace` (arXiv 2602.10133) proposes nesting **cognitive spans** inside operational and contextual spans and exporting through standard backends — reasoning-aware end-to-end traces. Embedding-drift and semantic-drift monitoring (e.g. WhyLabs LangKit lineage) is the other semantic-telemetry thread: monitoring the *meaning* distribution rather than the value distribution.

### Keynote-usable claims — traces & multi-modality

1. **The three pillars were never a design.** They were a Venn diagram in a 2017 blog post that the industry turned into a purchasing model — and the author himself argued the opposite position eighteen months later.
2. **The unification argument is 8 years old and was won on architecture, not on price.** Sigelman 2018: all three signals are just bits. Majors 2026: one context-rich dataset beats the sum of its pillars.
3. **"Settled" is a half-truth, and the honest version is more interesting:** settled as a data model, unsettled as economics — wide events genuinely cost more per request; you are buying out the correlation tax, not getting a free lunch.
4. **OTel unified the write path and deliberately did not unify storage.** The convergence you see is a vendor consensus sitting on a standard that declined to make that call.
5. **Observability's own vendors are now consolidating with databases** — HyperDX (Mar 2025), ClickStack (May 2025), Langfuse (Jan 2026): LLM observability is becoming a feature of a database platform.
6. **The span broke.** A single screenshot is ~1.8 MB of base64 inside a trace. Multi-modal agent payloads have already forced blob-offload-with-reference-URI architectures — and there is *no* standardized convention for any of it.
7. **The GenAI semantic conventions are not stable and are still breaking.** Nothing Stable as of Jul 2026; `gen_ai.system` → `gen_ai.provider.name` broke consumers; frameworks emit multiple convention generations at once. We are instrumenting agents on a moving target.
8. **The shift is from structural to semantic telemetry.** ClickHouse's finding is the clean statement of it: agents do better against structured investigative primitives than against raw SQL. Agents don't need access to your telemetry, they need *understanding* of it.
9. **The open architectural fork to leave the room with:** do observability semantics live in MCP, or do they sink into the database as first-class metadata?
10. **Unification, round two.** Round one unified storage for humans. Round two asks whether unified data is unified *in meaning*, and whether it is efficiently consumable by machines that fan out hundreds of parallel queries instead of drilling down one.

**Call-to-action framing (optional beat, gate decides):** the multimodal-telemetry gap is genuinely open standards whitespace — no convention exists, the SIG discussion is early, and the repo has no releases yet. A "here is where this room can contribute" beat is available and would sit naturally with the speaker's OTel and KAOS publishing. *Observation-only framing:* state the gap as evidence that instrumentation is lagging capability, and move on. Both are written; pick one.

---

## 2. Evals × production telemetry

### The gap

Offline evals and production monitoring grew up as different disciplines with different owners. The convergence pattern that platforms have actually landed on is narrow and worth stating precisely: **the same evaluator runs in both places** — before release against a curated dataset, and after release against *sampled production traces*. What changes is not the evaluator but the constraint set: production adds latency budgets, per-eval cost, privacy exposure (the evaluator sees real user data), and incident-response obligations when the score drops.

Market shape as of 2026: the AI-native platforms — Langfuse, LangSmith, Braintrust, Arize/Phoenix, Opik — treat **the LLM trace as the primary object**, capture nested spans across agents/retrievers/tools, and **attach evaluation scores to production traffic**. Braintrust connects the full lifecycle (datasets → scoring → production monitoring → CI release enforcement) in one system, trading away production-observability depth. Arize/Phoenix is the low-friction addition if an OTel pipeline already exists. The standards side is catching up: OTel's `gen_ai.evaluation.result` event with scoring and correlation fields is the attempt to make "eval score" a first-class telemetry citizen rather than a vendor field.

Three bridging mechanisms are visibly real in production:
- **Online evals / LLM-as-judge on sampled prod traffic** — the dominant pattern, with sampling as the cost control.
- **Guardrails-as-monitors** — runtime gateway-layer scanners that intercept risky outputs *before* they reach people or systems. The important observability move is that a guardrail is simultaneously a control and a signal: **guardrail trip rate** is a monitored metric where the meaningful signal is the *delta*, not the absolute value.
- **CI-gated quality** — releases that drop evaluation scores below threshold are blocked automatically, which is the offline-eval discipline finally acquiring a deployment consequence.

### Why probabilistic systems break classic SLO thinking

The cleanest formulation found: **an AI system can be 100% available and 100% within latency and still be failing semantically.** Every classic SLI assumes a binary success predicate per event — the request succeeded or it didn't, it was under threshold or it wasn't. Availability and latency SLOs are well-defined because "good" is a decidable property of a single event. Quality is not: it is a *score*, drawn from a distribution, produced by a judge that is itself probabilistic and itself drifts.

That breaks three things at once:
1. **The SLI.** You must first pick a threshold to turn a continuous score into a binary event — and that thresholding decision, not the SLO, is where all the judgement now lives.
2. **The error budget.** Burn assumes independent, attributable failures. Quality regressions are correlated (a prompt change, a model version, a retrieval-index refresh moves the whole distribution at once) and often not attributable to a single request.
3. **The measurement instrument.** Availability is measured by an oracle you trust. Quality is measured by a judge model whose own calibration drifts — you now need observability *of your SLI*.

### What a quality SLO actually looks like today

The most concrete published attempt found decomposes agent reliability into **six SLOs rather than one composite score**, each with its own error budget: **task completion rate** (≥90%, scored on the *full trajectory* rather than the final turn, budget = 1 − target); **tool-call success** (a three-layer stack — ≥95% schema validity, ≥90% semantic correctness, ≥90% result utilization — gated per-metric, never in aggregate); **recovery rate** (≥70% of trajectories that hit a transient tool failure still reach the user goal, budget applied only to the failure subset); **p99 latency** (≤30s chat / ≤5min batch / ≤2s autocomplete); **guardrail trip rate** (1–5%, delta-based); and a **trace-grounded 4-D rubric** (factual grounding, privacy/safety, instruction adherence, optimal plan execution, each 1–5, threshold ≥4.0, per-axis burn). Its own honest caveat: only the first five are classical SLOs — the rubric score is an AI-specific quality metric that exists to catch structurally broken trajectories producing correct-looking outputs.

Note the shape of every one of these: they convert a distribution into a rate by thresholding, then apply classic SLO machinery. Nobody has published an SLO expressed *natively* over a distribution.

### The whitespace claim (bounded, defensible)

**As of September 2026 we found no rigorous published treatment of an SLO defined over a quality distribution.** Searching "SLO for LLM systems" returns overwhelmingly *latency* SLO engineering — TTFT, inter-token latency, p99 budgets, and breach taxonomies (TTFT breach vs streaming interruption vs incomplete response vs hard timeout) — which is real infrastructure work but is classical SLO practice applied to a new workload, not new SLO theory. The nearest thing to quality-budget thinking is scattered vendor-blog assertion that "mature reliability programs are extending budgets to cover answer-quality regression, fallback rate and policy compliance", plus the six-SLO decomposition above. No SRE-literature-grade treatment, no distributional formalism, no error-budget calculus for correlated quality regressions. Search trail documented in [ref-5-3](research-ref-5-3-quality-slo-search-trail.md) so the claim is falsifiable from the stage.

### Keynote-usable claims — evals × production telemetry

1. **Offline and online evals converged on one mechanism:** the same evaluator, run before release on curated data and after release on sampled production traces. What differs is the constraint set — latency, cost, privacy, and who gets paged.
2. **The eval score is becoming telemetry.** OTel has a `gen_ai.evaluation.result` event; the AI-native platforms attach scores directly to production traces. The eval result is turning into a signal, not a report.
3. **A guardrail is a control and a monitor at the same time** — and the useful signal is the *change* in trip rate, not its level.
4. **The line that reframes SLOs for the room:** your agent can be 100% available, 100% within latency, and 100% wrong.
5. **Every classic SLI assumes a decidable per-event success predicate.** Quality is a score from a distribution — so the whole SLO apparatus has to be preceded by a thresholding decision that is where all the judgement now lives.
6. **Error budgets assume independent failures. Quality regressions are correlated** — one prompt change or model bump moves the entire distribution at once, and burns the budget in a single step you cannot attribute to a request.
7. **You now need observability of your SLI.** The judge model that measures quality drifts too. The measuring instrument became a probabilistic system.
8. **Reliability decomposes rather than composes:** the credible attempts define six SLOs — task completion on the full trajectory, three-layer tool-call success, recovery rate, tail latency, guardrail trip delta, trace-grounded rubric — gated per-metric, never in aggregate. Resist the single agent-health score.
9. **Whitespace claim, bounded and honest:** as of September 2026 there is no rigorous published SLO over a quality distribution. "SLOs for LLM systems" almost universally means latency SLOs. This is a decade-defining gap and it is unclaimed.

---

## 3. Memory — external gaps only

(Area 1 holds the speaker's four-part memory series and its failure-mode taxonomy; this section only adds what is externally documented.)

**The attack class has a name and a shape.** Memory poisoning is now a recognised category distinct from prompt injection, and the distinguishing property is the one that matters operationally: **prompt injection is session-scoped; memory attacks are temporally decoupled.** Poison planted today executes weeks later, when semantically triggered. That single sentence reframes the detection problem — you are not looking for an attack in a session, you are looking for a *latent* one across sessions.

**MemoryGraft (Dec 2025)** is the cleanest documented technique: malicious entries planted in an agent's long-term memory via benign-looking content — a README in a code repository. The agent reads it, summarises it into memory, moves on. Weeks later, on a similar task, it retrieves the poisoned "successful experience" and imitates the malicious pattern. This is a supply-chain attack whose payload is *an agent's own memory of having succeeded*.

**The non-adversarial failure is arguably scarier and better for the stage.** A documented enterprise case: an agent hallucinated on a Tuesday; the memory layer stored the hallucination; by Friday three downstream workflows were treating it as ground truth; recovery took **11 days**. No attacker required — memory turned a transient probabilistic error into durable, propagating, trusted state.

**Research corpus, 2026** (all arXiv, useful for the "people are working on this" slide):
- *The Misattribution Gap: When Memory Poisoning Looks Like Model Failure in Agentic AI Systems* (2605.22842) — the observability-relevant one: poisoned memory presents as model failure, so teams debug the wrong layer.
- *MemAudit: Post-hoc Auditing of Poisoned Agent Memory via Causal Attribution and Structural Anomaly Detection* (2605.23723).
- *Forensic Trajectory Signatures for Agent Memory Poisoning Detection* (2606.30566).
- *Securing LLM-Agent Long-Term Memory Against Poisoning: Non-Malleable, Origin-Bound Authority with Machine-Checked Guarantees* (2606.24322) — the strongest defensive framing: bind memory entries to their origin and make them non-malleable.

Threat-modelling consensus: memory poisoning is **low-frequency, disproportionate-severity, high-persistence**, and achieves persistence without any traditional malware artefact.

### Keynote-usable claims — memory

1. **Prompt injection is session-scoped. Memory poisoning is temporally decoupled** — planted today, triggered weeks later. Your incident window is no longer the session.
2. **MemoryGraft (Dec 2025):** a poisoned README becomes a summarised memory becomes an imitated "successful experience" weeks later. The payload is the agent's memory of having succeeded.
3. **The scariest memory failure has no attacker.** Hallucination on Tuesday, stored by the memory layer, ground truth for three workflows by Friday, 11 days to recover. Memory is the mechanism that converts a transient probabilistic error into durable trusted state.
4. **Memory poisoning presents as model failure** — the misattribution gap. Teams debug the model while the corruption sits in the store. This is an observability failure before it is a security failure.
5. **The defensive direction is origin-binding:** memory entries bound to provenance and made non-malleable. Which is to say — memory needs the audit trail that traces already have.

---

## 4. Identity & security — external gaps only

(Area 1 holds the KAOS authorization example; this section covers external standards efforts.)

**The problem statement in one line:** the 2026 version of workload identity is *non-deterministic workloads acting on someone's behalf, with a provable chain of custody, across trust domains, without bearer tokens that anyone who touches them can replay.*

**SPIFFE/SPIRE** is the incumbent workload-identity standard and does extend to agents: each agent in a delegation chain can hold its own SVID scoped to its role in the workflow. But the limitation is precise and quotable: **SPIFFE can say "this workload is X". It cannot say "this workload is X, acting on behalf of user Y, with a limited scope, for a bounded time, and here is the audit record."**

**The emerging composite pattern** — this is the practical answer the ecosystem has converged on: **OAuth 2.0 Token Exchange + SPIFFE JWT-SVID as the actor token.** Mint a new access token at each service boundary; each exchange produces a token targeted at the next service in the chain while preserving the delegated user identity. That gives you user delegation and workload identity in the same flow, and — critically for this talk — it produces a **structurally observable delegation chain**: each hop is an issuance event with an actor, a subject, an audience and a scope. Delegation becomes telemetry.

**IETF WIMSE** (Workload Identity in Multi System Environments) is the standards body's attempt at exactly this gap, with SPIFFE catching up through API extensions. Academic work is appearing too — *aiAuthZ: Off-Host, Identity-Bound Authorization for AI Agents* (arXiv 2607.05518) argues for moving authorization decisions off the agent host entirely.

**MCP authorization is the fastest-moving surface in the stack** — five revisions, each a direct response to an attack class or operational pain that surfaced in deployment:

| Revision | What changed | Why |
| --- | --- | --- |
| 2024-11-05 | Initial | — |
| 2025-03-26 | Auth framework | Early hardening |
| **2025-06-18** | MCP servers reclassified as **OAuth resource servers**; RFC 9728 Protected Resource Metadata mandatory for discovery; RFC 8707 Resource Indicators required of clients; dedicated security-best-practices page | Confused-deputy and token-audience attacks |
| 2025-11-25 | Continued hardening | — |
| **2026-07-28** | Largest revision since launch: protocol core went **stateless**; **Dynamic Client Registration deprecated** in favour of **Client ID Metadata Documents (CIMD)** | DCR's unauthenticated-registration surface; scaling |

The 2025-06-18 flow is worth knowing precisely because it is the shape agent auth is settling into: the server publishes `/.well-known/oauth-protected-resource` and returns it in the `WWW-Authenticate` header on a 401; the client reads it to locate the *separate* authorization server, then fetches that server's `/.well-known/oauth-authorization-server` (RFC 8414).

### Keynote-usable claims — identity & security

1. **SPIFFE answers "who is this workload". It does not answer "on whose behalf, with what scope, for how long, and where is the record."** That gap is the entire agent-identity problem.
2. **The converged pattern is OAuth 2.0 Token Exchange with a SPIFFE JWT-SVID as the actor token** — a new token minted at each hop, user identity preserved down the chain.
3. **Delegation chains are telemetry.** Every token exchange is an observable event with actor, subject, audience and scope. The security primitive and the trace are the same artefact — which is the convergence thesis in miniature.
4. **MCP's auth spec has been rewritten five times in twenty months**, each revision responding to a real deployment attack class: resource-server reclassification and mandatory metadata discovery in Jun 2025, stateless core and DCR deprecated for Client ID Metadata Documents in Jul 2026. We are building production agent fleets on an authorization model that is still changing shape annually.
5. **The standards gap is being worked, not solved:** IETF WIMSE exists precisely because non-deterministic workloads acting on a user's behalf across trust domains have no complete answer today.

---

## Cross-cutting observation for the outline

All four components fail the same way: **an assumption of determinism embedded in a contract**. A span assumed bounded structured text. An SLI assumed a decidable success predicate. Memory assumed stored state is a fact. Identity assumed the caller is the principal. Agents violate all four, and in every case the repair is the same shape — carry provenance and meaning alongside the value. That is a single sentence the middle acts can converge on before the forward look.

## Coverage note

Completed within the ~30-minute self-limit: traces/multi-modality (deep, primary sources), evals×SLO (deep, plus a documented negative result), memory and identity externals (adequate for gap-filling). Thinner than ideal: the OTel GenAI SIG's *internal* discussion threads on multimodal conventions were not read directly (assessed via secondary status write-ups), and the arXiv memory papers were read via abstract-level summaries rather than in full.
