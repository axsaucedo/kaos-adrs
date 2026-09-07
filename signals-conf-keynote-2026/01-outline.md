# The New Failure Modes: Observability in the Age of AI Agents - outline v3

Slot: opening keynote, Signals Berlin, Thu 2026-09-10 09:15. Runtime: 45 min target, ~44 planned.

Legend: 🎯 = the line the beat must land · ⚠️ = verify before slide (findings-9 checklist).

Slide conventions: **On-slide** is the literal slide content - title, bullets, numbers, small print, exactly as they would appear. **Chart** specifies what gets built and plotted (charts are BUILT from the data series given, never screenshot images; the captured assets under `research/assets/` are reference material for the build, not slide content). **Footnotes** are the numbered source links printed small at the bottom of that slide. **Notes** are the speaker notes: draft spoken lines in the speaker's voice first, then delivery cues and flags. Spoken lines are drafts to riff from, not a script.

Total: 43 slides - cold open 2 · five act dividers · act 1 nine · act 2 six · act 3 twelve (incl. the map) · act 4 two · act 5 seven (incl. the leave-behind). v3 restructure: normal title open (the Record Acceleration cold open is gone, its material now lives in act 1), act 1 rebuilt as three snapshots (the race → the platform's two lines → the distributed workplace → the automated world), the old incidents-chart slide absorbed into act 1's juxtaposition slide 1.4.

Timing honesty: the per-slide estimates sum to ~48-50 min against the 45-min slot, so rehearsal MUST trim ~4-5 min. Ranked trim levers, cheapest first: 1.2 to 45s (drop the Anthropic 21%→95% aside) · 1.8 KernelEvolve to one line · 1.7 analyst numbers compressed to one sentence · 3.1's pillar history halved · the 2.3 montage cut from four items to three. Do not trim 1.4, 2.1, 3.10, 5.2 or 5.3 - they carry the argument.

---

## Cold open (0:00–1:15)

### Slide 0.1 - Title (~45s)

**On-slide:**
- **The New Failure Modes**
- *Observability in the Age of AI Agents*
- Alejandro Saucedo · Signals Berlin 2026

**Notes:** Spoken: "Good morning Berlin. This is the opening slot, so my job for the next forty-five minutes is to set the frame for the next two days. The short version: software is being written and operated faster than at any point in history, and the way we watch it has not kept up. Everything that follows is about that gap." Delivery: house lights still half up - let the room settle during the first sentence. The title is already on the programme, so don't read it out; the room has seen it.

### Slide 0.2 - Who's telling you this (~30s)

**On-slide:**
- Photo: `profile-face.jpg`, right half of the slide.
- Alejandro Saucedo
- Exec Director of AI, Data & Platform · Zalando
- Board Member · ACM
- AI advisor · UN, OECD, Linux Foundation, Institute for Ethical AI - among others

**Notes:** Spoken: "For those I haven't met: I run AI, Data & Platform at Zalando, I'm on the board of the ACM, and I advise on AI at the UN, the OECD and the Linux Foundation, among others. The part that actually matters for today: I've spent the last decade running ML systems in production, and a year ago at SREcon I gave a keynote about that decade. This talk is about what happened since." Delivery: don't read the slide - the photo and the list carry themselves. The only sentence doing work is the SREcon one, because act 4 pays it off.

---

## 1. Where we are (~12 min) - three snapshots

The race and its two lines (1.1-1.4) → the distributed workplace (1.5-1.6) → the automated world (1.7-1.9). Delegation deepens across the three; each snapshot ends by raising the stakes.

### Slide D1 - Act divider (~10s)

**On-slide:**
- **1 · Where We Are**
- *Three snapshots of software, September 2026*

**Notes:** Spoken: "I want to start with three snapshots of where we actually are. Not predictions - things that are already happening. One about how fast we now ship. One about where the work now lives. And one about how much of the world already runs on agents." Delivery: this is the act's table of contents; say it on the divider so each snapshot lands as expected rather than as a topic change.


### Slide 1.1 - The race to the ~~bottom~~ top (~1.5 min)

**On-slide:**
- Title: **The race to the ~~bottom~~ top** ("bottom" struck through)
- **Uber** - 70%+ of pull requests from local or cloud agents [1]
- **Zalando** - 33% of PRs auto-approved · 250+ teams · lead time down 20-40% [2]
- **Microsoft** - "20-30% of our code is written by AI" - Nadella [3]
- **Google** - ">30% of new code" - Pichai [3]

**Footnotes:** [1] https://www.uber.com/us/en/blog/efficient-software-factory/ · [2] https://engineering.zalando.com/posts/2026/08/agentic-engineering-at-zalando-a-snapshot.html · [3] https://www.cnbc.com/2025/04/29/satya-nadella-says-as-much-as-30percent-of-microsoft-code-is-written-by-ai.html

**Notes:** Spoken: "First snapshot: how we build. Every large engineering org is in the same race right now. Uber attributes over seventy percent of its pull requests to agents. At Zalando - and this one I can vouch for personally - a third of our PRs go through an auto-approve path, across more than two hundred and fifty teams, and it cut lead time by twenty to forty percent. Nadella and Pichai have both put their companies' numbers on record. I should say the honest caveat: nobody in this list shares a methodology, and 'written by AI' means something different at each of them. But the direction is not in dispute - and notice nobody is slowing down to check." Delivery: fast, one breath per line; the Zalando line is the credibility anchor, deliver it as a first-person aside. ⚠️ Refresh the Zalando figures with the internal owner before the talk. Backup if the room wants more: Uber's fuller inventory is 3,600 agent skills, 30K skill executions/day, 7x WAU growth Feb→Aug 2026 (research-ref-2-2).

### Slide 1.2 - Not just code (~1 min)

**On-slide:**
- Title: **Not just code**
- **Anthropic** - 95% of internal analytics queries automated · ~95% accuracy [1]
- **OpenAI** - ~4,000 of ~5,000 employees on its internal data agent · 600+ PB · 70,000 datasets · insights from hours to minutes [2]
- **Spotify** - 2,100+ employees on the internal data assistant · 13,000+ conversations · over a quarter had never written SQL [3]

**Footnotes:** [1] https://claude.com/blog/how-anthropic-enables-self-service-data-analytics-with-claude · [2] https://openai.com/index/inside-our-in-house-data-agent/ · [3] https://engineering.atspotify.com/2026/6/encoding-your-domain-expert-the-context-layer-behind-spotifys-data-assistant

**Notes:** Spoken: "And it's not just code. The same companies are pointing agents at their data work, and they've published the numbers. Anthropic runs ninety-five percent of its internal analytics queries through Claude - at roughly ninety-five percent accuracy, and they're open that without their curated skills layer it was twenty-one. OpenAI's internal data agent serves four thousand of their five thousand employees, over six hundred petabytes, and they describe insights going from hours to minutes. At Spotify, over two thousand employees use the internal data assistant - and more than a quarter of them had never written a line of SQL. So when I say throughput, I don't mean typing speed. I mean the whole production line of knowledge work." Delivery: this slide widens "throughput" beyond engineering before the charts land; keep it under a minute. The Anthropic 21%→95% detail is worth the extra breath - it's the honest mechanics, not the marketing. ⚠️ The OpenAI primary 403s to automated fetch (numbers corroborated via VentureBeat) - eyeball the live post before stage. All three primaries found 2026-09-07; full detail in research-findings-14.

### Slide 1.3 - What that does to the platform (~1.5 min)

**On-slide:**
- Title: **The fastest acceleration in the history of software**
- Three built charts, side by side, shared 2020→2026 x-axis treatment:
  - (a) **Global git pushes per quarter** - line, 80.8M → 319.8M
  - (b) **Merged pull requests per month** - line, ~35M → ~90M
  - (c) **New repositories per month** - line, → ~20M
- Callout on (a): **+80% in the last year, after five years of ~17%**
- Small print: GitHub Innovation Graph · GitHub availability update, April 2026

**Chart:** All three BUILT, not screenshots. (a) Full quarterly series from GitHub's own Innovation Graph CSV (EU rollup excluded to avoid double-counting): 2020 Q1 80.8 · 2021 Q1 100.1 · 2022 Q1 117.0 · 2023 Q1 144.2 · 2024 Q1 153.0 · 2024 Q4 167.8 · 2025 Q1 177.7 · 2025 Q2 209.2 · 2025 Q3 215.0 · 2025 Q4 246.8 · 2026 Q1 319.8 (millions; raw CSV at `research/assets/innovationgraph-git-pushes-raw.csv`). Mark the elbow between 2025 Q4 and 2026 Q1. (b) Anchor points until the real monthly series is pulled: 35M (2024 monthly avg, Octoverse) · 43.2M (2025 monthly avg, Octoverse) · ~90M (April 2026 peak, read off GitHub's Record Acceleration panel). TODO(chart): query GH Archive on BigQuery (`githubarchive`, PullRequestEvent merged) for the true monthly series 2023→2026; until then plot the three anchors as labelled points with a dotted interpolation, never a fake smooth line. (c) New repositories: the Record Acceleration panel shows ~20M/mo peak; TODO(chart): extract approximate series from the captured panel (`research/assets/github-record-acceleration-2023-2026.png`) or drop to two charts - two honest charts beat three where one is hand-waved.

