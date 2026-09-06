# Findings 9 — Gap analysis of the research corpus

Assessment of `research-findings-1..8` plus ref docs against what the 25–30 minute opening keynote (Thu 2026-09-10, 09:15) actually needs. Written at the research→outline gate, four days out. No new web research beyond two ref-doc spot-checks; the deliverable is the assessment, not the fill.

Every gap is tagged **[blocks-outline]** (the outline stage cannot make a structural decision without it), **[blocks-slide]** (the outline can proceed but a specific slide cannot be built or asserted), or **[nice-to-have]**.

**Headline:** the corpus is strong — arguably too strong. The dominant risk at this gate is not missing evidence, it is that the research supports a 45–50 minute talk and the slot is 25–30. The single genuine evidence hole is that two of the three opening scenarios have only their failure halves researched, which structurally breaks the mirror the cold open depends on.

---

## 1. Coverage versus the planned arc

### 1.1 The runtime problem is the first outline decision, and the corpus does not make it — [blocks-outline]

Counting the beats the arc and the findings docs jointly commit to: three scenarios, three failure mirrors, four broken-contract acts (traces, evals×SLO, memory, identity), the SRECon prediction scorecard, the evolved agentic-stack target picture, the autonomy-ladder mirror axis, the two-number predictions sign-off, and the handoff close. That is thirteen-plus beats. Findings 6 budgets 6–8 minutes to the close alone; findings 8 wants ~90 seconds for the scorecard and a two-stage show of hands on top. At 25–30 minutes with an opening-slot audience still arriving, this is roughly double what fits.

Nothing in the corpus resolves this, and it cannot be resolved by more research. The specific tension the outline must break: the four broken-contract acts cannot all run at depth. Traces and evals×SLO carry the two ownable whitespace claims (§5). Memory and identity carry the speaker's own published material and the strongest first-person credibility. Findings 5 supplies the unifying line that makes any subset work — every component broke the same way, an assumption of determinism embedded in a contract — which means two acts worked properly plus two named in a sentence would preserve the argument. The corpus does not say which two. That choice is the outline's, and it should be made before any slide exists.

Secondary consequence: findings 8's callback plan and findings 6's close plan were written independently and both assume generous time. Read together they double-book the ending — a scorecard opener, a derived target picture, a ladder take-home, a predictions sign-off, and a four-speaker handoff is five distinct closing moves.

### 1.2 Scenario 2 has no positive-vision material — [blocks-outline]

The arc's scenario 2 is "developers no longer in local IDEs but in remote agent sandboxes wired to shared memory and task systems; teams collaborating agent-to-agent." Area 3 delivered its failure mirror in depth and with excellent sourcing (Replit, Amazon Q, GitHub MCP, EchoLeak, MCP supply chain, memory/RAG poisoning, secrets leakage). **Nobody researched the setup half.** There is no adoption data on cloud development environments or remote agent sandboxes, no landscape of the remote-agent-harness category, and no account of what agent-to-agent team collaboration actually looks like in an organisation today.

What exists is incidental and fragmentary: Uber's 3,600+ agent skills and >30K skill executions/day and 9.4x weekly agentic requests Feb→Aug 2026 (findings 2) is the closest thing to a description of the world; Claude Code's native OTel export and its web-sandbox blind spot (findings 7) describes the instrumentation of that world rather than the world; Anthropic's agent-swarm research (findings 7) is agent-to-agent behaviour but in a lab, not a workplace.

Why this blocks the outline rather than a slide: the cold open's whole device is escalating situations each of which is later mirrored by its failures. If scenario 2 can only be described through its failures, there is no mirror — the scenario and its mirror collapse into one beat, and the three-scenario structure becomes a two-scenario structure plus a security section. The outline cannot choose the cold-open shape without knowing whether scenario 2 can be set up on its own terms.

### 1.3 Scenario 3 has no positive-vision material either, and less than scenario 2 — [blocks-outline]

"Agents orchestrating end-to-end systems — real coordination beyond support chatbots" has, in the whole corpus, no example of agents orchestrating an end-to-end business system. Findings 3 goes directly to the failure mirror. The nearest datapoints are Intercom/Fin (findings 2), which is precisely the support chatbot the scenario defines itself against, and Delivery Hero's Herogen (findings 6), which is another Signals speaker's Thursday talk and therefore usable as a forward-reference but not as the speaker's own evidence.

