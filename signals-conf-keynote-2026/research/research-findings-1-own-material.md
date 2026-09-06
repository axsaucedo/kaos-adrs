# Research findings 1 — Own material (internal publications and repo)

Status: complete pass within the ~30 min self-limit. Organized by the keynote section each finding could feed.

## For the SRECon callback section (MLOps-decade retrospective)

**The talk exists and is confirmed, but slides/recording could not be retrieved — flag this explicitly for the speaker to supply.**

- Title: **"MLOps 2025: A Journey into the Past and the Future"**, Alejandro Saucedo, SREcon25 EMEA (Dublin, 2025).
- USENIX page: https://www.usenix.org/conference/srecon25emea/presentation/saucedo — this page returns HTTP 403 to automated fetches; only search-engine snippets of it were retrievable, not the full page.
- Abstract (reconstructed from search snippets, likely close to but not verbatim the official text): the talk analyzes the evolution of tooling, practices, and limitations from the early days of MLOps; covers the current production-ML tooling ecosystem; and reflects on best practices and lessons learned abstracted from production ML operations at scale. A second half reportedly covers the shift toward LLMOps, new stacks emerging, and faster/more autonomous services and patterns — i.e., it already gestures toward the agentic present, which is a natural continuity hook for this keynote's cold open.
- Speaker bio line used in the USENIX listing: Director of Engineering, Science & Product at Zalando SE, responsible for large-scale AI & Data platforms across Supply and Demand; AI Expert appointee at the UN and European Commission; ACM Board of Directors member.
- **No slides link, no recording/YouTube link, no transcript found** despite searching USENIX, YouTube, SpeakerDeck, SlideShare, and the speaker's own "The ML Engineer" newsletter (issues #382, #395, #400 checked directly — none mention this SRECon talk by title or content).
- A related-but-distinct talk surfaced in search results: **"Production ML Across 2015-2035"**, described as "20 years of Production ML," looking back across the last 10 years of MLOps and predicting the next 10 — this may be an earlier/alternate framing of the same retrospective-plus-predictions format, possibly at a different venue, or the same content under a different title. Could not confirm a YouTube URL for it; worth the speaker double-checking whether this is the SRECon talk itself or a separate prior version.
- **Action for speaker**: supply the actual SRECon25 EMEA slide deck / recording directly — repo and web search exhausted here. If a "past decade retro + next decade predictions" format from that talk is desired as source material for this keynote's own forward-look section, it needs to come from the speaker's own files, not from anything retrievable in this pass.
- **The "stale feature silently fixed → millions in uplift — outage or improvement?" story** (named in the proposed-research.md brief as the desired MLOps callback) was searched for across this repo and the fetched web sources. **It appears nowhere except in `signals-conf-keynote-2026/research/proposed-research.md` itself** (i.e., it's the speaker's own framing note written into this project's planning doc, not a story that exists in a retrievable publication, the memory/observability blog posts, or the SRECon talk's abstract). Treat it as **speaker-supplied** — the anecdote itself, and any resolution/lesson drawn from it, needs to come from the speaker directly; nothing here corroborates or elaborates it.

## For the memory deep-dive (Area 5 hands off to this material)