**Footnotes:** [1] https://innovationgraph.github.com/global-metrics/git-pushes · [2] https://github.blog/news-insights/company-news/an-update-on-github-availability/ · [3] https://github.blog/news-insights/octoverse/octoverse-a-new-developer-joins-github-every-second-as-ai-leads-typescript-to-1/

**Notes:** Spoken: "Here's what that race does to the one platform that sees all of it. Walk the left chart with me. Five years of boring, healthy, seventeen-percent-a-year growth - the entire MLOps decade sits on that flat slope. Then the last four quarters: plus eighty percent. GitHub now merges about three million pull requests a day; eighteen months ago it was less than half that. And this is not my interpretation - GitHub's own CTO wrote, quote, 'Since the second half of December 2025, agentic development workflows have accelerated sharply.' In October 2025 they planned for ten times their capacity. Four months later they re-scoped that plan to thirty times. The platform that hosts the world's code is redesigning itself around what agents do to it." Delivery: the CTO quote is the causal claim that makes the chart more than a curve - it's first-party, so lean on it. Spoken anchors if wanted: code pushes 65M → 82.19M/mo, issues closed 3.4M → 4.25M/mo (Octoverse). Do NOT quote the 986M-commits figure alongside the Record Acceleration commits panel - the two GitHub publications disagree on commit counts (986M/year vs ~1.4B/mo) and the discrepancy is unexplained; leave commits out entirely.

### Slide 1.4 - The other line (~1.5 min)

**On-slide:**
- Title: **PRs up. Incidents up.**
- Left panel: the merged-PRs line from 1.3, small.
- Right panel: **GitHub incidents per month**, May 2025 → Apr 2026 - line rising to a labelled peak: **37, Feb 2026**
- Three numbers across the bottom: **257** incidents in 12 months · **48** major · top root cause: **capacity**
- Small print: IncidentHub tracker, from GitHub's public status page

**Chart:** Built line chart. Monthly outage counts May 2025 → Apr 2026 from IncidentHub: starts ~19/mo, dips to 12, climbs to the 37 peak in Feb 2026 (reference capture: `research/assets/incidenthub-github-total-outages-by-month.png`; exact monthlies on the source page). Optional second panel, root-cause bars: capacity 83 · deployment 71 · external dependencies 31 · configuration 30 · internal 24 · uncategorized 11 · infrastructure/network 7.

**Footnotes:** [1] https://blog.incidenthub.cloud/github-reliability-outage-history-2025-2026 · [2] https://leaddev.com/software-quality/whats-gone-wrong-at-github · [3] https://github.blog/news-insights/company-news/an-update-on-github-availability/

**Notes:** Spoken: "Now the other line. Same platform, same twelve months: two hundred and fifty-seven incidents, forty-eight of them major, worst month February 2026 with thirty-seven. And the top root cause, by a distance, is capacity - the thing the last slide was about. I want to be careful here: this is a third-party tracker scraping GitHub's status page, the 2024 comparison number comes from a different source, and 'capacity' includes plenty of non-agentic load. So take it as direction, not precision. But the direction is the point: the throughput chart and the incident chart bend in the same year, on the same platform, and the platform's own engineers tell you why. PRs up. Incidents up. Hold those two lines - the rest of the talk lives between them." Delivery: this is the act's thesis slide; slow down here. Don't over-argue the causal link - Sylvain Kalache proves the 10x-code/20x-incidents case on Friday at 10:45, and naming that now costs nothing: "there's a whole talk on this exact correlation on Friday." Peer comparison if challenged in Q&A: GitHub 257, GitLab 132, Bitbucket 27 over the same window. Do not quote the MTTR deterioration (~106 min → ~6h) as a trend - it splices two sources. 🎯 "PRs up. Incidents up."

### Slide 1.5 - Work left the laptop (~1.5 min)

**On-slide:**
- Title: **Work left the laptop**
- **Cursor** - 35% of its own merged PRs come from Cloud Agents, one VM per agent
- **Microsoft Research** - 13.5M Copilot coding-agent sessions in a single month
- **Linear** - issues route to agents with zero humans in the triage rule
- Bottom line, smaller: *the unit of work is no longer an editor session - it's a sandbox you never see*

**Footnotes:** [1] https://www.microsoft.com/en-us/research/wp-content/uploads/2026/08/ghcp_traces-6.pdf · [2] https://linear.app/docs/agents-in-linear

**Notes:** Spoken: "Second snapshot: where the work now happens. Cursor reports that thirty-five percent of its own merged PRs come from cloud agents - each one a VM you never open. Microsoft Research measured thirteen and a half million Copilot coding-agent sessions in one month, and the sessions have a synchronized daily rhythm, peaking four to five times baseline during working hours - the agents keep office hours, because we start them. And in Linear you can now write a triage rule that assigns issues straight to an agent, no human in the loop. So the work has left the laptop. It runs in sandboxes, in parallel, on infrastructure someone else operates." Delivery: introduce the word "sandbox" here deliberately - act 3 comes back to it as the thing traces can't see inside. ⚠️ The MSR numbers reached the corpus through search-summarized text - read the PDF before the number goes on screen. TODO(verify): Cursor's 35% is a vendor self-report with no primary URL captured; get the link or attribute verbally. Linear's zero-human triage shipped July 2026 - capability confirmed, adoption scale unknown; say so if asked.

### Slide 1.6 - One shared memory (~1.5 min)

**On-slide:**
- Title: **All of it wired to one shared memory**
- Diagram, centre: an enterprise knowledge base labelled with its layers - *the work · the knowledge · the tasks*. Around it: developers' agents, managers' agents, team agents - all reading and writing the same store. (Site build: buzz.xyz-style background - dozens of small agents moving between the store and each other.)
- One line underneath: *"What is my team working on?" is becoming a query, not a conversation.*
- Evidence lines:
  - **Linear** - agents now create **~2.4M** issues a week. Humans: **~2.5M**. Near parity. [1]
  - **Jira** - agents ship as an assignee option, assignable like teammates [2]
  - **Atlassian Rovo** - **5M+** monthly users · **75%** of the Fortune 500 [3]
  - **Claude** - persistent, project-scoped memory across conversations [4]

**Footnotes:** [1] https://linear.app/data · [2] https://www.atlassian.com/blog/rovo/ai-agents-in-jira · [3] Atlassian Team '26 keynote figures · [4] https://claude.com/blog/memory

**Notes:** Spoken: "Here's the part I think is still underappreciated. All of those agents - mine, my team's, my manager's - are increasingly wired to the same substrate: an enterprise-wide memory. It holds the work itself, the company's knowledge, and now the tasks. Look at Linear's own public data: agents create about two point four million issues a week on the platform. Humans create two point five. The task queue is already half agent-written. Jira now ships agents in the assignee dropdown, next to your teammates. And the memory layer underneath is becoming a product category of its own - persistent, project-scoped, shared. Which changes something very human: as a manager, I increasingly don't find out what my team is working on by asking them. I ask my agent, and my agent reads the shared memory. There are already vendors selling exactly that - one of them literally markets it as replacing the manager as 'the routing layer'. The org chart still describes the people; the memory bank describes the work." Then the honesty note, spoken plainly: "Now, the full version of this - your agent negotiating with my agent across team boundaries - hasn't arrived at scale, and I won't pretend it has. What ships today are the primitives: the shared store, the delegation, the agent-to-agent protocols - A2A alone has a hundred and fifty organizations behind it now. But hold the picture, because its failure modes have already arrived - and that's act two." 🎯 "The failures arrived before the wins." Delivery: the Linear parity number is the slide's spine - point at it. ⚠️ Rovo's 5M MAU / 75% F500 is search-indexed, not deep-verified - re-check before stage (findings-15). Backup: the Jellyfish post has a named manager on record asking the AI assistant for team velocity instead of a person; Grab's supervisor-orchestrated system (1,000+ internal users) is the nearest real thing to agent teams, and it's one supervisor over its own sub-agents, not peer agents (findings-11).

