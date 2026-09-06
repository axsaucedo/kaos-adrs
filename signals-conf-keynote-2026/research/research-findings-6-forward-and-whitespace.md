# Findings 6 — Forward look and prior-art whitespace

Area 6 of the [proposed research](proposed-research.md). Light pass, ~30 min, web-only. Refs: [6-1 programme](research-ref-6-1-signals-2026-program.md), [6-2 autonomy ladders](research-ref-6-2-autonomy-ladders.md), [6-3 predictions/skeptics/economics](research-ref-6-3-predictions-skeptics-economics.md).

## The finding that reframes the area

The keynote's slot is not a free variable. Signals Berlin 2026 (10–11 Sep, Kulturbrauerei, inaugural edition, organised by Heinrich Hartmann) has **four keynotes**, and the Zalando one — "The New Failure Modes: Observability in the Age of AI Agents" — is **the first session of the conference, Thursday 09:15**. The other three are:

- **Charity Majors** (Honeycomb, Thu 13:15) — "What Handcrafted Servers Taught Us About Handcrafted Code"
- **Alex Palcuie** (Anthropic, Fri 09:15) — "Can Claude Fix Itself? Using LLMs for Incident Response"
- **Niall Richard Murphy** (Ciroos, Fri 15:30, **closing**) — "What AI & Observability are going to do to your uptime"

The speaker also sits on the Thursday 16:00 panel with Majors, Murphy, Schäfer, Lenke and Novakovic.

This has three consequences the forward-look decision must obey:

1. **The forward look cannot be a finale.** Murphy closes the conference with the forward look on uptime, as the CEO of an AI-SRE company. An opening keynote that spends its last ten minutes on grand predictions is delivering Murphy's talk 30 hours early, worse-sourced, and then sitting next to him on a panel.
2. **Direction B is claimed and should be conceded deliberately.** Palcuie has the incident-response-by-LLM story with an Anthropic-scale case study. The exploration doc's "Two-Way Mirror" spine assumes both directions are the speaker's to cover; the second half is now better spent *setting up* Palcuie than competing with him.
3. **The throughput act must be a frame, not the argument.** Sylvain Kalache's "10x more code 20x more incidents?" (Fri 10:45, Rootly AI Labs) is Area 2's exact thesis as a standalone talk. Stating the throughput/incident juxtaposition briefly and letting Kalache prove it is stronger than pre-empting it with the same data.

The upside of opening: an opener that *names the problem space* gets its taxonomy quoted back for two days, in other talks and on the panel. That is a bigger prize than owning the closing prediction, and it is only available to this slot. **Design the ending as a handoff, not a summation.**

## Format A — Predictions

**Material available.** Bullish: 70% of enterprises running agentic AI in I&O by 2029 (from <5% in 2025); 85% using AI SRE tools by 2029; human-in-the-loop falling from 95% to 40% of IT-ops workflows by 2028 — all from *Gartner Predicts 2026: AI Agents Will Reshape Infrastructure & Operations*, but reached only through secondary/vendor distribution, so verify before attribution. Primary and strongest: **guardian agents capture 10–15% of the agentic AI market by 2030** (Gartner newsroom, June 2025) — the market forecasting that agents-watching-agents is a major category, i.e. the talk's own thesis with a number on it.

Skeptical counterweight, from the same firm: **over 40% of agentic AI projects cancelled by end of 2027** (cost, unclear value, inadequate risk controls). Plus the practitioner consensus — most AIOps is deduplication relabelled; task-specific agents work while general-purpose AI SRE does not; vendor 50–70% automation figures hold only in greenfield Kubernetes with modern telemetry; the agent narrows hypothesis space by searching rather than by knowing, so the MTTR gap appears in the *novel* incident, not the routine one.

**Verdict.** Strong as *material*, weak as *structure* here. It repeats the SRECon MLOps keynote's own move (self-plagiarism the returning audience will clock), it competes head-on with Murphy's closer, and predictions age badly in a talk the speaker may reuse. **Keep the content, reject the format.** The one beat worth keeping is the Gartner-vs-Gartner pairing — 85% adoption and 40% cancellation on one slide — because it buys credibility cheaply with a skeptical room.

## Format B — Autonomy ladder

**Already claimed, at the top of the market.** Google SRE has published **"SRE AI Autonomy Levels"** (Papapanagiotou, Malesevic, Heiser, Meshenberg; sre.google): L0 manual → L1 assisted → L2 partial (actuates, needs explicit approval) → L3 high (detects/decides/acts for well-defined scenarios) → L4 full (devises and executes action sequences, adapting in real time). It is two-dimensional — each level assessed across **Monitor, Investigate, Mitigate, Actuate, Self-Direct** — and framed as "not a binary switch; it is a structured journey" with authorization gates requiring demonstrated competence.