This is the thinner of the two holes and, unlike scenario 2, may not be closable in four days — genuinely public accounts of end-to-end agentic orchestration outside coding and support are scarce. The honest outline options are: (a) narrow scenario 3 to multi-agent coding/ops orchestration, where evidence exists; (b) use Anthropic's multi-agent Research-feature account (findings 7) as the orchestration example, accepting that it is an AI lab describing its own product; or (c) fold scenario 3 into scenario 2 and run a two-scenario cold open, which also helps §1.1. Option (c) is worth taking seriously precisely because it solves two problems at once.

### 1.4 Beats that are well covered — no action

For completeness, so the outline knows where it is safe:

- **Scenario 1 and its mirror** — the strongest section in the corpus. Findings 2 has chart-ready volume data, GitHub's own CTO supplying the causal mechanism, the April 23 merge-queue incident as a correctness-failure-invisible-to-availability-telemetry story, DORA's 2024→2025 sign flip as the generalizable version, and a self-aware honesty register. Over-supplied if anything; findings 6 correctly says to state it briefly and let Kalache prove it.
- **Broken-contract acts, all four** — findings 5 is the strongest single document, with the unifying "contract that broke" framing that the outline should adopt verbatim as the middle-act spine.
- **The autonomy-ladder mirror axis** — findings 6 identifies the unclaimed extension and findings 4 supplies the rung-to-vendor grounding and the ITBench-AA ceiling that justifies the ladder's shape. Findings 7 adds a real per-rung metric (Anthropic's p99.9 turn duration doubling Oct 2025→Jan 2026).
- **The handoff ending** — findings 6 and 7 between them name every talk to hand to and confirm Palcuie's material is already public, so the handoff can be specific without stealing.
- **The SRECon callback** — findings 8 resolves it completely and is the most actionable doc in the corpus.

### 1.5 Verdicts on the five deferred "proposed additional domains"

| Domain | Status | Does the arc need it? |
| --- | --- | --- |
| **Cost as first-class telemetry** | **Covered incidentally and well.** Cost blowups as a failure mode (findings 3), cost telemetry as table stakes (findings 4), economics-as-failure-signal placement advice (findings 6), Claude Code emitting `claude_code.cost.usage` as OTel today (findings 7), and the 2030 cost-per-token prediction that came four years early (findings 8). | **Yes — and it is already the strongest continuity callback available.** Needs no new research, only the Uber number reconciliation (§3.2). |
| **Who gets paged?** | **Partially covered, and thinnest where it matters most for this audience.** Findings 4's "pager gap" is a vendor-product observation, not a human-factors one. The genuinely load-bearing datum is findings 3's "no agent-attribution field in standard incident-classification schemas, so agentic root causes are structurally invisible to on-call tooling." Findings 6 adds observer degradation. Nothing covers escalation paths, accountability, or the operator role shift. | **Partly.** For an SRE room this is the most audience-native unexplored beat and it is one slide's worth of material short. [blocks-slide] if the outline wants it as a beat; skippable otherwise. |
| **Deterministic replay & simulation** | **Genuinely unresearched.** It appears as a word in findings 6's mirror-axis list and findings 5's repair list, and nowhere else. No technique, no vendor, no paper, no example. | **Only if named on a slide.** The target picture and the ladder mirror axis both currently list "replay" as a control-plane component with nothing behind it. Either research it (~45 min) or drop the word. [blocks-slide]. |
| **Agent-to-agent protocol observability** | **Covered incidentally, in its strongest form.** Findings 4's multi-agent semconv gap (handoffs and memory ops have no defined OTel span or attribute set, vendors inventing their own shapes) is the sharpest version of this domain. Reinforced by findings 3's unsanctioned-channel finding in the HF incident, findings 5's five MCP auth revisions, and findings 7's swarm research. Google's A2A protocol specifically is unresearched. | **Yes, and it is already there.** No action; A2A-by-name is [nice-to-have] at most. |
| **Governance & audit** | **Covered adequately as a one-liner forcing function.** EU AI Act Articles 12 and 26 with the 2 Aug 2026 full-application date (findings 3), plus the speaker's own "AI inventory" Q&A line from SREcon as a funny stepping stone to agent inventory (findings 8). | **As a sentence, not a section.** Sufficient. |