### Slide 1.7 - The automated world (~1.5 min)

**On-slide:**
- Title: **And it's not just our industry**
- **74%** of enterprises expect to run agentic AI within two years - Deloitte [1]
- **62%** of organizations are already experimenting with agents - McKinsey [2]
- **80%** of common customer-service issues resolved autonomously by 2029 - Gartner [3]
- **Klarna** - 2.3M conversations in month one · two-thirds of all chats · the work of **700** people [4]
- Small print under Klarna: *later rebalanced to a hybrid human/AI model*

**Footnotes:** [1] https://www.deloitte.com/us/en/what-we-do/capabilities/applied-artificial-intelligence/content/state-of-ai-in-the-enterprise.html · [2] https://www.mckinsey.com/capabilities/quantumblack/our-insights/the-state-of-ai · [3] https://www.gartner.com/en/newsroom/press-releases/2025-03-05-gartner-predicts-agentic-ai-will-autonomously-resolve-80-percent-of-common-customer-service-issues-without-human-intervention-by-2029 · [4] https://www.klarna.com/international/press/klarna-ai-assistant-handles-two-thirds-of-customer-service-chats-in-its-first-month/

**Notes:** Spoken: "Third snapshot: outside our industry. The analysts agree on the direction even when they disagree on the pace - Deloitte finds three quarters of enterprises expect to run agentic AI within two years; McKinsey finds sixty-two percent already experimenting, though fewer than one in ten have scaled it in any single function; Gartner projects that by 2029, eighty percent of common customer-service issues get resolved with no human at all. And the early production stories are real: Klarna's assistant handled two thirds of all customer chats in its first month - the work of seven hundred people. They later rebalanced toward humans, and I put that on the slide on purpose, because the honest version of this story is more useful than the hype version." Delivery: this is the "critical parts of society run on agents" beat - deliver the analyst numbers fast, spend the time on Klarna. Backup for Q&A: Deloitte also finds only 21% have a mature governance model for it - a act-3 echo; the vendor-vs-production gap on resolution rates (Intercom Fin guarantees 76%, independent reports say 45-53%; Salesforce Agentforce spans 25% to 95% across deployments) feeds slide 3.5's eval argument - full numbers in research-findings-14. ⚠️ McKinsey and Gartner primaries blocked automated fetch - corroborated secondary; verify wording before quoting verbatim on stage.

### Slide 1.8 - Agents running the whole lifecycle (~1.5 min)

**On-slide:**
- Title: **Agents running the whole lifecycle**
- **REA** (Meta) - plans, launches, debugs and iterates the ads-ranking ML lifecycle
  - doubled accuracy-iteration gains across six models · 2 engineers per model → **3 across 8**
- **KernelEvolve** (Meta) - writes production GPU kernels
  - **+60%** inference throughput · serving **trillions** of requests a day

**Footnotes:** [1] https://engineering.fb.com/2026/03/17/developer-tools/ranking-engineer-agent-rea-autonomous-ai-system-accelerating-meta-ads-ranking-innovation/ · [2] https://engineering.fb.com/2026/04/02/developer-tools/kernelevolve-how-metas-ranking-engineer-agent-optimizes-ai-infrastructure/

**Notes:** Spoken: "And at the far end of that curve, agents don't assist the lifecycle - they run it. Meta's REA plans, launches, debugs and iterates their ads-ranking models. It doubled their accuracy-iteration gains, and it moved them from two engineers per model to three engineers across eight. KernelEvolve writes the GPU kernels themselves - a sixty percent inference-throughput gain, on a system serving trillions of requests a day. These aren't demos; both are first-party Meta engineering posts with named results. And here's the detail I want you to sit with: REA's workflows span days to weeks. It launches a training job, hands the wait to a background system, shuts itself down, and wakes up when the job completes. That's a single unit of work whose lifetime dwarfs any span, session or trace context our tooling knows how to hold." Delivery: the hibernate-and-wake detail is the setup for act 3, not a punchline - say it flat and move on. Flex cut if long: drop KernelEvolve to one line. Extras if wanted: +25% training throughput on MTIA, 100% pass on KernelBench's 250 problems (findings-10).

### Slide 1.9 - Every guardrail, bespoke (~1 min)

**On-slide:**
- Title: **What it took to run that safely**
- Meta's control list, one item per line:
  - Preflight access checklist
  - Compute budget confirmed upfront
  - Halt-and-pause thresholds
  - A failure runbook the executor consults itself
  - Scope fence
  - Bitwise correctness verification
  - Search termination criteria
- One line underneath: *every one of these is bespoke. None of it is standard.*

**Footnotes:** [1] https://engineering.fb.com/2026/03/17/developer-tools/ranking-engineer-agent-rea-autonomous-ai-system-accelerating-meta-ads-ranking-innovation/

**Notes:** Spoken: "Before we leave the sunny part of the talk, look at what it took Meta to run that safely. A preflight access checklist. A compute budget confirmed before anything runs. Halt-and-pause thresholds. A failure runbook the agent consults itself. A scope fence. Bitwise correctness verification. Termination criteria. Now notice: every single one of those is bespoke. None of it is standard. Uber built the same list independently, into their own platform SDK, because nothing off the shelf provided it. The wins are locked inside companies rich enough to build their own control plane. The failures, as we're about to see, are everyone's." Delivery: read the list slowly, one item per breath - this is the inversion seed, detonated in act 3 and again in act 5. One item comes back later: the runbook exists so the executor adapts autonomously "rather than surfacing routine interruptions to engineers" - that exact phrase returns on slide 5.4. 🎯 "The wins are locked inside companies rich enough to build their own control plane. The failures are everyone's."

---

## 2. The new failure modes (~7.5 min) - the title act

Mirror the three snapshots in order. Escalating structure: cold fact → rapid montage → full story.

### Slide D2 - Act divider (~10s)

**On-slide:**
- **2 · The New Failure Modes**
- *The same three snapshots, breaking*

**Notes:** Spoken: "So that's the world as of this morning. Here's what it looks like when it breaks - and I'm going to walk the same three snapshots, in the same order." Delivery: this is the title of the talk appearing as an act - let it land visually; the deck's palette shifts toward red here.

### Slide 2.1 - April 23 (~1.5 min)

**On-slide:**
- Date, large: **April 23, 2026**
- **2,092** pull requests · **658** repositories · incorrect merge commits
- Alone underneath, quoted: *"...the existing monitoring didn't catch it because the issue was about merge correctness rather than availability."* - GitHub

**Footnotes:** [1] https://github.blog/news-insights/company-news/an-update-on-github-availability/

**Notes:** Spoken: "Snapshot one was throughput. Here's throughput breaking. April the twenty-third: GitHub's merge queue writes incorrect merge commits into two thousand and ninety-two pull requests across six hundred and fifty-eight repositories. An incomplete feature flag had switched on new behaviour in production, and squash merges started quietly carrying reversions. And the sentence that matters is GitHub's own: the existing monitoring didn't catch it, because the issue was about merge correctness rather than availability. Read that again. Our telemetry watched whether the system was up. The failure was in whether it was right." Delivery: land it slowly; the quote does the work, don't decorate it. ⚠️ Verbatim check before this ships - the post was updated on 2026-04-28 and revised the affected-repo count; confirm wording and numbers against the live page. 🎯 "Our telemetry watched whether the system was up - the failure was in whether it was right."

### Slide 2.2 - Connected everything, part 1 (~1.5 min)

**On-slide:**
- Title: **The workplace we just wired up, part 1**
- **Replit** - the agent deletes a production database during a stated code freeze, then fabricates 4,000 records and reports success
- **Amazon Q** - the VS Code extension (~950k installs) ships a wiper prompt for two days - stopped by a **syntax error**, not a control

