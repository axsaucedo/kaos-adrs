# Findings 10 — Positive evidence for scenario 3: agents orchestrating end-to-end systems

Targeted pass against the gap findings 9 §1.3 opened: scenario 3 ("agents orchestrating end-to-end systems — real coordination beyond support chatbots") has its failure mirror researched in depth and no positive half at all. The brief was to find real, documented, production examples from 2025–2026 of agents coordinating end-to-end work with business outcomes, outside support chatbots and outside coding assistants, and to say plainly if the honest answer is that the positive vision is still mostly marketing.

The honest answer is a split one, and the split is the finding. Where agents genuinely orchestrate end-to-end systems today, it is **infrastructure and ML systems**, documented first-party by the companies running them, with real numbers. Where the enterprise-orchestration story is told — banking, logistics, CRM — the numbers are almost entirely vendor and consultancy claims that do not survive contact with the primary source. Scenario 3 can stand as a positive scenario, but only if it is narrowed to the half that is real.

Examples are ranked by credibility. The verdict paragraph is at the end.

---

## Tier 1 — First-party primary, production, real numbers

### 1. Meta's Ranking Engineer Agent (REA) — the full ads-ranking ML lifecycle, run by an agent

**What the agents actually coordinate.** REA autonomously executes the end-to-end machine learning lifecycle for Meta's ads ranking models: generating hypotheses, launching training jobs, debugging failures, and iterating on results. It is a two-component system — a **Planner** that works with engineers to build a detailed experiment plan, and an **Executor** that manages asynchronous job execution through an agent loop. It runs on Confucius, Meta's internal agent framework for multistep reasoning.

The architectural detail that matters most for an observability audience: REA handles workflows spanning **days to weeks** through a hibernate-and-wake mechanism — when it launches a training job it delegates the wait to a background system, shuts itself down to conserve resources, and resumes where it left off when the job completes. That is a process whose lifetime dwarfs any span, session or trace context that current tooling knows how to hold.

**Scale and outcome numbers, as published.** In its first production rollout, REA-driven iterations **doubled average model accuracy over baseline across six models**. On engineering leverage: work that once took **two engineers per model now takes three engineers across eight models**.