Lesser ladders exist (Radar HQ's L0–L3 Kubernetes ladder with its useful "3am test"; a restriction-ordered L0–L6 permission ladder; a pricing-axis L0–L3) but none competes with the Google one for this audience.

**Verdict.** Inventing a fifth ladder is the single worst available move — it would read as a weaker restatement of a Google SRE publication in front of people who have read it. **But the extension is genuinely unclaimed**: every published ladder describes what the *agent* is permitted to do at each rung, and none specifies **what you must be able to observe before you are allowed to climb**. The mirror axis — the observability substrate each rung demands (trace granularity, memory provenance, identity and delegation chains, replay, evals-as-monitors, cost as a signal) — is exactly the speaker's component-deep-dive material, and it turns a borrowed framework into an original contribution while paying respect to the original.

Sharpened by the trust research: the more capable the automation, the more the overseeing human's skill and situation awareness degrade, and explanation-based oversight can *increase* inappropriate trust. So the mirror axis is not just "more telemetry per rung" — **each rung degrades the observer, so the substrate must compensate for a human getting worse at the job by design.** That is the line that makes the ladder the speaker's rather than Google's.

## Format C — Architectural target picture

**Material available.** A genuinely convergent architecture across Fiddler, IBM, Speakeasy, Atlan, obot.ai and Galileo's open-source Agent Control: agents in a **data plane**, above them a **control plane** of model/agent registry, runtime policy engine evaluating every action pre-execution, governed context/metadata layer, end-to-end observability and audit trails, identity and access control, and an AI gateway for enforcement. OpenTelemetry has graduated and its KubeCon Japan 2026 keynote (Sharma, Young) explicitly named "the next era of agentic observability".

**Verdict.** The most *thesis-shaped* option and the best fit for an opener — a target picture is a frame others fill in, which is precisely what an opening keynote wants. But the diagram itself is now vendor boilerplate, and the line "observability is the control plane that turns autonomous behaviour into measurable, auditable outcomes" appears verbatim across marketing pages. It only wins if it is **specific where vendors are generic**: identity and delegation chains, memory provenance and poisoning, replay, evals-as-monitors, cost-as-signal — i.e. built out of the failure modes the talk already spent 25 minutes establishing, rather than presented as a clean architecture slide.

## Recommendation

**Hybrid, weighted to C as the frame and B as the take-home, with A reduced to a two-line sign-off. Roughly 6–8 minutes total.**

1. **Target picture as the frame (C, ~3 min).** Derive it, don't declare it: each of the three opening scenarios and its failure mode has already implied a missing control-plane component (memory provenance, identity/delegation, semantic traces, evals-as-monitors, cost-as-kill-switch). Assemble the picture from the wreckage on stage. It is the same components the middle acts covered, so it costs almost no new content.
2. **Ladder as the take-home (B, ~3 min).** Put Google SRE's L0–L4 on screen, credited. Then add the missing axis: what you must be able to see before you may climb each rung, and the observer-degradation argument for why the requirement gets *steeper* than linear. This is the Monday-actionable artifact — the audience can locate themselves and identify the specific telemetry gap blocking their next rung.
3. **Predictions as sign-off only (A, ~1 min).** Two numbers, not a section: guardian agents at 10–15% of the market by 2030, against 40% of agentic projects cancelled by 2027. Both true, and the tension between them is the honest forward look.
4. **End on a handoff, not a summation.** Explicitly name what the next two days will answer — Palcuie on whether the loop can close, Murphy on what it does to uptime, Kalache on whether the incidents really scale with the code. This costs 30 seconds, is unmistakably generous rather than deferential, makes the panel easier, and is the move only the opening keynote can make.

Supporting material to place earlier rather than in the close: the economics angle works best as a **failure-mode signal** in the middle acts, not as a forward-look topic — at $500–$2,000/engineer/month (the Uber Claude Code datapoint: 32%→84% adoption Dec 2025→Mar 2026, annual AI budget exhausted by April), spend is the earliest observable symptom of a looping agent, and it is the one signal already instrumented everywhere and routed to finance instead of to on-call.

**Fallback if the gate prefers a single format:** C alone. It is the only one of the three that is unclaimed *in the room* and structurally correct for an opener.

## Prior-art table

### In the room (highest-stakes overlap)

| Talk | Speaker / venue | Angle claimed | Implication |
| --- | --- | --- | --- |
| What Handcrafted Servers Taught Us About Handcrafted Code | Charity Majors, Honeycomb — Signals Thu 13:15 keynote | AI-generated code vs. maintenance models; immutable-infra analogy | Avoid the craftsmanship/maintainability lens entirely; her analogy is better-owned by her |
| Can Claude Fix Itself? Using LLMs for Incident Response | Alex Palcuie, Anthropic — Signals Fri 09:15 keynote | Direction B, with a first-party case study | Concede Direction B deliberately; set it up, name it as the open question |
| What AI & Observability are going to do to your uptime | Niall Murphy, Ciroos — Signals Fri 15:30 **closing** keynote | The forward look on reliability, by an AI-SRE founder | **Hard constraint**: do not deliver a competing prediction finale |
| 10x more code 20x more incidents? | Sylvain Kalache, Rootly AI Labs — Signals Fri 10:45 | Throughput vs. incident-rate — Area 2's thesis | Use throughput as frame only; let him carry the proof |
| Safety in closed-loop AI SRE | Panagiotis Moustafellos, NOFire.AI — Signals lightning | Closed-loop safety | Minor; keep the loop-safety claim short |
| Why coding-agent harnesses don't fit RCA | Omid Gosha, Ewake — Signals lightning | Harness/RCA mismatch | Minor |
| The era of autonomous software delivery (Herogen) | Rodrigue Schäfer, Delivery Hero — Signals Thu 15:30 | Autonomous delivery in production | Scenario 3 ("agents orchestrating end-to-end") gets a real example downstream — reference forward rather than over-argue |

### Adjacent venues

| Venue / item | Angle claimed | Whitespace left |
| --- | --- | --- |
| Charity Majors, "My (hypothetical) SRECon26 keynote" (charity.wtf, Mar 2026) | Public conversion narrative: AI is radically changing how we build software; SREs who built guardrails are the right people to build AI's guardrails; swim out to meet the change | The *guardrails* framing is now hers and widely read. Do not re-argue "SREs should embrace AI" — assume it. Whitespace is the concrete substrate beneath the guardrails |
| SREcon25 Americas — "Observability for LLMs: Understanding What's Happening Under the Hood" (Salman Munaf, TikTok) | LLM tracing internals | Single-model, not multi-agent; agent-to-agent and delegation-chain telemetry unclaimed |
| SREcon25 EMEA — large-scale AI/ML systems reliability; running an LLM-feature platform (John Lunney, Google) | Reliability *of* AI infra; LLMs entering the reliability toolkit | Infra-level, not agent-behaviour-level |
| KubeCon EU 2025 — "Deep Dive To AI Agent Observability" (Guangya Liu, IBM; Karthik Kalyanaraman, Langtrace) | OTel-based agent tracing | Instrumentation mechanics; failure-mode taxonomy and control-plane framing not claimed |
| KubeCon EU 2025 keynote — "AI Enabled Observability Explainers" (Vijay Samuel) | Direction B, narrow | — |
| KubeCon Japan 2026 keynote — OTel graduation, "next era of agentic observability" (Alolita Sharma, Ted Young) | The standards body claims the direction | Direction is claimed at slogan level; the *content* of what to instrument at each autonomy rung is not |
| Google SRE — "SRE AI Autonomy Levels" (sre.google) | The ops autonomy ladder, L0–L4 × 5 functions | Cite it; the observability-substrate mirror axis is unclaimed |
| Vendor control-plane literature (Fiddler, IBM, Speakeasy, Galileo, Atlan) | The control-plane diagram and the "observability is the control plane" line | Generic. Whitespace = specificity: identity/delegation, memory provenance, replay, evals-as-monitors, cost-as-signal |
| Monitorama / o11yfest | No relevant agentic-observability keynote surfaced in this pass | Under-searched — see gaps |

### The whitespace, stated positively

1. **Failure-mode taxonomy for agentic systems, told as an operator.** Everyone else at Signals has one failure story or one product; nobody is presenting the map. The keynote title already promises this, and the slot makes it stick.
2. **The observability substrate per autonomy rung** — the mirror axis on Google's ladder, sharpened by observer degradation.
3. **The MLOps-decade callback.** Nobody else at Signals can make it; the audience overlaps SRECon EMEA; and "the stale feature silently fixed → millions in uplift — outage or improvement?" is a durable framing of the core problem (correctness is a distribution, not a status code). It also directly sets up Ehsan Khodadadi's "When 200 OK Is Not OK" two hours later.
4. **Cost as an operational signal**, not a FinOps concern — unclaimed across the whole programme.
5. **Agent identity, delegation chains and memory provenance as observability primitives** — unclaimed at Signals and thin at KubeCon/SREcon; and it is the speaker's own published territory.

## Gaps and caveats

- Monitorama and o11yfest were not properly covered — one search returned nothing relevant and time ran out. Low risk (neither is this audience's centre of gravity) but the prior-art table is incomplete there.
- The three headline Gartner I&O numbers (70%/85%/40%-HITL) come from secondary distribution of *Predicts 2026*, not the primary document. **Verify before putting a Gartner attribution on a slide.** The guardian-agent and project-cancellation figures are from primary Gartner newsroom pages.
- The Uber Claude Code cost figures came via a secondary blog; Area 2 may hold the primary source, and they should be reconciled.
- Signals abstracts were captured from the programme page and are summarised, not verbatim; slot times should be re-checked closer to the date since programmes move.
