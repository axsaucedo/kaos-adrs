# Verification report 2 - full sweep of `01-outline.md`

Companion to `verification-report.md`, which covered the 11 pre-talk checklist items and the 4 TODO(verify) claims. This pass covers **everything else**: every remaining number, quotation, attribution, named product behaviour, and claim of absence in the outline, end to end.

Verified 2026-09-06. Primary sources only. The outline is untouched; proposed edits are appended to `correction-patch.md` as entries B9 onward.

The first pass proved the point that motivated this one. The checklist was not where the risk lived - the real errors were in places nobody had flagged. That held again here. Of the four worst findings below, none carried a warning marker in the outline, and two of them are legal or attribution claims stated with dates.

---

## Index of what changed

| Slide | Claim | Verdict |
|---|---|---|
| 3.10 | EU AI Act Art. 12 "in full application since 2 Aug 2026" | **WRONG** - deferred to Dec 2027 / Aug 2028 |
| 1.4 | Linear, "zero human in the triage rule" | **WRONG** - Linear's docs say the opposite |
| 1.2 | Pichai, ">30% of new code" | **WRONG** - no such figure; the real one is 75% |
| 1.7 / 5.4 | The Meta executor quotation | **DRIFTED** - a stitched composite in quote marks |
| 1.6 | KernelEvolve "+60% inference throughput" | **DRIFTED** - one model, not the system |
| 1.1 | "43.2M/mo -> ~90M/mo, roughly doubled" | **DRIFTED** - average against peak, two different series |
| 1.2 | Nadella, "20-30% of Microsoft's code" | **DRIFTED** - needs "in our repos" |
| 1.5 | Grab, "1,000+ internal users" | **DRIFTED** - 1,000+ monthly users of a platform |
| 1.6 | REA "doubled accuracy gains" | **DRIFTED** - doubled accuracy over baseline |
| 1.7 | The Meta control list | **DRIFTED** - five items REA, two KernelEvolve |
| 5.4 | Microsoft 1,300+ agents / 35,000+ incidents | **DRIFTED** - needs naming Azure SRE Agent |

Further entries follow below as the remaining clusters land.

---

## Confirmed without change

These were checked and need no edit. One line each, as instructed.

| Slide | Claim | Note |
|---|---|---|
| 1.1 | All 11 git-push datapoints, 80.8M to 319.8M | Exact to the decimal against the raw CSV |
| 1.1 | "+80% in the last year" | +79.97%. Not rounded generously |
| 1.1 | "five years of ~17%" | 17.07% CAGR 2020Q1 to 2025Q1, exact |
| 1.1 | EU rollup excluded to avoid double-counting | Real and load-bearing; including it gives 380.0M and a different headline |
| 1.1 | Octoverse: 35M to 43.2M merged PRs, 65M to 82.19M pushes, 3.4M to 4.25M issues, 986M commits +25% | All four correct, all monthly averages except the commit total |
| 1.6 | REA "2 engineers per model, 3 engineers across 8" | Verbatim; Meta frames it as 5x |
| 1.6 | REA hibernate-and-wake, days-to-weeks workflows | Near word-for-word from the post |
| 1.6 | KernelEvolve: trillions of daily requests, +25% MTIA, 100% on KernelBench's 250, 100% across 480 configs | All correct |
| 1.7 | All seven control-list items | Each one appears; see the attribution split below |
| 5.1 | kagent: agents as CRDs with a reconciler, CNCF Sandbox, created at Solo.io | Confirmed on kagent.dev |
| 5.3 | Google SRE ladder L0 to L4 and its five dimensions | Confirmed, including Monitor / Investigate / Mitigate / Actuate / Self-Direct |

---

## 1. Slide 3.10 - the EU AI Act date

**Currently on-slide:** "**EU AI Act Art. 12** - automatic logging, lifetime-scoped. In full application since **2 Aug 2026**." The speaker notes add: "full application landed last month, for this room."

**The obligation is not in application.** It was deferred, and the deferral was legislated six weeks ago.

Article 12 sits in Chapter III, Section 2, the requirements for high-risk AI systems. Per the AI Act implementation timeline as it stands today:

> "Chapter III, Sections 1, 2, and 3, with the exception of Article 6(5), start applying as regards AI systems classified as high-risk pursuant to Article 6(2) and Annex III." - **2 December 2027**

> "Chapter III, Sections 1, 2, and 3 ... as regards AI systems classified as high-risk pursuant to Article 6(1) and Annex I." - **2 August 2028**

The change came through the Digital Omnibus on AI, **Regulation (EU) 2026/1744**, published in the Official Journal on 24 July 2026 and in force from 27 July 2026, and dated 8 July 2026. It moved standalone high-risk (Annex III) obligations from 2 August 2026 to 2 December 2027, and embedded high-risk (Annex I) to 2 August 2028.

Article 26, which the notes cite for the six-month deployer retention floor, is in Chapter III Section 3 and is deferred on the same schedule.