---

## 2. Claim-integrity checklist — every verify-before-slide flag in one place

Ordered by risk (embarrassment × prominence in the talk). "Effort" assumes the speaker or a browser-capable agent.

| # | Claim | Current source quality | Verification needed | Effort |
| --- | --- | --- | --- | --- |
| C1 | OpenAI: *"With the benefit of hindsight, some early signals identified in this report could have triggered an earlier response."* | **Weakest source, highest prominence.** Reconstructed from a fetch-tool summary of NBC secondary coverage; openai.com blocks direct fetch. Findings 3 flags it. | Open OpenAI's "The Hugging Face incident and the road ahead" in a real browser and confirm the sentence verbatim, or restate it as paraphrase-with-attribution. This is the pivot line of the scenario-3 act. | 10 min |
| C2 | Gartner *Predicts 2026* I&O numbers: 70% of enterprises running agentic AI in I&O by 2029; 85% using AI SRE tools by 2029; human-in-the-loop 95%→40% by 2028 | Vendor/secondary distribution of a paywalled Gartner document. Findings 6 flags all three. | Either obtain the primary document or drop the Gartner attribution and cite the distributing vendor. Note the two *primary* Gartner figures (guardian agents 10–15% of the market by 2030; >40% of agentic projects cancelled by 2027) are sound — the recommended two-number sign-off uses exactly those, so C2 may simply be droppable. | 15 min, or 0 by dropping |
| C3 | Uber: flat measured productivity despite ~93% adoption; AI infrastructure costs up ≥6x since 2024 | Secondary (getdx podcast, aiproductivity.ai, CellCog). Findings 2's body says "from the same Uber material," which reads as if it were primary; ref-2-2 correctly marks it secondary and says to confirm. | Confirm against Uber's own published wording, or present as "reported by" rather than as Uber's claim. This is the counterweight the entire honesty register of the throughput section rests on. | 20 min |
| C4 | LinearB 2026: agentic PRs 5.3x longer pickup; 8.1M PRs / 4,800+ orgs; ~39-point perceived-vs-actual gap. CircleCI 2026: feature-branch throughput +59% while median main-branch throughput fell | Vendor benchmark reports, not confirmed against primary methodology. Findings 2 flags both. **Additional risk it flags itself:** LinearB's +20%/−19% mirrors METR's numbers closely enough that it may be a restatement, not independent evidence — using both would be double-counting. | Verify to primary, or cut. CircleCI's is the cleanest "work in, less out" metric available and is worth the check; LinearB's is redundant with METR either way. | 20 min |
| C5 | Cost-blowup anecdotes: $47k LangChain ping-pong loop over 11 days; OpenClaw-style $1.3M / 603B tokens in 30 days; $4,200 in 63 hours; Microsoft cancelling internal Claude Code licences | Industry blogs and newsletters, no primary company disclosure. Findings 3 flags them as illustrative, not audited. | Do not present as audited figures. Either attribute explicitly to the blog ("an engineer wrote up…") or use only the ones with a named first-person postmortem. The Microsoft licence claim is the weakest and should probably be dropped entirely — it is a reputational claim about a named company from an unnamed source. | 10 min (mostly a wording decision) |
| C6 | Intercom/Fin: 40M+ conversations resolved; vendor 76%/71% vs independently observed 38–53% | Vendor marketing on one side, secondary analyses on the other; no Intercom disclosure of the observed rate. Findings 2 flags it. | The *gap* is the usable artifact and is safe to present as "marketed rate versus independently reported rates." Presenting 38–53% as a measured fact is not safe. | 5 min (wording) |
| C7 | Anthropic Frontier Red Team agent-swarm findings (collusion, reaper scripts, 18-of-30 identical branch names) | Via a Unite.AI summary; findings 7 explicitly says the primary Anthropic post was not re-verified. | Confirm the primary Anthropic URL before the deck goes out — findings 7 says so in its own text. The branch-name anecdote is the most audience-friendly item in the taxonomy, so it will end up on a slide. | 10 min |
| C8 | GitHub incident counts (119 in 2024 → 257 in the following 12 months; 26 → 48 major; 112h18m downtime; ~6h07m MTTR vs ~106 min in 2024) | Third-party trackers scraping the status page; methodology changes over time. Findings 2 caveats this well. | No further verification needed — but the caveat must reach the slide footnote and the speaker's mouth, not just the research doc. The MTTR deterioration is the sharper stat than the count and carries the same caveat. | 0 (already handled; just don't lose the caveat) |
| C9 | GitHub's ~90M merged PRs/month, 1.4B commits, 20M new repos/month (Apr 2026) | Read off published charts, not stated in text. Findings 2 says to label them approximate. | Keep the "approx., read from GitHub's own capacity charts" label on the slide. | 0 |
| C10 | ITBench-AA scores, including model names and versions (Claude Opus 4.7, GPT-5.5, Gemini 3.1 Pro, GLM-5.1, Qwen3.7, Gemma 4 31B) | Primary (HF blog + Artificial Analysis leaderboard), but a live leaderboard. | Re-check the leaderboard the day before — this is the single strongest number in findings 4 and leaderboards move. Sub-50% is the claim; the specific ranking is decoration. | 5 min |
| C11 | Signals programme details: slot times, other speakers' titles, the Thursday panel line-up | Captured from the programme page and summarised, not verbatim. Findings 6 says programmes move. | Re-check the day before, because the handoff ending names four talks by speaker and slot. Naming a talk that moved or was cancelled from the opening keynote stage is a small but avoidable own-goal. | 10 min |
| C12 | "Six SLOs, not one score" decomposition | Vendor blog (futureagi.com), correctly identified in ref-5-3 as the nearest actual attempt. | Fine to use, but see §5.2 — if it is the nearest prior art to a whitespace claim, it should be *named* on stage, not paraphrased anonymously. | 0 (decision, not verification) |
| C13 | SREcon transcript quotes | Auto-captions, cleaned. Findings 8 is explicit about this. | Any verbatim self-quote on a slide should be checked against the recording, since ASR wording is faithful but not exact. Low risk since the speaker knows what he said. | 15 min if quoting verbatim |
| C14 | Memory-series and repo figures (30–60% accuracy loss at 115K tokens; Mem0 66.9%/72.9% with 91% latency and 90% token reduction; 0.1% poisoned memory → >80% attack success) | Speaker's own published work, citing named research. | No verification needed for citing his own posts; if the underlying research is named on a slide, the citation should be to the paper, not the blog. | 0–10 min |

