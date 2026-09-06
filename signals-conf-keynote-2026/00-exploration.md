# SignalsConf 2026 Keynote — Exploration

Keynote at [SignalsConf](https://signalsconf.io/) (same organisers as SRECon, where the previous keynote was "last 10 years / next 10 years of MLOps"). Working topic space: the intersection of agentic engineering and observability, in both directions:

- **Direction A — Observability FOR agentic systems**: tracing, evals-in-production, OTel GenAI semantic conventions, non-determinism, cost/token telemetry, multi-agent traces, guardrail monitoring.
- **Direction B — Agents FOR observability**: AI SRE agents, root-cause-analysis copilots, incident-response automation, autonomous remediation, the "agentic engineer" using observability tools.

## Candidate structures (pre-outline)

1. **The Two-Way Mirror (duality → convergence)** — First half covers Direction A, second half Direction B, closing act shows they converge into a flywheel: agents that observe agents, observability as the control plane for autonomy. Strong keynote thesis; symmetric and memorable.
2. **The Sequel (timeline arc)** — Explicit continuation of the SRECon keynote: how the MLOps observability story evolved into the agentic present, then project the next 10 years. Familiar format for the returning audience, but risks feeling like a rerun; probably best used as a 5-minute cold open rather than the spine.
3. **The Autonomy Ladder (maturity model)** — Define levels of autonomy for observability work (dashboards → copilots → supervised agents → autonomous SRE) and mirror them with levels of observability maturity required at each rung. Gives the audience a self-assessment framework to take home.
4. **Incident-driven (failure stories as spine)** — Anchor each section on a real (or realistic) production incident involving agentic systems; derive the telemetry that would have caught it; end with agents closing the loop themselves. High engagement, but depends on having strong public case studies.
5. **The Closed Loop as thesis (flywheel-first)** — Open with the endgame claim ("the future of observability is a self-observing system") and spend the talk building the argument: why agents need observability, why observability needs agents, and what trust/control-plane primitives make the loop safe.

Current leaning: **1 (Two-Way Mirror)** as the spine, with a short **2 (Sequel)** cold open to connect to the SRECon keynote, and elements of **3 (Autonomy Ladder)** as the takeaway framework in the convergence act.

## Deep research prompts

Trigger these as separate deep-research runs; drop resulting reports into this folder as `research-01-*.md` etc.

### R1 — Observability for agentic systems (landscape)

> Map the current state of the art (2024–2026) in observability for LLM-based and agentic systems. Cover: OpenTelemetry GenAI semantic conventions and their adoption; tracing/eval platforms (Langfuse, LangSmith, Arize Phoenix, Braintrust, W&B Weave, Datadog LLM Observability, Grafana/Tempo approaches); what is actually captured in multi-agent traces (tool calls, handoffs, memory, cost/tokens); evals-in-production and online monitoring of quality; guardrail and safety telemetry; open problems (non-determinism, semantic drift, long-horizon tasks, cross-agent causality). Include notable papers, standards discussions, and vendor positioning. Provide sources and a summary table of tools vs. capabilities.

### R2 — Agentic tools for observability / AI SRE (landscape)

> Survey the emerging "AI SRE" and agentic-observability space (2024–2026): agents that do root-cause analysis, incident triage, alert correlation, runbook execution, and autonomous remediation. Cover vendors and products (Datadog Bits AI, PagerDuty, incident.io AI, Grafana assistants, Cleric, Traversal, Parity, Resolve.ai, RunLLM etc.), open-source efforts, and benchmarks (ITBench, AIOpsLab, SRE-bench-style work). What do they actually automate today vs. marketing claims? What autonomy levels are trusted in production? Include practitioner reports, postmortems of AI-assisted incident response, and adoption data. Provide sources.

### R3 — Failure modes and incidents of agentic systems in production

> Collect documented failure modes and real-world incidents involving agentic/LLM systems in production (2023–2026): runaway loops, cost blowups, prompt injection causing real actions, cascading multi-agent failures, silent quality degradation, tool misuse. For each, identify what telemetry or observability signal would have detected or prevented it. Include public postmortems, research on agent failure taxonomies, and any regulatory/audit-driven observability requirements (EU AI Act logging obligations etc.). Provide sources.

### R4 — Standards, ecosystems, and the convergence story

> Investigate where observability standards and agentic-system standards are converging: OpenTelemetry GenAI SIG status and roadmap; MCP and agent-protocol observability hooks; eval frameworks becoming monitoring frameworks; the "agent trace" as a first-class artifact; identity/permissions/audit for agents as an observability concern. Who is driving each effort, what is contested, and what is likely to be standard by 2028? Provide sources.

### R5 — The forward look: autonomy in operations over the next 10 years

> Gather predictions, analyst views, and credible practitioner opinions on how autonomous operations (self-healing systems, AI SREs, agents observing agents) will evolve over the next 5–10 years. Include: levels-of-autonomy framings applied to SRE/ops, trust and human-in-the-loop research, economics (headcount vs. agent cost), and dissenting/skeptical takes. Also find prior keynotes and major talks (SRECon, KubeCon, Monitorama, o11yfest, QCon) covering agentic observability, so a new keynote can avoid overlap and find whitespace. Provide sources.

## Next steps

- [ ] Run R1–R5 deep research, save reports into this folder
- [ ] Pick the structure (leaning: Two-Way Mirror + Sequel cold open + Autonomy Ladder takeaway)
- [ ] Draft high-level outline (`01-outline.md`)