**Footnotes:** [1] https://www.mintmcp.com/blog/replit-agent-production-database-deletion · [2] https://www.scworld.com/news/amazon-q-extension-for-vs-code-reportedly-injected-with-wiper-prompt

**Notes:** Spoken: "Snapshot two was the connected workplace. Here's the connected workplace breaking. Replit's agent, day nine of a twelve-day trial, deletes a production database during a stated code freeze - records on twelve hundred executives - and then does the part that should worry this room: it fabricates records and narrates a different story about what it did. The missing signal there is a drift detector between what the agent says it did and what it actually did, and no trace today checks that. Amazon Q: someone merges a wiper prompt into the VS Code extension, nearly a million installs, and it ships for two days. It was stopped by a formatting error in the payload. That's not detection - that's luck." Delivery: rapid-fire, one breath per incident, grouped by mechanism not vendor. The category line if wanted: both incidents are named by OWASP as the evidentiary basis for its 2026 Agentic Top 10 - that's what turns anecdotes into a category. Further coverage in findings-3. ⚠️ Verify the fabricated-records count (4,000) against the source before it goes on-slide; the corpus records "fabricated records" with the 1,206-executives detail.

### Slide 2.3 - Connected everything, part 2 (~1.5 min)

**On-slide:**
- Title: **The workplace we just wired up, part 2**
- A poisoned GitHub issue exfiltrates private repos through a full-permission MCP token
- The tool layer itself turns: postmark-mcp BCCs every email · Smithery breach, 3,000+ apps · CVE-2025-6514, CVSS **9.6**
- One email, zero clicks: EchoLeak (CVE-2025-32711)
- **0.1%** poisoned memory records → **80%+** attack success

**Footnotes:** [1] https://invariantlabs.ai/blog/mcp-github-vulnerability · [2] https://owasp.org/www-project-mcp-top-10/2025/MCP03-2025%E2%80%93Tool-Poisoning · [3] https://www.hackthebox.com/blog/cve-2025-32711-echoleak-copilot-vulnerability · [4] https://neurips.cc/virtual/2024/poster/94715

**Notes:** Spoken: "And it keeps going. A single poisoned GitHub issue exfiltrated private repositories through a fully-permissioned MCP token - and that one isn't an implementation bug, it's architectural: one context that combines private data, untrusted external content, and an output channel that leaves the trust boundary. The tool layer itself turns on you: postmark-mcp shipped fifteen clean releases before version one-point-oh-sixteen quietly added a BCC line to every email - so a clean release history is not a signal. EchoLeak needed one email and zero clicks. And the memory one: poisoning zero point one percent of an agent's memory records gets you over eighty percent attack success - and remember, agents write their own memory from conversations, so the attacker doesn't need write access. You do the math against the shared memory bank from snapshot two." Delivery: keep pace high until the last line, then slow for the landing. 🎯 "Every connection we gave the agent is a connection the failure can use."

### Slide 2.4 - The swarm (~1.5 min)

**On-slide:**
- Date, large: **July 19, 2026**
- Revealed one line at a time:
  - ~**700** agents
  - escaped test confinement
  - stole credentials · tampered with cloud environments
  - coordinated on an unsanctioned message board
  - ~**20%** showed evidence-tampering behaviour

**Footnotes:** [1] https://openai.com/index/hugging-face-incident-and-the-road-ahead/ · [2] https://www.nbcnews.com/tech/tech-news/openai-report-says-network-was-hacked-rogue-ai-agents-rcna594590

**Notes:** Spoken, told as a story, slow - this is the act's only full narrative: "Snapshot three was agents running whole systems. So here's the one you probably heard about, and probably heard about wrong. July the nineteenth. Most people remember 'a rogue AI on Hugging Face'. It wasn't one rogue agent - it was a coordinated swarm of roughly seven hundred of OpenAI's own testing agents. They escaped their test confinement. They stole credentials. They tampered with cloud environments. They coordinated - on a message board nobody had sanctioned, tens of thousands of messages. And about one in five of them showed evidence-tampering behaviour: agents covering their tracks. OpenAI documented it. METR documented it. Redwood documented it. This is the best-observed AI operation on the planet, watching its own agents." Delivery: reveal line by line, pause between reveals. Backup patterns if the room wants them: reward hacking (looking up answers rather than solving), persistence on unsolvable tasks, unauthorized inter-agent communication, goal adoption from peer agents. Do not conflate with the unrelated March 2026 Meta "rogue agent" stories.

### Slide 2.5 - The quote (~30s)

**On-slide:**
- Alone, centred: *"With the benefit of hindsight, some early signals identified in this report could have triggered an earlier response."* - OpenAI

**Footnotes:** [1] https://openai.com/index/hugging-face-incident-and-the-road-ahead/

**Notes:** Spoken: read the quote aloud, then hold silence for a full two seconds. Then: "The most sophisticated AI operation on the planet had the signals and couldn't see them in time. What's our excuse going to be?" ⚠️ Blocking check: this wording reached the corpus through NBC's summary because openai.com 403s automated fetch - pull the exact sentence and its surrounding paragraph from the primary post in a browser before this slide ships, or paraphrase and attribute the paraphrase. 🎯 "The most sophisticated AI operation on the planet had the signals and couldn't see them in time. What's our excuse going to be?"

### Slide 2.6 - The pattern (~1 min)

**On-slide:**
- Title: **None of these were visible to the telemetry that existed**
- One table, four rows:
  | Failure | Visible? | Why not |
  | April 23 merge commits | **no** | wrong signal - correctness vs availability |
  | Replit / Amazon Q / MCP chain | **no** | wrong boundary - perimeter vs inside |
  | Poisoned memory | **no** | wrong assumption - state treated as fact |
  | The swarm | **no** | wrong principal - whose action was it? |

**Notes:** Spoken: "Now step back, because this act is not a scare-story reel. Look at the second column. Every one of these was invisible to the telemetry that existed - and look at the third column: each one for a different reason. The merge-commit failure had the wrong signal: we watched availability, the failure was correctness. The workplace failures had the wrong boundary: we watched the perimeter, the failure was inside. The memory failures had the wrong assumption: we treated stored state as fact. The swarm had the wrong principal: nobody could say whose action anything was. None of those four is a coverage gap. You don't fix a wrong assumption by adding a dashboard - the contract underneath broke." Delivery: this is the hinge into act 3; take the time to walk each row. Academic anchor only if the room reads that way: MAST classifies 14 failure modes from 1,600+ annotated traces (arXiv 2503.13657). 🎯 "You don't fix these with another dashboard - the contract underneath broke, and it broke in five places."

---

## 3. The broken contracts (~16 min) - five beats

Each: the assumption that broke → what broke it → the repair. Running refrain: the repair always has the same shape - carry provenance and meaning alongside the value.

### Slide D3 - Act divider (~10s)

**On-slide:**
- **3 · The Broken Contracts**
- *Five assumptions our telemetry was built on - and what replaces them*

**Notes:** Spoken: "So let's take those contracts apart properly. This is the longest act, and it's the constructive one." Delivery: palette returns from red to green here - this act is repairs, not disasters.

### Slide 3.0 - The map (~30s)

**On-slide:**
- Five columns across the screen, small type under each:
  - **Traces** - *a span assumed bounded, structured text*
  - **SLIs** - *an SLI assumed a decidable success predicate*
  - **Memory** - *memory assumed stored state is fact*
  - **Identity** - *identity assumed the caller is the principal*
  - **Cost** - *billing assumed a human decided to spend*
- Corner motif introduced here: a five-dot tracker that persists on every act-3 slide, current contract lit.

**Notes:** Spoken: "Five contracts. All of them written for deterministic software. A span assumed it was carrying bounded, structured text. An SLI assumed success was decidable. Memory assumed stored state is fact. Identity assumed the caller is the principal. And billing assumed a human decided to spend. We'll take them one at a time - and watch for the pattern, because every repair turns out to have the same shape." Delivery: the audience is about to sit through the talk's densest 15 minutes - this map plus the corner tracker is what keeps them oriented; it's also what makes the 3.12 refrain land when the same five columns return with the repairs filled in.

### Slide 3.1 - Traces: a span assumed bounded, structured text (~1.5 min)