---

## 3. Internal contradictions between findings docs

### 3.1 The SRECon talk is simultaneously unretrievable and fully transcribed — resolved, but the corpus reads as contradictory

Findings 1 states the talk's slides, recording and transcript could not be retrieved and lists this as gap #1 for the speaker. Findings 8 works from a full transcript. Findings 8's header does say it is a companion to findings 1 "which flagged this talk as unretrievable," but findings 1 itself was never amended. Anyone reading the corpus in order hits a flat contradiction. **[nice-to-have]** — one line added to findings 1 marking gaps #1 and #3 as superseded by findings 8.

### 3.2 Uber's April 2026 cost story points two opposite ways — [blocks-slide]

- Findings 2 / ref-2-2, from Uber's own blog (primary): cost per 1,000 model requests −34% from peak, cost per session −52% from the June peak, **total AI spend "relatively stabilized since April"** despite rising usage.
- Findings 6, from a secondary blog: **"annual AI budget exhausted by April"**, alongside $500–$2,000/engineer/month, presented as evidence that spend is the earliest observable symptom of a looping agent.

Same company, same month, opposite stories — one says spend flattened, the other says the budget ran out. Findings 6 flags the reconciliation itself ("Area 2 may hold the primary source"). This matters more than a stray number because the cost-as-operational-signal beat is, per findings 8, the strongest SRECon continuity callback in the talk, and it would be built on the weaker of the two figures. The primary source should win: spend *stabilized* while usage grew is a perfectly good story, and it is defensible.

### 3.3 Two competing autonomy ladders — [blocks-outline]

Findings 4 constructs its own four-rung ladder (read-only insight → advised action → approval-gated remediation → autonomous-with-guardrails) with vendor mapping. Findings 6 states that inventing another ladder is "the single worst available move" and directs the talk to Google SRE's published L0–L4 × 5-function ladder, credited, with the observability mirror axis as the original contribution.

