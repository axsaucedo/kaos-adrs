# Ref 2-2 — Org-level agentic throughput claims and code-quality counter-evidence

Captured source material for [research-findings-2](research-findings-2-throughput-and-shadow.md). Retrieved 2026-09-06.

## Uber

### Running a Software Factory Efficiently at Uber Scale

<https://www.uber.com/us/en/blog/efficient-software-factory/>

Adoption and scale:

- "more than 70% of pull requests are attributed to local or cloud agents"
- "over 3,600 agent skills across the software development life cycle"
- "more than 30K agent skill executions per day"
- Weekly active users across all agentic offerings grew **7x**, February → August 2026.
- Weekly agentic requests grew **9.4x** over the same period.

Cost:

- "cost per 1,000 model requests is down almost 34% from its peak"
- "cost per session is down 52% from its June peak"
- Total AI spend "relatively stabilized since April" despite rising usage.
- Framing: eliminating zero-value token consumption let Uber scale usage 7x while reducing unit costs and improving output quality.

Infrastructure:

- AI Context Graph: **24 million nodes, 80 million edges**, spanning 86 node types and 117 edge types.
- Over **1,000 MCP servers** integrated through a unified gateway.
- "Code-mode" queries achieved **55–100% token reduction** depending on result-set size.

### uReview — GenAI code review

<https://www.uber.com/us/en/blog/ureview/>

- Analyzes **over 90% of Uber's ~65,000 weekly code diffs**.
- **75% of uReview's comments are marked as useful.**
- Improved F1 score while reducing cost per PR via model optimization (specific percentages not published).

ZenML LLMOps database write-up: <https://www.zenml.io/llmops-database/ai-augmented-code-review-system-for-large-scale-software-development>

### The counterweight

From secondary coverage of Uber's developer-productivity work ([getdx podcast](https://getdx.com/podcast/ubers-journey-measuring-ai-impact-on-developer-productivity/), [aiproductivity.ai](https://aiproductivity.ai/news/uber-ai-development-inside-look/), [CellCog](https://cellcog.ai/blog/uber-software-factory/)):

- **92–93% of engineers use agents monthly.**
- Despite that adoption, **measured productivity gains remain flat** against tracked metrics (developer satisfaction, productivity, code output).
- **AI infrastructure costs have risen at least 6x since 2024.**

This pairing — 70% of PRs agent-attributed alongside flat measured productivity — is the most useful single artifact in this dataset for keeping the keynote honest. Worth confirming the flat-productivity claim against Uber's own published wording before quoting it verbatim on a slide, since it reaches me through secondary coverage.

## Zalando

### Agentic Engineering at Zalando: a snapshot (August 2026)

<https://engineering.zalando.com/posts/2026/08/agentic-engineering-at-zalando-a-snapshot.html>

- **33% of PRs** are classified low-risk and auto-approved by a bot.
- That path reduced **PR lead time by 20–40%** compared with all PRs.
- Covers a ~2.5-year journey across **250+ engineering teams**.
- LLM infrastructure built on a **LiteLLM-based API proxy deployed January 2024**.

ZenML write-up: <https://www.zenml.io/llmops-database/enterprise-scale-agentic-engineering-building-llm-infrastructure-and-tooling-for-250-engineering-teams>

Amplification worth noting for provenance: LinkedIn posts by Bartosz Ocytko and by Birgitta Boeckeler (Thoughtworks).

## Intercom / Fin

Vendor claims:

- **40M+ conversations resolved.**
- **76%** resolution rate on the Fin guarantee page; **71%** across 7,000+ customers on the Sierra comparison page (both live August 2026).
- Intercom's own case studies cluster at **42–50%**.
- Average resolution rate reported as climbing from **41% to 51%** across 20+ major feature upgrades.
- Lightspeed Commerce cited as resolving up to **65%** autonomously.

Independent/secondary assessments:

- Production resolution rate assessed at **45–53%** ([CloneDesk](https://clonedesk.ai/blog/intercom-fin-limitations)).
- A 500-ticket small-business test landed at **38%** ([builts.ai](https://builts.ai/blog/intercom-fin-review/)).
- B2B deployments reported 17–25 points below vendor benchmarks.

Intercom's own documentation on how outcomes are defined: <https://www.intercom.com/help/en/articles/8205718-fin-ai-agent-outcomes> and <https://www.intercom.com/help/en/articles/13533623-fin-ai-agent-automation-rate>.

Note: the independent figures come from competitor and comparison-site blogs, which have an incentive to depress the number, just as the vendor has one to raise it. The defensible statement for a keynote is that the marketed and observed rates differ substantially and that the definition of "resolution" is doing a lot of work — not a specific counter-number.

## Big-tech AI code share

| Claim | Speaker / source | Date |
|---|---|---|
| "20% to 30%" of Microsoft's code written by AI, varying by language | Satya Nadella at LlamaCon — [CNBC](https://www.cnbc.com/2025/04/29/satya-nadella-says-as-much-as-30percent-of-microsoft-code-is-written-by-ai.html), [TechCrunch](https://techcrunch.com/2025/04/29/microsoft-ceo-says-up-to-30-of-the-companys-code-was-written-by-ai/) | Apr 2025 |
| ">25% of new code" written by AI, later "well over 30%" | Sundar Pichai, earnings calls | Oct 2024 → 2025 |
| Up to **46%** of accepted code in Copilot-enabled files came from the suggestion engine | GitHub research | 2024 |
| Teams must prove AI cannot do a job before requesting headcount | Tobi Lütke internal memo, Shopify | 2025 |

None of these disclose methodology or a shared definition of "written by AI."

## Code-quality and productivity counter-evidence

### GitClear

- [AI Copilot Code Quality: 2025 Data Suggests 4x Growth in Code Clones](https://www.gitclear.com/ai_assistant_code_quality_2025_research) — 211M changed lines, 2020–2024, from repos owned by Google, Microsoft, Meta and enterprise C-Corps.
  - Code churn (lines revised within 2 weeks of commit): **3.1% (2020) → 4.5% (2023) → 5.7% (2024)**.
  - Copy/pasted lines: **8.3% (2020) → 12.3% (2024)**, a 48% relative increase.
  - "Moved" (refactored) lines: **24.1% (2020) → 9.5% (2024)**.
  - Blocks with 5+ duplicated lines: up **8x during 2024**.
  - **2024 was the first year on record where within-commit copy/paste exceeded moved code.**
  - Long-term legacy maintenance down **74%** vs 2022 levels.
- [The Maintainability Gap: 2026 AI Code Quality Research](https://www.gitclear.com/the_ai_code_quality_maintainability_gap) — follow-up.
- Coverage: [DevClass](https://www.devclass.com/ai-ml/2025/02/20/ai-is-eroding-code-quality-states-new-in-depth-report/1626250), [Arc](https://arc.dev/talent-blog/impact-of-ai-on-code/).

Caveat: GitClear sells code-quality analytics, and "moved lines" is its own metric definition. The trend lines are consistent across five years and a large corpus, but the framing is not disinterested.

### METR randomized controlled trial

[Measuring the Impact of Early-2025 AI on Experienced Open-Source Developer Productivity](https://metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/) — [arXiv 2507.09089](https://arxiv.org/abs/2507.09089), July 2025.

- 16 experienced open-source developers, **246 real tasks** in their own repositories (averaging 22k+ stars, 1M+ lines).
- Tasks randomly assigned AI-allowed or AI-disallowed. Tooling: typically Cursor Pro with Claude 3.5/3.7.
- Developers **forecast +24%** speedup; **self-reported +20%** afterward; **measured −19%**.
- METR now labels the result historical, noting it does not necessarily reflect current tools or workflows. State this if citing.

### Lower-confidence vendor benchmarks — verify before slide use

Reached via secondary aggregation only; primary methodology not confirmed.

- **LinearB 2026 Software Engineering Benchmarks**: agentic-AI PRs have **5.3x longer pickup time** than unassisted PRs; analysis of **8.1M PRs across 4,800+ organizations** reporting developers feel 20% faster but are 19% slower (a 39-point perception gap). The numbers coincide closely with METR's — check whether independent or a restatement.
- **CircleCI 2026**: feature-branch throughput **+59% YoY** while median-team main-branch throughput fell.
- Assorted 2026 vendor blogs: "+21% more tasks completed, +98% more PRs merged, PR review time +91%"; "AI accounts for 42% of all committed code"; "96% of developers don't fully trust AI-generated code"; "AI-written code surfaces 1.7x more issues."

### Academic work in flight

- *These Aren't the Reviews You're Looking For: How Humans Review AI-Generated Pull Requests* — [arXiv 2605.02273](https://arxiv.org/pdf/2605.02273)
- *AI Writes Faster Than Humans Can Review: A Longitudinal Study of an Enterprise 2x Mandate* — [arXiv 2607.01904](https://arxiv.org/pdf/2607.01904)
- *Early-Stage Prediction of Review Effort in AI-Generated Pull Requests* — [arXiv 2601.00753](https://arxiv.org/pdf/2601.00753)
- *Self-Admitted GenAI Usage in Open-Source Software* — [arXiv 2507.10422](https://arxiv.org/pdf/2507.10422)
- *The Productivity-Reliability Paradox: Specification-Driven Governance for AI-Augmented Software Development* — [arXiv 2605.01160](https://arxiv.org/pdf/2605.01160)

## DORA 2025

- Insight page: <https://dora.dev/insights/balancing-ai-tensions/>
- Announcement: <https://cloud.google.com/blog/products/ai-machine-learning/announcing-the-2025-dora-report>
- Summaries: [Scrum.org](https://www.scrum.org/resources/blog/dora-report-2025-summary-state-ai-assisted-software-development), [RedMonk](https://redmonk.com/rstephens/2025/12/18/dora2025/), [Faros](https://www.faros.ai/blog/key-takeaways-from-the-dora-report-2025), [RDEL #112](https://rdel.substack.com/p/rdel-112-whats-ais-impact-on-software)

Figures: 90% of technology professionals use AI at work; >80% believe it increased productivity; 30% report little to no trust in AI-generated code. Qualitative analysis drew on 1,110 open-ended responses from Google software engineers (Q3 2025), with 600+ comments on code generation and 150+ each on information seeking, code review, and testing.

Core finding: higher AI adoption is associated with increases in **both** software delivery throughput **and** software delivery instability.

2024 → 2025 shift: in 2024, every 25% rise in AI adoption was associated with roughly a **1.5% drop in throughput and a 7.2% drop in delivery stability**. In 2025 the throughput sign flipped positive while instability persisted.

Report framing: AI amplifies existing organizational strengths and weaknesses rather than substituting for them; without strong automated testing, mature version control, and fast feedback loops, increased change volume produces instability. "Speed without stability is just accelerated chaos." Faster and larger AI-generated pull requests increase review load and rework, making change failure rate more important than before.
