# Reference — "Whose Memory Is It?" 4-part series

Source: ethical.institute blog, parts 1–4 (fetched and summarized 2026-09-06). Part 4 fetched indirectly (direct browser fetch returned HTTP 403 in one tool but the content-extraction tool succeeded).

Series arc: taxonomy (part 1) → tier design & scoping (part 2) → Kubernetes deployment & failure scenarios (part 3) → implementation example / worked validation (part 4).

## Part 1 — Architecture and taxonomy

- Frames memory as a **production engineering problem**, not a research one. Central tension: "LLMs are stateless by design, and without added memory logic every session starts from zero."
- Memory is explicitly distinguished from the context window / session transcript: memory is "information an agent carries across turns and sessions to inform reasoning."
- **Full-context replay fails at scale**: UCLA research cited showing models lose 30–60% accuracy over ~115K-token histories versus oracle retrieval. Implication: smarter eviction beats exhaustive replay.
- Surveyed ~30 memory tools/vendors; conclusion: "adopting a memory engine means choosing which 60% of the system you do not have to build." Mem0 emerged as the strongest fit but still needs substantial integration work (tenant isolation, observability, infra).
- Naive implementations bundle episodic and semantic memory inefficiently; none enforce tenant isolation below the application level.
- Vector-first systems (Mem0) trade accuracy for speed: 66.9% vs. 72.9% (full-context baseline) accuracy, but 91% latency reduction and 90% token savings.
- Graph-first systems (Graphiti) offer temporal reasoning at high write cost and operational complexity.
- Contrast pull-quote: "Nothing is ever forgotten" (naive default) vs. the production requirement of "decay, retention, and right-to-erasure."

## Part 2 — Tier design and scoping

- Three-tier design: **short-term** (session context window), **medium-term** (rolling summary), **long-term** (semantic facts). "Raw turns are the source of truth," with summaries and facts as recomputable projections.
- Medium/long-term extraction is deliberately kept off the write path, to avoid hot-path latency.
- Hierarchical scope for reads: session → agent → user → store, with `maxReadScope` ceilings preventing unauthorized cross-tenant recalls.
- **Memory poisoning**: cited research shows "0.1% poisoned memory yields over 80% attack success" (AgentPoison). Attackers need no explicit write access if agents self-author memory from ordinary conversation.
- Isolation risk framed plainly: application-level filtering carries "classic risk, where one forgotten WHERE clause silently returns another tenant's rows."
- Right-to-erasure requires coordinated deletion across relational *and* vector tiers simultaneously — deleting from only one tier fails compliance.
- Design-principle pull-quote: "Keep the memory layer BORING, so that the agents can continue to be the fun part."

## Part 3 — Kubernetes deployment and failure scenarios

- Cold-open scenario line: "It is 2am, the memory database just crashed and thirty agents were mid-conversation across your cluster."
- Two storage modes: local (Chroma + SQLite on a PVC, for dev) and external (Postgres + pgvector, for production).
- Design lessons (numbered 6–9 in the piece):
  - Wrap the memory engine behind your own interface — "raw accuracy can actually favour full-context baselines" in some cases, so don't over-trust vendor benchmarks blindly.
  - "Memory is augmentation, never a hard dependency" — recall should degrade, not fail the whole request.
  - "Fail soft on state, fail closed on trust" — degraded service is acceptable; denied access for unverifiable identity is not negotiable.
  - "Probe the failure contract before your users do."

### Five documented failure scenarios (table)

| Scenario | Impact | Handling |
|---|---|---|
| Service replica evicted | None | PodDisruptionBudget; stateless replicas; readiness probe drains unhealthy instances |
| Replica killed mid-compaction | None | Postgres advisory locks serialize folds as transactions; rollback on death; idempotent re-runs |
| Database node down | Degraded | Agents return empty recalls flagged `degraded`; short-term window lost (UNLOGGED table); medium/long-term survive |
| Memory path unreachable | Degraded | Agents fall back to runtime event log; 5-second recall timeout prevents hanging |
| Auth service unavailable | Slow burn | Gateway caches JWKS; policy engine caches keys; new logins fail; old sessions age out |

- On trust vs. state failures: "An unverifiable token is denied, and an agent that cannot mint its identity does not run."
- Notably, this part's scope is **availability and graceful degradation**, not security threats (poisoning/exfiltration are covered in parts 2 and 4, not here).

## Part 4 — Worked implementation and cross-tenant risk

- Opening scenario establishing the primary failure mode, framed as an *ordinary operational bug*, not an attack: "Bob asks a similar question, and the agent... answers with what it learned from Alice... a data leak."
- Reiterates the three-tier taxonomy, with medium-term "rolling session summaries" presented as a somewhat novel addition — the piece claims the industry standard typically uses only two tiers (short/long).
- Central design principle ("whose memory is it?"): identity (user, agent, session) is verified at the gateway and attached to *writes*; reads use the nested scope hierarchy `session < agent < user < store`. Quote: "every read picks one level from a nested set... bound to the identity verified at the gateway" — this is server-enforced, not client-controlled, so neither the model nor the caller can widen its own access scope.
- Prompt-injection boundary test: can a model be tricked into requesting an unauthorized scope? Result: the tool schema simply omits scope levels the calling agent isn't allowed — "the `agent` level is not in this agent's schema, so the model has no way to express" the forbidden request. Security by making the request literally inexpressible, not by runtime filtering alone.
- Staleness identified as a distinct risk (citing a 2026 Momento paper): agents may treat stale recalled facts as current state without re-validation — orthogonal to access-control risk.
- When *not* to add long-term memory: single-shot interactions; unclear tenancy boundaries (memory becomes a leak vector); can't afford per-conversation LLM extraction cost; no sound deletion approach (liability exposure).
- Degradation strategy reiterated: memory outages don't cascade — agents respond with empty memory blocks plus a `degraded` flag rather than failing outright.
- Pull-quotes: "A design is only the blueprint; the only way to find out if it survives is to run it." / "If your memory system is boring, it just works... so your agents get to be the interesting part."