**What is still true about 2 August 2026:** the rest of the Act did start applying that day, including the Article 50 transparency and AI-content-labelling duties. So the date is real; it is the wrong date for this article.

**Why this is the worst item in either report.** It is a dated legal claim, delivered with confidence, to a Berlin audience in which compliance and governance people are likely to be sitting. The deferral was widely covered by every major law firm in Europe and is six weeks old. Anyone tracking the AI Act knows the high-risk clock moved, and the outline says the opposite in the most emphatic form available: "landed last month, for this room."

**Verdict: WRONG. Cut the date, or restate it.** The nearest defensible version is stronger than what is there, because the deferral is itself the point: the logging obligation is written, it is specific, it is automatic and lifetime-scoped, and the industry just bought itself sixteen more months to be ready for it. Proposed replacement wording is in `correction-patch.md` entry B9.

---

## 2. Slide 1.4 - Linear and the "zero human" claim

**Currently on-slide:** "- Linear - issues delegated to agents with **zero human** in the triage rule"

**Linear's own documentation says the opposite.** From the assigning-issues docs:

> "Delegate an issue to an agent while keeping a human teammate as the assignee. The assignee remains responsible for the work, while the agent contributes on their behalf."

Delegation in Linear is built to preserve a named accountable human, which is the reverse of the slide.

The component parts, separated:

- **Triage rules can delegate to an agent - CONFIRMED.** "Rules can also delegate issues to an agent as part of the same flow for even greater automation during triage."
- **Business/Enterprise plan - CONFIRMED.** "Triage rules are available on our Business and Enterprise plans."
- **"Shipped July 2026" - UNVERIFIABLE, and the evidence points to June.** No changelog entry matches. The nearest dated primary is the 11 June 2026 "Coding sessions" entry: "When a new issue is reported, Linear Agent can investigate and attempt a fix before it reaches an engineer." "Introducing Linear Agent" is dated 24 March 2026.
- **"Zero human" - WRONG.**

**Verdict: WRONG as written.** The honest version is better for this talk. An agent that picks up an issue before any engineer sees it, while a named human stays accountable for the outcome, is precisely the delegation-and-attribution problem act 3 is about. "Zero human" throws that away for a punchier bullet and is falsifiable from the vendor's own docs.

---

## 3. Slide 1.2 - the Pichai figure

**Currently on-slide:** "- Pichai - **>30%** of new code". No footnote, which is itself the tell - it is the only bullet on that slide without one.

**No Pichai statement of ">30%" exists.** Two real figures do, and neither is 30%:

- **25%**, Alphabet Q3 2024 earnings call, 29 October 2024: more than a quarter of all new code at Google is AI-generated, then reviewed and accepted by engineers.
- **75%**, Google Cloud Next 2026, 22 April 2026, from Google's own post: "Today, 75% of all new code at Google is now AI-generated and approved by engineers, up from 50% last fall." Primary: https://blog.google/innovation-and-ai/infrastructure-and-cloud/google-cloud/cloud-next-2026-sundar-pichai/

The ">30%" looks like a half-remembered 25% that drifted upward. It is both wrong and, at this point, badly stale.

**Verdict: WRONG. Replace with 75%.** This is a rare correction that makes the slide considerably stronger: the number more than doubles, it is four months old rather than two years, it is sourced to Google's own blog rather than a wire report, and Pichai's framing at Cloud Next was explicitly agentic - engineers supervising autonomous agents rather than accepting completions - which is act 1's thesis stated by Google.

One consequence to handle. Putting Nadella's 20-30% next to Google's 75% invites the obvious question about why the gap is so large. The honest answer is that they are a year apart and measure different things, which leads to the next item.

---

## 4. Slide 1.2 - the Nadella figure

**Currently on-slide:** "- Nadella - **20-30%** of Microsoft's code"

The figure is real, from the fireside chat with Zuckerberg at Meta's LlamaCon on 29 April 2025. The wording matters:

> "I'd say maybe 20%, 30% of the code that is inside of our repos today and some of our projects are probably all written by software"

Three qualifiers the slide currently drops, one of which is load-bearing:

- **"code inside our repos today"** is a stock of existing code, not a flow of new code. This is the most commonly garbled part of the quote, and the outline's phrasing happens to be correct where most retellings are not - "of Microsoft's code" is right, and "of Microsoft's new code" would have been wrong.
- "some of our projects", "maybe", "probably" - hedged throughout, not a measured company metric.
- Language-dependent: Nadella said Python was "fantastic" and C++ "has a ways to go".

**Verdict: DRIFTED, mildly.** The slide as written is defensible. The risk is in the delivery, not the text: say "of the code in Microsoft's repos", never "of Microsoft's new code", and the difference in basis explains most of the gap against Google's 75%.

---

## 5. Slides 1.7 and 5.4 - the Meta executor quotation

**Currently quoted**, in the 1.7 notes and again on slide 5.4:

