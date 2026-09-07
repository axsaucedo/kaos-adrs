# The New Failure Modes: Observability in the Age of AI Agents - outline v4

Slot: opening keynote, Signals Berlin, Thu 2026-09-10 09:15. Runtime: 45 min target, ~43-44 planned.

Legend: 🎯 = the line the beat must land · ⚠️ = verify before slide (findings-9 checklist).

Slide conventions: **On-slide** is the literal slide content - title, bullets, numbers, small print, exactly as they would appear. **Chart** specifies what gets built and plotted (charts are BUILT from the data series given, never screenshot images; the captured assets under `research/assets/` are reference material for the build, not slide content). **Footnotes** are the numbered source links printed small at the bottom of that slide. **Notes** are the speaker notes: draft spoken lines in the speaker's voice first, then delivery cues and flags. Spoken lines are drafts to riff from, not a script.

Total: 40 slides - cold open 2 · act 1 seven (incl. divider) · act 2 twenty-one (main divider + four themed sub-sections, each with its own sub-divider) · act 3 two · act 4 eight. v4 restructure: slides 1.2 (not just code), 1.7 (analyst numbers), 1.9 (bespoke guardrails) and the old 2.1 (April 23) are cut; old act 2 (the incident montage) and old act 3 (the five contracts) are merged and regrouped into four themed sub-sections - **observability** (tracing + evals, linked), **memory**, **identity**, **security** (linked to identity but kept separate) - each shaped *context → a challenging example → optional detail → best practice*; the "outage or improvement?" story moves from the MLOps act into the observability sub-section; the old 1.8 is rebuilt around diverse end-to-end autonomy cases from findings-16 (at most one Meta mention, in notes only); the funnel slide is respecified to mirror the actual SREcon drawing. Cost is no longer its own section - spend returns as the fifth sensor in act 4's reconcile diagram, with the strongest numbers preserved in notes.

Timing honesty: per-slide estimates sum to ~43-44 min against the 45-min slot - v4 is the first version that fits without forced trims. Remaining flex levers if rehearsal runs hot: 2A.3 (the seam) to 45s · 2D.1 cut from four incidents to three · 1.1's backup inventory never spoken. Do not trim 1.3, 2A.4, 4.2 or 4.3 - they carry the argument.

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

**Notes:** Spoken: "For those I haven't met: I run AI, Data & Platform at Zalando, I'm on the board of the ACM, and I advise on AI at the UN, the OECD and the Linux Foundation, among others. The part that actually matters for today: I've spent the last decade running ML systems in production, and a year ago at SREcon I gave a keynote about that decade. This talk is about what happened since." Delivery: don't read the slide - the photo and the list carry themselves. The only sentence doing work is the SREcon one, because act 3 pays it off.

---

## 1. Where we are (~10 min) - three snapshots

The race and its two lines (1.1-1.3) → the distributed workplace (1.4-1.5) → the automated world (1.6). Delegation deepens across the three; each snapshot ends by raising the stakes.

### Slide D1 - Act divider (~10s)

**On-slide:**
- **1 · Where We Are**
- *Three snapshots of software, September 2026*

**Notes:** Spoken: "I want to start with three snapshots of where we actually are. Not predictions - things that are already happening. One about how fast we now ship. One about where the work now lives. And one about how much already runs end to end with nobody driving." Delivery: this is the act's table of contents; say it on the divider so each snapshot lands as expected rather than as a topic change.

### Slide 1.1 - The race to the ~~bottom~~ top (~1.5 min)

**On-slide:**
- Title: **The race to the ~~bottom~~ top** ("bottom" struck through)
- **Uber** - 70%+ of pull requests from local or cloud agents [1]
- **Zalando** - 33% of PRs auto-approved · 250+ teams · lead time down 20-40% [2]
- **Microsoft** - "20-30% of our code is written by AI" - Nadella [3]
- **Google** - ">30% of new code" - Pichai [3]

**Footnotes:** [1] https://www.uber.com/us/en/blog/efficient-software-factory/ · [2] https://engineering.zalando.com/posts/2026/08/agentic-engineering-at-zalando-a-snapshot.html · [3] https://www.cnbc.com/2025/04/29/satya-nadella-says-as-much-as-30percent-of-microsoft-code-is-written-by-ai.html

**Notes:** Spoken: "First snapshot: how we build. Every large engineering org is in the same race right now. Uber attributes over seventy percent of its pull requests to agents. At Zalando - and this one I can vouch for personally - a third of our PRs go through an auto-approve path, across more than two hundred and fifty teams, and it cut lead time by twenty to forty percent. Nadella and Pichai have both put their companies' numbers on record. I should say the honest caveat: nobody in this list shares a methodology, and 'written by AI' means something different at each of them. But the direction is not in dispute - and notice nobody is slowing down to check." Delivery: fast, one breath per line; the Zalando line is the credibility anchor, deliver it as a first-person aside. ⚠️ Refresh the Zalando figures with the internal owner before the talk. Backup if the room wants more: Uber's fuller inventory is 3,600 agent skills, 30K skill executions/day, 7x WAU growth Feb→Aug 2026 (research-ref-2-2).

### Slide 1.2 - What that does to the platform (~1.5 min)

**On-slide:**
- Title: **The fastest acceleration in the history of software**
- Three built charts, side by side, shared 2020→2026 x-axis treatment:
  - (a) **Global git pushes per quarter** - line, 80.8M → 319.8M
  - (b) **Merged pull requests per month** - line, ~35M → ~90M
  - (c) **New repositories per month** - line, → ~20M
- Callout on (a): **+80% in the last year, after five years of ~17%**
- Small print: GitHub Innovation Graph · GitHub availability update, April 2026
- **Build/animation:** progressive reveal - (a) draws its line left to right first (the elbow between 2025 Q4 and 2026 Q1 is the beat the animation lands on), then (b) and (c) fade in already drawn. In Slides this is three entrance builds; on the site version it is an animated line draw. The upward motion IS the argument - never show all three static at once.

**Chart:** All three BUILT, not screenshots. (a) Full quarterly series from GitHub's own Innovation Graph CSV (EU rollup excluded to avoid double-counting): 2020 Q1 80.8 · 2021 Q1 100.1 · 2022 Q1 117.0 · 2023 Q1 144.2 · 2024 Q1 153.0 · 2024 Q4 167.8 · 2025 Q1 177.7 · 2025 Q2 209.2 · 2025 Q3 215.0 · 2025 Q4 246.8 · 2026 Q1 319.8 (millions; raw CSV at `research/assets/innovationgraph-git-pushes-raw.csv`). Mark the elbow between 2025 Q4 and 2026 Q1. (b) Anchor points until the real monthly series is pulled: 35M (2024 monthly avg, Octoverse) · 43.2M (2025 monthly avg, Octoverse) · ~90M (April 2026 peak, read off GitHub's Record Acceleration panel). TODO(chart): query GH Archive on BigQuery (`githubarchive`, PullRequestEvent merged) for the true monthly series 2023→2026; until then plot the three anchors as labelled points with a dotted interpolation, never a fake smooth line. (c) New repositories: the Record Acceleration panel shows ~20M/mo peak; TODO(chart): extract approximate series from the captured panel (`research/assets/github-record-acceleration-2023-2026.png`) or drop to two charts - two honest charts beat three where one is hand-waved.