These are not reconcilable as written — one doc builds the artifact the other forbids. The resolution is straightforward and should be recorded in the outline: **Google's ladder goes on the screen; findings 4's rungs become the evidence that populates it** (Cleric read-only by design, Traversal read-only as deployed at DigitalOcean, Datadog Bits investigation-only, Resolve.ai fenced), and the ITBench-AA sub-50% ceiling becomes the argument for why the upper rungs are hand-fenced rather than earned. But the outline must make that call explicitly, because taking findings 4's table to slides as-is walks into exactly the failure findings 6 predicts.

### 3.4 Uber's flat productivity versus Uber's published throughput — a tension, not an error

Findings 2 presents "70% of PRs agentic and productivity flat" as a single Uber artifact demonstrating admirable honesty. In fact the throughput figures are Uber's own blog and the flat-productivity figure reaches the corpus through secondary coverage of a podcast (ref-2-2 is clear about this; findings 2's body blurs it by saying "from the same Uber material"). The pairing is still the most useful thing in the dataset, but describing it on stage as one organisation publishing both numbers in the same breath overstates what was verified. See C3.

### 3.5 Transcript dating oddity — unresolved, affects the scorecard framing

Findings 8 notes the transcript says "fast forward to 2026" at 10:05 and "all the way to this year, well, 2025" at 17:37, and suggests either a misspeak or a re-delivery. The scorecard beat is framed as "eleven months on." If the delivery was actually later than SREcon25 EMEA, or if the recording is a re-delivery, the interval is wrong. Low-stakes but the speaker knows the answer instantly. **[nice-to-have]**, and it is really a speaker ask (§4).

### 3.6 Multimodal-telemetry gap: two dates, no conflict

Findings 4 dates the semconv status July 2026 and findings 5 dates it 17 Jul 2026; both say nothing is Stable, both say the split landed in v1.42.0 (June 2026) with core stripped from v1.43.0, both say the new repo has no release. Consistent — noted only so the outline does not treat these as two independent confirmations. They are one finding reported twice.

---

## 4. Speaker-supplied dependencies — the ask-list

Short, and mostly unblockable by anyone else. Ordered by how much of the talk depends on it.

1. **The stale-feature story, in full.** [blocks-outline] Confirmed absent from the SREcon talk (findings 8 grepped for it explicitly) and absent from every publication and repo folder searched (findings 1). It exists only as the speaker's own note in `proposed-research.md`. Needed: what the feature was, how it went stale, how it was silently fixed, what the uplift actually was, and — critically — how the "was that an outage or an improvement?" question resolved. This anecdote is the designated carrier for "correctness is a distribution, not a status code," it is the MLOps-decade callback's emotional centre, and it sets up Khodadadi's "When 200 OK Is Not OK" two hours later. Nothing else in the corpus can do that job. If the story cannot be told (confidentiality, fuzzy recall), the outline needs to know now, because the callback act would have to be rebuilt around the funnel argument instead.
2. **Refreshed Zalando figures.** [blocks-slide] The SREcon deck used 18bn EUR GMV, 61m customers, 2m articles (findings 8 flags these as stale). The credentials slide in an opening keynote will be seen by people who saw last year's.
3. **The SREcon deck itself.** [blocks-slide] Findings 8 has the transcript, which resolves content, but the **agentic-stack component diagram at 15:55** must be shown on screen and visibly evolved — that is findings 8's highest-flagged collision and its recommended payoff ("I said last year this would evolve; here is how"). The diagram needs the original artwork, not a description of it.
4. **Personal KAOS / production anecdotes.** [blocks-slide] Findings 8's sharpest negative finding is that the SREcon talk contained **no war stories at all** — it was a map talk. The Signals keynote's stated differentiation is concreteness. The corpus supplies excellent *public* incidents but almost no first-person ones. The two first-person candidates that exist are both from findings 1: the AIB internal-traffic authorization failure (a real, verified, technical, still-open failure where "allow (200) never" was achievable through that path) and the non-existent-agent delegation demo from the observability blogpost. Both are good; neither is a war story with an on-call hour in it. Any the speaker can add would materially raise the talk's concreteness above its research base.
5. **Which SREcon predictions to score, and how honestly.** [nice-to-have] Findings 8 proposes four with reads. The cost-per-token miss (right direction, four years early) is the best of them and hands directly to the cost-as-telemetry beat. Speaker confirmation that he is comfortable scoring himself wrong on stage.
6. **The transcript dating question** (§3.5) — was the recording a re-delivery, and what is the actual interval to score?
7. **Whether "autonomops" is adopted or retired on stage.** [nice-to-have] Findings 8 notes either is a good beat; it is the speaker's coinage and only he can decide.