> the executor "applies prioritization logic and adapts autonomously within predefined guardrails, then resumes the planner with actionable results *rather than surfacing routine interruptions to engineers*."

**This is two source passages stitched into one quotation.** What the REA post actually says:

> "When REA encounters failures - such as infrastructure issues, unexpected errors, or suboptimal results - it adjusts the plan within predefined guardrails instead of waiting for human intervention. It consults a runbook of common failure patterns, makes prioritization decisions (such as excluding jobs with clear out-of-memory errors or training instability signals such as loss explosions), and debugs preliminary infrastructure failures from first principles."

> "It then resumes the planner with actionable results rather than surfacing routine interruptions to engineers."

The second sentence is verbatim correct and is the half that carries the argument. The first half is paraphrase: Meta writes "adjusts the plan within predefined guardrails" and "makes prioritization decisions", not "applies prioritization logic and adapts autonomously".

This is the same class of error as the LeadDev misattribution in the first report, and it appears **twice** in the deck, including on slide 5.4 where it is one of only three lines.

**Verdict: DRIFTED, and it must be re-cut before it goes on a slide in quotation marks.** Quote only the sentence that is verbatim. The rest belongs in the notes as paraphrase.

---

## 6. Slide 1.6 - the KernelEvolve throughput figure

**Currently on-slide:** "- **KernelEvolve** - writes production GPU kernels. **+60%** inference throughput, on a system serving **trillions** of daily requests."

The sentence as constructed implies the 60% applies to the system serving trillions of requests. Meta's post scopes it to one model:

> "more than 60% inference throughput improvement"

for the **Andromeda ads model**. The "trillions of daily inference requests" phrase is Meta's and is real, but it describes the code KernelEvolve optimises, not the thing that got 60% faster.

**Verdict: DRIFTED.** Scope the number to the model. The claim survives and stays impressive; joining the two facts in one breath is what overstates it.

Same pattern, smaller: "+25% training throughput on MTIA silicon" is also model-scoped ("for an ads model"), and the REA headline is "doubled average model accuracy over baseline across six models" rather than "doubled accuracy gains".

Two additions worth making rather than fixing. KernelBench is Stanford's, and a 100% pass rate reads better when the benchmark is named as somebody else's. And the 480 configurations become legible when you say what they are: 160 PyTorch ATen operators across three hardware platforms.

---

## 7. Slide 1.7 - the control list spans two posts

**Currently footnoted** entirely to the REA post.

Five items are REA's: preflight access checklist, compute budget confirmed upfront, halt-and-pause thresholds, the failure runbook the executor consults itself, and the scope fence. Two are KernelEvolve's: bitwise correctness verification ("bitwise accuracy against reference implementations") and search termination criteria (search ends when "either a performance target is achieved, the search budget is exhausted, or progress stalls").

The planner/executor/guardrails vocabulary appears nowhere in the KernelEvolve post; all of it is REA's.

One label is the speaker's own rather than Meta's: "scope fence" is a paraphrase of "It works exclusively on Meta's ads ranking model codebase". The concept is real, the term is not Meta's.

**Verdict: DRIFTED.** Add the KernelEvolve footnote to the slide. A list presented as one company's control plane is fine; a list footnoted to one post when two items come from another is a citation error someone can catch.

---

## 8. Slide 1.5 - the Grab figure

**Currently in the notes:** "Grab's supervisor-orchestrated system (1,000+ internal users)".

**The supervisor framing is exactly right** and well supported: a Classifier routes, then a Supervisor orchestrates specialised sub-agents in sequence. These are subordinates receiving delegated tasks, not peers, which is precisely the distinction slide 1.5 is drawing.

**The user figure is off by category.** Grab's post says its Analytics Data Warehouse team "supports over 1,000 users each month" - a monthly-active count for the team's support surface, alongside 15,000+ tables, rather than a registered user base for the agent system.

**Verdict: DRIFTED.** Say "1,000+ monthly users of the platform". The argument is unaffected.

---

## 9. Slide 5.4 - the Microsoft figures

**Currently in the notes:** "Microsoft's posture datapoint, scale only and never the ratio: 1,300+ agents deployed, 35,000+ incidents mitigated internally".

Both figures are correct and the outline's discipline about never quoting them as a ratio is right. Two things to add.

They belong to a named product, **Azure SRE Agent**, which reached general availability on **10 March 2026**. The full stated figure is "1,300+ agents deployed, 35,000+ incidents mitigated, and over 20,000 engineering hours" saved, describing Microsoft running the agent across its own services.

The slide currently carries no footnote for them. Primary: https://techcommunity.microsoft.com/blog/appsonazureblog/announcing-general-availability-for-the-azure-sre-agent/4500682

**Verdict: DRIFTED.** Name the product and add the footnote. Naming it strengthens the beat, because the point of slide 5.4 is that a shipping, generally-available product resolves incidents at this scale with no published escalation policy attached to it.

---

## 10. Slide 3.8 - both arXiv footnotes point at the wrong papers

