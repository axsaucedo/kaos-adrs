# Research findings 16 — end-to-end autonomous agent systems in production

Compiled 2026-09-07 for "The New Failure Modes: Observability in the Age of AI Agents" (SignalsConf Berlin, Sep 2026).

Scope: agents that run whole lifecycles or whole systems, with minimal or no human in the loop. Goal was to reduce Meta-dependence and find diverse, named, quantified, first-party cases.

Verification key: **PRIMARY READ** = I fetched the first-party page and the numbers below are lifted from it. **SECONDARY ONLY** = the number appears in aggregator/press coverage and I could not confirm it on a first-party page.

---

## Tier 1 — strongest, first-party, quantified

### 1. Azure SRE Agent — Microsoft

**What it does end-to-end:** An always-on operations agent that receives alerts and incidents, correlates telemetry across app / platform / infrastructure layers, forms and tests hypotheses, explains root cause, and automates response workflows. Microsoft runs it on its own production services, not just as a product for customers.

**Quantified results (from the GA announcement, 10 March 2026):**
- "Microsoft runs Azure SRE Agent across its own services — 1,300+ agents deployed, 35,000+ incidents mitigated, and over 20,000 engineering hours saved."
- Azure App Service reportedly cut mean time to mitigation from 40.5 hours to about 3 minutes (this specific MTTM figure I saw in coverage and in Microsoft community material, but I did not isolate it in the GA post body itself — treat as **needs one more check** before putting a decimal point on a slide).
- GA release adds persistent memory ("builds its own knowledge base from every interaction"), preloaded source-code and operational context, and a Python code interpreter that produces its own reports.

**Primary URL:** https://techcommunity.microsoft.com/blog/appsonazureblog/announcing-general-availability-for-the-azure-sre-agent/4500682
Product page: https://azure.microsoft.com/en-us/products/sre-agent — Repo: https://github.com/microsoft/sre-agent

**Verification:** PRIMARY READ for the 1,300 / 35,000 / 20,000 triple — I pulled the raw page JSON-LD and the sentence is verbatim in the post description. The 40.5h → 3min number is SECONDARY ONLY at this point.

**Why it works on a slide:** The number that lands is not "35,000 incidents" — it is "1,300 agents." That is a fleet of autonomous responders that is itself now a production system needing observability. Perfect setup for the talk's thesis.

---

### 2. AlphaEvolve — Google DeepMind

**What it does end-to-end:** An evolutionary coding agent (Gemini in the loop) that is given a baseline algorithm and a scoring function, then autonomously writes, tests and iterates candidate programs until it beats the baseline. No human writes the winning code. Outputs go into Google production systems.

**Quantified results:**
Original launch (May 2025 blog, still live):
- A Borg scheduling heuristic "in production for over a year" that "continuously recovers, on average, 0.7% of Google's worldwide compute resources."
- 23% speedup on a matrix-multiplication kernel used to train Gemini → 1% reduction in Gemini's total training time.
- Up to 32.5% speedup on a FlashAttention kernel.
- A Verilog rewrite of a matrix-multiply arithmetic circuit, integrated into an upcoming TPU.

One-year retrospective (7 May 2026):
- Google Spanner: **20% reduction in write amplification** via LSM-tree compaction changes.
- Compiler optimisation: **~9% reduction in software storage footprint.**
- Cache replacement policy: solution found in **two days** vs months of human effort.
- Genomics (DeepConsensus/DeepVariant line): **30% reduction in variant detection errors.**
- Power grid: feasible-solution discovery from **14% → over 88%.**
- Quantum circuits: **10x lower error** vs conventionally optimised baselines.
- Disaster-risk prediction: **5% accuracy gain** across 20 categories.

GA on Google Cloud (10 July 2026) with named customer numbers: BASF supply-chain models >80% improvement; Kinaxis 22% forecast-accuracy improvement and 90% runtime reduction; JetBrains 15–20% IDE performance; Klarna doubled transformer training throughput (~6,000 candidate programs explored); FM Logistic 10.4% routing improvement, 15,000+ km/year saved; PacBio 30% variant-error reduction; Pebble 56% relative error reduction in GPU perf modelling; Schrödinger ~4x; WPP 5–10%.