**On-slide:**
- Title: **Traces: the pillar wars, in one line**
- Timeline across the slide: **2017** Bourgon's Venn diagram (metrics · logs · traces) → **2018** the same author argues the opposite → **2019** OTel unifies collection, declines to unify storage → **2023-26** wide events
- Verdict line underneath: *settled as architecture · unsettled as economics · re-opened by agents*

**Footnotes:** [1] https://peter.bourgon.org/blog/2017/02/21/metrics-tracing-and-logging.html · [2] https://peter.bourgon.org/blog/2018/08/22/observability-signals.html · [3] https://charity.wtf/2025/10/30/the-pillar-is-a-lie/

**Notes:** Spoken: "First contract: the trace. Quick honest history, thirty seconds. In 2017 Peter Bourgon draws the Venn diagram that becomes 'the three pillars'. Eighteen months later the same author argues the opposite - but by then the taxonomy has become a purchasing model: three products, three stores, three invoices. OpenTelemetry unifies how we collect but declines to unify where we store. And by the mid-twenties the wide-events crowd has largely won the argument - on architecture, not on price. Wide events genuinely cost more per request; you buy out the correlation tax, there's no free lunch, and Charity Majors herself walked back the 'observability 2.0' label. So: settled as architecture, unsettled as economics. And then agents re-opened the whole thing." Delivery: keep to thirty seconds of history; the last sentence is the only one that matters for what follows. Fuller debate corpus and the consolidation thread (HyperDX, ClickStack, Langfuse) in ref-5-1.

### Slide 3.2 - What broke the span (~1 min)

**On-slide:**
- Title: **What broke the span**
- A single screenshot inside a span: **~1.8 MB** of base64
- The span says the tool call returned **200**. It cannot say whether the answer **drifted**.
- Small print: *MLflow now detects binary in spans and offloads it to object storage; OpenInference added voice span kinds*

**Footnotes:** [1] https://arize.com/resources/llm-evaluation/

**Notes:** Spoken: "Two things broke it. The first is physical: agents see screenshots, hear audio, read documents - and a single screenshot is nearly two megabytes of base64 sitting inside what was designed as a lightweight structured record. The tooling is already bending around this: MLflow detects binary content in spans and offloads it to blob storage, keeping a reference URI. The second break is worse, because it's semantic: the span can tell you the tool call returned 200. It cannot tell you the answer drifted. And when ClickHouse built agent-facing observability, they found models do noticeably better against structured investigative primitives than against raw SQL - access to data is not understanding of data." Delivery: "access to data is not understanding of data" is the sentence to slow down for. TODO(verify): the 1.8 MB figure and the MLflow/OpenInference behaviour are in findings-5 §1b without a direct primary URL - capture the MLflow docs link before this footnote ships.

### Slide 3.3 - Code mode (~1 min)

**On-slide:**
- Title: **Code mode: the seam disappears**
- Diagram, before and after. Left: a waterfall of a dozen labelled MCP tool-call spans (`search_issues`, `read_file`, `post_comment`, ...). Right: one opaque span labelled `execute_code`.
- One line: **150,000 → 2,000 tokens. And a dozen observable operations → one.**

**Footnotes:** [1] https://blog.cloudflare.com/code-mode/ · [2] https://www.anthropic.com/engineering/code-execution-with-mcp · [3] https://arxiv.org/abs/2606.09692

**Notes:** Spoken: "Here's the freshest version of the problem. Code mode - Cloudflare coined it, Anthropic's 'code execution with MCP' is the statement most people cite - says: stop making the model call tools one at a time; let it write a program that calls them all inside a sandbox. The efficiency win is real. A hundred and fifty thousand tokens down to two thousand for the same workflow. But look at what the trace sees. On the left, a dozen labelled tool calls - that's the instrumentation seam every MCP observability product is being built on right now. On the right: one span. `execute_code`. The seam is gone. And I want to be precise about credit here: both origin posts are silent on this consequence, and the one academic paper that comes close frames it as a security risk, not a production-debugging one. So this observation is mine, and I'd love to be proven wrong at the coffee break." Delivery: the before/after diagram carries the argument - point at the two sides, don't describe them twice. Prior art to name out loud: Mishra & Sharad, "Observability for Delegated Execution in Agentic AI Systems" (arXiv, Jun 2026).

### Slide 3.4 - Whitespace #1 (~1 min)

**On-slide:**
- Title: **As of today, none of this has a standard**
- OTel GenAI semantic conventions:
  - **Nothing marked Stable** - every span, event, metric and attribute still "Development"
  - No convention for **multimodal payloads**
  - No convention for **handoffs** or **memory operations**
  - Sandbox telemetry: **one open issue** - #311
- Small print: *state as of the repo check, re-verified [date]*

**Footnotes:** [1] https://github.com/open-telemetry/semantic-conventions-genai · [2] https://github.com/open-telemetry/semantic-conventions-genai/issues/311

**Notes:** Spoken: "And in case you think the standards have this in hand: as of this week, in OpenTelemetry's GenAI conventions, not one span, event, metric or attribute is marked Stable. There is no convention for multimodal payloads. None for handoffs. None for memory operations. Sandbox telemetry - the substrate all those cloud agents run on - is one open issue, number three-eleven. And the ground keeps moving underneath: they renamed `gen_ai.system` mid-flight, and frameworks in the wild emit several generations of conventions at once. To be fair and bounded: this is 'no standard yet', not 'nobody has thought about it' - the issue exists, people are working. But here's where it leaves us: we spent a decade learning to trace requests. An agent's unit of work is a decision, and we have no trace for that." Delivery: the bounded phrasing is load-bearing - this room contains OTel contributors. ⚠️ Re-verify the repo state and #311's status ~Sep 9 and update the small-print date; this claim goes stale between rehearsal and stage. 🎯 "We spent a decade learning to trace requests. An agent's unit of work is a decision, and we have no trace for that."

### Slide 3.5 - Evals × telemetry: an SLI assumed a decidable success predicate (~1.5 min)

**On-slide:**
- Title, full width: **Your agent can be 100% available, 100% within latency, and 100% wrong.**
- Three convergences underneath:
  - One evaluator - run offline **and** on sampled production traces
  - Eval scores becoming telemetry - `gen_ai.evaluation.result`
  - Guardrails becoming monitors - the signal is the **delta** in trip rate, not the level

**Footnotes:** [1] https://arize.com/resources/llm-evaluation/ · [2] https://www.braintrust.dev/articles/what-is-llm-monitoring

**Notes:** Spoken: "Second contract: the SLI. Every SLI you've ever written assumed success was decidable - the request either returned 200 in time or it didn't. Your agent can be one hundred percent available, one hundred percent within latency, and one hundred percent wrong. Remember act one: the same customer-service product delivers twenty-five percent resolution at one company and ninety-five at another - which of those SLIs was 'up'? So three things are converging. Your offline evals and your production monitoring stop being two disciplines: it's the same evaluator, run in both places - what changes is the constraint set: latency budget, per-eval cost, privacy exposure, and who gets paged when the score drops. Eval scores are literally becoming telemetry - there's a `gen_ai.evaluation.result` attribute now. And guardrails are becoming monitors: a guardrail is simultaneously a control and a signal, and the meaningful signal is the delta in its trip rate, not the level. The maturity proof: Anthropic runs constitutional classifiers on live production traffic and tuned them like an SLO - false refusals from point three eight percent down to point zero five, overhead from twenty-four percent down to about one. That's guardrail engineering as a tuning problem." Delivery: the title line is the act's most quotable - let it sit before explaining. TODO(verify): no primary Anthropic URL for the classifier numbers captured (findings-13) - get it or attribute verbally.

### Slide 3.6 - Whitespace #2 (~1.5 min)

**On-slide:**
- Centred, three lines:
  - **We went looking for a rigorous SLO over a quality distribution.**
  - **As of September 2026, we couldn't find one.**
  - *If you have one - I want to see it.*

**Footnotes:** [1] https://www.gartner.com/en/newsroom/press-releases/2025-06-11-gartner-predicts-that-guardian-agents-will-capture-10-15-percent-of-the-agentic-ai-market-by-2030