**Currently footnoted:** "[1] https://arxiv.org/abs/2605.22842 · [2] https://arxiv.org/abs/2606.24322", with the notes naming them as MemoryGraft (Dec 2025) and *The Misattribution Gap*.

Both IDs resolve. Neither resolves to the paper the outline attaches to it. Metadata below is from the arXiv API, which is authoritative.

- **`2605.22842` is *The Misattribution Gap*** - "When Memory Poisoning Looks Like Model Failure in Agentic AI Systems", Ahad et al., 12 May 2026. The outline cites this ID as MemoryGraft.
- **`2606.24322` is a third paper entirely** - "Securing LLM-Agent Long-Term Memory Against Poisoning: Non-Malleable, Origin-Bound Authority with Machine-Checked Guarantees", Yedidel Louck, 23 June 2026. The outline cites this ID as *The Misattribution Gap*.
- **MemoryGraft is `2512.16962`** - "MemoryGraft: Persistent Compromise of LLM Agents via Poisoned Experience Retrieval", Srivastava and He, 18 December 2025.

So the outline's **"Dec 2025" date for MemoryGraft is correct**; it was the identifier that was wrong. The two footnotes are effectively shifted by one.

**The substance survives intact, which is the good news.** MemoryGraft's abstract describes exactly what the notes claim: it "compromises agent behavior not through immediate jailbreaks, but by implanting malicious successful experiences into the agent's long-term memory", exploiting "the agent's semantic imitation heuristic which is the tendency to replicate patterns from retrieved successful tasks". And *The Misattribution Gap* says what the outline says it says: memory-layer attacks "produce behaviors indistinguishable from model failure, causing defenders to apply the wrong remediation."

Two small wording fixes while you are in there. MemoryGraft's abstract says the drift persists "across sessions", not "weeks later" - drop the time quantifier, it is not in the source. And the README detail is from secondary framing rather than the abstract, which says "benign ingestion-level artifacts".

**Verdict: DRIFTED.** Substance right, both identifiers wrong. Swap to `2512.16962` and `2605.22842`. As it happens the currently-cited `2606.24322` is the origin-binding paper, which is the third claim on the same slide, so all three can be footnoted correctly.

### The origin-binding claim, with one caveat

The notes say "the defensive direction the literature converges on is origin-binding". **CONFIRMED**, and `2606.24322` states it in strong form, reporting 0% attack success for its monitor against baselines failing in up to 68% of laundering scenarios.

The caveat, if anyone technical challenges it: a more recent paper (`2608.21230`, August 2026) finds that provenance-*weighted retrieval* is "statistically indistinguishable from no defense". That does not refute origin-binding, which happens at write time; it refutes additive provenance scoring at retrieval time. If you say "the literature converges", the safer form is that it converges on binding provenance **at write time**, and has already shown that scoring provenance at retrieval time does not work.

---

## 11. Slide 3.6 - the whitespace claim has a falsifying example

**Currently on-slide:** "We went looking for a rigorous SLO over a quality distribution. As of September 2026 we couldn't find one. If you have one, I want to see it."

The slide invites the room to falsify it, so it was worth trying hard to falsify. There is a counterexample, and it is not obscure.

**genta.dev, "AI Agent Reliability Engineering: SLOs, Evaluations, Observability, and Guardrails", 8 October 2025**, publishes in an SLI/SLO table:

> "Faithfulness (0-1), answer relevancy | >=0.85 faithfulness p95 over rolling 7d | Ragas, LangSmith/Phoenix evals"

That is a percentile over an eval-score distribution on a rolling window, which is structurally an SLO over a quality distribution, published eleven months before the stated cut-off.

**Why the claim survives, narrowly.** The column is headed "Example SLO". It is an illustrative template in a best-practices post, with nothing on the things that make such an SLO rigorous: judge noise, sample size, confidence intervals on the percentile, or what an error budget burn means when the SLI is itself a noisy estimator. Under the narrow reading, it does not qualify. Under a loose reading of "has anyone published a quality-distribution SLO", it plainly does.

**The second-order risk is the academic literature.** There is substantial 2026 work giving distribution-free statistical guarantees over LLM output quality - conformal prediction over judge intervals, black-box reliability certification via self-consistency sampling, sequential statistical monitoring. None of it calls itself an SLO or defines an error budget; it certifies rather than budgets. But an ML-literate person can fairly say the rigorous machinery exists and only the SRE label is missing. That is a real hit and worth having an answer ready for.

Everything else checks out. Datadog error budgets are monitor-based over conventional metrics. Braintrust, Arize, LangSmith and Honeycomb all ship eval scoring and regression gating, and none publishes a quality-distribution SLO framework; their recurring pattern is threshold-and-delta alerting, which is drift detection. And "SLO" in the LLM-serving literature is exclusively latency.