**Footnotes:** [1] https://innovationgraph.github.com/global-metrics/git-pushes · [2] https://github.blog/news-insights/company-news/an-update-on-github-availability/ · [3] https://github.blog/news-insights/octoverse/octoverse-a-new-developer-joins-github-every-second-as-ai-leads-typescript-to-1/

**Notes:** Spoken: "Here's what that race does to the one platform that sees all of it. Walk the left chart with me. Five years of boring, healthy, seventeen-percent-a-year growth - the entire MLOps decade sits on that flat slope. Then the last four quarters: plus eighty percent. GitHub now merges about three million pull requests a day; eighteen months ago it was less than half that. And this is not my interpretation - GitHub's own CTO wrote, quote, 'Since the second half of December 2025, agentic development workflows have accelerated sharply.' In October 2025 they planned for ten times their capacity. Four months later they re-scoped that plan to thirty times. The platform that hosts the world's code is redesigning itself around what agents do to it." Delivery: the CTO quote is the causal claim that makes the chart more than a curve - it's first-party, so lean on it. Spoken anchors if wanted: code pushes 65M → 82.19M/mo, issues closed 3.4M → 4.25M/mo (Octoverse). Do NOT quote the 986M-commits figure alongside the Record Acceleration commits panel - the two GitHub publications disagree on commit counts (986M/year vs ~1.4B/mo) and the discrepancy is unexplained; leave commits out entirely.

### Slide 1.3 - The other line (~1.5 min)

**On-slide:**
- Title: **PRs up. Incidents up.**
- Left panel: the merged-PRs line from 1.2, small.
- Right panel: **GitHub incidents per month**, May 2025 → Apr 2026 - line rising to a labelled peak: **37, Feb 2026**
- Three numbers across the bottom: **257** incidents in 12 months · **48** major · top root cause: **capacity**
- Small print: IncidentHub tracker, from GitHub's public status page

**Chart:** Built line chart. Monthly outage counts May 2025 → Apr 2026 from IncidentHub: starts ~19/mo, dips to 12, climbs to the 37 peak in Feb 2026 (reference capture: `research/assets/incidenthub-github-total-outages-by-month.png`; exact monthlies on the source page). Optional second panel, root-cause bars: capacity 83 · deployment 71 · external dependencies 31 · configuration 30 · internal 24 · uncategorized 11 · infrastructure/network 7.

**Footnotes:** [1] https://blog.incidenthub.cloud/github-reliability-outage-history-2025-2026 · [2] https://leaddev.com/software-quality/whats-gone-wrong-at-github · [3] https://github.blog/news-insights/company-news/an-update-on-github-availability/

**Notes:** Spoken: "Now the other line. Same platform, same twelve months: two hundred and fifty-seven incidents, forty-eight of them major, worst month February 2026 with thirty-seven. And the top root cause, by a distance, is capacity - the thing the last slide was about. I want to be careful here: this is a third-party tracker scraping GitHub's status page, the 2024 comparison number comes from a different source, and 'capacity' includes plenty of non-agentic load. So take it as direction, not precision. But the direction is the point: the throughput chart and the incident chart bend in the same year, on the same platform, and the platform's own engineers tell you why. PRs up. Incidents up. Hold those two lines - the rest of the talk lives between them." Delivery: this is the act's thesis slide; slow down here. Don't over-argue the causal link - Sylvain Kalache proves the 10x-code/20x-incidents case on Friday at 10:45, and naming that now costs nothing: "there's a whole talk on this exact correlation on Friday." Peer comparison if challenged in Q&A: GitHub 257, GitLab 132, Bitbucket 27 over the same window. Do not quote the MTTR deterioration (~106 min → ~6h) as a trend - it splices two sources. One line worth keeping from the cut April 23 slide, spoken not shown: when GitHub's merge queue wrote bad merge commits into two thousand PRs, their own postmortem said the monitoring didn't catch it "because the issue was about merge correctness rather than availability" - that sentence returns as the observability sub-section's spine. 🎯 "PRs up. Incidents up."

### Slide 1.4 - Work left the laptop (~1.5 min)

**On-slide:**
- Title: **Work left the laptop**
- **Cursor** - 35% of its own merged PRs come from Cloud Agents, one VM per agent
- **Microsoft Research** - 13.5M Copilot coding-agent sessions in a single month
- **Linear** - issues route to agents with zero humans in the triage rule
- Bottom line, smaller: *Work lives in agent sandboxes, growingly with shared memory*

**Footnotes:** [1] https://www.microsoft.com/en-us/research/wp-content/uploads/2026/08/ghcp_traces-6.pdf · [2] https://linear.app/docs/agents-in-linear

**Notes:** Spoken: "Second snapshot: where the work now happens. Cursor reports that thirty-five percent of its own merged PRs come from cloud agents - each one a VM you never open. Microsoft Research measured thirteen and a half million Copilot coding-agent sessions in one month, and the sessions have a synchronized daily rhythm, peaking four to five times baseline during working hours - the agents keep office hours, because we start them. And in Linear you can now write a triage rule that assigns issues straight to an agent, no human in the loop. So the work has left the laptop. It runs in sandboxes, in parallel, on infrastructure someone else operates." Delivery: introduce the word "sandbox" here deliberately - the observability sub-section comes back to it as the thing traces can't see inside. ⚠️ The MSR numbers reached the corpus through search-summarized text - read the PDF before the number goes on screen. TODO(verify): Cursor's 35% is a vendor self-report with no primary URL captured; get the link or attribute verbally. Linear's zero-human triage shipped July 2026 - capability confirmed, adoption scale unknown; say so if asked.

### Slide 1.5 - One shared memory (~1.5 min)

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

### Slide 1.6 - Nobody's driving, and it works (~2 min)

**On-slide:**
- Title: **Agents running whole systems, end to end**
- **AlphaEvolve** (Google DeepMind) - evolves its own algorithms into production · recovered **0.7%** of Google's worldwide compute [1]
- **Azure SRE Agent** (Microsoft) - **1,300+** agents on Microsoft's own services · **35,000+** incidents mitigated [2]
- **Verizon** - **70M+** autonomous network actions across ~60,000 vRAN sites in 2025 · anomalies resolved in under two minutes [3]
- **Anthropic** - **800+** autonomous fixes cut an API-error class **1,000x** · human estimate: four years [4]
- Bottom line, smaller: *a single unit of work whose lifetime dwarfs any span, session or trace our tooling knows how to hold*

**Footnotes:** [1] https://deepmind.google/blog/alphaevolve-impact/ · [2] https://techcommunity.microsoft.com/blog/appsonazureblog/announcing-general-availability-for-the-azure-sre-agent/4500682 · [3] https://www.verizon.com/about/news/verizon-architecting-network-autonomy · [4] https://www.anthropic.com/institute/recursive-self-improvement

