# Research findings 2 — Throughput evidence and its reliability shadow

Area 2 of the [proposed research](proposed-research.md). Scope: chart-ready evidence for keynote scenario 1 (throughput explosion) and an honest assessment of its failure-mode mirror.

Refs captured alongside: [ref-2-1 GitHub availability + incident record](research-ref-2-1-github-availability-and-incidents.md), [ref-2-2 org throughput claims](research-ref-2-2-org-throughput-claims.md).

## Headline verdict on the outage juxtaposition

**It holds, and it is stronger than a correlation — GitHub itself supplies the causal mechanism.** My going-in prior was that "GitHub outages up, PRs up" would be a confounded two-line chart that a rigorous audience would rightly reject. It is not. In April 2026 GitHub's CTO published a post naming agentic development workflows as the driver of a capacity crisis that forced the company to re-scope an infrastructure redesign from 10X to 30X mid-flight. The keynote does not need to imply causality from two curves; it can quote the platform owner asserting it.

That said, three caveats belong on the slide or in the speaker's mouth:

1. Incident *counts* come from third-party trackers (IncidentHub, StatusGator) that scrape the status page. Methodology and component granularity change over time, so year-over-year counts are directionally sound but not audit-grade. GitHub's own availability reports are the primary record.
2. "Load" is not exclusively AI load. Capacity was the top root cause (83 of 257 incidents), and at least one major 2026 incident was traced to an apparent botnet, not agents.
3. GitHub is a single data point about a single platform's architecture. It is a vivid *illustration*, not a general law.

**Recommended slide construction:** the GitHub pair as the vivid, causal, caveated opener; DORA 2025 as the rigorous, generalizable shadow behind it. Two shadows, independently sourced, is the honest version of this argument — and the Uber counterweight below is what keeps it from being a scold.

---

## Dataset 1 — Global volume (chart-ready)