---

## 5. Whitespace-claim hardening

### 5.1 "No multimodal telemetry convention" — strong, but time-decaying; one cheap check

**Evidence trail:** solid and multiply-sourced. Findings 5 §1b and findings 4 independently establish that as of mid-July 2026 no `gen_ai.*` span, attribute, metric or event is Stable; the conventions were deprecated out of core semconv in v1.42.0 (June 2026), moved to `open-telemetry/semantic-conventions-genai`, and that repo has cut no release, tag or finalized schema URL. Multimodal content specifically has no standardized convention at all, while the engineering pressure is documented and concrete (a single base64 screenshot at ~1.8 MB inside a span; MLflow's blob-offload-with-reference-URI workaround; OpenInference inventing voice span kinds). The handoff and memory-op gaps reinforce the same point from findings 4.

**Assessment: strong enough to assert.** It is a negative claim about a public repository, which is the most verifiable kind of negative claim there is.

**The one risk is staleness, not accuracy.** The claim is anchored to mid-July 2026 and the talk is 10 September. A SIG can merge a convention or cut a release in seven weeks, and asserting "there is no convention" from a keynote stage the week one shipped is a specific, avoidable embarrassment — particularly with OTel people in the room, whom findings 8 shows the speaker has publicly shouted out before. **Recommended: one direct check of the repo's releases, tags and open PRs plus the GenAI SIG's recent meeting notes, as close to the date as possible.** ~15 min. [blocks-slide] only in the sense that the slide should not be asserted unchecked.

Second, smaller hardening note: findings 5 offers two framings — a call-to-action ("here is where this room can contribute") and observation-only — and says the gate picks one. That is an outline decision, not a research gap, but it is unmade and the call-to-action version raises the verification bar, because inviting a room to fix a gap you have mis-stated is worse than merely mis-stating it.

### 5.2 "No published SLO over a quality distribution" — the evidence trail is the right *shape*; one attribution fix needed

**Evidence trail:** this is the better-constructed of the two claims, because ref-5-3 documents the search trail explicitly so the claim is falsifiable from the stage rather than asserted. The finding is well-characterised: what came back was overwhelmingly latency SLO engineering (TTFT, ITL, p99 budgets), generic SRE explainers, two USPTO filings that confirm rather than challenge the binary-predicate assumption, and academic near-misses (SRE-Llama generates SLIs rather than theorising them; the multi-layer monitoring paper reaches confidence calibration but constructs no SLO). The structural observation that carries the claim — every published quality "SLO" thresholds a distribution into a rate first and then applies unchanged classic machinery, and none addresses correlated rather than independent burn — is the actual intellectual contribution and it is sound. Ref-5-3 even supplies safe and unsafe stage wordings, which is exactly the right discipline.

**Two things to fix before it goes on stage.**

First, **name the nearest prior art out loud.** The six-SLO decomposition is the closest published attempt and findings 5 refers to it anonymously as "the most concrete published attempt found"; only ref-5-3 names it (futureagi.com, a vendor blog). A whitespace claim that cannot name its nearest neighbour sounds like it did not look. Naming it — and crediting its own honest caveat that only five of its six are classical SLOs — makes the claim stronger, not weaker, and pre-empts the obvious room objection.

Second, **the search trail is four queries.** That is adequate for a bounded, hedged claim and completely adequate given ref-5-3's careful "if you have one, I want to see it" wording. It would not survive a claim stated as "nobody has done this" — which ref-5-3 already marks unsafe. Two additional angles would cheaply harden it: SRE-literature venues specifically (SREcon proceedings, the Google SRE workbook's own treatment of non-binary SLIs) and the ML-monitoring literature's distributional drift work, which is the most likely place a distributional formalism would already exist under a different name. ~30 min. **[nice-to-have]** given the current wording; it becomes [blocks-slide] if the outline hardens the wording.

