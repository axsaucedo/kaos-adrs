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

## Recommendation for the slide

Use GitHub's own "Record Acceleration" panel (source 1) as the visual — the platform owner's chart carries more authority than a rebuilt one — with the Octoverse table numbers (source 2) as the spoken annual anchors. Build the custom GH Archive long-arc chart only if the talk wants the full 2011→2026 sweep to contrast the MLOps decade against the agentic inflection.
