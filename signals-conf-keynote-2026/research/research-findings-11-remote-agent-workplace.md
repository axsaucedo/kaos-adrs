# Findings 11 — Scenario 2 positive-vision spot check (remote agent sandboxes, shared memory, agent-to-agent teams)

Light pass (~25 min self-limit), triggered by findings 9 §1.2 / action A7. The question is narrow: is there enough public evidence that "developers work in remote agent sandboxes wired to shared memory and task systems, and teams collaborate agent-to-agent" is actually arriving, to justify scenario 2 as its own positive-vision beat with a real mirror? This is not a full research pass — it is enough digging to make the keep-or-fold call honestly.

---

## 1. Remote / cloud agent sandbox adoption — the strongest of the three legs

- **Cursor Cloud Agents, internal dogfood number.** Cursor's own reporting states that as of its February 2026 "Cloud Agents with Computer Use" update, **35% of Cursor's own internally merged PRs** are now created by Cloud Agents — each running in its own VM with browser access. Primary/vendor self-report, single company, but a real number with a real mechanism (VM-per-agent, PR-per-agent). **Grade: B (vendor primary, one company, but concrete and mechanistic).**
- **GitHub Copilot coding agent at production scale — the best single artifact found.** A Microsoft Research paper, *"Agentic Coding in the Wild: Characterizing GitHub Copilot at Production Scale"* (Aug 2026), analyzes a trace sample of **13.5 million GitHub Copilot coding-agent sessions from June 2026**, describing synchronized diurnal usage patterns (sessions, LLM calls, tool calls, token volume all peaking ~4–5x baseline in daytime hours, dropping off nights/weekends). This is genuinely primary, academic-adjacent (Microsoft Research, not marketing copy), and at meaningful scale. It documents that coding agents now run as detached cloud/async jobs at real production volume — it does not, on its own, document shared memory or agent-to-agent teamwork. **Grade: A− (primary research artifact, large N, but describes usage volume, not the collaboration model).** URL: https://www.microsoft.com/en-us/research/wp-content/uploads/2026/08/ghcp_traces-6.pdf (PDF; text extraction failed in this pass, findings summarized from the abstract/landing text returned by search — recommend a direct PDF read before quoting numbers on stage).
- **GitHub Copilot cloud agent product framing.** GitHub's own blog language (per search-indexed coverage) describes the "coding agent" being renamed to "cloud agent" in April 2026, now doing branch-only work, implementation plans, and deep codebase research without opening a PR — i.e., genuinely detached, async, sandboxed work, not just IDE autocomplete. Product-page-level primary source, no scale numbers attached to this specific framing. **Grade: B.**
- **Claude Code cloud sessions + cross-session agent messaging.** Anthropic has shipped Claude Code web/mobile sessions that persist across browser closes and device changes, and cross-session agent-to-agent messaging (`ListAgents` + `SendMessage`, with the 200-subagent-per-session cap removed for long-running sessions). This is primary, current, and — notably — is the exact tool used to produce this research file. No published adoption numbers found (headless/SDK usage reportedly bills from a separate credit pool as of June 2026, which implies non-trivial volume but is not a usage number). **Grade: B+ primary source / self-referential and demoable, but no scale figure.**
- **Google Jules / Devin.** Jules reached GA at Google I/O 2026 (May 19); combined "async coding agent" category share (Jules, Factory AI, Devin, others) is estimated by one secondary aggregator at 15–18% of primary-tool selection, versus Claude Code (28%) and Cursor (24%). Devin's enterprise adoption is billed via "Autonomous Coding Unit" consumption; no independent usage numbers were found beyond vendor/aggregator claims. **Grade: C — secondary aggregation, treat as directional only, not stage-safe as a number.**

