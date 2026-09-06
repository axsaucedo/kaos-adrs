# Research findings 4 — Landscape trends, last 18–24 months (two lenses)

Status: complete (first pass). Self-limit ~30 min, used in full. Angle taken: capability *patterns* that recur across vendors/OSS, not a logo wall — two pattern tables plus a shortlist of what's worth naming on stage.

## Lens A — observability FOR agents

### The substrate: OTel GenAI semantic conventions

As of July 2026 every `gen_ai.*` span, attribute, metric, and event is still stamped "Development" (the status formerly called "experimental") — nothing is Stable. The conventions were split out of the core `semantic-conventions` repo into their own project, `open-telemetry/semantic-conventions-genai`, with the split landing in v1.42.0 (June 2026) and the core repo shipping zero GenAI content from v1.43.0 (July 2026) onward. The new dedicated repo has not cut a versioned release yet.

Core spans defined so far: `invoke_agent` (top-level agent run), `chat` (an LLM call), `execute_tool` (a tool invocation). Core attributes: `gen_ai.request.model`, `gen_ai.usage.input_tokens` / `output_tokens`, `gen_ai.response.finish_reasons`, plus opt-in content capture (`gen_ai.input.messages`, `gen_ai.output.messages`). Metrics: `gen_ai.client.operation.duration`, `gen_ai.client.token.usage`.

Adoption is real but uneven:

- **Datadog** was one of the first commercial platforms to natively support v1.37+ of the conventions in its LLM/Agent Observability product.
- **Coding agents emit it**: VS Code Copilot, OpenAI Codex, and Claude Code (beta) all produce OTel GenAI traces.
- **Framework support is fragmented**: Vercel AI SDK 7 ships a dedicated `@ai-sdk/otel` package with current field names; Pydantic AI emits the current format by default; Strands Agents is frozen on v1.36-era defaults; LangSmith accepts both old and new shapes; the **OpenAI Agents SDK does not emit OTel GenAI conventions natively**; OpenLLMetry (Traceloop) varies by instrumentation package.
- **What the spec does NOT yet standardize**: multi-agent handoffs (source/target agent, context payload, transfer latency) and memory operations (read/write, cache hit/miss) have no defined span or attribute set. Vendors are inventing their own shapes for both. This is the clearest standards gap in the space right now — a "the substrate is 80% there but the multi-agent 20% is still proprietary" story.

### Platform layer: tracing/eval products

Four platforms dominate the 2026 conversation, each having settled into a distinct niche rather than competing head-on:

- **Langfuse** — OSS-first (MIT, ~29.8k GitHub stars), OTLP-native ingestion mapping `gen_ai.*` onto its own model, broad framework support. Positioned as "the safest default" for teams avoiding lock-in, with both self-hosted and managed options.
- **LangSmith** — fastest path for LangChain/LangGraph stacks; deepest LangChain integration but the highest vendor lock-in of the four.
- **Arize Phoenix** — OTel-native infra story, strong open-source eval-metrics library; the pick for teams building on raw OTel rather than a framework.
- **Braintrust** — eval-driven development with CI/CD gates (evals as a merge-blocking check, not just a dashboard).
- **W&B Weave** — the natural extension for teams already on Weights & Biases for classic ML experiment tracking; same auth/dashboards.
- Second tier worth naming for the OSS/instrumentation-layer story: **Traceloop/OpenLLMetry** (Apache 2.0, YC-backed, $6.1M seed) is the "OTel instrumentation library for LLM apps" pattern — thin auto-instrumentation that feeds any OTel-compatible backend; **AgentOps** (MIT, agent-first, session replay); **Helicone** (Apache 2.0, now in maintenance mode after a March 2026 acquisition by Mintlify — a signal that some of this tooling is consolidating into adjacent categories rather than staying standalone).

### What a well-instrumented multi-agent trace actually captures today

Span-per-tick tracing: each reasoning step is a span, nested hierarchically. A full agent-run trace typically contains: LLM-call spans (prompt/output tokens, model ID, temperature, latency, finish reason), tool-invocation spans (tool name, input args, output payload, duration), memory-operation spans (read/write type, key, retrieved value, cache hit/miss), handoff spans (source agent ID, target agent ID, context-payload size, transfer latency), and reasoning-chain spans. The catch: **the handoff and memory-op shapes above are what practitioners have converged on informally, not what the OTel spec defines** — reinforcing the standards-gap point above.