Source: [GitHub Octoverse 2025](https://github.blog/news-insights/octoverse/octoverse-a-new-developer-joins-github-every-second-as-ai-leads-typescript-to-1/) (reporting window ~Sep 2024–Aug 2025) and [Octoverse 2024](https://github.blog/news-insights/octoverse/octoverse-2024/).

| Metric | 2025 value | YoY |
|---|---|---|
| Merged PRs, public repos | 518.7M | +29% |
| Merged PRs, monthly average (all) | 43.2M/mo | +23% |
| Commits pushed | 986M (~1B) | +25.1% |
| Total developers | 180M+ | +36M added |
| Total repositories | 630M (395M public) | public +20% |
| New repositories created | 121M (230/min) | — |
| Monthly contributions to AI projects | 1.9M/mo | +76% |
| Public repos using an LLM SDK | 1.1M (693,867 created in last 12mo) | +178% |
| AI-related repositories | 4.3M | — |

Two agentic-specific figures that carry the scenario better than raw volume:

- **1M+ pull requests opened by GitHub's own coding agent between May and September 2025** — a single agent product becoming a top-tier contributor to the platform in five months.
- **80% of new developers on GitHub use Copilot in their first week.**

**Later, higher figures** appear in the graphs of GitHub's April 2026 availability post — approximately **90M merged PRs/month, 1.4B commits, and 20M new repositories per month**. These are read off published charts rather than stated in text, so label them "approx., from GitHub's own capacity charts (Apr 2026)". They extend the curve roughly a year past Octoverse 2025 and are what make the growth look non-linear on a slide.

## Dataset 2 — AI share of code (chart-ready, but handle with care)

| Claim | Source | Date |
|---|---|---|
| "20% to 30%" of Microsoft code written by AI | Satya Nadella, LlamaCon ([CNBC](https://www.cnbc.com/2025/04/29/satya-nadella-says-as-much-as-30percent-of-microsoft-code-is-written-by-ai.html), [TechCrunch](https://techcrunch.com/2025/04/29/microsoft-ceo-says-up-to-30-of-the-companys-code-was-written-by-ai/)) | Apr 2025 |
| ">25% of new code" at Google, later "well over 30%" | Sundar Pichai, earnings calls | Oct 2024 → 2025 |
| Up to 46% of accepted code in Copilot-enabled files | GitHub research | 2024 |

These are executive statements with undisclosed methodology and no shared definition of "written by AI" (accepted completion? agent-authored PR? tab-complete?). Use them as *cultural* evidence that the share is now material and openly discussed, and say plainly on stage that nobody has agreed a measurement. That honesty is itself a keynote beat: **we are shipping a rapidly growing fraction of code by a process we have not agreed how to measure** — which is exactly an observability problem.

## Dataset 3 — Org-level agentic throughput claims

Detail and links in [ref-2-2](research-ref-2-2-org-throughput-claims.md).

| Org | Claim | Notes |
|---|---|---|
| **Uber** | >70% of PRs attributed to local or cloud agents; 3,600+ agent skills; >30K skill executions/day; weekly active users **7x** and weekly agentic requests **9.4x** Feb→Aug 2026 | [Running a Software Factory Efficiently at Uber Scale](https://www.uber.com/us/en/blog/efficient-software-factory/) |
| **Uber (review)** | uReview analyzes **>90% of ~65,000 weekly code diffs**; 75% of its comments marked useful | [uReview](https://www.uber.com/us/en/blog/ureview/) |
| **Uber (cost)** | cost per 1,000 model requests **-34%** from peak; cost per session **-52%** from June peak; total AI spend stable since April despite growth | same |
| **Zalando** | **33% of PRs** low-risk and bot-auto-approved; PR lead time **-20–40%** vs all PRs; 250+ engineering teams; LiteLLM-based API proxy since Jan 2024 | [Agentic Engineering at Zalando: a snapshot](https://engineering.zalando.com/posts/2026/08/agentic-engineering-at-zalando-a-snapshot.html) |
| **Intercom / Fin** | 40M+ conversations resolved; vendor headline **76%** (guarantee page) / 71% across 7,000+ customers; **independent and case-study figures cluster 38–53%** | Gap between marketed and observed resolution rate is itself usable |
| **Shopify** | Tobi Lütke memo: teams must demonstrate AI cannot do the job before requesting headcount | Policy signal, not a metric |

### The counterweight that makes this section credible

From the same Uber material: despite **~93% adoption**, measured **productivity gains remain flat**, and **AI infrastructure costs have risen at least 6x since 2024**. An organization publishing 70%-of-PRs-are-agentic *and* flat productivity in the same breath is the most intellectually honest artifact in this dataset. Put both numbers on the same slide. It inoculates the talk against the "vendor hype deck" read and sets up the real thesis: throughput is not the constraint any more, and we are measuring the wrong thing.

## Dataset 4 — The reliability shadow

### 4a. GitHub incidents (the vivid, caveated shadow)

| Window | Total incidents | Major | Source |
|---|---|---|---|
| H1 2024 | 69 | — | GitProtect DevOps Threats mid-year |
| H1 2025 | 109 (**+58% YoY**) | — | same |
| Full-year 2024 | 119 | 26 | [LeadDev](https://leaddev.com/software-quality/whats-gone-wrong-at-github) |
| May 2025 – Apr 2026 | 257 | 48 | [IncidentHub](https://blog.incidenthub.cloud/github-reliability-outage-history-2025-2026) |

Supporting detail from the same 12-month window: **112h18m** total major-outage downtime, **~6h07m average MTTR** (versus ~106 min average resolution in 2024 — the *duration* deterioration is arguably the sharper stat than the count). February 2026 was the worst month on record at 37 incidents. Peer comparison over the same period: GitHub 257, GitLab 132, Bitbucket 27.

Service breakdown, which is where the agentic link becomes legible:

| Service | Incidents | Major |
|---|---|---|
| GitHub Actions | 57 | 16 |
| GitHub Copilot | 44 | 9 |
| Issues | 28 | — |
| Pull Requests | 27 | — |
| Core Git operations | 19 | — |
| Webhooks | 17 | — |
| Codespaces | 16 | — |
| API requests | 15 | — |

Root causes: **capacity 83**, deployment 71, external dependencies 31, configuration 30, internal 24, uncategorized 11, infrastructure/network 7. Capacity as the single largest bucket is the load story stated in the platform's own incident taxonomy.

### 4b. The quote that makes it causal

From GitHub's [An update on GitHub availability](https://github.blog/news-insights/company-news/an-update-on-github-availability/) (CTO Vlad Fedorov, April 2026):

> "Since the second half of December 2025, agentic development workflows have accelerated sharply."

The post states that GitHub began executing a plan to increase capacity **10X in October 2025**, and that by **February 2026** it was clear the company **"needed to design for a future that requires 30X today's scale."** It attributes growth to "repository creation, pull request activity, API usage, automation, and large-repository workloads." Remediation includes isolating git and Actions to limit blast radius, moving performance-critical code from Ruby to Go, reducing unnecessary workload and improving caching, and migrating toward public/multi-cloud.

The two April 2026 incidents are keynote-usable in their own right, and the first one is the better story:

- **April 23 — merge queue.** An incomplete feature flag caused squash merges with multiple PRs to produce **incorrect merge commits with inadvertent reversions**, affecting **658 repositories and 2,092 pull requests**. GitHub's own framing: *the existing monitoring didn't catch it because the issue was about merge correctness rather than availability.* This is a correctness failure invisible to availability telemetry — a near-perfect setup for the observability thesis, and it happened inside the merge path that agentic throughput is saturating.
- **April 27 — search.** Elasticsearch overloaded under load from an apparent botnet; no data loss, git and APIs unaffected. Include this one as the honest confounder.

Reputational tail worth one line: the Zig project and Mitchell Hashimoto's Ghostty (52,000+ stars) moved off GitHub in late 2025.

### 4c. DORA (the rigorous, generalizable shadow)

Source: [2025 DORA report / State of AI-assisted Software Development](https://dora.dev/insights/balancing-ai-tensions/), [Google Cloud announcement](https://cloud.google.com/blog/products/ai-machine-learning/announcing-the-2025-dora-report).

- **90%** of technology professionals now use AI at work; **>80%** believe it increased their productivity; **30%** report little to no trust in AI-generated code.
- Core finding: **higher AI adoption is associated with an increase in both software delivery throughput and software delivery instability.**
- The year-over-year sign flip is the chartable part: in **2024**, each 25% rise in AI adoption was associated with roughly a **1.5% drop in throughput and a 7.2% drop in delivery stability**. In **2025**, throughput flipped positive — **instability did not**.
- Framing DORA supplies for free: AI amplifies existing organizational capability rather than substituting for it; without strong testing, version control, and fast feedback, higher change volume converts directly into instability. "Speed without stability is just accelerated chaos."
- Practitioner quote from the report worth reading aloud: *"I feel somewhat more productive, but it's at a cost. While I end up spending less time writing code, I spend more time babysitting the AI and reviewing what it is trying to do."*

The 2024→2025 sign flip is the single most useful shadow datum in this whole area, because it pre-empts the obvious objection. The audience's instinct will be "2024 said AI slows you down, that aged badly." The answer: the throughput half aged badly, the stability half did not. Only one of the two lines moved.

### 4d. Review bandwidth saturation (the mechanism)

This is the causal chain between the two datasets — the reason throughput converts into instability rather than into delivery.

Well-sourced:

- **GitClear**, [AI Copilot Code Quality: 2025 research](https://www.gitclear.com/ai_assistant_code_quality_2025_research) (211M changed lines, 2020–2024, incl. Google/Microsoft/Meta repos): code churn (lines revised within two weeks) rose **3.1% (2020) → 4.5% (2023) → 5.7% (2024)**; copy-pasted lines **8.3% (2020) → 12.3% (2024)**; refactored ("moved") lines **24.1% (2020) → 9.5% (2024)**; blocks with 5+ duplicated lines up **8x during 2024**; **2024 was the first year on record where within-commit copy/paste exceeded moved code.** GitClear's follow-up is [The Maintainability Gap (2026)](https://www.gitclear.com/the_ai_code_quality_maintainability_gap).
- **METR RCT**, [Measuring the Impact of Early-2025 AI on Experienced Open-Source Developer Productivity](https://metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/) ([arXiv 2507.09089](https://arxiv.org/abs/2507.09089)): 16 experienced OSS developers, 246 real tasks in their own large repos. Forecast **+24%** speedup, self-reported **+20%** after the fact, measured **−19%**. Note on stage that METR itself now labels the result historical (early-2025 tooling) — saying so is more persuasive than omitting it.

Directionally useful but **lower confidence — verify before putting on a slide.** These come from vendor benchmark reports and secondary aggregation, and I could not confirm them against primary published methodology within the time budget:

- LinearB 2026 benchmarks: agentic-AI PRs have **5.3x longer pickup time**; analysis of 8.1M PRs across 4,800+ orgs reporting a ~39-point gap between perceived (+20%) and actual (−19%) productivity — note this mirrors METR's numbers closely enough to warrant checking whether it is independent evidence or a restatement.
- CircleCI 2026: feature-branch throughput **+59% YoY** while median-team *main-branch* throughput fell. If it verifies, this is the cleanest single "work in, less out" metric available.
- Assorted 2026 vendor blogs: "+21% more tasks, +98% more PRs merged, PR review time +91%".

Academic work in flight worth a look if the outline needs more rigor here: *These Aren't the Reviews You're Looking For: How Humans Review AI-Generated Pull Requests* ([arXiv 2605.02273](https://arxiv.org/pdf/2605.02273)) and *AI Writes Faster Than Humans Can Review: A Longitudinal Study of an Enterprise 2x Mandate* ([arXiv 2607.01904](https://arxiv.org/pdf/2607.01904)).

## Prior art — who is already making this argument

- The **"AI code review bottleneck"** framing is now well-trodden content marketing (Codacy, LinearB, Milestone, MetaCTO, numerous dev.to posts). The keynote should assume the audience has seen "review is the new bottleneck" and must not land there as a conclusion.
- **DORA 2025** itself is the canonical statement of throughput-up/stability-down. It is a citation, not a differentiator.
- **The Pragmatic Engineer**, "The Pulse: AI load breaks GitHub – why not other vendors?" has already made the GitHub-specific version of the outage argument, including the peer comparison.
- SREday 2026 tracks and the AI SRE Summit are running velocity-vs-stability sessions; the tension is a named theme on the 2026 circuit.

**Differentiation available.** Everyone else stops at "review is the bottleneck, buy a review tool." The unclaimed move is the one the April 23 merge-queue incident hands over: *the failures that matter are correctness failures that availability telemetry cannot see.* GitHub's own words — monitoring missed it "because the issue was about merge correctness rather than availability" — are a platform-scale restatement of the keynote's MLOps-decade callback ("stale feature silently fixed → millions uplift — outage or improvement?"). That is the bridge from scenario 1 into the observability thesis, and no one in the prior art is walking it.

## What a slide pair should be

1. **Left:** merged PRs/month, Octoverse 2023 → 2025 → GitHub's own Apr 2026 chart value (~43.2M → ~90M). **Right:** GitHub incidents per period (119 in 2024 → 257 in the following 12 months; 26 → 48 major). Footnote both: third-party tracker, methodology varies, load ≠ AI load alone.
2. **Then the quote**, full screen: *"Since the second half of December 2025, agentic development workflows have accelerated sharply"* + 10X→30X. This is what turns the previous slide from insinuation into testimony.
3. **Then DORA's sign flip** as the generalizable version: throughput went from −1.5% to positive; stability stayed negative.
4. **Then Uber**, both numbers together: 70% of PRs agentic, productivity flat, cost 6x. Land the reframe here.

## Where I got to

All four datasets are captured with sources. Verified as primary: Octoverse 2025, GitHub availability post, Uber software factory and uReview, Zalando snapshot, DORA 2025, GitClear 2025, METR. Not verified to primary within the time budget: the LinearB/CircleCI review-latency figures (flagged inline above), Octoverse 2023 line-by-line figures (2024 and 2025 captured; 2023 would need one more fetch to complete a three-year series), and the Intercom vendor-vs-observed resolution rates, which rest on secondary analyses rather than Intercom's own disclosure.