**Overall: assert both, with the wording ref-5-3 already supplies for the second, after the repo check for the first.** Neither needs another research pass to be honest; both need one small act of diligence to be safe.

---

## 6. Recommended actions, in priority order

Assumes four days, with outline drafting starting immediately and slides after. Effort estimates are working time, not elapsed.

### Before the outline is drafted (today)

| # | Action | Why | Effort |
| --- | --- | --- | --- |
| A1 | **Decide the cut.** Which two broken-contract acts run at depth and which two are named in a sentence; whether the cold open is three scenarios or two; which of the five competing closing moves survive. | §1.1 — the corpus supports ~2x the runtime and the outline cannot be drafted without this. Not researchable. | 30 min of decision, no research |
| A2 | **Resolve the scenario-2/3 structure question.** Given §1.2 and §1.3, choose: research scenario 2's positive vision, fold 2 and 3 together, or restructure the cold open. Folding 2+3 solves the runtime problem simultaneously and is the recommended default. | §1.2, §1.3 | 15 min of decision |
| A3 | **Ask the speaker for the stale-feature story** and the other §4 items, in one message, now. | The story is the callback act's spine and has the longest turnaround of any dependency. | 10 min to send |
| A4 | **Record the ladder resolution** (Google's on screen, findings 4's rungs as evidence) in the outline. | §3.3 — two docs actively disagree; the outline is where it gets settled. | 5 min |

### Before slides (day 1–2)

| # | Action | Why | Effort |
| --- | --- | --- | --- |
| A5 | **Verify C1 — the OpenAI quote** in a real browser. | Highest embarrassment-per-minute item in the deck; it is the pivot line of an entire act. | 10 min |
| A6 | **Reconcile the Uber cost contradiction** (§3.2) and settle C3's attribution. | Two beats depend on it — the throughput honesty counterweight and the cost-as-telemetry callback. | 30 min |
| A7 | **If scenario 2 is kept as its own beat: one targeted research pass** on the remote-agent-workplace positive vision — cloud dev environment / remote sandbox adoption, agent-to-agent team workflows, shared task-system integration. | §1.2. The only genuine evidence hole worth spending runway on. | 60–90 min |
| A8 | **Decide replay: research it or delete the word** from the target picture and the ladder mirror axis. | §1.5 — currently a named component with nothing behind it. | 45 min to research, or 0 to delete |
| A9 | **Verify C7 (Anthropic swarm primary URL) and C4 (CircleCI; drop LinearB as redundant with METR).** | Both will end up on slides; C7's branch-name anecdote almost certainly will. | 30 min |
| A10 | **Settle the wording on C5 and C6** — cost anecdotes attributed to their blogs, Microsoft licence claim dropped, Intercom presented as a marketed-vs-reported gap. | Wording decisions, not verification; cheap insurance against a hostile question. | 15 min |

### Before the deck goes out (day 3)

| # | Action | Why | Effort |
| --- | --- | --- | --- |
| A11 | **Check the OTel GenAI semconv repo** for any release, tag or merged multimodal convention. | §5.1 — the claim is accurate but time-decaying, and it is asserted in front of OTel people. | 15 min |
| A12 | **Name futureagi's six-SLO decomposition** on the quality-SLO whitespace slide as the nearest prior art. | §5.2 — naming the nearest neighbour strengthens the claim. | 5 min |
| A13 | **Re-check the Signals programme** (C11) and the ITBench-AA leaderboard (C10). | The handoff names four talks by speaker and slot; leaderboards move. | 15 min |
| A14 | **Add a superseded note to findings 1** pointing at findings 8. | §3.1 — corpus hygiene so nobody re-opens a closed gap. | 2 min |

### Explicitly not recommended

- **More landscape research.** Findings 4 and 7 are complete and the talk cannot fit what they already contain.
- **Filling scenario 3's positive vision by searching harder.** §1.3 — the evidence probably does not exist publicly; restructure instead.
- **Researching Google's A2A protocol, Monitorama/o11yfest, or governance depth.** All either covered incidentally in their load-bearing form or resolved as genuine absences (findings 7).
- **A fifth autonomy ladder.** §3.3.