**Leg verdict:** adoption of remote/cloud/async agent execution is real and has at least one strong, citable, large-N primary source (the Microsoft Research Copilot-traces paper) plus a concrete vendor self-report (Cursor's 35%). This half of scenario 2 could stand on its own with proper sourcing.

---

## 2. Shared memory / task-system wiring — one real feature, no scale numbers

- **Linear's own docs (primary, verified directly).** Linear supports delegating an issue to an installed agent (Cursor, Codex, GitHub Copilot, Devin, and others) by assignment or @mention, with the human assignee remaining the accountable owner. As of **July 2026**, Business/Enterprise-plan **triage rules can delegate incoming issues to an agent with no human involved** — this is the single cleanest piece of evidence in this whole pass that a task system is being wired directly into agent execution, autonomously, in a real shipping product. It is Linear's own documentation, not a case study, so there is **no adoption/scale number** — no count of orgs or issues actually flowing through zero-human triage. **Grade: A for primary/mechanism, but incomplete — it proves the capability exists and ships, not that it is widely used.**
- **"Shared Organizational Memory for Enterprise Coding Agents" (arXiv, 2608.00122).** A short paper describing a production-adjacent system that captures enterprise knowledge (internal DSLs, proprietary platforms, recent fixes) with contributor approval, curates it into reusable Q&A memories, and retrieves it for future agent use — exactly the "shared memory" half of the scenario. Explicitly framed by its own authors as an **operational snapshot** with "effects on retrieval and coding tasks remain under evaluation." No org name, no scale numbers, no confirmed production maturity in the material retrieved. **Grade: C+ — proves the category exists and is being formalized in the literature, not that it is established practice.**
- **MCP-connected enterprise knowledge more broadly.** Several 2026 "Enterprise MCP Guide"-style vendor reports claim production case studies at named large companies (Bloomberg, JPMorgan Chase, Klarna, Forbes) connecting agents to internal knowledge via MCP, but these are vendor-authored guides/marketing decks (theagentics.co), not the companies' own disclosures. **Grade: D — do not cite the named-company claims without independent confirmation; treat only as "vendors are selling this pattern," which is itself a weak signal that demand exists.**

**Leg verdict:** the capability to wire agents into shared org memory and task queues is real and shipping (Linear is the clean example), and the research literature has started formalizing it, but there is no credible adoption-scale evidence — no "X% of teams" or "N orgs" number anywhere in this pass.

---

## 3. Agent-to-agent teamwork accounts — the weakest leg, essentially unevidenced

- **Grab's multi-agent engineering support system (InfoQ, May 2026).** A real, named, production system serving **1,000+ internal users** at Grab's Analytics Data Warehouse platform, using a Supervisor agent that controls task delegation across specialized sub-agents (investigation vs. enhancement workflows), built on LangGraph + FastAPI, integrated with Git-based workflows. This is the best concrete org example found — but it is **one supervisor orchestrating its own sub-agents**, not different team members' individually-owned agents interacting with each other. It does not match the scenario's framing of "teams collaborate agent-to-agent." Grab explicitly declined to disclose performance metrics ("reclaiming hundreds of engineering hours each month" is the only quantified claim, unaudited). **Grade: B− as an org example of multi-agent orchestration; does not support the specific agent-to-agent-between-people claim.**
- **LinkedIn's agent platform team.** Reported (via secondary coverage) to have stood up a centrally funded agent platform team analogous to its storage/ML infra teams, centralizing orchestration, data access, safety evals, and deployment. This is organizational/infrastructure investment evidence, not a description of agent-to-agent teamwork in practice. **Grade: C — relevant context, not usable as a scenario-2 example on its own.**
- **Anthropic's own agent-swarm research** (already in the corpus per findings 7/9) remains a lab setting, not a workplace account, and should not be double-counted here.
- Nothing found in this pass describes a real, named organization where one engineer's agent hands work to, negotiates with, or is blocked by another engineer's independently-owned agent — the literal "agent-to-agent collaboration between people's agents" image the scenario invokes. Claude Code's own cross-session messaging (§1) is the closest primitive that makes this possible, but it is a capability announcement, not a workplace account of it happening.

**Leg verdict: essentially no positive evidence.** This is the single biggest hole, unchanged from findings 9's assessment, and it is not closable with more searching in this time box — the pattern may simply not be documented publicly yet at the fidelity a keynote needs.

---

## Verdict

**(b) — fold scenario 2 into a broader "delegation deepens" beat, do not stand it up as its own positive-vision scenario.**

Reasoning: two of the three legs (remote/cloud sandboxes; agent-wired task systems) now have real, citable, mostly-primary evidence strong enough to use in a sentence or two each — the Microsoft Research Copilot-traces paper (13.5M sessions) and Cursor's 35%-of-internal-PRs figure for the sandbox half; Linear's July 2026 zero-human triage-rule delegation for the task-wiring half. But the leg that actually makes this scenario distinct from "scenario 1, but the agent runs somewhere else" — agent-to-agent teamwork between people, not one supervisor orchestrating its own sub-agents — has no credible public evidence. Without it, "teams collaborate agent-to-agent" is not demonstrable; what is demonstrable is "individual developers' agents now run detached, in the cloud, wired into the team's task queue" — which is a real and useful observation, but it is an intensification of scenario 1's world, not a third, qualitatively different one.

**Recommended framing if folded:** a short beat inside (or immediately after) scenario 1 — "and increasingly that agent doesn't even run on your laptop" — using the Copilot-traces paper and Cursor's 35% figure for the sandbox claim, and Linear's triage-rule delegation as the one concrete "wired into the task system" example, explicitly caveated as capability-exists-adoption-unknown. Do **not** claim agent-to-agent teamwork is happening in organizations today; if the "agents talking to agents" image is wanted at all, the honest version is forward-looking ("this is where it's headed, and the primitives — cross-session agent messaging, zero-human triage delegation — already ship") rather than presented as already-arrived. This also resolves findings 9 §1.1's runtime-budget pressure: folding removes a whole scenario/mirror pair from the cold open.

**If the speaker still wants scenario 2 standalone:** it would need either (a) a genuine first-person or Zalando-internal account of agent-to-agent team collaboration (which no research pass can manufacture), or (b) an explicit reframe of the scenario's own definition to drop the "agent-to-agent" claim and keep only "remote sandboxes + task-system wiring," which the evidence here does support.

**A third option, worth naming explicitly: keep the agent-to-agent claim but present it honestly as a near-future extrapolation rather than an already-arrived fact.** This works specifically because the mirror is not symmetric the way the other two legs are — the *failure* half of scenario 2 is already fully evidenced (findings 9 §1.2 cites Replit, Amazon Q, GitHub MCP, EchoLeak, MCP supply-chain, and memory/RAG poisoning, all in depth), while the *setup* half for agent-to-agent teamwork specifically is not. That asymmetry is usable rather than fatal: "this part hasn't happened yet in the way I'm describing it — and its failure modes have already been demonstrated" is an honest, stronger line than pretending the workplace account exists, and it still lets the scenario stand with its mirror intact. The sandbox and shared-memory legs carry the "this is real, today" weight; the agent-to-agent-teams claim carries the "here's where the trajectory points, and here's what already breaks when it gets there" weight. That split should be explicit on the slide/in the script, not blurred.

---

## Source list

| Claim | Source | Type | Grade |
| --- | --- | --- | --- |
| Cursor: 35% of internal merged PRs from Cloud Agents | Cursor Feb 2026 "Cloud Agents with Computer Use" update (via search-indexed coverage) | Vendor primary self-report | B |
| 13.5M GitHub Copilot coding-agent sessions, June 2026, diurnal usage | Microsoft Research, "Agentic Coding in the Wild: Characterizing GitHub Copilot at Production Scale" (Aug 2026) | Primary/academic-adjacent | A− (verify by reading the PDF directly before quoting) |
| Copilot "coding agent" renamed "cloud agent," branch-only/no-PR work, Apr 2026 | GitHub blog / product coverage | Primary (product) | B |
| Claude Code cloud sessions, cross-session agent messaging, 200-subagent cap removed | Anthropic Claude Code release notes (search-indexed) | Primary | B+ (no adoption number) |
| Jules GA at I/O 2026; async-agent category ~15–18% share vs. Claude Code 28% / Cursor 24% | Secondary aggregator (JetBrains-blog-adjacent search synthesis) | Secondary/aggregated | C |
| Linear: agent assignment + July 2026 zero-human triage-rule delegation | Linear's own docs (linear.app/docs/agents-in-linear), fetched directly | Primary | A (mechanism), no scale number |
| "Shared Organizational Memory for Enterprise Coding Agents" | arXiv 2608.00122 | Primary paper, early/evaluation-pending | C+ |
| Named-company MCP knowledge-base case studies (Bloomberg, JPMorgan, Klarna, Forbes) | Vendor guide (theagentics.co "Enterprise MCP Guide 2026") | Vendor marketing, uncorroborated | D — do not cite |
| Grab multi-agent engineering support system, 1,000+ internal users | InfoQ, May 2026, covering Grab's Central Data Team | Trade-press primary-adjacent | B− (supervisor-orchestrated, not peer-agent teamwork) |
| LinkedIn agent platform team | Secondary coverage | Secondary | C |

---

## What this pass did not have time to check

- Did not independently read the full Microsoft Research PDF (text extraction failed in-session; the numbers above come from search-engine-summarized text of the paper, not a direct read). **If this stat is used on a slide, read the primary PDF first.**
- Did not check GitHub's own primary blog post for the coding-agent-to-cloud-agent rename, only aggregator coverage.
- Did not search for Amazon Q, Devin, or Factory AI adoption numbers beyond what surfaced incidentally.
- Did not attempt to verify the Bloomberg/JPMorgan/Klarna/Forbes MCP case-study claims against those companies' own disclosures (recommend not using them at all rather than spending more time verifying vendor marketing).