### Capability-pattern table — Lens A

| Pattern | Exemplars | Maturity | Trajectory |
|---|---|---|---|
| OTel GenAI semconv as converging substrate | OTel GenAI SIG, Datadog, Claude Code/Copilot/Codex | Development/experimental; own repo, no stable release yet | Consolidating for single-agent LLM calls; multi-agent semantics still unstandardized |
| Trace-as-first-class-artifact (agent run = a trace, not a log line) | Langfuse, Phoenix, Braintrust, LangSmith, Weave | Mature for single-agent; ad hoc for multi-agent handoffs | Becoming the default unit of debugging, replacing log-grepping |
| Eval-as-monitor (LLM-as-judge running online, not just offline) | Braintrust CI gates, Phoenix eval library, Langfuse scores | Early-mature; widely offered, inconsistently trusted | Growing fastest of any capability in this lens |
| Cost/token as a first-class telemetry dimension | Every platform above ships cost dashboards by default | Mature | Table stakes now, not a differentiator |
| Memory-op and handoff visibility | Informal conventions per platform, no OTel standard | Immature / fragmented | The real open frontier — whoever standardizes this wins the next layer |
| Thin OTel-native instrumentation libraries as a category | Traceloop/OpenLLMetry, AgentOps | Consolidating (Helicone acquired into Mintlify) | Some absorption into adjacent platforms already visible |

## Lens B — agents FOR observability (AI-SRE)

### The structural split: the "pager gap"

The 2026 AI-SRE market splits cleanly into two camps that don't yet overlap:

- **Paging platforms with AI bolted on** — PagerDuty, incident.io — added AI to workflows that still wake a human first. Their AI does correlation, summarization, and (for incident.io) automated postmortem drafting: reconstruction time for a moderate-complexity postmortem drops from a reported 4–8 hours down to roughly 15 minutes of editing after an 80% reduction claim.
- **Investigation agents** — Resolve.ai, Traversal, Cleric — do the diagnosis but still hand off to a separate paging tool to actually notify anyone. None of the leading investigation agents page a human directly as their entry point.

No product in this survey does both well yet — that's the gap.

### What autonomy is actually trusted in production (the real signal, not the marketing)

