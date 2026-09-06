# Ref 2-1 — GitHub availability, capacity crisis, and incident record

Captured source material for [research-findings-2](research-findings-2-throughput-and-shadow.md). Retrieved 2026-09-06.

## Primary — GitHub, "An update on GitHub availability" (CTO Vlad Fedorov, April 2026)

<https://github.blog/news-insights/company-news/an-update-on-github-availability/>

Post was updated 2026-04-28 to revise the count of repos affected in the April 23 incident.

Key statements:

> "Since the second half of December 2025, agentic development workflows have accelerated sharply."

Growth attributed to "repository creation, pull request activity, API usage, automation, and large-repository workloads are all growing quickly."

Capacity timeline:

- **October 2025** — began executing a plan to increase GitHub's capacity by **10X**.
- **February 2026** — determined that "we needed to design for a future that requires **30X** today's scale."

Values read from the post's own graphs (approximate, chart-derived not text-stated): merged pull requests peaking around **90M**, commits around **1.4B**, new repositories around **20M** monthly.

Remediation program described:

- Reduce unnecessary workload; improve caching to minimize database strain.
- Isolate critical services (git, GitHub Actions) to limit incident blast radius.
- Move performance-critical code from Ruby monoliths to Go.
- Migrate from custom data centers to public cloud; pursue multi-cloud for resilience.

### The two April 2026 incidents

**April 23 — merge queue.** An incomplete feature flag meant new behavior activated in production. Squash merges involving multiple PRs produced incorrect merge commits containing inadvertent reversions. **658 repositories and 2,092 pull requests affected.** GitHub's stated reason monitoring missed it:

> "The new behavior activated in production, and the existing monitoring didn't catch it because the issue was about merge correctness rather than availability."

**April 27 — search.** Elasticsearch subsystem overloaded, under load from an apparent botnet attack, and stopped returning search results. No data loss; git operations and APIs unaffected.

CTO on the incidents: "We are sorry for the impact they had on you."

Secondary coverage of the same post: [The Pragmatic Engineer, "The Pulse: AI load breaks GitHub – why not other vendors?"](https://blog.pragmaticengineer.com/the-pulse-ai-load-breaks-github/).

## Third-party incident tracking

### IncidentHub — GitHub Outages 2025–2026

<https://blog.incidenthub.cloud/github-reliability-outage-history-2025-2026>

Window: **May 2025 – April 2026.**

- Total incidents tracked: **257**; major outages: **48**.
- Total downtime from major outages: **112h 18m**. Average MTTR: **6h 07m**.
- February 2026 worst month: 37 incidents, 7 major. April 2026: 7 major.
- Increasing frequency trend from December 2025 onward.

Per service:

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
| Packages | 10 | — |
| Pages | 9 | — |

Root cause categories: capacity **83**, deployment **71**, external dependencies **31**, configuration **30**, internal **24**, uncategorized **11**, infrastructure/network **7**.

Peer comparison, same 12 months: GitHub **257**, GitLab **132**, Bitbucket **27**.

### LeadDev — "What's gone wrong at GitHub?"

<https://leaddev.com/software-quality/whats-gone-wrong-at-github>

- **2024: 119 total incidents, 26 major**, average resolution ~**106 minutes**.
- May 2025 – April 2026: 257 incidents, 48 major; roughly one significant disruption per week.
- GitHub Actions: 57 outages in the 12-month period.
- Official status page reports **99.79% uptime**; an unofficial tracker over 90 days reported **84.88%**; industry standard cited as 99.9%.
- Notable departures from the platform: the **Zig** programming language (December 2025) and **Ghostty**, Mitchell Hashimoto's terminal emulator (52,000+ stars).

### GitProtect — DevOps Threats mid-year report 2025

<https://dev.to/gitprotect/devops-threats-unwrapped-mid-year-report-2025-1o7c>

- **H1 2024: 69 incidents → H1 2025: 109 incidents (+58% YoY).**

### Other trackers

- StatusGator GitHub outage history: <https://statusgator.com/services/github/outage-history>
- GitHub's own monthly availability reports, e.g. [October 2025](https://github.blog/news-insights/company-news/github-availability-report-october-2025/), [November 2025](https://github.blog/news-insights/company-news/github-availability-report-november-2025/) — the primary record, preferable to trackers where a specific incident matters.

## Methodology caveats

Third-party counts are derived by scraping the GitHub status page. Component granularity and what counts as a distinct "incident" change over time, so the 2024 → 2025/26 comparison mixes sources (LeadDev's 2024 figure vs IncidentHub's rolling window) and is directionally valid rather than precise. The MTTR deterioration (~106 min in 2024 → ~6h in the later window) is drawn from two different sources and should be presented as such if used.

Capacity being the largest root-cause bucket supports the load narrative, but "load" includes non-agentic sources — the April 27 incident involved an apparent botnet, not agents.
