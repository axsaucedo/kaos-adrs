# Findings 8 — Mining the SREcon25 EMEA MLOps talk for the Signals 2026 callback

Source: `research-mlops-talk-srecon.md` — full auto-captioned transcript of **"MLOps 2025: A Journey into the Past and the Future"** (Alejandro Saucedo, SREcon25 EMEA). ~24 minutes of talk plus ~5 minutes of Q&A. Timestamps below are the transcript's own. Quotes are near-verbatim from auto-captions: wording is faithful, punctuation and obvious ASR artefacts (`Salando` → Zalando, `chaos` → KAOS, `cloud code` → Claude Code, `Mythos` → likely a model-release name) are cleaned up. Companion to [findings 1](research-findings-1-own-material.md), which flagged this talk as unretrievable, and [findings 6](research-findings-6-forward-and-whitespace.md), which sets the opener-not-closer constraint.

**Headline for the speaker:** the transcript resolves gap #1 and #3 from findings 1 but **does not resolve gap #2 — the "stale feature silently fixed → millions in uplift" story is not in this talk in any form** (see section 2). It also raises a new, load-bearing collision: the talk already presented an **agentic-stack component diagram** to this audience, which is the same artefact findings 6 recommends as the new keynote's Format C frame.

Two dating oddities worth a glance: at 10:05 he says *"fast forward to 2026, we kind of still haven't figured it out"*, while at 17:37 he says *"that is the story so far, right, all the way to this year, well, 2025."* Either a misspeak or this recording is a re-delivery. Also, the Zalando figures quoted on stage (18bn EUR GMV, 61m customers, 2m articles) will need refreshing if reused.

---

## 1. Structure and moves

### The shape

A **three-era retrospective → predictions-by-year → reflections** arc, with a Back to the Future framing device (*"jump into my DeLorean"*, 2:37) and, by his own announcement, *"a lot of AI generated pictures throughout the presentation"* (2:09). Total ~24 min, so roughly: 2 min open, 15 min retrospective, 4 min predictions, 2 min reflections, 30 s close.

| # | Act | Time | What it does |
| --- | --- | --- | --- |
| 0 | Opener | 0:05–2:33 | Two-stage show of hands, credentials, Zalando scale, hiring plug, roadmap slide |
| 1 | **Genesis** (~2015–2017) | 2:33–7:56 | Lifecycle begins at deploy; hidden-technical-debt paper; Michelangelo/SageMaker/TFX; his own 2017 blueprint; "FLAWED ML"; security emerges |
| 2 | **Messy innovation** (2018–2022) | 7:56–12:46 | "Golden rush of MLOps"; vendor-landscape explosion; the serving race; real-time ML as the unsolved problem; COVID as accelerator; consolidation |
| 3 | **LLMOps era** (2023–2025) | 12:46–17:37 | Agents defined; boring data returns; protocol explosion; security déjà vu; the agentic-stack diagram; the survey reality-check |
| 4 | **Predictions** | 17:37–21:38 | 2027 / 2030 / 2033 / 2035, ranked high/medium/low confidence |
| 5 | **Reflections** | 21:38–23:44 | Proportionality; the funnel argument; the complexity-vs-scale wave |

### The signature moves

- **The two-stage show of hands.** *"Raise your hand if you have ever operated a production system… And then raise your hand if you have operated a production machine learning system… Okay. So there's a lot of pain in the room."* (0:17–0:44) The escalation is the joke; the second hand-count is smaller and that is the point.
- **The recurring reality-check.** Three times he interrupts his own progress narrative to say the core problem is unsolved: real-time ML (*"fast forward to 2026, we kind of still haven't figured it out"*, 10:05), ML monitoring (*"as of today still not cracked… there's not a single silver bullet"*, 11:26), and the survey (*"we are still not there, right? We're still very far"*, 16:56). This is the talk's credibility engine and is worth carrying forward as a *pattern*, not as the same three examples.
- **Era-naming.** He owns "genesis / messy innovation / consolidation" as a repeatable wave, and coins **"autonomops / autonomous ops"** for the stack after LLMOps (20:08).
- **Self-deprecating hedge before the risky section.** *"This is something that I don't really do very often, right? Because I probably will get 90% of this wrong. But why not, right?"* (17:44)
- **Deferral to other talks.** *"So that's an entire talk in itself"* is used twice (15:35 on agentic security, 22:21 on org shapes) as a compression device. This is directly reusable for the Signals handoff ending.