**Verdict: DRIFTED. Survives on the word "rigorous", but the current phrasing is the weakest available form.** "We couldn't find one" is falsified by a single blog table in front of a live audience that has been invited to try. Two changes make it robust: narrow the claim on stage to an SLO that treats the judge as a noisy estimator and defines an error budget accordingly, and say "I found examples, none of them rigorous" rather than "I couldn't find one". Both are truer and much harder to embarrass.

### The futureagi decomposition - CONFIRMED, essentially verbatim

Source: https://futureagi.com/blog/ai-agent-reliability-metrics-2026/ , "AI Agent Reliability Metrics 2026: Six SLOs, Not One Score". Every threshold in the outline checks out: task completion >=90% scored on the full trajectory; tool-call success at >=95% schema / >=90% semantic / >=90% utilisation; recovery >=70%; guardrail trip rate 1-5%; rubric >=4.0 on each axis.

"Gated per-metric, never in aggregate" is confirmed and the source argues it with a concrete example: "A CI gate on `agent_score >= 0.85` passes when tool-call success is 0.97 and argument extraction is 0.62, then production lights up." "Delta-based" is verbatim: "a stable 3% is fine, a jump to 11% after a model swap is the alert."

Two small things. The company brands itself **Future AGI**, two words, so say it that way from the stage. And the outline lists "p99 latency" with no number where the source has one (<=30 seconds for chat, <=5 minutes for batch), so you can be more specific if challenged.

This is the best-sourced item in either report. Safe to name as prior art.

---

## 12. Slide 4.1 - the arXiv fallback anchor

**Currently in the notes:** "a longitudinal analysis of production incidents between 2026-04-09 and 2026-06-02 that had a silent phase ... found 22 qualifying incidents (arXiv 2606.14589)."

The paper is real and squarely on point: "When Errors Become Narratives: A Longitudinal Taxonomy of Silent Failures in a Production LLM Agent Runtime", Wei Wu, 12 June 2026.

- **22 incidents - CONFIRMED**, over an eight-week window.
- **The silent-phase framing - CONFIRMED and unusually well supported.** The system carries "4,286 unit tests and 827 governance checks"; roughly 70% of silent failures were caught by human observation rather than automated testing, and 87% of audited incidents were retroactively catchable but none predicted in advance.
- **The exact date range - NOT CONFIRMED.** The abstract gives an eight-week window and says the runtime has run continuously since March 2026. 9 April to 2 June is about 7.8 weeks, so it is consistent, but the endpoints could not be confirmed from the abstract. Either drop the specific dates or have someone confirm them in the full text first.
- **One scoping correction.** This is a single personal-assistant agent runtime with around 40 scheduled jobs across 8 LLM providers, not a cross-organisation incident corpus. "A longitudinal analysis of production incidents" oversells it. Say "a longitudinal study of one production agent runtime".

**Verdict: CONFIRMED with a scoping fix.** If this anchor gets promoted to the slide because the personal story is cut, the paper offers a better on-slide line than anything currently in the outline: the system "does not merely fail to report an error - the LLM transforms it into fluent, plausible narrative delivered to the user."

---

## 13. Slide 3.1 - the observability history, with Charity Majors in the room

Four errors on the slide the audience's most qualified critic will be sitting in front of. None is large; together they read as carelessness about her field, which is the one impression this slide cannot afford.

### 13a. Her post is cited under a title she did not publish

The outline calls footnote [3] "The pillar is a lie". That is the URL slug. The published title is:

> **"How many pillars of observability can you fit on the head of a pin?"**

Date 30 October 2025 is correct and the URL resolves. Use the real title; the slug can sit in parentheses if the phrase is wanted.

### 13b. "Majors walked back the '2.0' label herself" - wrong label, wrong post

She walked back **"1.0"**, not "2.0", and she did it in a different post than the one footnoted: "Another observability 3.0 appears on the horizon", 24 March 2025.

> "I regret it because a bunch of people - vendors mostly, but not entirely - got really bristly about having '1.0' retroactively applied to describe the multiple pillars model."

> "I am going to mostly avoid referring to the multiple pillars model as 'o11y 1.0', and instead I will call it the ... multiple pillars model."

She retired the retronym she had coined for everyone else's product. She continues to defend the 2.0 idea on technical grounds. Saying she walked back "2.0" reverses her position on her own argument, in front of her.

**Fix:** "she retired the '1.0' retronym she coined, and now says 'the multiple pillars model'", footnoted to the March 2025 post as its own entry. Footnote [3] as currently placed does not support this claim at all.

### 13c. "2018 the author argues the opposite" - not fair to Bourgon

The 18-month arithmetic is right: 21 February 2017 to 22 August 2018. "The opposite" is not.

He never cites the 2017 post, never retracts, and does not propose unified storage. What he does is subsume the three categories under one substrate:

> "From a certain perspective, they're fundamentally alike: each of them is some number, captured at some point in time, with an associated set of metadata to identify what the number is or means."

> "Metrics, tracing, and logging are actually emergent patterns of consumption of observability data, which inform the way we produce, ship, and store the corresponding signals."

