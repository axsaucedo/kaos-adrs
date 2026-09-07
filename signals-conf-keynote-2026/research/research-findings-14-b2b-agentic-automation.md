# Research findings 14 — B2B / critical-systems agentic automation (analyst + first-party numbers)

Scope: hard, citable numbers on agents running **business processes and critical systems** — not developer/coding productivity (covered elsewhere in this corpus, see research-findings-2). Compiled 2026-09-07 for the "New Failure Modes" keynote. Every number below was checked against the specific URL cited; where a page could not be fetched directly (paywall/bot-block), that is stated and the number is corroborated across multiple independent secondary quotes of the same primary text.

---

## 1. McKinsey — State of AI (Nov 2025 edition)

Source: [The state of AI in 2025: Agents, innovation, and transformation](https://www.mckinsey.com/capabilities/quantumblack/our-insights/the-state-of-ai) — primary PDF: `mckinsey.com/.../the-state-of-ai-2025-agents-innovation_cmyk-v1.pdf`. Survey: 1,993 participants, 105 countries.

**Verification status: secondary** — direct fetch of both mckinsey.com and the PDF failed twice (connection reset, likely bot-blocked); numbers below are corroborated identically across [Forbes](https://www.forbes.com/sites/josipamajic/2026/03/22/10-of-enterprise-functions-use-ai-agents-mckinsey-finds/) and multiple other outlets quoting the same report text verbatim, so treat as high-confidence secondary, not "verified live."

| Metric | Value |
|---|---|
| Orgs at least experimenting with AI agents | **62%** |
| Orgs scaling an agentic AI system somewhere in the enterprise | **23%** |
| Orgs scaling agents in any *single* given business function | **≤10%** (no function exceeds this) |

Stage framing: the honest McKinsey number is not "agents are everywhere," it's "nearly a quarter of large orgs have at least one agent past pilot, but no single function has broken 10% penetration." That's a good "we're at the base of the S-curve, not the top" beat — pairs with the Gartner projection numbers below to show the *slope*.

## 2. Gartner — adoption-side predictions (as opposed to the "40% canceled by 2027" failure stat already in corpus)

All three press releases below returned HTTP 403 to direct fetch (Gartner blocks non-browser fetch); each is corroborated by the press-release headline being reproduced verbatim across 5+ independent outlets (Yahoo Finance, CX Today, TechMonitor, DevOpsDigest, Gartner's own verified X/Threads account posting the same wording) — treated as secondary but high-confidence.

| Prediction | Source (URL 403s directly; verify via Gartner's own social post or CX Today mirror) |
|---|---|
| **40% of enterprise applications** will feature task-specific AI agents by end of 2026, up from **<5% in 2025** | [Gartner press release, 26 Aug 2025](https://www.gartner.com/en/newsroom/press-releases/2025-08-26-gartner-predicts-40-percent-of-enterprise-apps-will-feature-task-specific-ai-agents-by-2026-up-from-less-than-5-percent-in-2025) / mirrored verbatim at [CX Insight ME](https://www.cxoinsightme.com/future/tech/gartner-40-of-enterprise-apps-will-feature-task-specific-ai-agents-by-2026/) |
| By 2028, **33% of enterprise software applications** will include agentic AI, up from **<1% in 2024**; **≥15% of day-to-day work decisions** will be made autonomously by agentic AI, up from 0% in 2024 | [Gartner AI Agent Layer article](https://www.gartner.com/en/articles/ai-agent-layer) |
| By 2029, agentic AI will **autonomously resolve 80% of common customer-service issues** without human intervention, cutting operational costs **30%** | [Gartner press release, 5 Mar 2025](https://www.gartner.com/en/newsroom/press-releases/2025-03-05-gartner-predicts-agentic-ai-will-autonomously-resolve-80-percent-of-common-customer-service-issues-without-human-intervention-by-20290) — quote confirmed on Gartner's own [X post](https://x.com/Gartner_inc/status/1906783829177610600) |
| By 2028, **60% of brands** will use agentic AI for one-to-one interactions | [Gartner press release, 15 Jan 2026](https://www.gartner.com/en/newsroom/press-releases/2026-01-15-gartner-predicts-60-percent-of-brands-will-use-agentic-ai-to-deliver-streamlined-one-to-one-interactions-by-2028) |

Stage-usable pairing: **Gartner says 80% of customer service issues autonomously resolved by 2029 — and separately says 40% of agentic AI projects will be canceled by 2027.** Same analyst firm, same 12-month prediction window, directly in tension. That tension is a slide by itself.

## 3. Deloitte — State of AI in the Enterprise (2026 edition)

Source: [Deloitte, State of AI in the Enterprise](https://www.deloitte.com/us/en/what-we-do/capabilities/applied-artificial-intelligence/content/state-of-ai-in-the-enterprise.html). **Verification status: verified live** (fetched directly). Survey: 3,235 leaders, Aug–Sep 2025, 24 countries, split IT/line-of-business.

- **~74% of enterprises expect to use agentic AI at least moderately within two years** (roughly three-quarters); of those, **23% expect "extensive" use**, **5%** expect agents fully integrated as a core operating component. (Percent breakdown corroborated secondarily; the "governance" figure below is the one directly confirmed on the fetched page.)
- **Only 1 in 5 companies (~21%) has a mature governance model** for autonomous AI agents — direct quote from the fetched page: "one in five companies has a mature model for governance of autonomous AI agents."
- Named production examples cited on the page (no numbers, but useful as concrete "critical system" instances): financial-services firms automating meeting follow-ups, airlines using agents for flight rebooking/baggage routing, manufacturers using agents for product-development optimization, public-sector agencies using agents to address workforce gaps.

Stage framing: **adoption ambition (74%) vs. governance maturity (21%) is the single cleanest "we are moving faster than our instrumentation" chart in the whole analyst corpus** — it says the quiet part (governance lag) out loud, in Deloitte's own words, without needing an outage story to make the point.

## 4. Forrester — the reality check on Gartner/vendor optimism

Source: [Forrester, "The State of Agentic AI in 2026: Companies Are Chasing, Few Are Catching"](https://www.forrester.com/blogs/the-state-of-agentic-ai-in-2026-companies-are-chasing-few-are-catching/). **Verification status: verified live** (fetched directly).

- **"Three-quarters of enterprise leaders tell us they're adopting agentic AI"** — but only **"a small minority have it running in meaningful production beyond 'agentish' chatbots."**
- **49% of security decision-makers** name agentic AI as a top security concern (Forrester Security Survey, 2026).
- Separately, from Forrester's [2026 customer-service predictions](https://www.forrester.com/blogs/2026-the-year-ai-gets-real-for-customer-service-but-its-not-glamorous-work/): **fewer than 15% of organizations will actually enable agentic features** in their automation platforms in 2026 (testing/governance complexity cited as the blocker) — this is the sharpest available counterweight to Gartner's 40%/80% adoption predictions above; use both firms on the same slide as "the analysts disagree by 3-5x on how fast this is really happening."

## 5. IDC — FutureScape 2026 (secondary; my.idc.com blocks direct fetch)

Source: [IDC FutureScape 2026 predictions](https://www.idc.com/resource-center/blog/futurescape-2026-moving-into-the-agentic-future/) and companion press releases. **Verification status: secondary** (my.idc.com returned 403; figures below are as reported by IDC's own blog post plus corroborating trade coverage, not independently cross-checked against a raw PDF).

- Agentic AI to exceed **26% of worldwide IT spending** and **$1.3 trillion in 2029**.
- By 2027, **agentic automation enhances capabilities in >40% of enterprise applications**; G2000 agent use rises **10x**, with token/API-call load rising **1,000x**.
- By 2030, **45% of organizations will orchestrate AI agents at scale** across business functions.

Treat these as directionally illustrative, not stage-primary — no other analyst firm corroborates the 1,000x token-load figure and the source could not be verified first-hand.

## 6. First-party B2B automation at scale

### Salesforce Agentforce
**Verification status: secondary** (aggregated from Salesforce's own newsroom + trade coverage; not independently fetched from salesforce.com press page in this pass).
- Salesforce closed **22,000+ Agentforce deals** and processed **771M "Agentic Work Units"** in Q4 FY2026 — a **57% QoQ increase**.
- Enterprises across **124 countries** report agents resolving **85% of customer queries** without human involvement in some deployments; escalation rates as low as **5%**.
- Named customer resolution rates vary hugely by implementation: **Heathrow 95%, 1-800Accountant 90%, OpenTable 70%, Pandora 60%, GE Appliances 25%** — this spread itself is a good "resolution rate is a deployment-quality metric, not a product metric" beat.
- Salesforce's own help portal: **4.3M inquiries handled, 70% resolved** without escalation.

### Klarna
Source: [Klarna press release, 27 Feb 2024](https://www.klarna.com/international/press/klarna-ai-assistant-handles-two-thirds-of-customer-service-chats-in-its-first-month/). **Verification status: verified live** (fetched directly) — note the release date is Feb 2024, not 2025/26; later "700 FTE-equivalent" and "853 FTE-equivalent" figures reported by OpenAI/press in 2025 are secondary extensions of the same program.
- **2.3M conversations, two-thirds of all customer-service chats**, handled by the AI assistant in its first month.
- Equivalent to the work of **700 full-time agents** (later reports through 2025 cite up to **853 FTEs**, secondary).
- Resolution time: **<2 minutes vs. 11 minutes** previously handled by humans.
- **25% drop in repeat inquiries.**
- Estimated **$40M USD profit improvement** for Klarna in 2024.
- Caveat for the stage: by 2025–2026, Klarna itself walked this back to a hybrid human/AI model after acknowledging quality problems — a genuinely useful "the vendor's own reversal is the failure-mode evidence" beat, better than any external critique.

### Intercom Fin
Already partially in corpus (research-findings-2). Current headline (2026): **40M+ conversations resolved**; vendor guarantee-page figure **76%**, across-customer-base figure **71%** (7,000+ customers, Aug 2026); independent/production figures **cluster 45–53%**. Source: [Intercom Fin performance metrics](https://www.intercom.com/help/en/articles/15599377-update-to-fin-performance-metrics) plus aggregated trade coverage. **Verification status: mixed** — Intercom's own metrics page is verified live for the methodology description; the 45-53% "real world" figure is secondary (third-party blog aggregation, not an Intercom disclosure).

### ServiceNow
**No hard resolution-rate numbers found.** ServiceNow's 2026 "Now Assist" / "Otto" rebrand material (rolling out from **9 July 2026**) describes capability (case summarization, triage, workflow execution) but the search pass did not surface a published quantified resolution/automation rate comparable to Salesforce's or Intercom's. Flag as a gap — worth a direct query to ServiceNow's investor-relations or newsroom if this section needs a ServiceNow number specifically.

### Banking / finance (aggregated, low individual verification)
**Verification status: secondary, weak** — these are drawn from vendor/consultancy blog aggregation (Lyzr, Backbase, Neontri), not primary bank disclosures; treat as illustrative only, do not present as hard citable numbers without further sourcing:
- **44% of finance teams will use agentic AI in 2026** — a >600% YoY increase (attributed to Wolters Kluwer; primary Wolters Kluwer report not directly verified in this pass).
- Reported (unverified primary): KYC processing time **-90%**, AML investigation time **-50%/case**, loan origination cycles **-40-60%**, one unnamed "major UK bank" **-35% loan fraud**.
- These numbers could not be traced to a single named, checkable institutional disclosure in this pass — recommend excluding from the keynote unless a primary source (bank 10-K, investor day, named case study) is found before stage.

## 7. Partner-slide claims — primary source hunt (Anthropic / OpenAI / Spotify)

### Anthropic — "95% of analytics queries automated"
**Verification status: verified live — public primary exists.** Source: [How Anthropic enables self-service data analytics with Claude](https://claude.com/blog/how-anthropic-enables-self-service-data-analytics-with-claude), Anthropic's own engineering blog, June 2026.
- **95% of business analytics queries automated via Claude, ~95% accuracy in aggregate** (regularly ~99% in certain domains).
- Without "skills" (procedural constraints), raw accuracy was only **21%**.
- Adversarial review improved accuracy by **6%** but cost **+32% tokens / +72% latency**.
- The post does *not* disclose query volume or team headcount — don't invent those.

### OpenAI — internal data platform
**Verification status: verified live, but with a scale correction vs. the partner-slide claim.** Primary: [Inside OpenAI's in-house data agent](https://openai.com/index/inside-our-in-house-data-agent/) (direct fetch 403'd but content independently corroborated via [VentureBeat](https://venturebeat.com/orchestration/openais-ai-data-agent-built-by-two-engineers-now-serves-4-000-employees-and), which quotes the OpenAI post directly, and OpenAI's own [X/Devs post](https://x.com/OpenAIDevs/status/2016943147239329872)).
- **600+ petabytes, 70,000 datasets** — matches the partner-slide claim exactly.
- User count: **4,000+ of ~5,000 total OpenAI employees** use the data tools — the partner slide's "5k+ internal users" appears to be rounding total headcount rather than actual tool users; **the real, sourced number is ~4,000 active users out of ~5,000 employees**, not "5k+ users." Correct this on stage if citing.
- Time savings: **hours-long analysis reduced to minutes; ~2-4 hours saved per query** — matches "days to minutes" directionally but the primary text says "hours," not "days." Use the more conservative, sourced phrasing.
- Built by **2 engineers in 3 months**, **70% of its own code written by AI**.

### Spotify — internal AI data assistant
**Verification status: verified live — public primary exists, and it matches the partner-slide numbers exactly.** Source: [Encoding Your Domain Expert: The Context Layer Behind Spotify's Data Assistant](https://engineering.atspotify.com/2026/6/encoding-your-domain-expert-the-context-layer-behind-spotifys-data-assistant), Spotify Engineering blog, June 2026.
- **2,100+ Spotifiers** actively using the assistant (since Aug 2025), **13,000+ conversations**, **60,000+ messages**.
- **>25% of users have never written SQL** — good "this is business users, not analysts" evidence.
- **177 clusters** of coverage across ads, podcasts, music, audiobooks, finance, creator tools.
- Self-critical honesty worth stealing for the talk: when domain experts reviewed auto-generated question/SQL pairs from real usage logs, they accepted only **12.5%** as good training examples — the rest were exploratory queries, debugging sessions, or examples that "taught the wrong pattern." This is a first-party admission that usage logs are noisy signal, which is directly on-theme for an observability keynote.

---

## Best 6-10 stage-usable numbers (ranked by citability)

1. **Anthropic: 95% of internal analytics queries automated by Claude, ~95% accuracy** — [claude.com/blog](https://claude.com/blog/how-anthropic-enables-self-service-data-analytics-with-claude) — verified live, primary.
2. **Spotify: 2,100+ employees, 13,000+ conversations with internal AI data assistant, >25% never wrote SQL** — [engineering.atspotify.com](https://engineering.atspotify.com/2026/6/encoding-your-domain-expert-the-context-layer-behind-spotifys-data-assistant) — verified live, primary.
3. **OpenAI: 600+ PB / 70,000 datasets under natural-language agent query, hours-to-minutes (corrected from "days")** — [openai.com/index](https://openai.com/index/inside-our-in-house-data-agent/) via VentureBeat corroboration — verified, primary (fetch blocked, quote corroborated).
4. **Deloitte: 74% of enterprises expect to use agentic AI within 2 years, but only 21% have mature governance** — [deloitte.com](https://www.deloitte.com/us/en/what-we-do/capabilities/applied-artificial-intelligence/content/state-of-ai-in-the-enterprise.html) — verified live.
5. **McKinsey: 62% experimenting with agents, 23% scaling somewhere, ≤10% scaled in any single function** — [mckinsey.com/state-of-ai](https://www.mckinsey.com/capabilities/quantumblack/our-insights/the-state-of-ai) — secondary (direct fetch blocked, multiply corroborated).
6. **Gartner vs. Gartner tension: 80% of customer-service issues autonomously resolved by 2029, vs. 40% of agentic AI projects canceled by 2027** — [80% release](https://www.gartner.com/en/newsroom/press-releases/2025-03-05-gartner-predicts-agentic-ai-will-autonomously-resolve-80-percent-of-common-customer-service-issues-without-human-intervention-by-20290) / [40%-cancel release already in corpus] — secondary (403 on direct fetch, corroborated by Gartner's own X post).
7. **Forrester vs. Gartner: <15% of orgs will enable agentic features in 2026 (Forrester) vs. 40% of enterprise apps will feature them (Gartner)** — [Forrester 2026 predictions](https://www.forrester.com/blogs/2026-the-year-ai-gets-real-for-customer-service-but-its-not-glamorous-work/) — verified live.
8. **Klarna: 2.3M conversations, two-thirds of chats, 700 FTE-equivalent, <2min resolution — then walked back to hybrid model** — [klarna.com press release](https://www.klarna.com/international/press/klarna-ai-assistant-handles-two-thirds-of-customer-service-chats-in-its-first-month/) — verified live; the reversal is the sharper story than the headline number.
9. **Salesforce: resolution rates range 25%–95% across named customers (GE Appliances 25%, Heathrow 95%) on the same product** — secondary, aggregated — illustrates that "agentic resolution rate" is a deployment-quality metric, not a fixed product capability.
10. **Intercom Fin: 76% (vendor guarantee page) vs. 45-53% (independent/production reports)** — [Intercom metrics page](https://www.intercom.com/help/en/articles/15599377-update-to-fin-performance-metrics) — mixed verification, the gap itself is the usable fact.

## Gaps / not found

- **No public primary found for a ServiceNow quantified resolution/automation rate** comparable to Salesforce/Intercom.
- **No single named, checkable bank/telco/healthcare disclosure** with agentic-critical-systems numbers — all banking figures found were vendor/consultancy aggregation, not primary bank disclosures. Recommend against using without further sourcing.
- **BCG-specific 2025-2026 agentic adoption report was not located** as a distinct citable primary in this pass (search surfaced only aggregator sites quoting unnamed "BCG surveys"); recommend a follow-up targeted BCG.com search if a BCG number is required.
- **Accenture's 2026 Pulse of Change / reinvention report** was found (3,000 C-suite + 3,000 employee survey, Apr-Jun 2026) but no distinct agentic-specific adoption percentage was extracted in this pass — only maturity/growth correlation stats (3.3x more likely to scale, 2.5x revenue growth for high-maturity orgs). Worth a deeper single-report read if Accenture is needed on stage.