### Sequel vs. do-not-repeat

**Do not repeat (self-plagiarism risk to the overlapping audience):**

1. **The predictions-by-year finale.** Already forbidden by findings 6 on programme grounds (Murphy's closer); the transcript confirms it is also his own recent move, with the year headings and the confidence ranking. Doing it again 11 months later is the most visible possible repeat.
2. **The three-era retrospective arc as a spine.** The new keynote can *reference* the eras in 60 seconds; it cannot re-walk them.
3. **The DeLorean / time-travel device.** Signature and memorable — reusing it makes the new talk read as the same talk.
4. **The vendor-landscape explosion slide** ("how it started → this", 8:14) and the wave diagram (emergence → messy innovation → consolidation, 23:39).
5. **The agentic-stack component diagram (15:55–16:35).** *Highest-stakes collision.* He already showed the target picture — agent orchestration (naming KAOS), MCP routers/protocols, guardrails and moderation, LLM gateways, model orchestration, hardware scheduling, observability, security and metadata — and explicitly said *"that I presented last year. I think it's going to evolve soon."* Findings 6 proposes exactly this diagram as Format C, the frame of the new keynote. It is still the right choice, but **only if it is visibly the evolution he promised**: derived from the failure modes on stage, with the observability components (identity/delegation, memory provenance, replay, evals-as-monitors, cost) broken open rather than sitting as one box labelled "observability". The line *"I said last year this would evolve; here is how"* turns the collision into a payoff.

**Sequel-able (his own, unclaimed by others at Signals, and load-bearing for the new thesis):**

1. **The funnel argument (22:30–23:12)** — the single strongest callback in the talk, and the seed of the new keynote's thesis. Verbatim below in section 5. It says: tooling exploded at the top of the funnel (writing code) and stayed immature at the bottom (testing, operating), and *that* is why the productivity gains do not show up. The new keynote is the bottom-of-the-funnel talk he called for.
2. **The security déjà vu.** OWASP ML Top 10 and the Linux Foundation ML security committee in 2017 → OWASP agentic taxonomies (data poisoning, memory poisoning) in 2025. "We have seen this movie before, at model scale" is a structure he already established, so extending it to agent scale reads as continuity, not repetition.
3. **The survey stat as a scoreboard.** 50% of organisations with no ML monitoring is the most quotable number in the talk and the perfect setup for "and now we are asking those same organisations to observe agents."
4. **The Skynet retort** (Q&A) — the humility anchor for a room that will hear three more AI-ops talks after this one.
5. **The "vertical slice" explanation** (10:30) of why agentic systems progressed faster than general ML serving — a genuinely non-obvious analytical point, delivered once, in passing, and worth promoting.

---

## 2. The "stale feature silently fixed → millions in uplift — outage or improvement?" story

**Not present. Confirmed absent, not merely paraphrased away.**

The full transcript was read and separately grepped for `stale`, `uplift`, `feature store`, `million`, `outage`, `incident`, `silently`, `bug`, `revenue`, `A/B`, `experiment`. The only hits are Zalando's "61 million customers / 2 million articles" (0:53), "MLflow being experiment tracking" (4:67), "experimentation to production" (5:31), and "automation on experimentation" (Q&A). There is no anecdote of any kind about a broken or stale feature, no story about a fix producing a business uplift, and no "was that an outage or an improvement?" framing anywhere in the talk or the Q&A.

The nearest conceptual neighbours — none of which is the story:

- **Silent degradation as a category, not a narrative** (3:07): *"once your model is deployed, once the first outliers start appearing, once your models start drifting and your accuracy starts falling and once you actually realize that you need to supersede that model — that model has, quote unquote, expired and is no longer fit."*
- **Hidden feedback loops**, named only as a bullet from the technical-debt paper (3:52): *"the data dependencies, the hidden feedback loops, configuration debt, entanglement."*
- **The monitoring gap** that would let such a thing go unnoticed (16:56): *"50% of organizations without machine learning monitoring."*

**Consequence for the keynote.** Findings 1's gap #2 stands unchanged: the anecdote exists only as the speaker's own note in `proposed-research.md`. It cannot be introduced as *"as I told you at SREcon"* — the returning audience has not heard it. It works perfectly well as *new* material framed as *"here is a story I did not tell you last year"*, and it is still the best available carrier for "correctness is a distribution, not a status code" and the setup for Khodadadi's "When 200 OK Is Not OK". But the story itself, its numbers, and its resolution must come from the speaker.

---

## 3. Failure-mode examples told in the talk

**The important finding here is negative and useful: this talk contains no war stories.** There is not a single incident narrative, no named outage, no "at 2am we discovered…", no customer impact anecdote. Failure appears exclusively as *taxonomy* — categories, bullet lists, and cited papers — and the first-person material is about the difficulty of building platforms, not about systems breaking.

That is good news twice over. There is essentially zero risk of retelling a story the room already heard, and the new keynote's failure-mode taxonomy will be the concrete counterpart to a talk that stayed abstract — which is exactly the whitespace findings 6 identified.

What *is* there, and how each maps to an agent-scale sequel:

| Failure material in the SREcon talk | Verbatim anchor | Agent-scale sequel |
| --- | --- | --- |
| **The lifecycle does not end at training** | *"The life cycle of a machine learning model doesn't finish once you train them. It actually begins once you train them and once you start using them."* (2:57) | The agent lifecycle does not end at deploy either — and unlike a model, it changes behaviour without a redeploy |
| **Drift and expiry** | *"Once the first outliers start appearing, once your models start drifting and your accuracy starts falling… that model has expired and is no longer fit."* (3:09) | Silent behavioural drift with no retraining event to point at: prompt, tool, memory and model all move underneath you |
| **Hidden technical debt** (Sculley et al.) | *"Machine learning is that tiny little blip… and the operations around it is what is needed to actually drive the value."* Plus *"data dependencies, hidden feedback loops, configuration debt, entanglement."* (3:35–4:00) | The same diagram redrawn for agents: the model call is the blip; the orchestration, memory, identity and tool surface are the rest |
| **"FLAWED machine learning"** — his own coinage | *"When you put machine learning in production, the challenges that you face are much harder than the ones you would face with traditional software. Not just because we have probabilistic systems, not just because you have complex data dependencies, complex graphs and also reproducibility considerations around your code, data and configuration — but also you have security risks."* (6:42–7:13) | The cleanest reusable list: probabilistic + dependency graph + reproducibility + security. Agents add non-determinism *per run*, delegation chains, and memory as a fourth mutable input |
| **Artifact-level injection** | *"You have challenges of potential injection at the artifact level."* (7:15) | The direct ancestor of prompt/tool/memory injection — a one-line "we have seen this movie" beat |
| **ML security formalised in 2017** | Linux Foundation ML security committee he started in 2017, *"in a timely manner after OWASP published their first ML top 10."* (7:33–7:49) | The 2025 OWASP agentic taxonomy is the same move, eight years later, for the same reason |
| **Agentic security taxonomy** | *"Data poisoning, memory poisoning, etc… that's an entire talk in itself."* (15:33) | Memory poisoning is where findings 1's own material (0.1% poisoned memory → >80% attack success) goes; he named the category and deferred the content |
| **The regression warning** | *"One ask that I have is: let's please not make SQL injections cool again, right? As we've started to see a little bit of an emergence of that, and that's a trend that we don't want."* (15:41) | Best single line in the talk for the "old failure modes returning through new interfaces" beat |
| **Real-time ML never solved** | *"This is where I was hitting my head the longest… fast forward to 2026, we kind of still haven't figured it out."* (9:31–10:05) | We are now building autonomous systems on top of a serving layer we never standardised |
| **The "free food" problem** | Science teams should go to production *"in a way that is consistent, standardized, and that you get all the free food by not having to have all of these customized custom FastAPI wrappers every time."* (9:46) | Every agent framework is currently a custom wrapper again |
| **Monitoring never solved** | *"Machine learning monitoring is another of those areas that as of today still not cracked. There's not a single silver bullet that will just be plug and play."* (11:24) | The setup line for the whole Signals keynote |
| **The survey** | *"We still have about 50% of organizations without machine learning monitoring… 50% none."* (16:58, 17:31) | The scoreboard number |
| **Model-release risk take** | On a major model release: *"I had a bit of a controversial take… yes, the next model, but all of the potential risks were already in place… many of the cyber security vulnerabilities would have also been identified through less powerful models."* (14:38–14:56) | Capability is not the risk driver; access and autonomy are. Useful to pre-empt "but the models are getting smarter" objections |

---

## 4. Predictions made in the talk — and a scorecard for a returning audience

Framed as *"what's going to happen in the next 10 years… of not just MLOps but production ML"*, ranked high / medium / low confidence, hedged with *"I probably will get 90% of this wrong."*

**2027 — near term**

- Most organisations will have hired ML operations engineers.
- At least one personal agent introduced across the developer ecosystem, *"and maybe even non-technical."*
- (Marked less probable) A unified standard for ML monitoring emerges — with an explicit shout-out: *"I want to give a shout out to OpenTelemetry as they are now introducing at the very least standards for GenAI telemetry, and we're starting to see some great advances there."*
- LLMOps heterogeneity peaks *"next year"*, consolidation begins.
- Median time to production drops below one month (survey baseline: still more than a month, *"sometimes three months, sometimes six months… to me that is absolutely crazy"*).

**2030 — "LLMOps unifies"**

- Most organisations have a central ML platform, built or bought.
- **Inference subsidies stop; cost per token peaks.** *"This means the amount we pay for our Claude Code tokens right now is not the full pay, because there's a lot of backing behind that. I mean, maybe, maybe not — but my prediction is indeed that we'll see a little bit of that."*
- Self-service models explode in popularity.
- **A new stack emerges** — *"I don't know how to call it. Autonomous ops, autonomops, I don't know."*
- ML monitoring becomes ubiquitous through standards, *"hopefully 90%"*; **MLSRE** appears as a role.

**2033 — "operations for autonomous systems"**

- The autonomous-ops stack standardises. Glimpses already visible: *"even within our group we saw some interesting projects with auto research applied — the real AutoML."*
- Intelligent progressive rollouts, self-healing systems, root-cause analysis and system optimisation *"finally started to be done through — maybe not agents, but agentic augmentation."*
- MLOps and LLMOps stacks converge.

**2035 — *"you're making stuff up, it's too far into the future"***

- Self-healing systems commoditised; **the next bubble** — *"everybody starts talking about self-healing systems in Christmas dinners with the family."*
- Autonomous rollouts reach mass adoption.
- GPU and inference costs optimised.
- *"And still waiting for AGI."*

### Scoring them eleven months on — the opener move

A short, honest scorecard is the strongest available return-audience opener: it is humble, it is unmistakably *his* (nobody else can score these), it cannot be delivered by any other speaker at Signals, and it earns the right to make new claims. Roughly 90 seconds, four items, at most one slide. Candidate reads, to be verified against findings 2/4/6 before the stage:

| Prediction | Read at Sep 2026 | Why it is a good beat |
| --- | --- | --- |
| Personal agent across the developer ecosystem by 2027 | **Right, and early.** Coding agents are past the "one per developer" mark well ahead of schedule | Cheap win; sets up "and the ops layer did not keep pace" |
| Unified monitoring standard (marked *less probable*) | **Trending right.** OTel graduated and its KubeCon Japan 2026 keynote named "the next era of agentic observability" (findings 6) | "I hedged this one and I should not have" — generous to the OTel people in the room |
| Cost per token peaks / inference subsidies stop — **filed under 2030** | **Direction right, date badly wrong.** $500–2,000/engineer/month and Uber exhausting its annual AI budget by April (findings 6) put the squeeze ~4 years early | The best of the four. Wrong-by-four-years is more interesting than right, and it hands straight to the new keynote's "cost is an operational signal, not a FinOps line item" argument |
| Self-healing / agentic RCA — filed under 2033 | **Arriving now.** An entire Signals track, including Palcuie on Friday | Perfect handoff: "I gave this seven years; it got 11 months. Alex will tell you tomorrow whether it works" |

Leave the 2035 items alone — too far out to score, and re-listing them re-runs the predictions move.

---

## 5. Quotable lines and recurring vocabulary

Worth deliberately echoing (the SREcon-overlapping room will recognise them):

- *"So there's a lot of pain in the room."* (0:42) — the two-stage show-of-hands payoff.
- **"Flawed machine learning"** (6:44) — *"the acronym is better, right?"* His coinage for production ML's compounded failure surface.
- *"Machine learning is that tiny little blip… and the operations around it is what is needed to actually drive the value."* (3:42)
- *"Fast forward to 2026, we kind of still haven't figured it out."* (10:05) — on real-time ML.
- *"There's not a single silver bullet that will just be plug and play."* (11:28) — on ML monitoring.
- *"50% none."* (17:31) — the survey punchline, delivered as two words over a chart.
- *"The comet that we were not expecting"* (12:46) — GenAI.
- The agent definition, deliberately deflationary (13:10): *"Somebody thought about the idea: why don't we take a model that is already connected to a system, but instead we just put it on a loop and we allow it access to other things. A little bit more involved than that, right — but at the end this started unlocking a lot of opportunities."*
- *"The boring data"* (13:32) — his term for the unglamorous data foundations GenAI dragged back into fashion; *"how do we make sure that we avoid this garbage in, garbage out"*. Rhymes with his published *"let's make the memory layer boring so that the agents can be fun"* (findings 1) — the two together make a coherent "boring substrate" through-line.
- *"There's all of the letters of the ABC — there's MCP, there's A2A, blah blah blah."* (14:11) — on protocol proliferation.
- *"Let's please not make SQL injections cool again."* (15:41)
- **"Messy innovation"** and the wave: *"first it emerges, you have your messy innovation, you have then your consolidation."* (23:39)
- **"Autonomops / autonomous ops"** (20:08) — his own name for the post-LLMOps stack, offered tentatively. The new keynote can either adopt it or retire it on stage; either is a good beat.
- **The funnel argument**, near-verbatim and the most important passage in the talk (22:32–23:12): *"There's a lot of things happening throughout the software development pipeline — writing code, testing, operating. There's a lot of tools that are emerging for producing code at the top of the funnel, but there's not as much at the bottom of the funnel. So that's why we're not seeing increases of productivity gains — that and other reasons. As you go down that funnel, you start seeing less and less maturity on those tools. So a call to action to us all is: how can we invest in the tools that are needed to accelerate the end to end, and make the humans happy again so that they are not just reviewing code — they're also creating things."*
- Proportionality (21:42): *"Not all data science teams need to have fancy end-to-end machine learning operations platforms. It has to be relative to the maturity of the stack."*
- **The Skynet retort** (Q&A, on "what if AI becomes autonomous enough to deploy itself"): *"I look at the current state of production machine learning through the survey and we haven't even reached beyond 50% of production machine learning monitoring — and you're telling me that there's going to be a Skynet that just self-heals itself when they don't even understand what's going wrong?"* Followed by the reframe: *"That just means that you enable your scientists and your domain experts to operate at the next level of abstraction. For me the real question is: what can we build at that next level of abstraction? It's not how can this AI just replace absolutely everything."*
- **On chat interfaces** (Q&A): *"The future is not a chatbot. That would be a very sad future. I think this is just a stepping stone, which is just going to be legacy. We're going to look back at it and be like, oh my god, that was that boring 1990-something website."*
- **On governance** (Q&A): the EU AI Act requires an *"AI inventory"* — *"you need to know all of the machine learning applications that you have deployed. And if you ask me, that sounds basic, right? Should we know what AI models we have deployed? Yes."* An easy, funny stepping stone to agent inventory and agent identity.
- *"That's an entire talk in itself"* (15:35, 22:21) — the deferral device, directly reusable for the Signals handoff.

---

## 6. Continuity map: old-talk beats → new-keynote sections

| New-keynote section (per findings 6) | Callback beat from SREcon | Handling | Repeat risk |
| --- | --- | --- | --- |
| **Cold open** | The two-stage show of hands: *"raise your hand if you have operated a production ML system… a lot of pain in the room"* | Sequel it, don't copy it: one stage further — "raise your hand if an agent has taken an action in your production system this week" — and let the smaller count be the joke again | Medium if identical; low if escalated |
| **Returning-audience opener (~90 s)** | The 2027/2030/2033/2035 predictions | **Score four of them**, including one clear miss (cost-per-token four years early). Never re-list them | Low — scoring is the opposite move to predicting |
| **Thesis statement** | The funnel argument — tools at the top, nothing at the bottom, *"make the humans happy again"* | Promote a throwaway call-to-action into the spine: this keynote is the bottom-of-the-funnel talk he asked for | None — extending his own call to action |
| **Three opening scenarios** | Nothing to reuse: the talk has **no war stories** | Fully new material. Freedom, not constraint | None |
| **The stale-feature beat** | **Absent from the talk** | Introduce as new: "a story I did not tell you last year." Speaker must supply it | None |
| **Broken-contract acts / failure taxonomy** | "FLAWED ML" (probabilistic + dependencies + reproducibility + security); artifact-level injection; drift and model expiry; *"let's not make SQL injections cool again"* | The "we have seen this movie before, at model scale; now it is agent scale" spine. Reuse the four-part FLAWED list as the ancestor taxonomy, then show what agents add | Low — he stated categories, never worked them |
| **Memory / poisoning deep-dive** | *"Data poisoning, memory poisoning… that's an entire talk in itself"* | Cash the cheque: he explicitly deferred this on that stage. Findings 1's numbers fill it | None — closing his own open loop |
| **Identity / delegation deep-dive** | EU AI Act "AI inventory" — *"should we know what AI models we have deployed? Yes."* | Same question one level up: should we know which agents are acting, as whom, with whose authority? | None |
| **Cost as an operational signal** | The 2030 cost-per-token / inference-subsidy prediction, with the Claude Code aside | Strongest continuity beat available: same topic, four years early, and reclassified from economics to telemetry | None |
| **Target picture / control plane (Format C)** | **The agentic-stack diagram (15:55)** — orchestration incl. KAOS, MCP routers, guardrails, gateways, model orchestration, hardware scheduling, observability, security and metadata — plus *"that I presented last year. I think it's going to evolve soon."* | **Highest collision risk.** Show the old diagram, credit it as his own, then break the "observability" box open into identity/delegation, memory provenance, replay, evals-as-monitors, cost — derived from the failure modes just established. The evolution he promised, delivered | **High if re-presented as-is; low if visibly evolved** |
| **Autonomy-ladder take-home (Format B)** | *"Autonomops / autonomous ops — I don't know what to call it"* (2030) plus self-healing/agentic RCA (2033) | Adopt or retire the coinage on stage; the ladder answers the "what do you need to see before you may climb" question his prediction left open | None — the ladder is Google's, credited; the mirror axis is new |
| **Reality-check refrain** | *"50% none"*; *"still not cracked"*; *"we still haven't figured it out"* | Keep the *pattern*, refresh the *data*: half the room still had no ML monitoring, and we are now asking them to observe agents | Low if new numbers |
| **Skeptic ballast / anti-hype** | The Skynet retort and its next-level-of-abstraction reframe | Reuse close to verbatim; it is his best line and the room's calibration point before two days of AI-ops talks | None — deliberate echo |
| **Handoff ending** | *"That's an entire talk in itself"* used twice as a compression device | Turn a one-line device into the structural close: name Palcuie, Murphy, Kalache, Schäfer as the talks that answer what this one only opens | None — new use of an established habit |

### Two cautions

1. **The agentic-stack slide is the one thing that must change.** Everything else in the callback plan either extends an open loop or scores a prediction. That diagram is the only artefact the new keynote would otherwise show twice to the same people. His own line — *"I think it's going to evolve soon"* — is the permission and the obligation.
2. **The talk's abstraction level is the thing to break with.** It is a map talk: eras, taxonomies, component diagrams, no incidents. The Signals keynote's differentiation is concreteness. If the callback material starts pulling the new talk back toward taxonomy, cut the callback, not the stories.