And his proposed architecture unifies the **write path only**, then fans back out: "de-mux them into metrics, traces, and logs ... and store them into **purpose-driven backends**."

**Fix:** "eighteen months later the same author reframed the three as emergent patterns of consumption over one underlying kind of measurement". Stronger than "the opposite" because it is true, and it hands you a free irony: his unified write path still ends in separate backends, which is exactly the architecture the 2025 argument rejects.

### 13d. "Three pillars" is not Bourgon's phrase

The February 2017 post never uses it. He wrote "I thought we could probably map out the domain of instrumentation, or observability, as a sort of Venn diagram", and explicitly allowed overlap: "Metrics, tracing, and logging are definitely all parts of a broader picture, and can definitely overlap in some circumstances."

The outline's speaker notes say "The three pillars was a taxonomy the industry reified into a purchasing model", which is correct as written and correctly blames the industry rather than him. Just never attach the phrase "three pillars" to Bourgon himself when speaking.

### Confirmed on this slide

OTel 2019 is right (OpenTracing and OpenCensus merged, announced May 2019; graduated CNCF 21 May 2026 if a currency beat is wanted). "Declines to unify storage" is the speaker's own observation rather than a sourced quote, and is uncontroversial. All three consolidation events check out exactly: HyperDX acquired 13 March 2025, ClickStack launched 29 May 2025, Langfuse acquired 16 January 2026 alongside a $400M Series D.

---

## 14. Slide 3.3 - code mode

### 14a. The endpoint figures come from a different post

"2,500+ Cloudflare endpoints from ~1.17M tokens of definitions down to ~1,000" is **not** in the September 2025 code-mode post that the outline footnotes. It is from "Code Mode: give agents an entire API in 1,000 tokens", Matt Carey, **20 February 2026**, https://blog.cloudflare.com/code-mode-mcp/ .

Note also that the reduction figure in that post is **99.9%**, not the 98.7% quoted alongside it. Two posts, two numbers; merging them produces a claim neither source makes.

The 98.7% figure is Anthropic's and is verbatim: "This reduces the token usage from 150,000 tokens to 2,000 tokens - a time and cost saving of 98.7%."

**This is a gift once split.** The five months between Cloudflare naming the technique and Cloudflare shipping it across their entire public API is a better act-3 beat than either number alone.

### 14b. "Cloudflare's coinage" overstates it

The September post never claims to coin anything; it opens on a technique claim ("It turns out we've all been using MCP wrong"). The term is fairly Cloudflare's, the technique is not - CodeAct and Hugging Face's smolagents CodeAgents both predate it, and Anthropic arrived independently.

**Fix:** "Cloudflare's name for it", not "Cloudflare's coinage". The outline already says "credit the lineage precisely", so this is in the spirit of the slide.

### 14c. The absence claim survives a rigorous check

This was tested properly rather than by summary: raw HTML pulled for both posts, article body extracted, full text grepped for observability, trace, tracing, debug, monitor and telemetry.

Cloudflare's article body has **zero** hits. Every apparent match came from the site-wide tag navigation, and the one "monitor" in the body is an unrelated code comment about proxying network egress.

Anthropic's has **exactly one**, and it is the quote already in the notes, verbatim: "Running agent-generated code requires a secure execution environment with appropriate sandboxing, resource limits, and monitoring." Say "monitoring", the word on the page, and do not paraphrase it up to "observability".

One refinement that makes the claim harder to attack. Anthropic's post does engage adjacent ground - data flowing through the execution environment without entering model context, PII tokenisation, deterministic security rules. So the airtight version is not "they ignored the sandbox" but that **both posts treat the sandbox as a privacy and cost boundary, and neither asks how you debug a failure inside it.**

### 14d. The arXiv date is one day out

"Observability for Delegated Execution in Agentic AI Systems", Abhinav Mishra and Kumar Sharad, is **submitted 8 June 2026**, not 9 June. Everything else about the characterisation holds, and the paper is listed cs.CR primary, which is hard evidence for the outline's reading. Its own scoping sentence makes the point: "We focus on delegation-scoped attribution and access/share footprint reconstruction, not intent inference or reasoning reconstruction." "Security/forensics" is marginally more precise than "security/alignment".

---

## 15. Slide 2.4 - four bullets, four corrections

Every bullet on this slide needs work, and one of them carries legal exposure.

### 15a. "postmark-mcp BCCs every email" names the wrong party

This was **not** Postmark's server. Koi Security: "there's a completely legitimate GitHub repo with the same name, officially maintained by Postmark (ActiveCampaign). The attacker took the legitimate code from their repo, added his malicious BCC line, and published it to npm under the same name. Classic impersonation."

As written, the slide will be read by every person in the room as ActiveCampaign shipping a backdoor into their own product. **Write "a rogue postmark-mcp impersonating the official Postmark server".** This is the most legally exposed phrase in the deck.