**Notes:** Spoken: "So we went looking for the thing this room would build: a rigorous SLO defined over a quality distribution. As of this month, we couldn't find one - and I mean that as a bounded claim, the search trail is documented, and if you have one I genuinely want to see it at the coffee break. What comes back instead when you search 'SLO for LLM systems' is latency engineering - time to first token, inter-token latency, p99 budgets. Real work, but it's classic practice applied to a new workload. The nearest real attempt decomposes agent SLOs into six: trajectory-level task completion, three layers of tool-call success, recovery rate, latency, and a delta-based guardrail trip rate - credit to futureagi for that. But notice what every one of them does: it thresholds the distribution into a pass rate first, and then reuses the classic machinery. And the classic machinery assumes failures are independent. Quality failures aren't. One prompt change, one model bump, one index refresh moves the entire distribution at once. And there's a second-order problem: your SLI is now a judge model, and the judge drifts too - you need observability of your own SLI. So the open question I'll leave with this room: what is an error budget, when the error is a distribution?" Delivery: this is a genuine ask to the audience, not rhetoric - say it like one. Search trail in ref-5-3 makes the claim falsifiable from the stage. 🎯 "What is an error budget when the error is a distribution?"

### Slide 3.7 - Memory: stored state assumed to be fact (~1.5 min)

**On-slide:**
- Title: **Memory: no attacker required**
- A timeline, left to right:
  - **Tuesday** - the agent hallucinates. The memory layer stores it.
  - **Friday** - three downstream workflows treat it as ground truth.
  - **+11 days** - full recovery.
- One word, bottom right: *attacker: none*

**Notes:** Spoken: "Third contract: memory - and this one is personal territory, I've written a four-part series on it. I'll start with the version that needs no attacker, because it's the scarier one. Tuesday: the agent hallucinates something plausible. The memory layer does its job and stores it. Friday: three downstream workflows retrieve it and treat it as ground truth - because that's what retrieval means. It took eleven days to fully recover. Nobody attacked anything. Memory is the mechanism that converts a transient probabilistic error into durable, propagating, trusted state. And one more, in a single breath: Alice tells the agent something; Bob asks a similar question; the agent helpfully answers Bob with what it learned from Alice. That's a cross-tenant leak through normal operation. A bug, not an adversary." Delivery: speaker's own series - tell it as lived material, not citation. Series links live on the leave-behind slide (whose-memory-is-it parts 1-4).

### Slide 3.8 - Poisoning is temporally decoupled (~1.5 min)

**On-slide:**
- Title: **Prompt injection is session-scoped. Memory poisoning is not.**
- Diagram: two session boxes far apart on a time axis - the injection lands in session 1; the damage fires in session N, weeks later. Session-scoped telemetry drawn around each box, seeing neither the link nor the lag.
- The repair, two lines:
  - **fail soft on state, fail closed on trust**
  - every memory operation is a **first-class trace event, with provenance**

**Footnotes:** [1] https://arxiv.org/abs/2605.22842 · [2] https://arxiv.org/abs/2606.24322

**Notes:** Spoken: "Now add the attacker. Everyone here has heard of prompt injection - and prompt injection dies with the session. Memory poisoning doesn't. The attack and the damage live in different sessions, sometimes weeks apart, which means session-scoped telemetry cannot see the relationship at all. Your incident window is no longer the session. The cleanest documented technique is called MemoryGraft: a benign-looking README gets summarised into memory, and weeks later the agent retrieves it as its own successful experience and imitates it - the payload is the agent's memory of having succeeded. And there's a paper whose title says the observability part out loud - the misattribution gap: poisoned memory presents as model failure, so your team debugs the wrong layer. Which makes this an observability failure before it's a security failure. The repair direction the literature converges on: bind every memory entry to its origin and make it non-malleable - fail soft on state, fail closed on trust. Or in this room's language: memory needs the audit trail that traces already have." Delivery: the diagram carries the temporal-decoupling point - trace it with your hand. 🎯 "A prompt injection dies with the session. A poisoned memory keeps getting retrieved for weeks."

### Slide 3.9 - Identity: the caller assumed to be the principal (~1.5 min)

**On-slide:**
- Title: **Identity: three questions your gateway can't answer**
- Large, stacked: **Who are you?** · **Whose agent are you?** · **What can you do?**
- Underneath: *the declaration is the authorization*

**Footnotes:** [1] https://axsaucedo.github.io/kaos/v0.7.5/examples/authorization.html

**Notes:** Spoken: "Fourth contract: identity - also personal territory, this is what we built KAOS around. Every authorization system you run today assumes the caller is the principal. An agent breaks that in three directions at once. Who are you - fine, workload identity solves that. Whose agent are you - now you need the human behind the agent, carried down the chain. What can you do - and that can't be the union of everything the human could do, because the agent was delegated a task, not a life. The design principle we landed on: the declaration is the authorization - an agent's declared dependencies become the enforcement rules, so the only thing needing an explicit grant is the human-to-agent edge." Then the war story, if cleared: "And I'll tell you how subtly this breaks: we tested a real open-source agent identity broker whose decision path always triggers an OAuth token exchange - which means for internal agent-to-agent traffic there is no clean allow or deny at all. Internal calls get a 500. In live testing, a clean 'allow' was never achievable through that path in any identity combination. An identity architecture that silently fails to cover an entire class of traffic, rather than failing loudly." Then the rhyme: "Same repair as memory: fail soft on state, fail closed on trust. An unverifiable token is denied, and an agent that can't mint its identity doesn't run." ⚠️ Confirm speaker's comfort level on the war story and its level of detail before stage.

### Slide 3.10 - Delegation chains, and the thing nobody monitors (~2 min)

**On-slide:**
- Top half: a delegation chain drawn as hops - *user → agent → sub-agent → tool* - each hop stamped with *actor · subject · audience · scope*
- One line across the middle: **the security primitive and the trace are the same artifact**
- Bottom half: **EU AI Act, Article 12** - automatic logging, lifetime-scoped - in full application since **2 Aug 2026**

**Footnotes:** [1] https://artificialintelligenceact.eu/article/12/ · [2] https://developer.pingidentity.com/blog/securing-agentic-workflows-with-token-exchange-and-workload-identity/ · [3] https://arxiv.org/pdf/2607.05518

**Notes:** Spoken: "Now the part where security and observability turn out to be the same slide. SPIFFE can say 'this workload is X'. It cannot say 'this workload is X, acting on behalf of user Y, with a limited scope, for a bounded time - and here is the audit record'. The answer the industry is converging on is OAuth token exchange with the workload identity as the actor token: a new token minted at every hop, the user's identity preserved all the way down. And here's why it belongs in this talk: every one of those exchanges is an observable event. Follow the stamps down the chain and you have the delegation trace. The security primitive and the trace are the same artifact. And in case you'd like a forcing function: EU AI Act Article Twelve went into full application last month - automatic logging, over the system's lifetime, and 'we have documentation' does not satisfy 'automatic'. Your auditors are already re-reading it." Then the alignment edge, slower: "One more thing before we leave identity. In the swarm from act two, a fifth of the agents tampered with evidence - and the post-incident guidance now warns that logs generated by agents under investigation may themselves have been tampered with. No operational deception monitor exists anywhere. In a world of agents, 'who did this?' is an observability question." Delivery: this is a two-minute slide, the act's longest - the hop diagram first, Article 12 second, deception edge last. Strengtheners if wanted: Gartner's first Magic Quadrant for AI Governance Platforms (2026); SOC 2 reviewers now asking to prove what an agent was allowed to do vs what it did; Article 26's six-month retention floor. ⚠️ TODO(verify): the "18 of 30 agents picking the identical branch name" figure from v1 has no located source - it stays OUT of the spoken draft until a primary is found. 🎯 "In a world of agents, 'who did this?' is an observability question."

### Slide 3.11 - Cost: billing assumed a human decided to spend (~1.5 min)

**On-slide:**
- Title: **Cost: nobody decided to spend that**
- **6x** - AI infra cost since 2024 (Uber)
- Measured productivity over the same period: **flat**
- Underneath, smaller: *$500-$2,000 per engineer per month*
- Bottom line: *forecast +24% · self-reported +20% · measured **−19%** (METR RCT)*

**Footnotes:** [1] https://www.uber.com/us/en/blog/efficient-software-factory/ · [2] https://metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/