- **Cleric** (Gartner Cool Vendor 2025) is explicitly, architecturally **read-only** — it observes, investigates, and recommends, but a human must approve and execute any action. This is a deliberate safety design, not a capability ceiling.
- **Traversal** claims 90%+ accuracy in 2–4 minutes for root-cause analysis; its DigitalOcean case study (deployed read-only, on-prem, against DigitalOcean's full observability stack) reports correctly identifying the relevant logs/metrics/PRs in 73% of in-scope incidents over three months, translating to a claimed 36,000 engineering hours saved per year. Read-only deployment, human-executed fixes.
- **Datadog Bits AI SRE** reached GA on December 2, 2025 and is investigation-focused — explicitly **not** auto-remediation.
- **Resolve.ai** is the outlier pushing furthest: a "graduated trust model" that does execute fixes, but only for well-defined, pre-approved patterns — not open-ended remediation. It became a $1B unicorn in December 2025 and raised a $125M Series A in February 2026, suggesting the market is betting on this being where the value is, even though it's the riskiest posture.

### The benchmark reality check: ITBench-AA

IBM Research and Artificial Analysis launched ITBench-AA in May 2026 — the first independent benchmark for agentic enterprise IT tasks, starting with 59 Kubernetes root-cause-analysis SRE tasks. Scoring is strict: average precision at full recall — a model gets **zero** credit if it misses any ground-truth root cause, and full credit requires naming all root causes with no false positives.

Results, as of the initial run:

| Model | SRE-task score | Notes |
|---|---|---|
| Claude Opus 4.7 (Adaptive Reasoning, Max Effort) | 47% | Top score; also highest cost ($5.38/task) |
| GPT-5.5 (xhigh) | 46% | 31 turns/task average |
| Qwen3.7 Max | 42% | |
| GLM-5.1 (Reasoning) | 40% | Best open-weights model |
| Gemini 3.1 Pro Preview | 30% | 83 turns/task average — most "chatty," not most accurate |
| Gemma 4 31B | 37% | $0.14/task — best cost-performance ratio |

**Every frontier model scores below 50% on real Kubernetes incident RCA.** A recurring failure pattern: models over-investigate — correctly finding the root cause, then adding plausible-sounding upstream mechanisms as false positives, which the strict scoring punishes to zero. More reasoning turns did not correlate with better scores (Gemini's 83 turns underperformed Gemma's 58).

This is the single best number in this research area for a keynote: **the most capable models available today get a Kubernetes incident right well under half the time when there's no partial credit for being close.** It is the hard evidence for "investigation copilot, not autonomous fixer" being the correct posture in production right now — the vendor behavior above (Cleric read-only, Traversal read-only, Datadog Bits investigation-only) is a rational response to this ceiling, not merely a cautious go-to-market choice.

### The autonomy ladder — where production trust actually sits (2026)

A four-rung ladder synthesized from the vendor behavior and benchmark evidence above:

| Rung | Capability | What it means in production | Exemplars | Production trust |
|---|---|---|---|---|
| 1. Read-only insight | Agent observes and summarizes; no recommendation attached to a specific fix | Correlate alerts, draft timelines, surface likely-relevant logs/metrics | Cleric (by design), Traversal (as deployed at DigitalOcean), Datadog Bits AI SRE | **Widely trusted** — this is where most production deployments sit today |
| 2. Advised action | Agent proposes a specific fix or root cause; human decides whether to act | RCA with a named root cause and a suggested remediation, no auto-execution | Traversal, Cleric, incident.io AI postmortems | **Trusted and growing** — the current center of gravity |
| 3. Approval-gated remediation | Agent stages a fix; a human clicks approve/execute | Runbook execution pending one-click confirmation | Emerging; few vendors fully here yet | **Early / rare** — mentioned as a maturity-curve stage more than a shipped default |
| 4. Autonomous-with-guardrails | Agent executes without a human in the loop, constrained to pre-approved patterns | Fixing well-defined, bounded failure classes automatically | Resolve.ai (graduated trust model, bounded patterns only) | **Rare, narrowly scoped, and the only vendor here still restricts it to known-safe patterns** |

Given ITBench-AA's sub-50% ceiling on open-ended RCA, rung 4 being restricted to *pre-defined, bounded* patterns (rather than open-ended incident response) is not conservatism — it's the only autonomy scope the current model capability actually supports safely. The honest keynote claim: **production trust today sits almost entirely at rungs 1–2; rung 3 is nascent; rung 4 exists only inside a fence the vendors built by hand, not one the model earned by generalizing.**

### Capability-pattern table — Lens B

| Pattern | Exemplars | Maturity | Trajectory |
|---|---|---|---|
| Read-only investigation / RCA copilot | Cleric, Traversal, Datadog Bits AI SRE | Mature, most trusted rung | The stable production default for the near term |
| AI-assisted postmortem generation | incident.io, general "automated postmortem" tooling | Mature | Fast, low-risk win already delivering measured time savings (hours to minutes) |
| Paging/alerting AI (correlation, noise reduction) | PagerDuty, incident.io | Mature | Table stakes; still gated by a human at the page itself |
| Approval-gated remediation | Various, none named as a clean leader | Early | The contested next rung — whoever nails the UX here wins the next wave |
| Bounded autonomous remediation | Resolve.ai (graduated trust, defined patterns only) | Early, narrowly scoped, well-funded ($1B valuation, $125M Series A) | Growing but explicitly fenced, not generalizing |
| Benchmarked RCA accuracy as a public trust signal | ITBench-AA (IBM Research / Artificial Analysis) | New (launched May 2026) | Likely to become the standard yardstick vendors get measured against |

## Shortlist — the 3–5 patterns most worth naming on stage

1. **The multi-agent semconv gap.** OTel GenAI conventions cover single-agent LLM calls well but have no standard yet for handoffs or memory ops — the exact two things a multi-agent keynote cares about most. Good "the standard is still being written under us" beat.
2. **ITBench-AA's sub-50% ceiling.** The single strongest number in the research: best frontier model gets Kubernetes RCA right under half the time with strict scoring. Concrete, falsifiable, surprising to an audience that assumes AI SRE is closer to solved.
3. **The pager gap.** A clean, visual, two-sided landscape shape (paging tools with AI vs. investigation agents without a pager) — exactly the "pattern not logos" slide the brief wants.
4. **The four-rung autonomy ladder with rung-to-vendor mapping.** Directly reusable by Area 6 for the closing framework; grounded in named, real deployments rather than a generic maturity-model diagram.
5. **Cost/eval convergence in Lens A**: cost telemetry went from novelty to table stakes in under two years, and eval-as-monitor is following the same curve — a good "here's what happens next to memory/handoff visibility too" predictive beat.

## Sources

- [OpenTelemetry: Inside the LLM Call — GenAI Observability with OpenTelemetry](https://opentelemetry.io/blog/2026/genai-observability/)
- [John Hodge — The state of the OpenTelemetry GenAI semantic conventions (July 2026)](https://john-hodge.com/blog/opentelemetry-genai-semantic-conventions/)
- [DEV Community — OpenTelemetry's GenAI semantic conventions are NOT stable yet (2026)](https://dev.to/azena-ai/opentelemetrys-genai-semantic-conventions-are-not-stable-yet-heres-what-actually-shipped-in-2026-3mke)
- [Greptime — How OpenTelemetry Traces LLM Calls, Agent Reasoning, and MCP Tools](https://greptime.com/blogs/2026-05-09-opentelemetry-genai-semantic-conventions)
- [MarkTechPost — Top LLM Observability and Evaluation Platforms in 2026](https://www.marktechpost.com/2026/08/09/top-llm-observability-and-evaluation-platforms-in-2026-langfuse-langsmith-braintrust-arize-and-more-compared/)
- [Laminar — Top 6 Agent Observability Platforms (2026)](https://laminar.sh/article/top-6-agent-observability-platforms)
- [Braintrust — Agent observability: the complete guide for 2026](https://www.braintrust.dev/articles/agent-observability-complete-guide-2026)
- [Braintrust — What is agent observability? Tracing tool calls, memory, and multi-step reasoning](https://www.braintrust.dev/articles/agent-observability-tracing-tool-calls-memory)
- [The New Stack — Traceloop Launches an Observability Platform for LLM-Based Apps](https://thenewstack.io/traceloop-launches-an-observability-platform-for-llms-based-on-openllmetry/)
- [Helicone — The Complete Guide to LLM Observability Platforms (2025)](https://www.helicone.ai/blog/the-complete-guide-to-LLM-observability-platforms)
- [wetheflywheel — Best AI SRE Tools 2026: Complete Guide to Autonomous Incident Response](https://wetheflywheel.com/en/guides/best-ai-sre-tools-2026/)
- [wetheflywheel — Cleric vs Resolve.ai vs Traversal (2026)](https://wetheflywheel.com/en/guides/cleric-vs-resolve-ai-vs-traversal/)
- [Traversal — DigitalOcean customer story](https://traversal.com/customer-stories/digitalocean)
- [Cleric — The State of AI SRE](https://cleric.ai/resources/reports/the-state-of-ai-sre)
- [Hugging Face blog — ITBench-AA: Frontier Models Score Below 50% on the First Benchmark for Agentic Enterprise IT Tasks (IBM Research / Artificial Analysis)](https://huggingface.co/blog/ibm-research/itbench-aa)
- [Artificial Analysis — ITBench-AA Benchmark Leaderboard](https://artificialanalysis.ai/evaluations/itbench-aa)
- [IBM Research — Developing AI Agents for IT Automation Tasks with ITBench (AAAI 2026)](https://research.ibm.com/publications/developing-ai-agents-for-it-automation-tasks-with-itbench)
- [arXiv 2502.05352 — ITBench: Evaluating AI Agents across Diverse Real-World IT Automation Tasks](https://arxiv.org/abs/2502.05352)
- [Cloud Native Now — How SREs are Using AI to Transform Incident Response in the Real World](https://cloudnativenow.com/contributed-content/how-sres-are-using-ai-to-transform-incident-response-in-the-real-world/)