Source: 4-part "Whose Memory Is It?" series on ethical.institute — [part 1](https://ethical.institute/blog/whose-memory-is-it-part-1/), [part 2](https://ethical.institute/blog/whose-memory-is-it-part-2/), [part 3](https://ethical.institute/blog/whose-memory-is-it-part-3/), part 4 (fetch blocked with HTTP 403 directly but summarized via the URL fetch tool — see `research-ref-1-2-memory-series.md` for the captured extracts). Also grounded in this repo's `memory/research/` (KAOS-R1 through R11, esp. **KAOS-R7-target-picture.md**).

**Framing hooks (keynote-usable one-liners):**

- *"LLMs are stateless by design, and without added memory logic every session starts from zero."* — clean cold-open line for "why memory is a systems problem, not a model problem."
- *"Let's make the memory layer BORING, so that the agents can be fun"* / *"If your memory system is boring, it just works... so your agents get to be the interesting part"* — a strong, quotable design thesis; reusable as a section title ("Boring memory").
- Opening scenario line from part 3, usable as a talk cold-open for the reliability/incident angle: *"It is 2am, the memory database just crashed and thirty agents were mid-conversation across your cluster."*
- Cross-tenant leak framing (part 4), concrete and non-technical enough for a general audience: *"Bob asks a similar question, and the agent... answers with what it learned from Alice... a data leak."* This happens through **normal operation, not an attack** — a good line to distinguish "ordinary bugs at agent scale" from adversarial failure modes.
- *"Fail soft on state, fail closed on trust"* — a crisp operating principle, directly reusable as a slide takeaway for the availability-vs-security tradeoff.
- *"An unverifiable token is denied, and an agent that cannot mint its identity does not run."*

**Hard numbers (chart/stat-slide material):**

- Full-context replay loses **30–60% accuracy** vs. oracle retrieval at ~115K-token histories (cited UCLA research) — makes the case that "just put everything in context" doesn't scale, motivating memory architecture.
- Mem0 benchmark tradeoff: **66.9% vs 72.9%** accuracy (vector-first vs. full-context baseline), but **91% latency reduction** and **90% token savings** — good "there is no free lunch, here's the actual tradeoff surface" slide.
- Memory poisoning: **"0.1% poisoned memory yields over 80% attack success"** (AgentPoison research), and — critically for the security narrative — attackers need **no explicit write access** if agents self-author memory from conversations. This is a strong, self-contained failure-mode stat for the "remote agent workplace" scenario's failure mirror (shared enterprise memory poisoning/exfiltration).

**Failure taxonomy (part 3, five scenarios with recovery paths — good as a table slide):**

| Scenario | Impact | Handling |
|---|---|---|
| Service replica evicted | None | PodDisruptionBudget; stateless replicas; readiness-probe drain |
| Replica killed mid-compaction | None | Postgres advisory locks serialize folds as transactions; rollback + idempotent re-run |
| Database node down | Degraded | Agents return empty recalls flagged `degraded`; short-term window lost, medium/long-term survive |
| Memory path unreachable | Degraded | Fall back to runtime event log; 5-second recall timeout prevents hanging |
| Auth service unavailable | Slow burn | Gateway/policy-engine JWKS caching; new logins fail, old sessions age out |

**Target-picture material** (`memory/research/KAOS-R7-target-picture.md`): full memory taxonomy — short-term/episodic/semantic/profile/temporal-graph/procedural — plus a "central shared service, not embedded library" topology argument and an explicit observability requirement ("every memory operation is OpenTelemetry-instrumented... recall, write, extraction, consolidation, forgetting emit spans linked to the agent run's trace"). Good source for a "what a memory control plane looks like" architecture slide.

**Notable gap**: parts 1–3 focus on availability/graceful-degradation, not security; the poisoning/exfiltration material is concentrated in part 2 and part 4. Don't assume uniform security coverage across the series when picking quotes.

## For the identity/security deep-dive

Sources: [KAOS authorization example](https://axsaucedo.github.io/kaos/v0.7.5/examples/authorization.html); `security-and-identity/target-picture/007-decision-identity-model-and-source-of-truth.md`; `security-and-identity-2/research/001-why-aib-cannot-authorize-internal-traffic.md`.

**Framing hooks:**

- The published example's three-question structure is an excellent, audience-friendly framing device for an identity slide: **"Who are you?" (user identity) → "Who's your agent?" (agent identity) → "What can you do?" (access control).**
- *"The declaration is the authorization."* — the KAOS design principle that an agent's declared dependencies (`modelAPI`, `mcpServers`) automatically become the enforcement rules, so only user-to-agent access needs an explicit grant. Good "DRY security" one-liner.
- Fail-closed design: if the authz service is unreachable, requests are denied — a direct counterpart to memory's "fail soft on state, fail closed on trust," letting the identity and memory deep-dives rhyme on stage.
- Third-party delegation pattern (GitHub example): agents act *"as the real user, never a shared bot"* via per-user OAuth token exchange — concrete, relatable example of why shared-bot-credential architectures are an anti-pattern, and a natural link to scenario 2's "fully-connected dev ecosystem as attack surface."

**A real, still-open engineering failure story** (from `security-and-identity-2/research/001...md`): a documented finding that a real open-source agent identity broker (AIB, used alongside KAOS) **structurally cannot cleanly authorize internal agent-to-agent/agent-to-tool traffic** — its authorization decision is wired to always trigger an OAuth token exchange, so internal (non-third-party) resources get a `500` instead of a clean allow/deny; live testing found "**allow (200) never**" achievable through that path in any tested identity combination. This is a genuine, technical, first-person-verified failure mode (not a hypothetical) about the gap between "identity for delegated third-party access" and "identity for internal service mesh traffic" — could be a strong concrete example for the identity deep-dive of how identity architectures silently fail to cover a whole traffic class rather than failing loudly.

**Identity-model complexity as a keynote point**: the target-picture research doc distinguishes **seven separate identity categories** that a naive design collapses into one (logical resource identity, lifecycle identity, broker-internal identity, workload identity, request/user identity, run/task identity, protected-resource identity) — useful as a "this is harder than it looks" slide, with the punchline that `namespace/name` alone is unsafe as a security identity because of delete/recreate grant-inheritance risk.

## For the evals × observability deep-dive

Source: `evals/research/KAOS-E7-target-picture.md`.

- Design principle directly useful for the evals-in-production framing: **"Evaluate the deployed thing"** — an eval should hit the same surfaces real users call (not a re-instantiated in-process copy), so what's scored is what actually serves in production including its live memory/tool/model bindings.
- **"Trace-first trajectory model"**: the canonical unit of evaluation is the OTel trace itself, correlated by trace ID; online (production) evaluation consumes the *same* telemetry stream as offline evals, and writes scores back using the OTel GenAI evaluation vocabulary (`gen_ai.evaluation.result`). This is the clearest internal articulation of "evals and telemetry are the same pipeline, not two separate tools" — directly feeds Area 5's evals×telemetry gap.
- Distinguishes infrastructure failure from quality failure via declarative "gates" (thresholds, critical-case tags, budget ceilings) — useful contrast for "probabilistic pass/fail doesn't look like a binary SLO" argument.
- Online evaluation runs as an async sampling worker on production traces with reference-free evaluators (LLM-judge rubrics, drift detectors), **never adding judge latency to the serving path** — a concrete architectural answer to "how do you eval in prod without slowing down the agent."

## For the "production observability" published blogpost (drafted in `otel-blogpost/`)

Source: the published piece https://ethical.institute/blog/production-observability-multi-agent-ai/, drafted here as `otel-blogpost/BLOGPOST_COMPLETE_2.md` (and related draft/backup files — treat `BLOGPOST_COMPLETE_2.md` as the closest-to-final draft).

- Core framing line, very quotable: **"Traditional logs tell you that it ran. Observability tells you why it ran like that."**
- **"Without context propagation, multi-agent debugging is just distributed guessing."** — strong line for the traces deep-dive, ties multi-agent delegation directly to distributed-tracing fundamentals (W3C Trace Context propagated across agent-to-agent HTTP hops).
- Three-pillars-to-agent-questions mapping is a ready-made slide: Traces → "what path did this request take?"; Logs → "what did the agent think at each step?"; Metrics → "how is my system performing overall?"
- Concrete failure story used in the piece: deliberately delegating to a **non-existing agent** to show how the resulting exception attaches to a specific span for root-cause diagnosis — a small, live, reproducible demo-style failure example (not just an anecdote) that could be restaged live or as a GIF in the keynote.
- **A diagram worth recreating**: the piece's own mermaid architecture diagram (coordinator agent → researcher/analyst sub-agents → tools → OTel collector → SigNoz), showing a concrete hierarchical multi-agent system with telemetry fan-in. See `otel-blogpost/BLOGPOST_COMPLETE_2.md` lines 23–47 for the exact mermaid source — clean enough to redraw directly for a keynote slide.
- Practical instrumentation guidance worth a "lessons learned" bullet slide: logs must emit *before* span closure to auto-capture trace context; metric labels must stay low-cardinality (no session/user IDs or raw prompts as labels) — a concrete "here's a mistake teams make" bullet.

## Repo folders skimmed but yielding little additional keynote material

- `duckmemory/` — DuckDB-extension-ecosystem and reference-architecture research; internal tooling-selection notes, not narrative or failure-mode material. Skip for keynote use.
- `mcp-runtime-extensions/` — a large (1500-line) MCP extension design/implementation plan; mostly build-plan detail, not distilled claims. If Area 4/5 need MCP-protocol-observability material, this is worth a deeper pass, but nothing here is keynote-ready as-is.
- `security-and-identity/` (non-target-picture research files) and `security-and-identity-2/` (002–005) — incremental engineering-decision documents; 001 (cited above) was the most narratively useful; the rest are design-tradeoff records for the KAOS/AIB integration, useful for Area 5's "identity standards for agents" gap-filling if more depth is needed later, but not independently keynote-ready.

## Reference files written

- `research-ref-1-1-authorization-example.md` — captured extract of the KAOS authorization example page.
- `research-ref-1-2-memory-series.md` — captured extracts of the 4-part memory series (parts 1–4).
- `research-ref-1-3-observability-blogpost.md` — captured extract of the production-observability blogpost, including the mermaid diagram source.

## Explicit gaps for the speaker to close

1. SRECon25 EMEA slides/recording/transcript — not retrievable via USENIX (403), YouTube, SpeakerDeck, or the speaker's own newsletter archive. Needs to come from the speaker directly.
2. The "stale feature silently fixed → millions uplift" anecdote — found nowhere except as the speaker's own note in `proposed-research.md`; needs the actual story and its resolution from the speaker.
3. Whether "Production ML Across 2015-2035" / "20 years of Production ML" is the same talk as the SRECon25 EMEA one, an earlier version, or a different venue entirely — unresolved from search alone.