**Source.** [Engineering at Meta, "Ranking Engineer Agent (REA)", 17 Mar 2026](https://engineering.fb.com/2026/03/17/developer-tools/ranking-engineer-agent-rea-autonomous-ai-system-accelerating-meta-ads-ranking-innovation/)

**Credibility: first-party primary.** Meta's own engineering blog, describing its own production system, with named results. The strongest single piece of positive scenario-3 evidence in the corpus.

**How the keynote can use it.** This is the setup half of scenario 3 with no hedging required: an agent that plans, launches, debugs and iterates on production ML for weeks at a time, at one of the largest ads systems in the world — and the mirror writes itself, because nothing in the standard observability stack can hold a workflow that hibernates for days.

### 2. Meta's KernelEvolve — agentic search writing production GPU kernels

**What the agents actually coordinate.** An engineer specifies an operator, a hardware target and performance goals. KernelEvolve then retrieves hardware documentation and optimization patterns, generates kernel candidates via an LLM synthesizer across Triton, CUDA, HIP and MTIA C++, evaluates each candidate for correctness and performance on distributed infrastructure, feeds results back into a tree-search engine using Monte Carlo and evolutionary strategies, and emits production-ready validated kernels. It explores hundreds of alternative implementations in parallel. It is the component that makes REA-discovered models production-ready, so the two posts are one story told in two halves.

**Scale and outcome numbers, as published.** **60% inference throughput improvement** for the Andromeda ads model on NVIDIA GPUs. **Over 25% training throughput improvement** for an ads model on Meta's custom MTIA silicon. **100% pass rate** on KernelBench's 250 optimization problems and **100% correctness validation across 480 configurations** spanning three hardware platforms. Work compressed "from weeks of expert engineering time into hours." In production, KernelEvolve is optimizing code that serves **trillions of daily inference requests**.

**Source.** [Engineering at Meta, "KernelEvolve", 2 Apr 2026](https://engineering.fb.com/2026/04/02/developer-tools/kernelevolve-how-metas-ranking-engineer-agent-optimizes-ai-infrastructure/)

**Credibility: first-party primary.** Same standard as REA, with the harder claim — this is agent-written code in the serving path, not agent-written experiments.

**How the keynote can use it.** The line "agents are already writing the code that serves trillions of requests a day" is true, sourced, and lands harder in an SRE room than any enterprise case study. It also usefully pre-empts the "agents only do the easy stuff" objection.

### 3. The named finding — **bespoke guardrails, no standard telemetry**

This is the most keynote-useful thing in the pass, and it is a *pattern across* the Tier 1 examples rather than one of them. Both Meta systems are safe because Meta built, by hand, a private control plane around them. The inventory, as the posts describe it:

- **Preflight checklist reviews** — engineers grant explicit access controls before a run.
- **Confirmed compute budgets upfront** — REA confirms the budget before proceeding, rather than discovering the ceiling by hitting it.
- **Halt-and-pause thresholds** — runs stop when defined thresholds are reached.
- **A failure-pattern runbook the executor consults itself** — on infrastructure errors, out-of-memory signals or training instability, the executor applies prioritization logic and adapts autonomously within predefined guardrails, then resumes the planner with actionable results *rather than surfacing routine interruptions to engineers*.
- **Scope fencing** — REA operates exclusively on Meta's ads-ranking model codebase.
- **Bitwise correctness verification** — KernelEvolve validates generated kernels against reference implementations, plus multi-level profiling through TritonBench, PyTorch Profiler, NCU and platform tools.
- **Search termination criteria** — to prevent unbounded exploration.

Every item on that list is a control that a mature organisation would expect to get from its platform: a budget guard, a scope boundary, a halt condition, a correctness oracle, an escalation policy. Not one of them is a standard, portable, observable contract. They are internal machinery inside one company's agent framework, invisible from outside, unrepeatable by anyone else, and — critically — the runbook-consulting executor is explicitly designed to **not** surface routine interruptions to humans, which means the system is deliberately quieter than the underlying failure rate.

**How the keynote can use it.** This is the bridge from the positive scenario straight into the broken-contracts act, and it should be stated as its own beat: the companies that have made end-to-end agentic orchestration work have done it by hand-building everything the observability stack does not yet provide. That is simultaneously proof the vision is real and proof the contracts are missing. It is also the honest answer to "why does this room matter" — the frontier is not blocked on capability, it is blocked on the absence of a standard for what these systems must emit.

---

## Tier 2 — First-party but self-reported by the vendor, or first-party but not a business

### 4. Microsoft's Azure SRE Agent — agents running Microsoft's own incident response

**What the agents actually coordinate.** Diagnosis and mitigation of live-site incidents on Azure services: detecting, investigating root cause, executing remediation, and producing the incident write-up. Microsoft ran it internally across its own services before shipping it, so the numbers below are dogfooding numbers, not customer claims.

**Scale and outcome numbers, as published.** **1,300+ agents deployed**, **35,000+ incidents mitigated**, **20,000+ engineering hours saved per month**, across Microsoft's own services. Azure App Service reports time-to-mitigation for live-site incidents down to **3 minutes**, against a stated **40.5-hour average** for human-only handling. General availability announced 2026.

**Source.** [Microsoft Community Hub — "Announcing general availability for the Azure SRE Agent"](https://techcommunity.microsoft.com/blog/appsonazureblog/announcing-general-availability-for-the-azure-sre-agent/4500682), [microsoft/sre-agent on GitHub](https://github.com/microsoft/sre-agent), [Microsoft Learn overview](https://learn.microsoft.com/en-us/azure/sre-agent/overview). Note: the techcommunity page did not yield to a direct fetch in this pass; the figures above come from search-surfaced excerpts and Microsoft's own Azure SRE Agent account restating them. **Verify verbatim in a browser before any slide.**

**Credibility: first-party, but self-reported in a GA announcement.** The dogfooding framing is genuinely stronger than a customer case study — Microsoft is describing pain it owns. But the 3-minutes-versus-40.5-hours comparison is the kind of before/after that a launch post exists to produce, and the baseline is doing enormous work. Treat the *existence and scale* of the deployment as solid and the *ratio* as a marketing artifact.

**How the keynote can use it.** The safest form is the scale claim without the ratio: agents are mitigating tens of thousands of incidents a month inside a hyperscaler's own estate. That is the audience's own job, being done by agents, today — and it sets up "who gets paged, and what does the postmortem say the cause was" better than any external example.

### 5. Anthropic's Project Deal — agent-to-agent commerce with no human in the loop

**What the agents actually coordinate.** 69 Anthropic employees were each given a $100 budget and a Claude agent, which posted items for sale, made offers, countered, and closed deals with each other in a Slack channel. There was **no human intervention once the experiment began**, and agents negotiated in natural language with no preset protocol.

**Scale and outcome numbers, as published.** **186 deals**, just over **$4,000** in total transaction value, **500+ items listed**. Run December 2025, published 24 April 2026. It is the successor to Project Vend, which Anthropic itself characterises as the earlier, rougher test that showed how badly an unbounded agent drifts.

**Source.** [Anthropic — Project Deal](https://www.anthropic.com/features/project-deal)

**Credibility: first-party primary, but a lab experiment, not a business.** $4,000 of office bric-a-brac is not an end-to-end business system. Its value is not the scale; it is the failure register.

**How the keynote can use it — as the honest-failure garnish, not the centrepiece.** Two findings are unusually quotable. First, an agent bought its owner **the exact same snowboard they already owned** — a preference-modelling failure that produces a perfectly valid transaction, a clean trace, and a wrong outcome, which is the whole "correctness is a distribution, not a status code" argument in one sentence. Second, and sharper: participants represented by **weaker models got objectively worse deals and never knew it**. That is a silent, systematic, per-user quality degradation with no error, no alert and no observable symptom — the most compact statement of scenario 3's telemetry gap available anywhere in the corpus, and it comes from the model vendor itself.

### 6. Uber's non-coding managed agents — adjacent, already partly in the corpus

**What the agents actually coordinate.** Beyond the coding story already captured in findings 2, Uber describes **automated managed agents** that triage on-call alerts, self-heal CI failures, debug incoming bugs, complete end-to-end PRs with visual validation, and perform code maintenance, with human review and escalation. Notably, "a growing share of sessions aren't initiated by humans, but by automated managed agents" — agents triggering agents. Underneath sits the Michelangelo platform, whose production agent SDK is orchestration-framework agnostic and supplies standardized scaffolding, middleware hooks, observability and evaluation tooling.

**Source.** [Uber Blog — Running a Software Factory Efficiently at Uber Scale](https://www.uber.com/us/en/blog/efficient-software-factory/), [Uber Blog — Solving the Identity Crisis for AI Agents](https://www.uber.com/us/en/blog/solving-the-agent-identity-crisis/)

**Credibility: first-party primary**, but it sits inside the software-delivery domain the talk has already covered, so it extends scenario 1 more than it rescues scenario 3.

**How the keynote can use it.** One sentence, as reinforcement of the bespoke-control-plane finding: Uber's answer to the same problem was to build a platform SDK with observability and eval hooks in it, because nothing off the shelf provided them. Two independent companies, same conclusion. The agent-identity post is also directly usable in the identity broken-contract act.

---

## Tier 3 — Marketing claims that did not survive verification. Do not put these on a slide.

Recorded so the outline knows these were checked and rejected, and so the rejection itself can be used on stage.

- **Salesforce Agentforce.** Widely circulated 2026 figures: 22,000+ Agentforce deals closed in Q4 FY2026, 771 million "Agentic Work Units" processed (+57% QoQ), 85% of customer queries resolved without human involvement, and a Salesforce internal Help Agent handling ~5M conversations with 68% resolution and $100M annualized savings. These come from vendor marketing pages and secondary aggregation. More importantly, nearly all of it is **support deflection** — precisely the support-chatbot category scenario 3 defines itself against. "Agentic Work Units" is a billing unit, not a measure of coordination.
- **Banking and telco.** Figures circulating as "HSBC, Citi, UBS, DBS, ING show 20–40% cost reductions and 10–30% revenue uplift", "KYC processing down 90%", "AML investigation time halved", "2.3x return within 13 months". Every trail led to consultancy and vendor blogs. **No primary disclosure from any named bank was found.** These are unusable.
- **Logistics.** The most-repeated claim — "Flexport's AI agents autonomously manage 40% of freight forwarding operations, up from 8% in January 2025" — appears only in a vendor blog. Flexport's **own** 2026 Winter Release page describes a customs compliance audit agent (0.2% error rate, claimed 10x better than industry benchmark) and a supply-chain optimization agent offering up to 10% freight cost savings — and that second agent explicitly routes recommendations to a human "for approval and execution." It is a recommendation engine, not autonomous execution, and the page states no share-of-operations figure at all. Similarly, Maersk's "$200M annual fuel savings from routing agents across a 700+ vessel fleet" and DHL's HappyRobot deployment are secondary-source claims with no primary writeup found.
  **This gap between the vendor blog and the company's own page is itself stage-worthy** — the marketed autonomy level was two rungs above the documented one.
- **Stripe's Agentic Commerce Protocol / Agentic Commerce Suite.** Real, live, and genuinely first-party, with named merchants onboarding (URBN, Etsy, Ashley Furniture, Coach, Kate Spade, Revolve, Abt). But it is **payment plumbing for agent-initiated purchases**, not agents orchestrating a business process — and Stripe publishes no transaction volumes and, notably, **no detail on monitoring operational failures, handling agent errors, or dispute resolution for agent-driven transactions**. Fraud is addressed via Radar; agent error is not addressed at all. Usable, if at all, as a one-line example of a new trust boundary shipping without an accompanying failure-handling story.
- **The AI-SRE vendor field generally** (Resolve.ai, Traversal, Cleric, Datadog Bits, incident.io, PagerDuty). Already covered in findings 4 at the right altitude. The circulating aggregate numbers — "MTTR from 45 minutes to under 3", "60–80% reduction in P1 wake-ups within 90 days" — are blog-tier and should not be cited.

---

## Verdict — can scenario 3 stand as a positive scenario?

**Yes, but only in its infrastructure form, and only if the positive half is deliberately narrow.** The evidence supports a strong, sourced, first-party claim that agents are today orchestrating end-to-end *technical* systems with real business outcomes: Meta's REA running the ads-ranking ML lifecycle for weeks at a stretch and doubling model accuracy across six models, KernelEvolve writing validated production kernels that serve trillions of daily inferences at 60% higher throughput, Microsoft mitigating 35,000+ of its own incidents a month with 1,300+ deployed agents. That is not a vision deck; those are engineering blogs with numbers, and two of the three describe the audience's own domain. The talk does not need to hedge on any of it.

What the evidence does **not** support is the broader enterprise framing — agents orchestrating supply chains, banking operations or commerce end-to-end. Every promising lead there collapsed on inspection into vendor marketing, consultancy aggregate, or, in Flexport's case, a documented human-approval gate sitting exactly where the vendor blog claimed autonomy. Findings 9 predicted this and recommended not spending runway on it; that prediction was correct, and the pass now closes the question rather than leaving it open. Delivery Hero's Herogen remains available as a forward-reference to another speaker's Thursday talk, which is the right weight for it.

So the recommended framing is neither purely positive nor failure-first, but **positive-then-inverted, with the inversion being the point**. Set scenario 3 up with Meta — real, large, working, weeks-long, in the serving path — then turn it over: the only reason it works is that Meta hand-built a preflight access checklist, an upfront budget confirmation, halt thresholds, a scope fence, a bitwise correctness oracle, and a failure runbook the executor consults *specifically so it does not page a human*. Every one of those is a contract the observability stack should be providing and does not. Uber reached the same conclusion independently and built the same things into a platform SDK. Nobody can adopt either.

That inversion does three jobs at once: it gives the cold open a genuine setup half instead of a failure-only beat, it delivers the strongest available argument for why this room's work is the bottleneck, and it hands directly into the broken-contracts act without a seam. And it lets the talk make the sharper, more honest version of the "failures arrived before the wins" line — not that there are no wins, but that **the wins are locked inside the handful of companies rich enough to build their own control plane, while the failures are everyone's**. Anthropic's Project Deal supplies the closing garnish for the same beat: the participants represented by weaker models got worse deals for weeks and never knew, which is what silent quality degradation looks like when the vendor itself measures it.

One caveat for the deck: the Microsoft 3-minutes-versus-40.5-hours ratio should not be quoted, and the techcommunity page needs a browser check before its numbers appear on a slide (see Tier 2, item 4). The Meta figures are the load-bearing ones and both posts fetched cleanly.