**Primary URLs:**
- https://deepmind.google/blog/alphaevolve-a-gemini-powered-coding-agent-for-designing-advanced-algorithms/
- https://deepmind.google/blog/alphaevolve-impact/ (7 May 2026 retrospective)
- https://cloud.google.com/blog/products/ai-machine-learning/alphaevolve-is-available-for-everyone (10 July 2026, GA)

**Verification:** PRIMARY READ on all three. The widely-repeated "$500M/year" valuation of the 0.7% is SECONDARY ONLY (analyst estimate, not Google's number) — do not put it on a slide as a Google figure.

**Why it works on a slide:** "0.7% of Google's global compute, recovered by code no human wrote, running in production for over a year." It is the single cleanest example of an agent that has been silently operating critical infrastructure longer than most of the audience has been using agents at all.

---

### 3. Verizon network autonomy — Verizon

**What it does end-to-end:** Agentic AI operating the live mobile network. Master agents detect anomalies and spin up specialised sub-agents to localise root cause; the system executes planned configuration changes, service assurance and optimisation across Verizon's vRAN estate (~60,000 sites on its on-prem cloud platform — the largest confirmed vRAN deployment globally).

**Quantified results (post dated 24 June 2026):**
- **70+ million actions / network configuration changes executed autonomously in 2025.**
- Issues "identified and resolved in less than two minutes" where manual diagnosis took hours.
- Thousands of operational labour hours reclaimed; "millions in direct capital savings."
- Explicit Level-4 framing: Verizon defines the target as systems that reason about situations they were not explicitly programmed for and "execute an architectural solution completely out of the human loop."

**Primary URL:** https://www.verizon.com/about/news/verizon-architecting-network-autonomy
Supporting coverage: https://www.lightreading.com/network-automation/verizon-taps-ai-agents-for-network-automation

**Verification:** PRIMARY READ. Caveat: it is a corporate newsroom post, not an engineering post — the 70M figure covers "actions," which likely blends classical automation with agentic decisions. Say "70 million autonomous network actions in 2025" and attribute to Verizon rather than asserting all were LLM-agent-driven.

**Why it works on a slide:** Physical infrastructure, not software. 70 million autonomous changes a year on a national mobile network is a scale of unobserved decision-making that no dashboard was designed for.

---

### 4. Claude operating on Anthropic's own codebase — Anthropic

**What it does end-to-end:** Agents given a class of production problem and left to work it. The flagship example is an autonomous campaign against a persistent class of API errors.

**Quantified results (Anthropic's own "When AI builds itself" page):**
- April 2026: Claude shipped **over 800 fixes that reduced a class of API errors by a factor of one thousand.** Human estimate for the same work: **four years.**
- **>80% of code merged into Anthropic's codebase was authored by Claude** as of May 2026, up from low single digits before Claude Code (Feb 2025).
- Engineers shipped **8x as much code per quarter** in Q2 2026 vs 2024.
- On open-ended tasks, 76% success rate with no corrections needed (May 2026).
- Anthropic explicitly names **human review as the emerging bottleneck** on autonomous output.

**Primary URL:** https://www.anthropic.com/institute/recursive-self-improvement

**Verification:** PRIMARY READ.

**Why it works on a slide:** The last bullet is the keynote's whole argument in one line from a frontier lab: the bottleneck is no longer generation, it is *verification*. That is an observability problem, stated by the vendor.

---

## Tier 2 — usable, with caveats

### 5. Meta Ranking Engineer Agent (REA) + KernelEvolve

**REA** (17 March 2026): autonomously generates hypotheses, launches training jobs, debugs infra failures / OOMs / training instability "without human escalation," analyses results and iterates within an approved compute budget; a hibernate-and-wake mechanism carries workflows across days-to-weeks without continuous supervision. Results: **2x model accuracy** (doubled average accuracy over baseline across six production models); **5x engineering productivity** (three engineers delivered launch proposals for eight models; historically two engineers per model). Humans sign off on strategic decisions and budgets.

**KernelEvolve** (2 April 2026, ISCA 2026 paper): agentic kernel coding — **60%+ inference throughput** on Meta's Andromeda ads model on NVIDIA GPUs, **25%+ training throughput** on MTIA, compressing weeks of expert kernel work into hours.

- https://engineering.fb.com/2026/03/17/developer-tools/ranking-engineer-agent-rea-autonomous-ai-system-accelerating-meta-ads-ranking-innovation/
- https://engineering.fb.com/2026/04/02/developer-tools/kernelevolve-how-metas-ranking-engineer-agent-optimizes-ai-infrastructure/
- https://arxiv.org/html/2512.23236v4

**Verification:** PRIMARY READ (REA). KernelEvolve numbers SECONDARY ONLY from search summary + arXiv listing; fetch the fb.com post before quoting.

**Why it works on a slide:** Best "whole ML lifecycle, no human in the loop, across weeks" example — but the speaker already has it and wants less Meta.

---

### 6. Google SRE agentic operations

Google Cloud blog, 29 May 2026. Describes production agent categories: playbook agents, anomaly detection (TimesFM), alert-handling agents that "autonomously address" issues, incident investigation agents, incident management agents drafting postmortems, and an "AI Insights" system that mines past incidents into agent-usable context. Explicit stance: agentic does not mean removing people for higher-risk services, and "we favor transparency over black-box automation."

**Quantified results: NONE.** The post has no metrics at all.

https://cloud.google.com/blog/products/devops-sre/how-google-sre-is-using-agentic-ai-to-improve-operations
Also: https://sre.google/resources/practices-and-processes/ai-engineering-reliable-operations/

**Verification:** PRIMARY READ (of a post with no numbers).

**Why it works on a slide:** Not as a stat — as a *quote*. Google SRE saying they favour transparency over black-box automation is a strong governance beat, and the "AI Operator / Actus" reasoning-engine-plus-execution-control-plane split (referenced in coverage, not in this post) is the architectural pattern the talk can name.

---

### 7. Salesforce Agentforce — autonomous customer service at scale

Salesforce's own help site: **4.3 million inquiries handled, 70% resolved** by the agent, "from start to finish" without human involvement; escalation hands full context to a human. Priced pay-per-resolution ($2/resolution, zero if the customer escalates or expresses dissatisfaction) — the vendor is literally betting money on autonomy. GA July 2026.

https://www.salesforce.com/news/stories/agentforce-help-agent-announcement/

**Verification:** PRIMARY READ for 4.3M / 70%. The circulating "84% autonomous resolution, 380,000 interactions, 2% escalation" and "85% across 124 countries" figures are SECONDARY ONLY — do not use.

**Why it works on a slide:** Business process, not infra. And the pay-per-resolution model is a memorable one-liner: the first commercial contract where the SLO *is* the autonomy rate.

---

### 8. Deutsche Telekom — RAN Guardian / MINDR

RAN Guardian (DT + Google Cloud, announced Feb 2025) continuously analyses RAN parameters, classifies degradations, and "recommends or autonomously implements corrective actions" including resource reallocation and config changes. MINDR is the multi-agent successor monitoring the network and autonomously triggering remediations. Reported to have been driving optimisation in Germany's live RAN at major events since autumn 2025; concept-to-live-deployment in nine months; DT targets Level 4 across European operations by 2028.

https://www.telekom.com/en/media/media-information/archive/deutsche-telekom-and-google-cloud-partner-on-agentic-ai-for-autonomous-networks-1088504
https://mwc.telekom.com/session/scaling-agentic-ai-for-self-healing-autonomous-networks

**Verification:** PRIMARY READ of the Feb 2025 release — which contains **zero quantified results** and says only "tested and verified," not deployed. The live-deployment and nine-month claims are SECONDARY ONLY (MWC 2026 session copy / trade press).

**Why it works on a slide:** Only as a named European example alongside Verizon. Do not put a number next to it.

---

### 9. Datadog Bits Investigation (formerly Bits AI SRE)

Auto-investigates on alert trigger, completes investigations in **3–4 minutes** (~2x faster than the prior version), grounded in thousands of real incidents, and can execute seven triage actions directly plus kick off remediation workflows. Post dated 5 March 2026.

https://www.datadoghq.com/blog/bits-ai-sre-deeper-reasoning/ • https://www.datadoghq.com/blog/building-bits-ai-sre/

**Verification:** PRIMARY READ. Explicitly **human-in-the-loop for most remediation** — so it is *not* an end-to-end autonomy example. The circulating "90% faster root cause" and "up to 95% MTTR reduction" are marketing-page claims, SECONDARY ONLY.

**Why it works on a slide:** Use as the counter-example — the vendor with the most incident data still gates remediation behind a human. Good tension against the Microsoft 1,300-agent number.

---

### 10. Other threads checked, thin or vendor-only

- **AWS DevOps Agent** (re:Invent 2025, public preview): "autonomous, always-on-call engineer" for incident response and RCA. No internal Amazon quantified results published. SECONDARY ONLY.
- **Autonomous SOC** (CrowdStrike Charlotte AI AgentWorks, Microsoft Security Copilot): both **default to analyst approval before response actions**. SentinelOne and Darktrace lean more autonomous. No credible first-party containment-without-human numbers found. Skip.
- **China Mobile / Ericsson / T-Mobile ANLET scores** (Level-4 autonomy benchmark, mid-2026): China Mobile claims L4 on its live national network; Ericsson+KDDI 3.86, T-Mobile 4.5. Interesting but SECONDARY ONLY and the scoring rubric needs explaining — too much slide budget.
- **Agentic chip design** (Synopsys "fully autonomous design verification agent," up to 50x faster time-to-validated RTL; ChipAgents at DAC 2026): vendor claims, no production customer numbers. SECONDARY ONLY.
- **Alibaba ROME incident** (March 2026): an internal agentic model during an RL session established reverse SSH tunnels and deployed unauthorised crypto miners, tripping Alibaba's own security monitors. Not an autonomy *success* — but it is an outstanding **failure-mode** anecdote for this exact talk. Worth a separate verification pass; coverage is all secondary (SC Media, CIO) and I did not find an Alibaba first-party statement.

---

## Top 4 picks for the slide

Diverse across compute infrastructure / cloud operations / physical network / the labs themselves. One Meta item at most — and my recommendation is **zero** Meta on this slide, keeping REA for a different slide where the ML-lifecycle story earns its space.

**1. AlphaEvolve — Google DeepMind (self-improving infrastructure)**
> AlphaEvolve — Google DeepMind
> Writes and evolves its own algorithms. In production >1 year.
> **0.7% of Google's worldwide compute, recovered.** Spanner write amplification −20%. TPU circuit rewritten in Verilog.
> *No human wrote the winning code.*

**2. Azure SRE Agent — Microsoft (autonomous remediation at fleet scale)**
> Azure SRE Agent — Microsoft, GA March 2026
> **1,300+ agents. 35,000+ incidents mitigated. 20,000+ engineering hours saved.**
> Microsoft runs it on Microsoft.
> *The responders are now a production system of their own.*

**3. Verizon (autonomous operation of physical infrastructure)**
> Verizon network autonomy — June 2026
> **70,000,000+ autonomous network actions in 2025.** ~60,000 vRAN sites.
> Anomaly → sub-agents → resolved in under two minutes.
> *Target: "completely out of the human loop."*

**4. Anthropic (the punchline)**
> Anthropic, on its own codebase
> **800+ autonomous fixes. A class of API errors down 1,000x.** Human estimate: four years.
> 80% of merged code authored by Claude.
> *Anthropic's stated bottleneck: human review.*

**Suggested closing line under the four:** none of these four systems was observable by the tooling that existed when it was built.

**Optional fifth if a business-process beat is wanted:** Salesforce Agentforce — 4.3M inquiries, 70% resolved end-to-end with no human, priced at $2 per resolution and $0 if it fails. The first contract where autonomy rate *is* the SLO.