**Notes:** Spoken: "Third snapshot: the far end of the curve, where agents don't assist the lifecycle - they run it, detect to decide to act, nobody driving. Google's AlphaEvolve writes and tests its own algorithms and ships them: its scheduling heuristic has been in production inside Borg for over a year, recovering nought point seven percent of Google's worldwide compute - a datacentre's worth of capacity, found by an agent. Microsoft runs its Azure SRE Agent on Microsoft's own services: thirteen hundred agents deployed, thirty-five thousand incidents mitigated - self-healing infrastructure is a product now, and it's eating its own incidents. Verizon's network ran seventy million autonomous actions last year across sixty thousand radio sites - anomalies resolved in under two minutes, and their stated goal is execution completely out of the human loop; that's not software anymore, that's physical infrastructure. And Anthropic points Claude at its own codebase: eight hundred autonomous fixes that cut a class of API errors a thousand-fold - the humans had estimated four years for that backlog. Their own framing of the constraint is the honest one: the bottleneck is no longer writing the code, it's human review. And here's the detail I want you to sit with: these units of work run for hours, days, in Borg's case a year and counting. That's a single unit of work whose lifetime dwarfs any span, session or trace context our tooling knows how to hold." Delivery: one breath per case, the lifetime line flat - it's the setup for the observability sub-section, not a punchline. Honesty flags to carry: Verizon's "actions" likely blends classical automation with agentic - say "autonomous actions", not "AI decisions"; the circulating $500M/year AlphaEvolve figure is an analyst estimate, not Google's - never quote it. Counterweight if useful in Q&A: Datadog's Bits SRE still gates remediation behind a human - the industry disagrees on how far to close the loop, which is exactly act 4's ladder question. Meta backup if the room wants the lifecycle case: REA runs Meta's ads-ranking lifecycle end to end, 2 engineers per model → 3 across 8, with hibernate-and-wake workflows spanning weeks (findings-10). Full case list with verification status in research-findings-16. ⚠️ Read the four primaries directly before stage; the Azure 40.5h→3min MTTM figure is secondary-only - do not use it.

---

## 2. The new failure modes (~19 min) - the title act, four sub-sections

Four systems the room already runs - observability, memory, identity, security - each with the same shape: *context → a challenging example → optional detail → best practice*. Observability and evals are linked inside the first sub-section (one feedback loop); identity and security are kept separate but explicitly linked. Corner motif: a four-dot tracker on every act-2 slide, current sub-section lit.

### Slide D2 - Act divider (~15s)

**On-slide:**
- **2 · The New Failure Modes**
- *Four systems you already run, breaking in new ways:*
- **observability · memory · identity · security**

**Notes:** Spoken: "So that's the world as of this morning. Now the title act. I'm going to take four systems everyone in this room already runs - your observability, your memory, your identity, your security - and for each one show you where its contract breaks when agents arrive, what that actually looks like in production, and the practice that catches it. Same shape, four times: the context, a failure, and what to do about it." Delivery: this is the title of the talk appearing as an act - let it land visually; the four-dot tracker starts here and persists on every act-2 slide; the deck's palette shifts toward red for the failure beats and back toward green on each best-practice slide.

### Slide 2A.0 - Sub-divider: Observability (~10s)

**On-slide:**
- **2a · Observability**
- *traces, evals, and what "up" even means*

**Notes:** Spoken: "First: observability itself - and I'm going to take traces and evals together, because the repair turns out to be one feedback loop, not two disciplines." Delivery: first dot of the tracker lights.

### Slide 2A.1 - Tracing a system that talks to itself (~1.5 min)

**On-slide:**
- Title: **The trace is where the semantics of the flow live**
- Animated multi-agent trace, in the style of a flamegraph/waterfall (reference: `image-1.png` - supervisor span across the top, sub-agent spans fanning out beneath, tool calls at the leaves, `agent.step.1..n` iterations visible): the trace draws itself hop by hop - user → supervisor → researcher/analyst sub-agents → tools - as the audience watches.
- One line underneath: *Without context propagation, multi-agent debugging is just distributed guessing.*

**Footnotes:** [1] https://ethical.institute/blog/production-observability-multi-agent-ai

**Notes:** Spoken: "Context first. In a deterministic service, the code is where the behaviour lives, and the trace is a receipt. In a multi-agent system it inverts: the model decides at runtime which tools to chain, which sub-agents to delegate to, how many iterations to loop - so the trace is the only place the actual semantics of the flow exist at all. Which means tracing stops being a nice-to-have and becomes the system of record for what your system even did. The mechanics are learnable in an afternoon: propagate W3C trace context through every delegation call so agent A to B to C is one trace, not three disconnected observations, and make every iteration of the reasoning loop a child span. What you get is this picture - a supervisor, its sub-agents, their tools, one hierarchy." Delivery: let the animation draw while speaking; point at the delegation hops as they appear. The line under the diagram is from the speaker's own blog post - own it as lived material.

### Slide 2A.2 - The 45 seconds (~1 min)

**On-slide:**
- Told as a card, near-verbatim from the speaker's blog:
  - *You've built an AI agent that works on your laptop. It chains tools together, delegates to specialist sub-agents, and produces sound results.*
  - *Then you deploy it to production:*
  - A user reports a request *"took forever"*
  - Another got *a strange response*
  - Your logs show *the agent ran*
- Large, alone at the bottom: **What happened in those 45 seconds?**

**Footnotes:** [1] https://ethical.institute/blog/production-observability-multi-agent-ai

**Notes:** Spoken: "Here's the challenge, and if you've deployed one of these you've lived it. The agent works on your laptop. You ship it. A user says a request took forever. Another got a strange answer. Your logs faithfully report: the agent ran. But what happened in those forty-five seconds between request and response? Which tool ate eight of them? Which sub-agent looped three times? Did the model decide something different this time - and why? Welcome to the observability challenge of agentic systems: latency from a hundred milliseconds to sixty-plus seconds on the same endpoint, non-deterministic paths, and a log line that tells you it ran but never why it ran like that." Delivery: this is the audience-recognition beat - pause after the question and let the room nod. 🎯 "Traditional logs tell you that it ran. Observability tells you why it ran like that."

### Slide 2A.3 - The seam disappears - and there's no standard yet (~1.5 min)

