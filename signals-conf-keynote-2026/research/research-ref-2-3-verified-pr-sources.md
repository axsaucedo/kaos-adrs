# Verified sources — actual global PR growth over time

Browser-verified 2026-09-06 (live in Chrome, screenshots captured under `assets/`). These are the real, citable sources for the "global increase of PRs by time" opening chart.

## 1. GitHub "An update on GitHub availability" (primary — the slide asset)

- URL: https://github.blog/news-insights/company-news/an-update-on-github-availability/
- Verified live: contains the **"Record Acceleration"** graphic — three monthly time-series panels spanning **2023 → 2026**: Pull requests merged (peaking **90M/mo**), Commits (**1.4B**), New repos per month (**20M**), all showing a sharp inflection from late 2025.
- Verbatim causal quote confirmed on-page: "The main driver is a rapid change in how software is being built. Since the second half of December 2025, agentic development workflows have accelerated sharply." Also confirmed: 10X capacity plan (Oct 2025) re-scoped to "a future that requires 30X today's scale" (Feb 2026).
- Capture: `assets/github-record-acceleration-2023-2026.png` — usable directly on a slide with attribution.

## 2. GitHub Octoverse 2025 (annual anchor numbers)

- URL: https://github.blog/news-insights/octoverse/octoverse-a-new-developer-joins-github-every-second-as-ai-leads-typescript-to-1/
- Verified live: "Developer activity reached record levels in 2025" table — **Pull requests merged monthly average: 35M (2024) → 43.2M (2025)**; issues closed 3.4M → 4.25M; code pushes 65M → 82.19M. Also on-page: 986M commits in 2025 (+25% YoY); momentum explicitly tied to the Copilot coding agent preview (Mar 2025) and Copilot code review (Apr 2025).
- Capture: `assets/octoverse-2025-productivity-table.png`.
- The bridge stat across the two sources: 43.2M/mo average in 2025 → ~90M/mo by April 2026 — merged PRs roughly **doubled in months**, per GitHub's own two publications.

## 3. Raw data for a custom 2011→2026 line (if we build our own chart)

- **GH Archive** (https://www.gharchive.org/) via the BigQuery public dataset (`githubarchive`) — every public `PullRequestEvent` since 2011; a short SQL query yields merged-PR counts per month globally. This is the canonical raw source most third-party analyses derive from.
- **GitHub Innovation Graph** (https://github.com/github/innovationgraph) — official quarterly CSVs (pushes, repositories, developers by economy; not PRs specifically).
- **OSS Insight** (https://ossinsight.io) — GH Archive-based live charts; note its Data Explorer was under maintenance when checked 2026-09-06.

## 4. GitHub Innovation Graph (official, interactive, downloadable — the long-arc chart)

- URL: https://innovationgraph.github.com/global-metrics/git-pushes (data repo: https://github.com/github/innovationgraph, quarterly CSVs)
- Verified live: "Count of Git Pushes Globally" interactive line chart, Q1 2020 → Q1 2026. Capture: `assets/innovation-graph-global-git-pushes-2020-2026.png`; raw data: `assets/innovationgraph-git-pushes-raw.csv`.
- **Hard numbers** (aggregated from GitHub's own CSV, EU rollup excluded to avoid double-counting):

| Quarter | Global git pushes | | Quarter | Global git pushes |
|---|---|---|---|---|
| 2020 Q1 | 80.8M | | 2024 Q1 | 153.0M |
| 2021 Q1 | 100.1M | | 2024 Q4 | 167.8M |
| 2022 Q1 | 117.0M | | 2025 Q1 | 177.7M |
| 2023 Q1 | 144.2M | | 2025 Q2 | 209.2M |
| | | | 2025 Q3 | 215.0M |
| | | | 2025 Q4 | 246.8M |
| | | | **2026 Q1** | **319.8M** |

- The stage claim this supports: five years of ~15–17% annual growth, then **+80% year-over-year in the last four quarters** (Q1 2025 → Q1 2026). The inflection lands exactly where GitHub's CTO dates the agentic acceleration ("second half of December 2025").

## 5. IncidentHub "GitHub Outages 2025–2026" (the mirror chart)

- URL: https://blog.incidenthub.cloud/github-reliability-outage-history-2025-2026 (Hrishikesh Barua, Apr 30 2026)
- Verified live: "GitHub: Total Outages by Month" line chart May 2025 → Apr 2026 (from ~19/mo down to 12, then climbing to a **37-incident peak in Feb 2026**). Capture: `assets/incidenthub-github-total-outages-by-month.png`.
- Hard numbers on-page: **257 incidents tracked, 48 major outages** in the 12 months; Feb 2026 worst month (37); Feb & Apr 2026 worst for major incidents (7 each); total major-outage downtime **112h 18m**; GitHub Actions the most affected service (57 outages, avg MTTR 6h 7m); Copilot 44 outages; Pull Requests 27 outages including the data-corruption incident; Ghostty's departure from GitHub (Apr 2026) as the marquee anecdote.
- Caveat (already flagged in findings-2): third-party tracker, methodology differs from GitHub's own availability reports — pair it with GitHub's first-party post rather than presenting alone.

## Recommendation for the slide

Use GitHub's own "Record Acceleration" panel (source 1) as the visual — the platform owner's chart carries more authority than a rebuilt one — with the Octoverse table numbers (source 2) as the spoken annual anchors. Build the custom GH Archive long-arc chart only if the talk wants the full 2011→2026 sweep to contrast the MLOps decade against the agentic inflection.
