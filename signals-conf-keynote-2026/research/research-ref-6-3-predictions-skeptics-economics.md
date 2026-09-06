# Ref 6-3 — Predictions, skeptical counterweights, trust and economics (captured 2026-09-06)

Sourcing caveat: the analyst numbers below were gathered via search summaries of Gartner press releases and secondary coverage. The three Gartner press-release figures marked ✅ trace to Gartner newsroom pages; the ones marked ⚠️ come from secondary reporting of *Gartner Predicts 2026: AI Agents Will Reshape Infrastructure & Operations* (distributed via vendors, e.g. Itential) and should be verified against the primary document before appearing on a slide with an attribution.

## Bullish predictions (the "arrow of history" material)

| Claim | Horizon | Source | Confidence |
| --- | --- | --- | --- |
| 70% of enterprises will deploy agentic AI as part of IT infrastructure operations, from <5% in 2025 | 2029 | Gartner Predicts 2026 (I&O) via [Itential](https://www.itential.com/resource/analyst-report/gartner-predicts-2026-ai-agents-will-reshape-infrastructure-operations/) | ⚠️ secondary |
| 85% of enterprises will use AI SRE tools | 2029 | Gartner Predicts 2026 (I&O), via secondary coverage | ⚠️ secondary |
| Human-in-the-loop drops to 40% of IT-operations workflows, from 95% in 2025; humans move to "final approval" on critical decisions | 2028 | Gartner Predicts 2026 (I&O), via secondary coverage | ⚠️ secondary |
| Guardian agents (agents whose job is overseeing other agents) capture 10–15% of the agentic AI market | 2030 | [Gartner newsroom, 2025-06-11](https://www.gartner.com/en/newsroom/press-releases/2025-06-11-gartner-predicts-that-guardian-agents-will-capture-10-15-percent-of-the-agentic-ai-market-by-2030) | ✅ primary |
| Semiautonomous agents orchestrate 10% of key production/quality/maintenance use cases, from ~2% today, humans retaining final approval | 2030 | Gartner Manufacturing Predicts 2026 | ✅ primary (different domain — use only as an analogy) |
| 40% of enterprise applications feature task-specific AI agents, from <5% in 2025 | 2026 | widely cited Gartner figure | ⚠️ verify |

**"Guardian agents" is the single most keynote-usable prediction**, because it is the market putting a number on the talk's own thesis: the biggest growth category in agentic AI is agents that watch agents. It converts the closed-loop/two-way-mirror argument from a rhetorical flourish into a forecast someone is budgeting against.

## The skeptical counterweight (essential — this audience punishes credulity)

- **Gartner against itself:** [over 40% of agentic AI projects will be cancelled by end of 2027](https://www.gartner.com/en/newsroom/press-releases/2025-06-25-gartner-predicts-over-40-percent-of-agentic-ai-projects-will-be-canceled-by-end-of-2027), citing escalating costs, unclear business value and inadequate risk controls. Pairing this with the 70%/85% adoption numbers on one slide is the honest version of the forward look — and it is a better keynote beat than either number alone.
- **"Agent-washing":** much of what ships as AIOps is alert deduplication and noise reduction relabelled. ~73% of enterprises report implementing AIOps while mostly getting fancier alerts.
- **The honest 2026 value proposition**, per practitioners running these in anger: not "fire your on-call rotation" but "your on-call engineer stops doing the first 30 minutes of grunt-work triage on every page."
- **Task-specific agents work; general-purpose "AI SRE" does not yet.** Vendor automation figures of 50–70% apply to greenfield Kubernetes with modern telemetry; legacy and monolithic environments, and anything without structured logging, underperform them substantially.
- **The MTTR trap:** a senior engineer narrows hypothesis space with institutional knowledge and pattern recognition; an agent narrows it by reading files and running searches — slower, costlier, and unreliable precisely for novel failure modes with no prior pattern. The gap shows up in MTTR during the next *major* incident, not the routine ones the demos use.

Sources: [Techstrong IT — From AIOps Hype to Reality](https://techstrong.it/features/from-aiops-hype-to-reality-building-self-healing-infrastructure-in-2026/), [incident.io — AI SRE: human vs AI reality](https://incident.io/blog/what-is-ai-sre-complete-guide-2026), [Rootly — AI SRE guide](https://rootly.com/ai-sre-guide).

## Trust and human-in-the-loop research

- **The oversight paradox:** the more capable the automation, the more operator skill and situation awareness degrade — over-trust builds exactly where the human is least prepared to intervene. Classic automation-bias literature, now being restated for agents.
- **HITL as liability laundering:** IBM's framing — ["human in the loop" alone is not a governance strategy](https://www.ibm.com/think/insights/liability-laundering-problem-human-in-the-loop-not-governance-strategy); a human whose only function is to click approve provides accountability theatre, not oversight.
- **Explanations can make it worse:** explanation-based oversight operates on the same cognitive capacities that agent use degrades, and can *increase* inappropriate trust.
- **Regulatory forcing function:** the EU AI Act mandates effective human oversight, requiring overseers to remain vigilant to automation bias, interpret outputs, and intervene/reverse/override — which turns "can a human actually see what the agent did?" into a compliance question, not just an engineering one.
- Papers worth citing if verified: *AI Agents Push Humans Out of the Loop* (Margaret Mitchell et al., Hugging Face, [arXiv 2608.23642](https://arxiv.org/html/2608.23642v1)); *Automation Bias in the AI Act* ([arXiv 2502.10036](https://arxiv.org/pdf/2502.10036)); *Designing meaningful human oversight in AI* (Springer, AI and Ethics).

**Keynote-usable formulation:** every rung you climb on the autonomy ladder makes the human above it worse at catching the agent below it. Autonomy does not merely require more observability — it *degrades the observer*, so the substrate has to compensate for a human who is getting worse at the job by design.

## Economics (agent cost vs headcount)

- **Token volume, not token price, is the cost driver.** Agentic systems consume roughly **5–30× more tokens per task** than conversational ones. The metric that matters is tokens burned per business decision.
- **Uber datapoint (excellent, and it is a coding-agent story that lands with this audience):** Claude Code adoption went from 32% to 84% of a ~5,000-engineer org between December 2025 and March 2026; by April the entire annual AI budget was consumed, with monthly API cost per engineer running **$500–$2,000**. Source: [NStarX — Hidden Economics of AI Coding Agents](https://nstarxinc.com/blog/the-hidden-economics-of-ai-coding-agents/). ⚠️ verify against a primary Uber source before slide use — Area 2 may already have the primary.
- Typical production agent deployments: **$3,200–$13,000/month** operational spend; assisted agents $150–$600/month at low volume; per-task cost from fractions of a cent to $5+ for complex multi-step jobs ([CloudZero](https://www.cloudzero.com/blog/ai-agent-cost/)).
- Reported agentic ROI averaging 171% with median time-to-value 5.1 months ([McKinsey QuantumBlack on agentic economics](https://www.mckinsey.com/capabilities/quantumblack/our-insights/where-ai-agents-pay-off-a-practical-guide-to-the-economics-of-agentic-workflows)) — treat as vendor-adjacent optimism, useful mainly as the claim the skeptic slide rebuts.

**Keynote-usable formulation:** at $500–$2,000 per engineer per month, cost stops being a FinOps line item and becomes a *telemetry signal* — the earliest observable symptom of an agent in a loop, of a retry storm, of a degraded plan. Spend is the one signal that is already instrumented everywhere and is currently routed to finance instead of to on-call.

## Control-plane / target-picture material

Convergent architecture across vendors and analysts (Fiddler, IBM, Speakeasy, Galileo Agent Control, Atlan, obot.ai): agents run in a **data plane**; above them sits a **control plane** comprising a model/agent registry, a runtime policy engine evaluating every action before execution, a governed context and metadata layer, end-to-end observability and audit trails, identity and access control, and an AI gateway for API-level enforcement.

The recurring line — "observability is the control plane that turns autonomous behaviour into measurable, auditable outcomes" — is now vendor boilerplate. That is a warning: the target picture is the **most-claimed** of the three formats at the level of the diagram, and the keynote can only win it by being specific where vendors are generic (identity and delegation chains, memory provenance, replay, evals-as-monitors — the speaker's own component work).

Also relevant: OpenTelemetry graduated and its keynote framing at KubeCon Japan 2026 (Alolita Sharma, Apple; Ted Young) explicitly named "the next era of agentic observability" — the standards body has already claimed the direction publicly.