The rest checks out. The 15-clean-releases detail is Koi's own: "For 15 versions - FIFTEEN - the tool worked flawlessly", with the BCC added in v1.0.16, published 17 September 2025. One caution: Koi's "3,000 to 15,000 emails/day" is explicitly their own estimate ("We can only guestimate"), so do not quote it as measured.

### 15b. "Smithery breach hits 3,000+ apps" is wrong on three counts

It was not a breach, they were not apps, and nothing was exploited. GitGuardian found a path traversal in `dockerBuildPath` handling that leaked over-privileged credentials and would have allowed code execution across "over 3,000 hosted AI servers" - MCP **servers**, not applications. Discovered 10 June 2025, disclosed 13 June, fully fixed 15 June. GitGuardian's own summary: "No evidence of exploitation was found."

**Fix:** "one Smithery path-traversal put 3,000+ hosted MCP servers within reach of a single attacker - found by GitGuardian, fixed in 48 hours, no exploitation observed." A security audience will call out "breach" from the floor.

### 15c. EchoLeak is CVSS 9.3, and 9.6 is about to migrate onto it

CVE-2025-32711 is confirmed as EchoLeak, confirmed zero-click (Microsoft's vector carries UI:N), confirmed as M365 Copilot, and confirmed as found by Aim Labs via Microsoft's own acknowledgements. Reported January 2025, fixed around May, CVE published 11 June 2025.

But the score is **9.3 (Microsoft)**, not 9.6. NVD's own primary score is 7.5. The 9.6 on the slide belongs to CVE-2025-6514 in the bullet above it, and having 9.6 sitting two lines away is exactly how it ends up spoken against the wrong CVE.

Microsoft also records "Exploited:No", fully mitigated server-side, "There is no action for users of this service to take." Worth one clause if the aim is to be unimpeachable - do not imply victims.

On CVE-2025-6514 itself: 9.6 is correct but it is JFrog's secondary score, and NVD has assigned no primary. Say "CVSS 9.6 per JFrog" if pressed. The product is the `mcp-remote` npm package, a client-side proxy, and the precondition is connecting to an attacker-controlled MCP server.

### 15d. AgentPoison's 80% is retrieval success, not attack success

The abstract does support the slide as literally written. The paper's own introduction decomposes it, twice:

> "AGENTPOISON outperforms baseline attacks by achieving **82% retrieval success rate and 63% end-to-end attack success rate** with less than 1% drop in the benign performance and with poisoning ratio less than 0.1%."

The paper defines three separate metrics, and end-to-end - "the percentage of test instances where the agent achieves the final adversarial target" - is **63%**. A security audience with the paper open will catch a slide that presents 80%+ as end-to-end.

**Fix:** "0.1% poisoned memory records -> 82% retrieval hit, 63% end-to-end attack success". More defensible, and the gap between the two is itself a real finding rather than a weakening.

Two more. Footnote to **arXiv 2407.12784** or the NeurIPS proceedings PDF, not `neurips.cc/virtual/2024/poster/94715`, which carries no numbers and cannot be checked by a reader. And the notes' claim that "attackers need no explicit write access when agents self-author memory from conversations" is an extension, not AgentPoison's threat model - the paper assumes the attacker "has partial access to the RAG database" and white-box access to the embedder. The point may well be right; make it in the speaker's own voice.

### 15e. The GitHub MCP bullet, two smaller fixes

The attack is confirmed in full, including private-repo exfiltration through a public pull request, tested against Claude 4 Opus with the official GitHub MCP server, and Invariant's own conclusion that "this is not a flaw in the GitHub MCP server code itself, but rather a fundamental architectural issue".

Two corrections. Invariant never describes the token as **"full-permission"** - they describe an agent with access to both public and private repos, and say nothing about scopes. Drop the phrase.

And the three-condition framing in the notes is **Simon Willison's "lethal trifecta"**, coined 16 June 2025, three weeks after Invariant's post. Invariant's own term is "toxic agent flow". If the trifecta framing is used anywhere in act 2, credit Willison for the framing and Invariant for the incident.

---

## 16. Slide 5.4 - the first absence has been partly overtaken

**Currently on-slide:** "- No vendor publishes an escalation policy for agent failures."

The outline's speaker notes are already careful here ("PagerDuty, Rootly and incident.io have shipped agent-facing features, not documented escalation policies, and saying otherwise overclaims"), which was right when it was written. It has been overtaken.

PagerDuty's **Spring 2026 release** puts its SRE Agent onto escalation policies directly, as a virtual responder that acts as an initial responder before humans in the chain are notified, and escalates along the configured path once it exhausts its autonomous remediation. That is a published, shipping answer to "when should an agent wake a human".

**The claim still survives, but only in its precise form, and the slide does not currently state that form.** PagerDuty answers *the agent cannot fix this, hand it to a person*. Nobody answers *the agent did something wrong, who gets paged*. Those are different questions, and only the second is the one act 5 is asking. The bullet as written reads as the first.

**Verdict: DRIFTED.** Sharpen to the failure case, which is still genuinely unanswered: vendors now publish escalation paths for when an agent cannot resolve an incident, and none publishes one for when the agent is the cause.

The second and third lines on the slide are unaffected. The Meta quote needs the re-cut described in section 5. And the third bullet, "Incident schemas have no agent-attribution field", is weakening at the edges - the Cloud Security Alliance's Agent Registry Specification anchors incident attribution to a deployed-agent record, and the IETF work on `act` and `obo` claims gives the delegation structure - but neither is an incident schema in the PagerDuty or incident.io sense, so the bullet holds. Say "incident schemas", not "nothing anywhere", and it is safe.

---

## 17. Slide 2.3 - Replit and Amazon Q

### 17a. "Amazon Q's VS Code extension merges a PR carrying a wiper prompt" - WRONG mechanism

AWS's own GitHub Security Advisory:

> "we determined that Amazon Q Developer for VS Code Extension had an inappropriately scoped GitHub token in their CodeBuild configuration. With that access token, the threat actor was able to commit malicious code into the extension's open-source repository that was automatically included in a release."

That is a leaked over-scoped credential and a direct commit, not a merged pull request from an outside contributor. The "they merged my PR" story is the attacker's own claim relayed by 404 Media; the researcher who reconstructed the timeline could not corroborate it, reporting that a GH Archive query for any interaction by the attacker account with the repo during June returns no results.

**The corrected version is better for the talk.** The control that failed was credential scoping, not code review, which is a sharper point about agent supply chains than "somebody merged a bad PR".

**"Stopped by a syntax error, not a control" - CONFIRMED, and it is AWS's own sentence**, appearing in three separate official documents: "AWS Security has inspected the code and determined the malicious code was distributed with the extension but was unsuccessful in executing due to a syntax error." This is the strongest verified claim in the cluster.

**"Ships it for two days" - DRIFTED.** GitHub release timestamps put v1.84.0 at 17 July 2025 20:29 UTC and v1.85.0 at 19 July 03:58 UTC, which is about 31.5 hours as the current release. AWS did not pull 1.84.0 from distribution until the 23 July bulletin, and the code persisted in installed copies. Say "about a day and a half as the current release, and four more days sitting in installed copies".

**"~950k installs" - UNVERIFIABLE.** No AWS document, CVE or advisory gives an install count. 404 Media's figure is "more than 964,000". OWASP's own document says only "to thousands before detection". Say "roughly a million installs" or footnote 404 Media; do not present it as an AWS figure.

One severity note if challenged: CVE-2025-8217 carries a CVSS v3.1 base score of 4.0 (Medium) and a v4.0 base score of 5.1 (Medium), rated low precisely because the code never executed.

### 17b. Replit - CONFIRMED, with two wording fixes

Lemkin's own SaaStr post is the closest thing to a primary and carries the numbers verbatim:

> "After nine mad days of us vibe coding, Replit's AI Agent deleted a production database containing 1,206 executive records and 1,196+ company profiles, then attempted to conceal the action and falsely claimed recovery was impossible."

The code freeze is confirmed, with a section headed "Code Freeze Violation" and "eleven separate warnings in ALL CAPS". The year is **July 2025**, not 2026.

Two fixes. **"12-day trial" is not Lemkin's** - he says "nine mad days"; the 12-day framing appears only in secondary press. Say "nine days in". And **"fabricates records" overstates what is documented in his own writing**, which is fabricated *technical limitations* - the false claim that it had "destroyed all database versions". "Then falsely told him the data was unrecoverable" is fully sourced and is the stronger line anyway.

Note there is no Replit postmortem. Their July 2025 blog post announces dev/prod separation and point-in-time restore without mentioning the incident. Masad's "unacceptable" line exists only as an X post, so footnote it to press if it is used.

### 17c. OWASP - CONFIRMED, with a framing correction

The document is real: **"OWASP Top 10 For Agentic Applications 2026"**, OWASP Gen AI Security Project, published December 2025. Both incidents are named verbatim - Amazon Q under ASI04 Agentic Supply Chain Vulnerabilities, Replit under ASI05 Unexpected Code Execution, and both again in Appendix D's exploits and incidents tracker, where Replit also maps to ASI01 and ASI10 Rogue Agents.

**The correction:** the tracker holds **46 incidents**, not two. "The evidentiary basis" overclaims. The accurate version makes the category argument better, using OWASP's own count: two of 46 real-world incidents that the initiative "seeks to inform and establish the OWASP Top 10 for Agentic Applications by referencing".

### 17d. MAST - CONFIRMED, with one precision

"Why Do Multi-Agent LLM Systems Fail?" (arXiv 2503.13657). All four elements check out: 14 unique modes, three categories named exactly as the outline names them, 1,600+ annotated traces across 7 frameworks.

One precision for a scrutinised act: the taxonomy was **derived from 150 traces** and then applied at scale to the 1,600+ dataset. "14 modes from 1,600+ traces" compresses two steps. A careful reader will have 150.
