# Reference — "Production Observability for Multi-Agent AI Systems"

Source: https://ethical.institute/blog/production-observability-multi-agent-ai/, drafted in this repo as `otel-blogpost/BLOGPOST_COMPLETE_2.md` (treat this as the closest-to-final draft among the multiple backup/draft files in that folder).

## Core problem statement

Traditional microservices observability doesn't transfer cleanly to agentic systems. Core framing line:

> "Traditional logs tell you that it ran. Observability tells you why it ran like that."

Agent systems replace deterministic request-response with iterative reasoning loops, highly variable latency (100ms to 60+ seconds), non-deterministic LLM decisions, and unpredictable cost.

## Three-pillars framework, mapped to agent-specific questions

- **Traces** → "What path did this request take?" — hierarchical operations across agent hops, every LLM inference, tool execution, and delegation decision.
- **Logs** → "What did the agent think at each step?" — reasoning transparency, correlated by trace ID.
- **Metrics** → "How is my system performing overall?" — request volume, latency percentiles, error rates, token consumption, aggregated over time.

## Multi-agent context propagation

> "Without context propagation, multi-agent debugging is just distributed guessing."

Solution: pass W3C Trace Context headers through HTTP delegation calls, so Agent A → Agent B → Agent C forms one unified trace instead of three disconnected observations.

## Instrumentation pattern (the agentic loop)

```
for step in range(max_steps):
    - Call LLM for tool/delegation requests
    - Execute tools or delegate to sub-agents
    - Continue iteration or return final answer
```

Each loop iteration becomes a child span — this is what lets you diagnose, e.g., "why did this request take 15 seconds" down to "the web_search tool consumed 8 seconds of it."

## The demo system (KAOS + SigNoz)

A hierarchical multi-agent research system:

- **Coordinator agent** — receives requests, delegates.
- **Researcher agent** — gathers information via MCP tools.
- **Analyst agent** — performs calculations.
- All telemetry flows to SigNoz for visualization.

### Diagram worth recreating (mermaid source, from the draft, lines ~23–47)

```mermaid
graph TB
    User[User Request] --> Gateway[Gateway API]
    Gateway --> Coordinator[Coordinator Agent]

    Coordinator --> Model[ModelAPI<br/>OpenAI/Nebius]
    Coordinator --> Researcher[Researcher Agent]
    Coordinator --> Analyst[Analyst Agent]

    Researcher --> Model
    Researcher --> SearchTool[Web Search Tool]

    Analyst --> Model
    Analyst --> CalcTool[Calculator Tool]

    subgraph Telemetry
        OTEL[OpenTelemetry<br/>Collector]
        SigNoz[SigNoz Backend]
    end

    Coordinator -.-> OTEL
    Researcher -.-> OTEL
    Analyst -.-> OTEL
    OTEL --> SigNoz
```

Key metrics tracked in the demo: request counts, latency distributions (P50/P95/P99), model call frequencies, tool execution times, delegation patterns.

## Failure story example (small, reproducible)

Testing exception handling by deliberately "asking the supervisor to delegate to a non-existing agent" — the resulting exception attaches to a specific span, letting root-cause analysis happen through correlated trace views and exception dashboards filtered by service/agent. This is a small, live, restageable failure demo (not just an anecdote) — could work as a short live demo or GIF in the keynote.

## Critical implementation details (useful as "mistakes teams make" bullets)

- **Log-trace correlation**: logs must be emitted *before* span closure to automatically capture the active trace context.
- **Metric cardinality**: avoid unbounded labels (session IDs, user IDs, raw prompts) — use only low-cardinality labels (agent name, status).
- **Context extraction/injection**: incoming requests extract trace context from headers; outgoing delegation calls inject it, so propagation survives pod boundaries.