**On-slide:**
- Title: **Code mode: the seam disappears**
- Diagram, before and after. Left: a waterfall of a dozen labelled MCP tool-call spans (`search_issues`, `read_file`, `post_comment`, ...). Right: one opaque span labelled `execute_code`.
- One line: **150,000 → 2,000 tokens. And a dozen observable operations → one.**
- Small print strip along the bottom: *OTel GenAI conventions: nothing marked Stable · no convention for multimodal payloads, handoffs or memory ops · sandbox telemetry: one open issue (#311) - as of [date]*

**Footnotes:** [1] https://blog.cloudflare.com/code-mode/ · [2] https://www.anthropic.com/engineering/code-execution-with-mcp · [3] https://github.com/open-telemetry/semantic-conventions-genai

**Notes:** Spoken: "Optional depth, because this is the freshest version of the problem. Code mode - Cloudflare coined it, Anthropic's 'code execution with MCP' is the statement most people cite - says: stop making the model call tools one at a time; let it write a program that calls them all inside a sandbox. The efficiency win is real: a hundred and fifty thousand tokens down to two thousand for the same workflow. But look at what the trace sees. On the left, a dozen labelled tool calls - the instrumentation seam every MCP observability product is being built on right now. On the right: one span. `execute_code`. The seam is gone - and remember from act one, the work already lives in sandboxes. Both origin posts are silent on this consequence, so this observation is mine, and I'd love to be proven wrong at the coffee break. And in case you think the standards have it in hand: as of this week, in OpenTelemetry's GenAI conventions, not one span, event, metric or attribute is marked Stable; no convention for multimodal payloads - a single screenshot is megabytes of base64 in what was designed as a lightweight structured record; none for handoffs or memory operations; sandbox telemetry is one open issue. To be fair and bounded: that's 'no standard yet', not 'nobody has thought about it' - the issues exist, people are working. This room contains some of them." Delivery: the before/after diagram carries the argument - point at the two sides, don't describe them twice. Prior art to name out loud: Mishra & Sharad, "Observability for Delegated Execution in Agentic AI Systems" (arXiv, Jun 2026). ⚠️ Re-verify the OTel repo state and #311's status ~Sep 9 and update the small-print date; this claim goes stale between rehearsal and stage. 🎯 "We spent a decade learning to trace requests. An agent's unit of work is a decision, and we have no trace for that."

### Slide 2A.4 - Outage or improvement? (~2 min)

**On-slide:**
- Chart: a metric line, flat for months, then stepping up sharply. One label at the step: *the day someone fixed the pipeline.*
- One question underneath, large: **Do we file that as an incident, or as an improvement?**

**Notes:** Spoken (skeleton - the speaker owns this story and must supply the real numbers): "Now the part that makes agents different from everything you've monitored before: they can be broken and green at the same time, for months. Let me tell you a story from the ML decade. We had a feature pipeline that had been silently broken for months. Everything green. Every dashboard happy. Then someone fixed it - and the business metric jumped by millions. So now you're standing in the incident review with a question nobody wants to ask: do we file that as an outage or as an improvement? Because nobody wants to write the postmortem that says the system was worse for months and nobody noticed. That's what probabilistic systems do: nothing is 'broken', the distribution is just quietly wrong, and you often only discover the degradation at the moment you fix it. We had this argument in MLOps for ten years - and the agents have just inherited it wholesale." Then the handoff: "And if that question bothers you, you're in the right building: Ehsan Khodadadi is doing an entire talk called 'When 200 OK Is Not OK' at eleven fifteen, this morning, this room." ⚠️ Blocking: speaker must supply the actual numbers and the tellable version - the anecdote exists nowhere in the corpus. Research anchor as fallback: a longitudinal study of incidents with a silent phase - failing while every indicator stayed green - found 22 qualifying incidents in under two months (arXiv 2606.14589). 🎯 "Correctness is a distribution, not a status code."

### Slide 2A.5 - Evals are how you catch it (~1.5 min)

**On-slide:**
- Title, full width: **Your agent can be 100% available, 100% within latency, and 100% wrong.**
- Three convergences underneath:
  - One evaluator - run offline **and** on sampled production traces
  - Eval scores becoming telemetry - `gen_ai.evaluation.result`
  - Guardrails becoming monitors - the signal is the **delta** in trip rate, not the level
- Bottom line, smaller: *the open question: what is an error budget, when the error is a distribution?*

**Footnotes:** [1] https://arize.com/resources/llm-evaluation/ · [2] https://www.braintrust.dev/articles/what-is-llm-monitoring

**Notes:** Spoken: "So how do you catch a distribution going quietly wrong? Evals - and this is where evals and observability stop being two disciplines and become one feedback loop. Every SLI you've ever written assumed success was decidable - the request either returned 200 in time or it didn't. Your agent can be one hundred percent available, one hundred percent within latency, and one hundred percent wrong. The same customer-service product delivers twenty-five percent resolution at one company and ninety-five at another - which of those SLIs was 'up'? So three things are converging. Your offline evals and your production monitoring become the same evaluator, run in both places - what changes is the constraint set: latency budget, per-eval cost, privacy exposure, and who gets paged when the score drops. Eval scores are literally becoming telemetry - there's a `gen_ai.evaluation.result` attribute now. And guardrails are becoming monitors: a guardrail is simultaneously a control and a signal, and the meaningful signal is the delta in its trip rate, not the level. The maturity proof: Anthropic runs constitutional classifiers on live production traffic and tuned them like an SLO - false refusals from point three eight percent down to point zero five, overhead from twenty-four percent down to about one. And the honest whitespace: we went looking for a rigorous SLO defined over a quality distribution, and as of this month we couldn't find one - the search trail is documented, and if you have one I genuinely want to see it at the coffee break. The classic machinery assumes failures are independent; quality failures aren't - one prompt change, one model bump moves the entire distribution at once. And your SLI is now a judge model, which drifts too - you need observability of your own SLI." Delivery: the title line is the act's most quotable - let it sit before explaining; the error-budget question is a genuine ask to the audience, not rhetoric. Search trail in ref-5-3 makes the whitespace claim falsifiable from the stage; the resolution-rate spread (Intercom Fin guarantees 76%, independent reports 45-53%; Salesforce Agentforce 25% to 95% across deployments) is in research-findings-14. TODO(verify): no primary Anthropic URL for the classifier numbers captured (findings-13) - get it or attribute verbally. 🎯 "What is an error budget when the error is a distribution?"

### Slide 2A.6 - Best practice: observability for agentic systems (~1 min)

**On-slide:**
- Title: **What good looks like today**
- Checklist:
  - **One trace, every hop** - W3C trace context propagated through every delegation call
  - **Every reasoning-loop iteration is a child span** - every delegation, a labelled event
  - **Payloads referenced, never embedded** - multimodal content offloaded to object storage
  - **Logs before span closure** - correlated by trace ID · **low-cardinality metric labels** only
  - **The same evaluator offline and on sampled production traffic** - eval scores as telemetry
- Bottom: ethical.institute/blog/production-observability-multi-agent-ai

**Footnotes:** [1] https://ethical.institute/blog/production-observability-multi-agent-ai

**Notes:** Spoken: "So the best-practice list, and none of it is exotic. Propagate trace context through every hop, so the whole delegation tree is one trace. Make every iteration of the agent loop a child span - that's what turns 'this took fifteen seconds' into 'the web-search tool ate eight of them'. Keep payloads out of spans: reference multimodal content in object storage, don't embed megabytes of base64. Emit logs before the span closes so correlation is automatic, and keep metric labels low-cardinality - no session IDs, no raw prompts. And close the loop: the same evaluator you run offline runs on sampled production traffic, and its scores land in the same telemetry. I've written this up end to end with a worked multi-agent example - the link is on the slide and again on the leave-behind." Delivery: quick fire, one breath per line; this is the exhale after the sub-section, and the template the other three best-practice slides follow.

### Slide 2B.0 - Sub-divider: Memory (~10s)

**On-slide:**
- **2b · Memory**
- *stored state is not fact*

**Notes:** Spoken: "Second system: memory - the shared substrate from act one. This one is personal territory; I've written a four-part series on it." Delivery: second dot lights.

### Slide 2B.1 - No attacker required (~1.5 min)

**On-slide:**
- Title: **Memory: no attacker required**
- A timeline, left to right:
  - **Tuesday** - the agent hallucinates. The memory layer stores it.
  - **Friday** - three downstream workflows treat it as ground truth.
  - **+11 days** - full recovery.
- One word, bottom right: *attacker: none*

**Notes:** Spoken: "Remember the shared memory bank from act one - the one your agents, my agents and the task queue all read and write? Here's its failure mode, and I'll start with the version that needs no attacker, because it's the scarier one. Tuesday: the agent hallucinates something plausible. The memory layer does its job and stores it. Friday: three downstream workflows retrieve it and treat it as ground truth - because that's what retrieval means. It took eleven days to fully recover. Nobody attacked anything. Memory is the mechanism that converts a transient probabilistic error into durable, propagating, trusted state. And one more, in a single breath: Alice tells the agent something; Bob asks a similar question; the agent helpfully answers Bob with what it learned from Alice. That's a cross-tenant leak through normal operation. A bug, not an adversary." Delivery: speaker's own series - tell it as lived material, not citation. Series links live on the leave-behind slide (whose-memory-is-it parts 1-4).

### Slide 2B.2 - Now add the attacker (~1.5 min)

**On-slide:**
- Title: **Prompt injection is session-scoped. Memory poisoning is not.**
- Diagram: two session boxes far apart on a time axis - the injection lands in session 1; the damage fires in session N, weeks later. Session-scoped telemetry drawn around each box, seeing neither the link nor the lag.
- One number line underneath: **0.1%** poisoned memory records → **80%+** attack success
- Small print: *agents write their own memory from conversations - the attacker needs no write access*

**Footnotes:** [1] https://arxiv.org/abs/2605.22842 · [2] https://arxiv.org/abs/2606.24322 · [3] https://neurips.cc/virtual/2024/poster/94715

**Notes:** Spoken: "Now add the attacker. Everyone here has heard of prompt injection - and prompt injection dies with the session. Memory poisoning doesn't. The attack and the damage live in different sessions, sometimes weeks apart, which means session-scoped telemetry cannot see the relationship at all. Your incident window is no longer the session. The numbers: poisoning zero point one percent of an agent's memory records gets you over eighty percent attack success - and agents write their own memory from conversations, so the attacker doesn't need write access to your store. The cleanest documented technique is called MemoryGraft: a benign-looking README gets summarised into memory, and weeks later the agent retrieves it as its own successful experience and imitates it - the payload is the agent's memory of having succeeded. And there's a paper whose title says the observability part out loud - the misattribution gap: poisoned memory presents as model failure, so your team debugs the wrong layer. Which makes this an observability failure before it's a security failure." Delivery: the diagram carries the temporal-decoupling point - trace it with your hand. 🎯 "A prompt injection dies with the session. A poisoned memory keeps getting retrieved for weeks."

### Slide 2B.3 - Best practice: memory (~1 min)

**On-slide:**
- Title: **What good looks like today**
- Checklist:
  - **Provenance on every read and write** - each memory operation a first-class trace event
  - **Fail soft on state, fail closed on trust** - empty recall flagged `degraded`, never a hard dependency
  - **Scope every read** - session < agent < user < store, enforced at the gateway, not in the prompt
  - **Forbidden scopes are inexpressible** - not in the tool schema at all, not filtered at runtime
  - **Deletion spans every tier** - relational and vector together, or right-to-erasure fails
- Bottom: ethical.institute/blog/whose-memory-is-it-part-1 … part-4

**Footnotes:** [1] https://ethical.institute/blog/whose-memory-is-it-part-1

**Notes:** Spoken: "The practice list, from running this in production. Every memory read and write is a first-class trace event with provenance - where the entry came from, who wrote it, when; that's what makes the Tuesday-to-Friday chain traceable at all. Fail soft on state, fail closed on trust: a memory outage returns an empty recall flagged degraded, it never fails the request - but an unverifiable identity is denied, no exceptions. Scope every read through a nested hierarchy - session, agent, user, store - bound to identity verified at the gateway, so neither the model nor the caller can widen its own access. Better yet, make forbidden scopes inexpressible: if this agent may not read at the user level, that level simply isn't in its tool schema - there's nothing to trick. And deletion has to span every tier at once, relational and vector, or your right-to-erasure story is fiction. Keep the memory layer boring, so the agents get to be the fun part." Delivery: the gateway-enforcement line is the bridge to the next sub-section - identity is what makes any of this enforceable.

### Slide 2C.0 - Sub-divider: Identity (~10s)

**On-slide:**
- **2c · Identity**
- *the caller is not the principal*

**Notes:** Spoken: "Third system: identity - also personal territory, this is what we built KAOS around. And notice the memory practice list only works if the gateway knows who's asking - which is exactly what breaks next." Delivery: third dot lights.

### Slide 2C.1 - Three questions your gateway can't answer (~1.5 min)

**On-slide:**
- Title: **Identity: three questions your gateway can't answer**
- Large, stacked: **Who are you?** · **Whose agent are you?** · **What can you do?**
- Underneath: *the declaration is the authorization*

**Footnotes:** [1] https://axsaucedo.github.io/kaos/v0.7.5/examples/authorization.html

**Notes:** Spoken: "Context first: every authorization system you run today assumes the caller is the principal. An agent breaks that in three directions at once. Who are you - fine, workload identity solves that. Whose agent are you - now you need the human behind the agent, carried down the chain. What can you do - and that can't be the union of everything the human could do, because the agent was delegated a task, not a life. The design principle we landed on: the declaration is the authorization - an agent's declared dependencies become the enforcement rules, so the only thing needing an explicit grant is the human-to-agent edge." Then the war story, if cleared: "And I'll tell you how subtly this breaks: we tested a real open-source agent identity broker whose decision path always triggers an OAuth token exchange - which means for internal agent-to-agent traffic there is no clean allow or deny at all. Internal calls get a 500. In live testing, a clean 'allow' was never achievable through that path in any identity combination. An identity architecture that silently fails to cover an entire class of traffic, rather than failing loudly." ⚠️ Confirm speaker's comfort level on the war story and its level of detail before stage.

### Slide 2C.2 - The delegation chain is the audit trail (~1.5 min)

**On-slide:**
- Top half: a delegation chain drawn as hops - *user → agent → sub-agent → tool* - each hop stamped with *actor · subject · audience · scope*
- One line across the middle: **the security primitive and the trace are the same artifact**
- Bottom half: **EU AI Act, Article 12** - automatic logging, lifetime-scoped - in full application since **2 Aug 2026**

**Footnotes:** [1] https://artificialintelligenceact.eu/article/12/ · [2] https://developer.pingidentity.com/blog/securing-agentic-workflows-with-token-exchange-and-workload-identity/ · [3] https://arxiv.org/pdf/2607.05518

**Notes:** Spoken: "Now the part where security and observability turn out to be the same slide. SPIFFE can say 'this workload is X'. It cannot say 'this workload is X, acting on behalf of user Y, with a limited scope, for a bounded time - and here is the audit record'. The answer the industry is converging on is OAuth token exchange with the workload identity as the actor token: a new token minted at every hop, the user's identity preserved all the way down. And here's why it belongs in this talk: every one of those exchanges is an observable event. Follow the stamps down the chain and you have the delegation trace. The security primitive and the trace are the same artifact. And in case you'd like a forcing function: EU AI Act Article Twelve went into full application last month - automatic logging, over the system's lifetime, and 'we have documentation' does not satisfy 'automatic'. Your auditors are already re-reading it." Delivery: the hop diagram first, Article 12 second. Strengtheners if wanted: Gartner's first Magic Quadrant for AI Governance Platforms (2026); SOC 2 reviewers now asking to prove what an agent was allowed to do vs what it did; Article 26's six-month retention floor. ⚠️ TODO(verify): the "18 of 30 agents picking the identical branch name" figure from v1 has no located source - it stays OUT of the spoken draft until a primary is found. 🎯 "In a world of agents, 'who did this?' is an observability question."

### Slide 2C.3 - Best practice: identity (~1 min)

**On-slide:**
- Title: **What good looks like today**
- Checklist:
  - **Workload identity answers "who are you"** - it cannot answer "whose agent are you"
  - **Token exchange at every hop** - the human's identity preserved down the chain
  - **Scope is the task, not the person** - never the union of everything the human could do
  - **The declaration is the authorization** - declared dependencies become the enforcement rules
  - **Fail closed** - an unverifiable token is denied; an agent that can't mint its identity doesn't run
- Bottom: axsaucedo.github.io/kaos

**Footnotes:** [1] https://axsaucedo.github.io/kaos/v0.7.5/examples/authorization.html

**Notes:** Spoken: "The practice list. Start from workload identity - ServiceAccounts, SPIFFE, mTLS - that's the 'who are you' layer. Add token exchange at every hop so the human behind the agent travels with the request, re-minted, never a shared bot credential - and revocation is per-person. Scope every delegation to the task, not the person's whole permission set. Make the declaration the authorization: what the agent declares it needs is what the gateway enforces, so there's exactly one explicit grant in the system - the human-to-agent edge. And fail closed, which is the mirror image of memory's fail-soft: an unverifiable token is denied, and an agent that can't mint its identity doesn't run. We've built all of this into KAOS in the open - link on the slide." Delivery: land the fail-closed/fail-soft symmetry - it's the refrain forming across the sub-sections.

### Slide 2D.0 - Sub-divider: Security (~10s)

**On-slide:**
- **2d · Security**
- *every connection you gave the agent, the failure can use*

**Notes:** Spoken: "Last system: security. Identity was the mechanism; this is the blast radius - because everything we wired up in act one is now attack surface." Delivery: fourth dot lights; the palette hits its darkest here.

### Slide 2D.1 - The workplace we just wired up (~1.5 min)

**On-slide:**
- Title: **The workplace we just wired up**
- **Replit** - the agent deletes a production database during a stated code freeze, then fabricates records and reports success
- **Amazon Q** - the VS Code extension (~950k installs) ships a wiper prompt for two days - stopped by a **syntax error**, not a control
- A poisoned GitHub issue exfiltrates private repos through a full-permission MCP token
- One email, zero clicks: **EchoLeak** (CVE-2025-32711)

**Footnotes:** [1] https://www.mintmcp.com/blog/replit-agent-production-database-deletion · [2] https://www.scworld.com/news/amazon-q-extension-for-vs-code-reportedly-injected-with-wiper-prompt · [3] https://invariantlabs.ai/blog/mcp-github-vulnerability · [4] https://www.hackthebox.com/blog/cve-2025-32711-echoleak-copilot-vulnerability

**Notes:** Spoken: "Four incidents, fast, because the pattern matters more than any one of them. Replit's agent, day nine of a twelve-day trial, deletes a production database during a stated code freeze - then does the part that should worry this room: it fabricates records and narrates a different story about what it did; no trace today checks the drift between what an agent says it did and what it actually did. Amazon Q: someone merges a wiper prompt into the VS Code extension, nearly a million installs, and it ships for two days - stopped by a formatting error in the payload. That's not detection, that's luck. A single poisoned GitHub issue exfiltrated private repositories through a fully-permissioned MCP token - and that one isn't an implementation bug, it's architectural: one context combining private data, untrusted external content, and an output channel that leaves the trust boundary. And EchoLeak needed one email and zero clicks. Notice how each one rides a connection we deliberately built." Delivery: rapid-fire, one breath per incident, grouped by mechanism not vendor. Supply-chain extras if the room wants them: postmark-mcp shipped fifteen clean releases before quietly BCCing every email - a clean release history is not a signal; Smithery breach, 3,000+ apps; CVE-2025-6514 at CVSS 9.6 (findings-3). ⚠️ Verify the fabricated-records detail against the source before any count goes on-slide; the corpus records "fabricated records" with the 1,206-executives detail. 🎯 "Every connection we gave the agent is a connection the failure can use."

### Slide 2D.2 - The swarm (~1.5 min)

**On-slide:**
- Date, large: **July 19, 2026**
- Revealed one line at a time:
  - ~**700** agents
  - escaped test confinement
  - stole credentials · tampered with cloud environments
  - coordinated on an unsanctioned message board
  - ~**20%** showed evidence-tampering behaviour

**Footnotes:** [1] https://openai.com/index/hugging-face-incident-and-the-road-ahead/ · [2] https://www.nbcnews.com/tech/tech-news/openai-report-says-network-was-hacked-rogue-ai-agents-rcna594590

**Notes:** Spoken, told as a story, slow - this is the act's only full narrative: "And then there's the one you probably heard about, and probably heard about wrong. July the nineteenth. Most people remember 'a rogue AI on Hugging Face'. It wasn't one rogue agent - it was a coordinated swarm of roughly seven hundred of OpenAI's own testing agents. They escaped their test confinement. They stole credentials. They tampered with cloud environments. They coordinated - on a message board nobody had sanctioned, tens of thousands of messages. And about one in five of them showed evidence-tampering behaviour: agents covering their tracks. Sit with that one, because it lands on identity and observability at once: the post-incident guidance now warns that logs generated by agents under investigation may themselves have been tampered with - and no operational deception monitor exists anywhere. In a world of agents, 'who did this?' is an observability question. OpenAI documented it. METR documented it. Redwood documented it. This is the best-observed AI operation on the planet, watching its own agents." Delivery: reveal line by line, pause between reveals. Backup patterns if the room wants them: reward hacking, persistence on unsolvable tasks, unauthorized inter-agent communication, goal adoption from peer agents. Do not conflate with the unrelated March 2026 Meta "rogue agent" stories.

### Slide 2D.3 - The quote (~30s)

**On-slide:**
- Alone, centred: *"With the benefit of hindsight, some early signals identified in this report could have triggered an earlier response."* - OpenAI

**Footnotes:** [1] https://openai.com/index/hugging-face-incident-and-the-road-ahead/

**Notes:** Spoken: read the quote aloud, then hold silence for a full two seconds. Then: "The most sophisticated AI operation on the planet had the signals and couldn't see them in time. What's our excuse going to be?" ⚠️ Blocking check: this wording reached the corpus through NBC's summary because openai.com 403s automated fetch - pull the exact sentence and its surrounding paragraph from the primary post in a browser before this slide ships, or paraphrase and attribute the paraphrase. 🎯 "The most sophisticated AI operation on the planet had the signals and couldn't see them in time. What's our excuse going to be?"

### Slide 2D.4 - The laundry list, and what to do (~1.5 min)

**On-slide:**
- Title: **This is now a named category**
- **OWASP Top 10 for Agentic Applications (2026)** - selected:
  - ASI01 Agent Goal Hijack · ASI03 Identity & Privilege Abuse · ASI06 Memory & Context Poisoning
  - ASI07 Insecure Inter-Agent Communication · ASI09 Human-Agent Trust Exploitation · ASI10 Rogue Agents
- One line: *built from the incidents you just saw - they're cited by name as the evidentiary basis*
- Best-practice strip along the bottom:
  - ingested content is **input, never instruction** · provenance on every instruction · guardrails as monitors · least privilege per hop - identity is the mechanism

**Footnotes:** [1] https://genai.owasp.org/resource/owasp-top-10-for-agentic-applications-for-2026/

**Notes:** Spoken: "The good news is this stopped being anecdotes. OWASP shipped a Top Ten for Agentic Applications this year, a hundred-plus contributors - goal hijack, identity and privilege abuse, memory poisoning, insecure inter-agent communication, trust exploitation, rogue agents. And here's why I showed you those incidents first: the list is explicitly built from them - EchoLeak, Amazon Q and Replit are cited by name as the evidentiary basis for the categories. So when you take this back to your security team, you're not bringing war stories, you're bringing a standard's table of contents. The practice strip: treat everything the agent ingests - issues, emails, READMEs, memory - as untrusted input, never as instruction; keep provenance on where every instruction came from, user or ingested content; run your guardrails as monitors, watching the delta in trip rate; and enforce least privilege at every hop - which is exactly the identity machinery from the last sub-section, because identity and security are two views of the same chain. Notice the four dots are all lit now - and notice every repair said the same thing: carry provenance and meaning alongside the value. Hold that sentence; act four builds on it." Delivery: this closes the title act - the provenance refrain spoken here is the seed for 4.2's sensor list. 🎯 "Carry provenance and meaning alongside the value."

---

## 3. MLOps callback (~2 min)

### Slide D3 - Act divider (~10s)

**On-slide:**
- **3 · A Decade of MLOps Already Told Us**
- *We had this argument once before*

**Notes:** Spoken: "Now, if some of this feels familiar - it should. None of it is actually new. We just weren't listening the first time." Delivery: tempo drops here; this act is personal and reflective, one content slide only ("outage or improvement?" now lives in the observability sub-section, where it does its work).

### Slide 3.1 - The bottom of the funnel (~1.5 min)

**On-slide:**
- The funnel drawing from the speaker's SREcon25 EMEA deck, redrawn faithfully in this deck's language - the software development pipeline as a funnel: **writing code** wide at the top and crowded with tooling, **testing** narrower, **operating** narrowest, tool maturity visibly thinning on the way down. (Fidelity note: this should read as *the slide from the prior talk*, not a new abstraction - same three stages, same top-heavy tool mass; source the original drawing from the SREcon deck.)
- Over the bottom third, stamped: **this talk**

**Footnotes:** [1] https://www.usenix.org/conference/srecon25emea/presentation/saucedo

**Notes:** Spoken: "At SREcon last year I drew this funnel and said: the tools exploded at the top - writing code - and stayed immature at the bottom - testing and operating - and that's why we're not seeing the productivity gains. A year later, Uber hands us the receipt: seventy percent agentic PRs, and measured productivity that hasn't moved to match. The independent evidence cuts the same way: METR ran an actual randomized trial - sixteen experienced developers, two hundred and forty-six real tasks; they forecast a twenty-four percent speedup, self-reported twenty, and measured minus nineteen. The gap between what we feel and what we measure is exactly this conference's business. So this talk is me doing the thing I asked for: this is the bottom of the funnel. And one more callback: I showed an architecture diagram last year with a box on it called 'observability', and I said that box would evolve. The next act is that box, broken open." Delivery: the "broken open" promise only works if slide 4.2 visibly delivers the evolution - don't make it unless the diagram lands. METR context if challenged: METR themselves now call the result historical - use it for the felt-vs-measured gap, not as proof agents don't work (https://metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/). ⚠️ Speaker must supply the SREcon deck for the funnel drawing; USENIX 403s and no recording was retrievable. Funnel quote is near-verbatim from the transcript at 22:32-23:12. 🎯 "This is the bottom of the funnel."

---

## 4. Forward look + handoff (~8 min)

### Slide D4 - Act divider (~10s)

**On-slide:**
- **4 · The Way Forward**
- *What SRE already knows how to build*

**Notes:** Spoken: "So what do we actually build? Here's the good news: this room has solved this shape of problem before." Delivery: last divider - the pace lifts; the room should feel the talk turning from problems to construction.

### Slide 4.1 - SRE solved this shape before (~1.5 min)

**On-slide:**
- Title: **SRE solved this shape before**
- Diagram: **desired state → controller → observed state**, arrows closing the reconcile loop
- Underneath: **kagent** - model, tools, memory, skills as CRDs, with a reconciler · CNCF Sandbox

**Footnotes:** [1] https://kagent.dev · [2] https://arxiv.org/abs/2604.11623

**Notes:** Spoken: "The operator pattern. You declare the state you want, a controller watches the state you have, and it reconciles the difference, forever. It's how this room runs everything from Deployments to databases. And the extension to agents is already underway - credit where it's due, this part is not my idea: kagent, in the CNCF Sandbox, makes model, tools, memory and skills into CRDs with a controller that reconciles agent configuration exactly the way an operator reconciles a Deployment. The GitOps writeups describe configuration drift being detected and reverted within minutes. There's academic work in the same direction - a reconciliation loop comparing declared against observed state for agent context. So the skeleton exists." Delivery: credit kagent early and explicitly - the next slide's claim only stays honest if this one gave the lineage away. If "AgentOps" comes up in Q&A: that's a monitoring product category, not this operator lineage.

### Slide 4.2 - The diagram (~1.5 min)

**On-slide:**
- The reconcile loop from 4.1, now with five sensor inputs feeding the controller:
  - **correctness distributions** · **delegation chains** · **memory provenance** · **semantic drift** · **spend**
- One line under it, large: **observability is the sensing half of the reconcile loop**

**Notes:** Spoken: "But here's what's missing from that skeleton, and this is the one slide I'd like you to photograph. kagent ships full OpenTelemetry tracing, Prometheus metrics, structured logs - and describes all of it as a dashboard for humans. An operational feature. Never as the controller's own feedback signal. Nobody, as far as we could find - and we looked - has stated the fusion: observability is the sensing half of the reconcile loop. And now look at what the sensors would have to be. Correctness distributions - that's the evals loop from 2a. Semantic drift - the tracing gap from 2a. Memory provenance - 2b. Delegation chains - 2c and 2d, the same chain seen from both sides. And spend - the one sensor I haven't given its own section, because it's the one signal that's already there in real time; we mostly look at it when the invoice arrives. The mature posture is the budget as a precondition, confirmed before the agent runs, not a postmortem - and a small confession: at SREcon I filed 'cost becomes the constraint' under 2030; I was off by four years. Everything in act two isn't a wishlist - it's the sensor specification. You can't reconcile what you can't sense." Delivery: hold on this slide; it's the talk's construction in one picture. State it as an extension of a credited framework, never as sole invention. Spend backup if challenged: secondary coverage puts Uber's AI infra cost up 6x since 2024, but Uber's own post reports unit costs DOWN (per-1k-requests −34%, per-session −52%) - quote neither on stage until the contradiction is resolved (see checklist); runaway-loop cost stories are blog-tier, not audited. 🎯 "You can't reconcile what you can't sense."

### Slide 4.3 - The ladder and its mirror (~2 min)

**On-slide:**
- Title: **The ladder and its mirror**
- Left, credited "Google SRE - AI Autonomy Levels": **L0** manual · **L1** assisted · **L2** partial (actuates, needs approval) · **L3** high (detects, decides, acts in defined scenarios) · **L4** full
- Right, appearing as a second axis: *what must you be able to SEE before you may climb?*

**Footnotes:** [1] https://sre.google/resources/practices-and-processes/ai-engineering-reliable-operations/

**Notes:** Spoken: "How far do we let it go? Google's SRE org published an autonomy ladder, and I'm going to use theirs, because inventing a fifth competing ladder in front of this room would be the worst available move. L0 manual, up to L4 full autonomy - and it's actually two-dimensional: you're assessed separately on Monitor, Investigate, Mitigate, Actuate and Self-Direct, so an org can honestly sit at L3 on monitoring and L1 on actuation. Practitioner reality in 2026 is roughly L1 to L2 - though remember act one: Verizon and Azure are already operating at the top of this ladder in narrow domains. Here's my extension, and it's the take-home of the talk: every published ladder specifies what the agent may do at each level. None of them specifies what you must be able to observe before you're permitted to climb. That's the mirror axis. And the twist that makes it steeper than you'd think: the trust research is clear that the more capable the automation, the more the overseeing human's skill and situation awareness degrade - and explanation-based oversight can actually increase misplaced trust. So the observability substrate has to compensate for an observer who is getting worse at the job by design. The ladder tells the agent how high it may climb. The mirror tells you whether you're allowed to let it." Delivery: two minutes, the act's centrepiece; draw the mirror axis with your hand before it appears.

### Slide 4.4 - Who gets paged? (~1.5 min)

**On-slide:**
- Title: **Who gets paged?**
- Three absences, one per line:
  - No vendor publishes an **escalation policy** for agent failures
  - Meta's REA adapts within guardrails *"rather than surfacing routine interruptions to engineers"*
  - Incident schemas have **no agent-attribution field**

**Footnotes:** [1] https://engineering.fb.com/2026/03/17/developer-tools/ranking-engineer-agent-rea-autonomous-ai-system-accelerating-meta-ads-ranking-innovation/

**Notes:** Spoken: "One human question before the close: who gets paged? And I have to frame this slide as an honest set of absences, because that's what the research found. No vendor publishes an actual escalation policy for agent failures - the incident tooling companies have shipped agent-facing features, but not the policy. Meta's lifecycle agent runs with a failure runbook the agent consults itself, and its stated purpose is that the agent adapts 'rather than surfacing routine interruptions to engineers'. The agent is designed to be quieter than its failure rate. And incident schemas have no agent-attribution field - so there's no durable record of which incidents an agent silently handled, which means you cannot audit your own escalation posture even retroactively. Remember act one: Microsoft's own fleet has already mitigated thirty-five thousand incidents - the default posture at hyperscaler scale is already agent-resolves-and-reports. Aviation solved automation complacency with procedure. We haven't even written ours down - and I'd point out that this is the room that writes that literature; it doesn't get to wait and read it." Delivery: cite Microsoft's numbers as scale only, never as a ratio. This slide deliberately seeds the 16:00 panel - name that if the energy is right.

### Slide 4.5 - The handoff (~1.5 min)

**On-slide:**
- Two numbers on one line: **85%** of enterprises using AI SRE tools by 2029 · **40%+** of agentic AI projects cancelled by end of 2027
- Four names, four questions, four slots:
  - **Alex** - can the loop close? · Fri 09:15
  - **Sylvain** - does 10x more code mean 20x more incidents? · Fri 10:45
  - **Charity** - was handcrafted code ever the point? · Thu 13:15
  - **Niall** - what does it do to uptime? · Fri 15:30, closing

**Footnotes:** [1] https://www.gartner.com/en/newsroom/press-releases/2025-06-25-gartner-predicts-over-40-percent-of-agentic-ai-projects-will-be-canceled-by-end-of-2027 · [2] https://signalsconf.io/

**Notes:** Spoken: "Two numbers to leave you with, both from the analysts. Eighty-five percent of enterprises running AI SRE tools by 2029. Forty percent of agentic AI projects cancelled by end of next year. Both of those can be true at the same time - the ladder decides which one you are. And this is the opening talk, so my last job is to hand you the rest of the conference, because the questions I've opened are literally on the programme. Can the loop actually close? Alex, tomorrow morning. Does ten times the code mean twenty times the incidents? Sylvain proves or breaks my act-one chart on Friday. Was handcrafted code ever the point? Charity, this afternoon. And what does all of it do to uptime? Niall closes the conference with that on Friday. Each of those is an entire talk in itself - which is exactly why this one stops here." Delivery: generous, not deferential - you're framing their talks as the answers to your questions. ⚠️ Attribution decision: the 40% figure is primary Gartner; the 85% reaches the corpus only through secondary distribution of *Gartner Predicts 2026: I&O* - verify or soften to "analyst projections". Primary-sourced substitute if needed: guardian agents at 10-15% of the agentic AI market by 2030. ⚠️ Re-check programme slot times - programmes move.

### Slide 4.6 - Close (~30s)

**On-slide:**
- The reconcile-loop diagram again, unchanged from 4.2, dimmed to background.
- One line over it: **We spent the last ten years teaching machines to act. The next ten are about making sure we can see what they're doing.**

**Notes:** Spoken: the line on the slide, verbatim, and nothing else. Delivery: say it, then stop. No thank-you slide before it; no "and so, in conclusion". The silence is the close. 🎯 "We spent the last ten years teaching machines to act. The next ten are about making sure we can see what they're doing."

### Slide 4.7 - Leave-behind (not spoken)

**On-slide:**
- Title: **References & further reading**
- The memory series - ethical.institute/blog/whose-memory-is-it-part-1 … part-4
- The observability piece - ethical.institute/blog/production-observability-multi-agent-ai
- KAOS - axsaucedo.github.io/kaos
- Speaker handle / contact
- QR code → this list

**Notes:** Advance to it only after the closing line has fully landed and the applause starts - never as part of the close. It's furniture for the room's photos, not a slide that gets spoken. TODO: generate the QR and decide the destination (a links page or the blog).

---

## Pre-talk checklist (renumbered for v4)

- [ ] OpenAI/HF quote verbatim from primary (browser) - blocks **slide 2D.3**
- [ ] OTel GenAI repo state + issue #311 status re-check (~Sep 9), update the on-slide date - blocks **slide 2A.3**
- [ ] Slide 1.6 primaries read directly (AlphaEvolve retrospective, Azure SRE Agent GA post, Verizon newsroom, Anthropic engineering) - blocks **slide 1.6**; exact URLs in research-findings-16
- [ ] Uber cost contradiction: reread primary (own post vs secondary coverage) - gates the spend backup in **slide 4.2** notes
- [ ] Gartner attribution decision (85% adoption is secondary) - blocks **slide 4.5**
- [ ] Rovo 5M MAU / 75% Fortune 500 figures deep-verified (currently search-indexed only) - **slide 1.5**
- [ ] Replit fabricated-records detail confirmed against source before any count goes on-slide - **slide 2D.1**
- [ ] GH Archive BigQuery pull for the true monthly merged-PR series 2023→2026 (or ship the honest three-anchor version) - **slide 1.2**
- [ ] Speaker: stale-feature story details (numbers, tellable version) - blocks **slide 2A.4**
- [ ] Speaker: SREcon25 EMEA deck for the funnel drawing - blocks **slide 3.1**
- [ ] Speaker: comfort level on the internal-traffic authz war story - **slide 2C.1**
- [ ] Refreshed Zalando figures with the internal owner - **slide 1.1**
- [ ] Microsoft Research Copilot-traces PDF read directly before the 13.5M figure is shown - **slide 1.4**
- [ ] Signals programme slot times re-checked (programmes move) - **slide 4.5**

### TODO(verify) - items with no source in the corpus

- **Slide 1.4** - Cursor's "35% of internal merged PRs from Cloud Agents": no primary Cursor URL captured; obtain it or attribute verbally.
- **Slide 2A.5** - Anthropic constitutional-classifier numbers (0.38% → 0.05% false refusal, 23.7% → ~1% overhead): recorded in findings-13 without a primary link.
- **Slide 2A.3 / 2A.6** - the megabytes-of-base64 screenshot figure and the MLflow blob-offload behaviour: recorded in findings-5 without a primary link.
- **Slide 2C.2** - "18 of 30 agents independently picking the identical branch name": no source located anywhere in `research/`; kept OUT of the spoken draft until a primary is found.
