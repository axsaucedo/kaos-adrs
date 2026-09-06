# Reference — KAOS authorization example

Source: https://axsaucedo.github.io/kaos/v0.7.5/examples/authorization.html (fetched and summarized 2026-09-06)

## Three core questions

KAOS frames agentic security through three questions:

1. **User Identity**: "Who are you?" — what user initiated the request or agent call?
2. **Agent Identity**: "Who's your agent?" — what is the agent's identity, and can it act on the user's behalf?
3. **Access Control**: "What can you do?" — which users can use which agents, and which agents can reach which tools/models?

## Architecture

A **control plane** establishes identity and enforces rules without carrying agent traffic itself:

- **Gateway Mesh** — single enforcement point for every request type: user-to-agent, agent-to-tool, agent-to-model, agent-to-agent.
- **User Identity Service** — authenticates users, provides group membership (Keycloak/OIDC).
- **Agent Identity Service** — issues secure credentials to agents (Kubernetes ServiceAccounts or OIDC).
- **KAOS Authz Service** — policy decision point using OPA, consulted on every request.
- **Agent Identity Broker (AIB)** — enables per-user third-party token exchange without sharing bot credentials.

## Key design principle

> "The declaration is the authorization."

When an agent declares its dependencies (`modelAPI: model-api`, `mcpServers: [echo-mcp]`), those declared links automatically project into enforcement rules. Only user-to-agent access requires an explicit `AccessGrant` object — everything else follows from what the agent already declares it needs.

## Identity flows

- **User-Facing Agents** carry the user's identity downstream, so requests are attributed to the specific person who triggered them.
- **Autonomous Agents** act as themselves with no user behind them, using their own identity for access decisions.

## Access control model

The gateway checks two things on every request:

1. Token authenticity and expiration (identity check).
2. Whether that identity is granted access (permission check via the Authz Service).

If the authorization service is unreachable, requests are **denied** — fail-closed by design.

## Third-party delegation example (GitHub)

Instead of a shared bot credential, the AIB lets an agent act *"as the real user, never a shared bot"*:

1. The agent re-mints the user's token via OAuth token exchange, naming both the user and the acting agent.
2. The gateway exchanges this for the user's own stored GitHub token.
3. The outgoing GitHub request carries the user's real credentials.
4. Revocation is per-person, without affecting other users of the same agent.

## Architectural tradeoffs KAOS makes

- Gateway-level enforcement over distributed SDK-level checks.
- Simple grant tables over a complex policy engine.
- Declared dependencies as implicit grants (avoids re-declaring the same access twice).
- Kubernetes-native workload identity (ServiceAccounts + mTLS/NetworkPolicy) as the base layer.