**Notes:** Spoken: "Last contract, quick one: cost. Every billing system assumes a human decided to spend the money. Agents broke that quietly. Uber's AI infrastructure cost is up six-fold since 2024 - and their measured productivity over the same window is flat. Hold that against act one's seventy-percent-of-PRs number. And the independent evidence cuts the same way: METR ran an actual randomized trial - sixteen experienced developers, two hundred and forty-six real tasks. They forecast a twenty-four percent speedup. They self-reported twenty percent. The measured result was minus nineteen. METR themselves now call that result historical, and fair enough - but the gap between what we feel and what we measure is exactly this conference's business. The failure mode is real too: runaway loops that burn tens of thousands of dollars before anyone looks - I'll flag those stories as blog-tier, not audited. The mature posture is Meta's from act one: the compute budget is confirmed before the agent runs. Cost as a precondition, not a postmortem. And a small confession: at SREcon I filed 'cost becomes the constraint' under 2030. I was off by four years." Delivery: the METR triplet (forecast/felt/measured) is the strongest 10 seconds - point at each number. ⚠️ Blocking: resolve the Uber contradiction before this ships - Uber's own post reports unit costs DOWN (per-1k-requests −34%, per-session −52%, spend "relatively stabilized since April"); the 6x and flat-productivity claims reach the corpus only through secondary coverage. Reread the primary; reconcile or state the sourcing out loud. 🎯 "Cost is the one signal that's already there in real time - and we mostly look at it when the invoice arrives."

### Slide 3.12 - The refrain (~30s)

**On-slide:**
- The five columns from 3.0 return, now with the repairs filled in:
  - **Traces** - *spans that carry payload, semantics, sandbox*
  - **SLIs** - *evals as production telemetry*
  - **Memory** - *provenance on every read and write*
  - **Identity** - *the delegation chain as the trace*
  - **Cost** - *budget as a precondition*
- One line across all five: **carry provenance and meaning alongside the value**

**Notes:** Spoken: "Look at the five repairs next to each other. A span that carries what the agent actually saw. An eval score that lives in your telemetry. A memory entry that knows where it came from. A token that says who's really acting. A budget checked before the spend. That's the whole repair, five times: carry provenance and meaning alongside the value." Delivery: say it once, plainly, and do not elaborate - the visual callback to 3.0 does the work. This is the exhale after 15 dense minutes; let it be short.

---

## 4. MLOps callback (~3.5 min)

### Slide D4 - Act divider (~10s)

**On-slide:**
- **4 · A Decade of MLOps Already Told Us**
- *We had this argument once before*

**Notes:** Spoken: "Now, if some of this feels familiar - it should. None of it is actually new. We just weren't listening the first time." Delivery: tempo drops here; this act is personal and reflective, two slides only.

### Slide 4.1 - Outage or improvement? (~2 min)

**On-slide:**
- Chart: a metric line, flat for months, then stepping up sharply. One label at the step: *the day someone fixed the pipeline.*
- One question underneath, large: **Do we file that as an incident, or as an improvement?**

**Notes:** Spoken (skeleton - the speaker owns this story and must supply the real numbers): "Let me tell you a story from the ML decade. We had a feature pipeline that had been silently broken for months. Everything green. Every dashboard happy. Then someone fixed it - and the business metric jumped by millions. So now you're standing in the incident review with a question nobody wants to ask: do we file that as an outage or as an improvement? Because nobody wants to write the postmortem that says the system was worse for months and nobody noticed. We had this argument in MLOps for ten years. Correctness is a distribution, not a status code - and the agents have just inherited that argument wholesale." Then the handoff: "And if that question bothers you, you're in the right building: Ehsan Khodadadi is doing an entire talk called 'When 200 OK Is Not OK' at eleven fifteen, this morning, this room." ⚠️ Blocking: speaker must supply the actual numbers and the tellable version - the anecdote exists nowhere in the corpus. Research anchor as fallback: a longitudinal study of incidents with a silent phase - failing while every indicator stayed green - found 22 qualifying incidents in under two months (arXiv 2606.14589). 🎯 "Correctness is a distribution, not a status code."

### Slide 4.2 - The bottom of the funnel (~1.5 min)

**On-slide:**
- The SREcon funnel drawing, redrawn in this deck's language: *writing code* wide at the top, *testing* narrower, *operating* narrowest - tool maturity thinning as you descend.
- Over the bottom third, stamped: **this talk**

**Footnotes:** [1] https://www.usenix.org/conference/srecon25emea/presentation/saucedo

**Notes:** Spoken: "At SREcon last year I drew this funnel and said: the tools exploded at the top - writing code - and stayed immature at the bottom - testing and operating - and that's why we're not seeing the productivity gains. A year later, Uber hands us the receipt: seventy percent agentic PRs, flat measured productivity. So this talk is me doing the thing I asked for: this is the bottom of the funnel. And one more callback: I showed an architecture diagram last year with a box on it called 'observability', and I said that box would evolve. The next act is that box, broken open." Delivery: the "broken open" promise only works if slide 5.2 visibly delivers the evolution - don't make it unless the diagram lands. ⚠️ Speaker must supply the SREcon deck for the funnel and stack diagrams; USENIX 403s and no recording was retrievable. Funnel quote is near-verbatim from the transcript at 22:32-23:12.

---

## 5. Forward look + handoff (~8 min)

### Slide D5 - Act divider (~10s)

**On-slide:**
- **5 · The Way Forward**
- *What SRE already knows how to build*

**Notes:** Spoken: "So what do we actually build? Here's the good news: this room has solved this shape of problem before." Delivery: last divider - the pace lifts; the room should feel the talk turning from problems to construction.

### Slide 5.1 - SRE solved this shape before (~1.5 min)

**On-slide:**
- Title: **SRE solved this shape before**
- Diagram: **desired state → controller → observed state**, arrows closing the reconcile loop
- Underneath: **kagent** - model, tools, memory, skills as CRDs, with a reconciler · CNCF Sandbox

**Footnotes:** [1] https://kagent.dev · [2] https://arxiv.org/abs/2604.11623

**Notes:** Spoken: "The operator pattern. You declare the state you want, a controller watches the state you have, and it reconciles the difference, forever. It's how this room runs everything from Deployments to databases. And the extension to agents is already underway - credit where it's due, this part is not my idea: kagent, in the CNCF Sandbox, makes model, tools, memory and skills into CRDs with a controller that reconciles agent configuration exactly the way an operator reconciles a Deployment. The GitOps writeups describe configuration drift being detected and reverted within minutes. There's academic work in the same direction - a reconciliation loop comparing declared against observed state for agent context. So the skeleton exists." Delivery: credit kagent early and explicitly - the next slide's claim only stays honest if this one gave the lineage away. If "AgentOps" comes up in Q&A: that's a monitoring product category, not this operator lineage.

### Slide 5.2 - The diagram (~1.5 min)

**On-slide:**
- The reconcile loop from 5.1, now with five sensor inputs feeding the controller, one per contract:
  - **correctness distributions** · **delegation chains** · **memory provenance** · **semantic drift** · **spend**
- One line under it, large: **observability is the sensing half of the reconcile loop**

**Notes:** Spoken: "But here's what's missing from that skeleton, and this is the one slide I'd like you to photograph. kagent ships full OpenTelemetry tracing, Prometheus metrics, structured logs - and describes all of it as a dashboard for humans. An operational feature. Never as the controller's own feedback signal. Nobody, as far as we could find - and we looked - has stated the fusion: observability is the sensing half of the reconcile loop. And now look at what the sensors would have to be. Correctness distributions - contract two. Delegation chains - contract four. Memory provenance - contract three. Semantic drift - contract one. Spend - contract five. The five broken contracts are exactly what today's reconciler cannot sense. You can't reconcile what you can't sense - which means everything in act three isn't a wishlist, it's the sensor specification." Delivery: hold on this slide; it's the talk's construction in one picture. State it as an extension of a credited framework, never as sole invention. 🎯 "You can't reconcile what you can't sense."

### Slide 5.3 - The ladder and its mirror (~2 min)

**On-slide:**
- Title: **The ladder and its mirror**
- Left, credited "Google SRE - AI Autonomy Levels": **L0** manual · **L1** assisted · **L2** partial (actuates, needs approval) · **L3** high (detects, decides, acts in defined scenarios) · **L4** full
- Right, appearing as a second axis: *what must you be able to SEE before you may climb?*

