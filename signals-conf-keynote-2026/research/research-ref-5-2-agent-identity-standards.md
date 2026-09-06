# Ref 5-2 — Agent identity standards efforts

Captured source material for [findings 5 §4](research-findings-5-component-deepdives.md). External-only; the speaker's own KAOS authorization material is Area 1.

## The problem statement

The 2026 version of workload identity: **non-deterministic workloads acting on someone's behalf, with a provable chain of custody, across trust domains, without bearer tokens that anyone who touches them can replay.**

## Efforts and where each stops

| Effort | Body / owner | What it gives | Where it stops |
| --- | --- | --- | --- |
| **SPIFFE / SPIRE** | CNCF | Attested workload identity (SVIDs, X.509 and JWT). Scoped delegation in multi-agent architectures — each agent in a chain holds its own SVID scoped to its role | Can say "this workload is X". Cannot say "X, acting on behalf of user Y, with limited scope, for a bounded time, and here is the audit record" |
| **OAuth 2.0 Token Exchange (RFC 8693)** | IETF | New access token minted at each service boundary; delegated user identity preserved down the chain; actor/subject distinction | Needs an attested actor identity to be worth anything — hence the SPIFFE pairing |
| **SPIFFE JWT-SVID as OAuth actor token** | ecosystem pattern | The converged practical answer: workload identity + user delegation in a single flow, producing a structurally auditable delegation chain | Pattern, not a standard; interop across trust domains still ad hoc |
| **IETF WIMSE** (Workload Identity in Multi System Environments) | IETF | The standards-body attempt at exactly this gap | In progress; SPIFFE catching up via API extensions |
| **MCP authorization spec** | Anthropic / MCP community | Agent↔tool authorization; five revisions in ~20 months (table below) | Still changing shape annually; largest revision to date was Jul 2026 |
| **aiAuthZ** (arXiv 2607.05518) | academic | *Off-Host, Identity-Bound Authorization for AI Agents* — move the authorization decision off the agent host | Research |

## MCP authorization spec evolution

Five revisions, each a direct response to an attack class or operational pain surfaced in deployment, and to a scaling ecosystem.

| Revision | Change | Driver |
| --- | --- | --- |
| 2024-11-05 | Initial spec | — |
| 2025-03-26 | Auth framework introduced | Early hardening |
| **2025-06-18** | MCP servers reclassified as **OAuth resource servers**; **RFC 9728** Protected Resource Metadata mandatory as the discovery mechanism; clients must implement **RFC 8707** Resource Indicators; dedicated security-best-practices page added | Confused-deputy and token-audience/replay attacks |
| 2025-11-25 | Continued hardening | — |
| **2026-07-28** (RC → release) | Largest revision since launch. Protocol core went **stateless**. **Dynamic Client Registration (DCR) formally deprecated** in favour of **Client ID Metadata Documents (CIMD)** | DCR's unauthenticated-registration surface; scale |

### The 2025-06-18 discovery flow (the shape agent auth is settling into)

1. MCP server publishes `/.well-known/oauth-protected-resource` (RFC 9728).
2. On a 401 it returns that document location via the `WWW-Authenticate` header.
3. Client reads it to find the **separate** authorization server.
4. Client fetches the AS's own `/.well-known/oauth-authorization-server` (RFC 8414).
5. Client obtains a token with the correct **resource indicator** (RFC 8707) so the token's audience is bound to that server.

## Observability angle (the bit the keynote needs)

Every token exchange in a delegation chain is an **observable event** carrying actor, subject, audience, scope and time bound. The security primitive and the telemetry artefact are the same object — delegation chains are traces. This is the convergence thesis in miniature: you cannot secure an agent chain without recording it, and the record is exactly the trace you needed for debugging.

## Sources

- https://stacklok.com/blog/agentic-identity-explained-how-to-apply-spiffe-and-relationship-based-authorization-to-ai-agents-in-2026/
- https://mojoauth.com/blog/workload-identity-for-agents-spiffe-spire-vs-oauth-client-credentials
- https://goteleport.com/blog/spiffe-workload-identity/
- https://developer.pingidentity.com/blog/securing-agentic-workflows-with-token-exchange-and-workload-identity/
- https://mhrsntrk.com/blog/the-workload-identity-trap
- https://arxiv.org/pdf/2607.05518 (aiAuthZ)
- https://github.com/inference-gateway/operator/issues/122 (SPIFFE/SPIRE workload identity for agents, feature request)
- https://auth0.com/blog/mcp-specs-update-all-about-auth/ (Jun 2025 spec update)
- https://www.descope.com/blog/post/mcp-auth-spec
- https://medium.com/@ayshsandu/the-evolution-of-mcp-auth-every-spec-every-lesson-2024-11-05-2026-07-28-draft-e3f165a12fdb (full revision-by-revision history)
- https://guptadeepak.com/the-mcp-security-implementation-playbook-enterprise-authorization-patterns-that-actually-work/ (Aug 2026 state)

## Memory-poisoning corpus (external, for findings §3)

- **MemoryGraft** (Dec 2025) — poisoned README → summarised into long-term memory → retrieved weeks later as a "successful experience" and imitated
- *The Misattribution Gap: When Memory Poisoning Looks Like Model Failure in Agentic AI Systems* — arXiv 2605.22842
- *MemAudit: Post-hoc Auditing of Poisoned Agent Memory via Causal Attribution and Structural Anomaly Detection* — arXiv 2605.23723
- *Forensic Trajectory Signatures for Agent Memory Poisoning Detection* — arXiv 2606.30566
- *Securing LLM-Agent Long-Term Memory Against Poisoning: Non-Malleable, Origin-Bound Authority with Machine-Checked Guarantees* — arXiv 2606.24322
- Lakera memory-injection research (Nov 2026) — indirect prompt injection via poisoned data sources corrupting long-term memory
- https://workos.com/blog/ai-agent-memory-poisoning
- https://www.mintmcp.com/blog/ai-agent-memory-poisoning
- Non-adversarial enterprise case: hallucination on Tuesday → stored by memory layer → ground truth for three downstream workflows by Friday → **11 days to recover** (via dev.to/mjmirza, "Agent memory poisoning: the 4-stage enterprise damage chain")
