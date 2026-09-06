# Ref 6-2 — Published levels-of-autonomy framings for ops (captured 2026-09-06)

## Google SRE — "SRE AI Autonomy Levels" (the canonical one)

Source: [sre.google/resources/practices-and-processes/ai-engineering-reliable-operations/](https://sre.google/resources/practices-and-processes/ai-engineering-reliable-operations/). Authors: Ioannis Papapanagiotou, Stevan Malesevic, Chris Heiser, Ruslan Meshenberg (Google SRE). Marked "New!" on the SRE site; exact publication date not stated on the page.

Five levels:

| Level | Name | What it means |
| --- | --- | --- |
| L0 | Manual execution | All activities human-driven |
| L1 | Assisted | Automation handles monitoring and investigation; humans approve and act |
| L2 | Partial autonomy | AI can actuate changes but requires explicit human approval |
| L3 | High autonomy | AI detects, decides and acts independently for specific, well-defined scenarios |
| L4 | Full autonomy | Systems devise and execute action sequences end-to-end, adapting strategy in real time |

Crucially it is a **two-dimensional** model: each level is assessed across five operational functions — **Monitor, Investigate, Mitigate, Actuate, Self-Direct** — so an org can be L3 on Monitor and L1 on Actuate. Framing line: autonomy is "not a binary switch; it is a structured journey", with progressive authorization gates that require demonstrated competence before advancing.

Why this matters for the keynote: this is Google SRE, published on sre.google, aimed at exactly the Signals audience. Any *new* ladder invented for this talk will be read as a weaker restatement of it. The available move is to cite it and extend it on an axis it does not cover.

**The gap in it (the whitespace):** the model describes what the *agent* is permitted to do at each rung. It does not specify what **observability substrate** each rung requires — what you must be able to see, replay, attribute and evaluate before you are allowed to climb. That mirror axis is unclaimed and is squarely the speaker's territory.

## Other ladders found (weaker, mostly vendor/blog-tier)

- **Radar HQ — "The 3am Test: Autonomy Levels for AI Agents in Kubernetes Operations"** ([radarhq.io](https://radarhq.io/blog/ai-agent-autonomy-levels-kubernetes)). L0 manual (kubectl/dashboards/runbooks, retained for break-glass) → L1 Explain (agent reads cluster state, answers questions; diagnosis and execution stay with the human) → L2 Propose (agent produces a diff with root cause and specific remediation, reviewed like a colleague's change) → L3 Act on approval. Useful framing device: the "3am test" — would you let it do this unsupervised at 3am?
- **Monetizely — autonomy levels L0–L3 as a *pricing* axis** for IT-operations agents ([getmonetizely.com](https://www.getmonetizely.com/articles/how-do-autonomy-levels-change-it-operations-agent-pricing-l0-l3)). Interesting only because it ties the ladder to economics: what you charge (and what you spend) changes per rung.
- **A permission-shaped inversion** (dev.to, "AI Agent Autonomy Levels: From Logged to Locked Down"): L0 autonomous+silent → L1 logged → L2 notify-after-with-undo → L3 confirm-before → L4 plan-approve → L5 co-execute → L6 escalate/forbid. Ordered by *restriction* rather than capability. Notes most teams sit at L1 as of mid-2026 — "the most value for the least risk on the ladder". Blog-tier, but the undo/reversibility dimension is a good stolen detail.
- **Generic agentic-behaviour ladders** (Vellum's six levels of agentic behaviour, ASDLC L1–L5) — not ops-specific, low value here.

## Adoption reality check against the ladder

Practitioner consensus in 2026 places production reality at roughly **L1–L2**: supervised mode, agent proposes and human approves anything with real blast radius. Fully hands-off remediation is consistently described as a next-year capability. See ref 6-3 for the skeptic material.
