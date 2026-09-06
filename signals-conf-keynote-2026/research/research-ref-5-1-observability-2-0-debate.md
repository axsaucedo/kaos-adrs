# Ref 5-1 — The observability 2.0 / wide-events debate corpus

Captured source material for [findings 5 §1](research-findings-5-component-deepdives.md). Chronological. Use for the "three pillars were never a design" act.

## Timeline

| Date | Event | Source |
| --- | --- | --- |
| 1999–2012 | Metrics lineage: RRDtool → Graphite → Prometheus. Question answered: "is the system healthy?" | Greptime history piece |
| 2003–2010 | Logs lineage: Splunk, Elasticsearch, inverted indexes. Question: "what happened?" | ditto |
| 2010–2012 | Traces lineage: Google's Dapper paper → Zipkin. Question: microservice call structure | ditto |
| **Feb 2017** | Peter Bourgon, *Metrics, tracing, and logging* — the Venn diagram that became "three pillars". A taxonomy of signal shapes, not an architecture | https://peter.bourgon.org/blog/2017/02/21/metrics-tracing-and-logging.html |
| **Aug 2018** | Bourgon, *Observability signals* — reverses the question: raw events de-multiplexed by shape into purpose-built backends. **Unified write path, not necessarily unified storage** | https://peter.bourgon.org/blog/2018/08/22/observability-signals.html |
| **Dec 2018** | Ben Sigelman (Dapper co-author, OpenTracing co-founder) critiques the pillars at KubeCon: metrics are cardinality-bound, logging costs run away, "all three signals are just bits" — shouldn't require separate invoices | KubeCon talk, via Greptime history |
| **May 2019** | OpenCensus + OpenTracing → OpenTelemetry. Unifies collection and protocol, **leaves downstream storage separate**. Underrated legacy: semantic conventions | — |
| **Late 2023** | Charity Majors proposes Observability 2.0: one source of truth = arbitrarily wide structured events; metrics and traces as *derived views*. Honeycomb had already bet on wide events with its own columnar store | https://www.honeycomb.io/blog/time-to-version-observability-signs-point-to-yes |
| **2024** | Majors' widely-quoted observation: recently-founded observability startups converged on unified storage — wide structured events, OTel-native, usually on a columnar database | — |
| **Mar 2025** | ClickHouse acquires HyperDX | — |
| **May 2025** | ClickStack ships: OTel Collector + ClickHouse + query experience, one OSS stack, all three signals explored together | https://clickhouse.com/blog/clickstack-a-high-performance-oss-observability-stack-on-clickhouse |
| **Oct 30 2025** | Majors, *The pillar is a lie* — **signal** is a technical term, **pillar** is a marketing construct. She is also on record disliking the "2.0" label she is credited with | https://charity.wtf/2025/10/30/the-pillar-is-a-lie/ |
| **Jan 2026** | ClickHouse acquires **Langfuse** as part of a $400M Series D — LLM observability becomes a feature of a database platform | — |
| **May 2026** | SigNoz announces agent-native observability: MCP server + Agent Skills for coding agents | — |
| **Late May 2026** | ClickStack MCP server + AI Notebooks, positioned as "observability built for agents", not dashboard-first | — |
| **Jul 8 2026** | Majors, *Have you heard? ClickHouse is winning the observability wars* | https://charity.wtf/p/have-you-heard-clickhouse-is-winning |
| **Late Jul 2026** | Grafana ships six AI capabilities incl. Assistant Investigations that "forms hypotheses on its own", investigating across signals in parallel | — |
| **Aug 11 2026** | Greptime, *Observability Is Converging. Humans Aren't the Only Ones Querying It Anymore* — the best single synthesis of history + agent-era reopening | https://www.greptime.com/blogs/2026-08-11-observability-three-pillars-history |

## Majors, Jul 2026 — argument detail

**Thesis:** ClickHouse is winning not because it is cheaper but because columnar storage changes what observability *can be*. Lower price is "a consequence of better architecture".

**Against the three pillars:**
- Forces customers to duplicate data across formats
- Makes you *pay for correlations* between datasets
- Fragments context and thereby destroys data value
- Characterised as "a swindle" that Datadog's business model relies upon

**For wide events / columnar:**
- Single source of truth; individual signals derived from one dataset
- Context makes data "exponentially, combinatorially powerful"
- Quotes Mat Duggan: "ClickHouse at 10 TB a day looks like ClickHouse at 1 TB a day with more shards"

**Thesis line:** *"One powerful, context rich data set is worth more than the sum of its pillars."*

**Concessions (important for an honest verdict):**
- Cost advantage is real but secondary
- Infrastructure observability (logs/metrics for third-party software) is commoditized and doesn't need this
- Datadog's engineering organisation is impressive
- **Datadog has run columnar storage (Husky engine) since 2022** — criticism targets architecture *decisions*, not database technology

**Her actual frustration:** columnar-native vendors market as "Datadog, but cheaper" instead of claiming the architectural difference. Only ClickHouse uses the term "Observability 2.0".

## The standing criticism

- Wide events preserve high cardinality and dimensionality in full, so **data volume per request exceeds any single pillar**
- **Metrics remain considerably cheaper** for large-scale aggregation workloads and are hard to displace
- Counterargument offered: unified storage removes fragmentation and the cardinality tax paid across separate systems
- Skeptical practitioner take: https://labaneilers.com/are-we-ready-for-observability-2.0

## Agent-era reopening (Greptime, Aug 2026)

Core argument: agent/LLM access to observability differs fundamentally from human querying and may reshape the databases themselves.

**Key empirical finding (ClickHouse):** observability investigation behaves differently from general BI — *"models perform noticeably better against structured investigative primitives than against raw SQL"*. Response: wrap observability-specific operations (log pattern analysis, trace outlier investigation, cross-signal correlation) as **semantic primitives** for agents.

**Three unresolved architectural questions:**
1. **Concurrency** — agents fan out hundreds of parallel, frequently-abandoned queries; humans drill down linearly. Does this reshape data layout and query planning?
2. **Semantic location** — should observability semantics live in the tool layer (MCP, notebooks, APIs) or sink into the database as first-class metadata?
3. **Discoverability** — how does an agent programmatically discover available data on connect, with no UI to browse?

**Closing framing:** unified storage solved human-era fragmentation; agent-era unification must address whether unified data is unified *in meaning* and efficiently consumable by machines.

## Other sources consulted

- https://www.honeycomb.io/blog/one-key-difference-observability1dot0-2dot0
- https://clickhouse.com/blog/scaling-observability-beyond-100pb-wide-events-replacing-otel
- https://clickhouse.com/blog/is-clickhouse-winning-the-observability-wars
- https://clickhouse.com/blog/clickhouse-vs-promethous-high-cardinality-part-2-cardinality-in-clickhouse
- https://newsletter.pragmaticengineer.com/p/observability-the-present-and-future (Majors interview)
- https://greptime.com/blogs/2025-04-25-greptimedb-observability2-new-database