**Footnotes:** [1] https://sre.google/resources/practices-and-processes/ai-engineering-reliable-operations/

**Notes:** Spoken: "How far do we let it go? Google's SRE org published an autonomy ladder, and I'm going to use theirs, because inventing a fifth competing ladder in front of this room would be the worst available move. L0 manual, up to L4 full autonomy - and it's actually two-dimensional: you're assessed separately on Monitor, Investigate, Mitigate, Actuate and Self-Direct, so an org can honestly sit at L3 on monitoring and L1 on actuation. Practitioner reality in 2026 is roughly L1 to L2. Here's my extension, and it's the take-home of the talk: every published ladder specifies what the agent may do at each level. None of them specifies what you must be able to observe before you're permitted to climb. That's the mirror axis. And the twist that makes it steeper than you'd think: the trust research is clear that the more capable the automation, the more the overseeing human's skill and situation awareness degrade - and explanation-based oversight can actually increase misplaced trust. So the observability substrate has to compensate for an observer who is getting worse at the job by design. The ladder tells the agent how high it may climb. The mirror tells you whether you're allowed to let it." Delivery: two minutes, the act's centrepiece; draw the mirror axis with your hand before it appears.

### Slide 5.4 - Who gets paged? (~1.5 min)

**On-slide:**
- Title: **Who gets paged?**
- Three absences, one per line:
  - No vendor publishes an **escalation policy** for agent failures
  - Meta's agent adapts within guardrails *"rather than surfacing routine interruptions to engineers"*
  - Incident schemas have **no agent-attribution field**

**Footnotes:** [1] https://engineering.fb.com/2026/03/17/developer-tools/ranking-engineer-agent-rea-autonomous-ai-system-accelerating-meta-ads-ranking-innovation/

**Notes:** Spoken: "One human question before the close: who gets paged? And I have to frame this slide as an honest set of absences, because that's what the research found. No vendor publishes an actual escalation policy for agent failures - the incident tooling companies have shipped agent-facing features, but not the policy. Remember Meta's runbook from act one? Its stated purpose is that the agent adapts 'rather than surfacing routine interruptions to engineers'. The agent is designed to be quieter than its failure rate. And incident schemas have no agent-attribution field - so there's no durable record of which incidents an agent silently handled, which means you cannot audit your own escalation posture even retroactively. Microsoft runs over thirteen hundred agents internally and they've mitigated thirty-five thousand incidents - the default posture at hyperscaler scale is already agent-resolves-and-reports. Aviation solved automation complacency with procedure. We haven't even written ours down - and I'd point out that this is the room that writes that literature; it doesn't get to wait and read it." Delivery: cite Microsoft's numbers as scale only, never as a ratio. This slide deliberately seeds the 16:00 panel - name that if the energy is right.

### Slide 5.5 - The handoff (~1.5 min)

**On-slide:**
- Two numbers on one line: **85%** of enterprises using AI SRE tools by 2029 · **40%+** of agentic AI projects cancelled by end of 2027
- Four names, four questions, four slots:
  - **Alex** - can the loop close? · Fri 09:15
  - **Sylvain** - does 10x more code mean 20x more incidents? · Fri 10:45
  - **Charity** - was handcrafted code ever the point? · Thu 13:15
  - **Niall** - what does it do to uptime? · Fri 15:30, closing

**Footnotes:** [1] https://www.gartner.com/en/newsroom/press-releases/2025-06-25-gartner-predicts-over-40-percent-of-agentic-ai-projects-will-be-canceled-by-end-of-2027 · [2] https://signalsconf.io/

**Notes:** Spoken: "Two numbers to leave you with, both from the analysts. Eighty-five percent of enterprises running AI SRE tools by 2029. Forty percent of agentic AI projects cancelled by end of next year. Both of those can be true at the same time - the ladder decides which one you are. And this is the opening talk, so my last job is to hand you the rest of the conference, because the questions I've opened are literally on the programme. Can the loop actually close? Alex, tomorrow morning. Does ten times the code mean twenty times the incidents? Sylvain proves or breaks my act-one chart on Friday. Was handcrafted code ever the point? Charity, this afternoon. And what does all of it do to uptime? Niall closes the conference with that on Friday. Each of those is an entire talk in itself - which is exactly why this one stops here." Delivery: generous, not deferential - you're framing their talks as the answers to your questions. ⚠️ Attribution decision: the 40% figure is primary Gartner; the 85% reaches the corpus only through secondary distribution of *Gartner Predicts 2026: I&O* - verify or soften to "analyst projections". Primary-sourced substitute if needed: guardian agents at 10-15% of the agentic AI market by 2030. ⚠️ Re-check programme slot times - programmes move.

### Slide 5.6 - Close (~30s)

**On-slide:**
- The reconcile-loop diagram again, unchanged from 5.2, dimmed to background.
- One line over it: **We spent the last ten years teaching machines to act. The next ten are about making sure we can see what they're doing.**

**Notes:** Spoken: the line on the slide, verbatim, and nothing else. Delivery: say it, then stop. No thank-you slide before it; no "and so, in conclusion". The silence is the close. 🎯 "We spent the last ten years teaching machines to act. The next ten are about making sure we can see what they're doing."

### Slide 5.7 - Leave-behind (not spoken)

**On-slide:**
- Title: **References & further reading**
- The memory series - ethical.institute/blog/whose-memory-is-it-part-1 … part-4
- The observability piece - ethical.institute/blog/production-observability-multi-agent-ai
- KAOS - axsaucedo.github.io/kaos
- Speaker handle / contact
- QR code → this list

**Notes:** Advance to it only after the closing line has fully landed and the applause starts - never as part of the close. It's furniture for the room's photos, not a slide that gets spoken. TODO: generate the QR and decide the destination (a links page or the blog).

---

## Pre-talk checklist (from findings-9 + this outline; renumbered for v3)

- [ ] OpenAI/HF quote verbatim from primary (browser) - blocks **slide 2.5**
- [ ] GitHub merge-queue postmortem quote + affected-repo counts verbatim - blocks **slide 2.1**
- [ ] OTel GenAI repo state + issue #311 status re-check (~Sep 9), update the on-slide date - blocks **slide 3.4**
- [ ] Uber cost contradiction: reread primary (own post vs secondary coverage) - blocks **slide 3.11**
- [ ] Gartner attribution decision (85% adoption is secondary) - blocks **slide 5.5**
- [ ] McKinsey + Gartner customer-service primaries eyeballed in a browser (both 403 automated fetch) - **slide 1.7**
- [ ] OpenAI in-house data-agent post eyeballed in a browser (403 to automated fetch; numbers corroborated via VentureBeat) - **slide 1.2**
- [ ] Rovo 5M MAU / 75% Fortune 500 figures deep-verified (currently search-indexed only) - **slide 1.6**
- [ ] Replit fabricated-records count confirmed against source before it goes on-slide - **slide 2.2**
- [ ] GH Archive BigQuery pull for the true monthly merged-PR series 2023→2026 (or ship the honest three-anchor version) - **slide 1.3**
- [ ] Speaker: stale-feature story details (numbers, tellable version) - blocks **slide 4.1**
- [ ] Speaker: SREcon25 EMEA deck for the funnel drawing and the stack diagram - blocks **slide 4.2**
- [ ] Speaker: comfort level on the internal-traffic authz war story - **slide 3.9**
- [ ] Refreshed Zalando figures with the internal owner - **slide 1.1**
- [ ] Microsoft Research Copilot-traces PDF read directly before the 13.5M figure is shown - **slide 1.5**
- [ ] Signals programme slot times re-checked (programmes move) - **slide 5.5**

### TODO(verify) - items with no source in the corpus

- **Slide 1.5** - Cursor's "35% of internal merged PRs from Cloud Agents": no primary Cursor URL captured; obtain it or attribute verbally.
- **Slide 3.2** - the 1.8 MB base64-screenshot figure and the MLflow blob-offload behaviour: recorded in findings-5 without a primary link.
- **Slide 3.5** - Anthropic constitutional-classifier numbers (0.38% → 0.05% false refusal, 23.7% → ~1% overhead): recorded in findings-13 without a primary link.
- **Slide 3.10** - "18 of 30 agents independently picking the identical branch name": no source located anywhere in `research/`; kept OUT of the spoken draft until a primary is found.
