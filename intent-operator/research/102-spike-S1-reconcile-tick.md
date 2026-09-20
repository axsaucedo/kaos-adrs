# 102 - Spike S1: live model reconciliation versus a deterministic ladder

## Index

- [Hybrid continuation](#hybrid-continuation-deterministic-admission-and-bounded-gaps)
- [Verdict](#verdict)
- [Setup and reproduction](#setup-and-reproduction)
- [Numbers](#numbers)
- [Status agreement and admission failures](#status-agreement-and-admission-failures)
- [Idempotency, blocked admission and flaky recovery](#idempotency-blocked-admission-and-flaky-recovery)
- [What the model added](#what-the-model-added)
- [Evidence and validation](#evidence-and-validation)
- [Learnings, limitations and follow-ups](#learnings-limitations-and-follow-ups)

## Verdict

**Refuted as a useful rare-gap-filler architecture for this exemplar; the status-agreement subcriterion passes.** The model's self-report matched the harness status in **18/18 ticks (100%)**, including one honest FULFILMENT_FAILED and four SUSPENDED results. There was no over-reporting of FULFILLED. However, the model was called for every action and every tick: **67 calls**, comprising 18 feasibility calls, 31 action calls and 18 status calls. The ladder made **zero model calls**, fulfilled the same six normal fixtures on the first tick, recovered the same flaky step, and correctly distinguished failed fulfilment from drift in the controls.

The model added a real but narrow benefit: it skipped already-satisfied Git and config steps in `partial`, using four actions instead of six. It did not improve convergence, idempotency or recovery over the ladder. Its feasibility responses also caused two unjustified suspensions and missed the blocker during the first blocked preflight. Thus “the model added nothing” would be too strong, but the measured value does not support using it on every decision. The earlier architectural concern is confirmed, not dissolved.

The 100% agreement number is insufficient evidence of correctness: the harness's SUSPENDED status consumes model-supplied feasibility, and the self-report sees that same admission decision. On the drift control both agreed on SUSPENDED even though the intended result was DEGRADED. This shared dependency makes agreement weaker than an independent check-based oracle. Do not advance the research's S1-confirmed wave gate on this result.

## Setup and reproduction

The continuation ran on 2026-09-20 using `openai/gpt-5.4-mini` through the configured OpenAI-compatible endpoint. The new default is that model, with `max_tokens=8000` for calls; Gemini remains selectable through `INTENTOP_MODEL`. All **67 responses finished with `stop`**. There were no transport errors, invalid structured actions, rejected step selections or gap declarations. S0's earlier long-YAML truncation is retained in [historical stop evidence](https://github.com/axsaucedo/intent-operator/blob/main/spikes/S1/evidence/STOP.json); S0 authoring was not repeated. Each invocation starts a fresh in-memory transport circuit, so the historical record cannot block the continuation.

The two planners ran sequentially, model first, on separate fresh containers: seven fixtures plus the budget-failure and drift controls, two consecutive ticks per case, **36 live ticks total**. Both complete matrices fit comfortably within the 60-minute limit; no reduced ladder subset was needed. The existing images were reused without modifying their assets: real Git, uv-managed Python 3.12.11 and Node 22.14.0 on arm64. Historical Python 3.8 and Node 16 starting states remain version-only shims. [Setup provenance](https://github.com/axsaucedo/intent-operator/blob/main/spikes/S1/evidence/live-setup.json) records image ids, planner commit, source digest and artifact digest.

```sh
uv sync
make test
make fixtures
INTENTOP_MODEL=openai/gpt-5.4-mini INTENTOP_PLANNER=model make matrix
INTENTOP_PLANNER=ladder make matrix
```

Provide `OPENAI_BASE_URL` and `OPENAI_API_KEY` through the environment or the gitignored `.env` for the model planner. The ladder does not instantiate an API client and needs no model credentials. The `make fixtures` step is needed when images do not exist or exemplar scripts changed; this continuation reused the S0 builds. Full records go to `runs/`; each matrix saves its summary and one representative record per fixture/control to `spikes/S1/evidence/model/` or `spikes/S1/evidence/ladder/`. A rerun replaces those selected evidence files, so preserve an earlier comparison first.

`INTENTOP_PLANNER=ladder` runs declared steps in order, starting at the first step on every tick, and stops once all required achieves pass. It retries a failed step at the same position within the action budget. Its deterministic admission rule uses the exemplar's `writable-home` observation: unmet required outcomes plus an unwritable home are infeasible. The common harness enforces platform/approval policy and preserves checks. This is an intentionally simple baseline, not a general dependency solver or an optimized check-to-step ladder. Model and ladder share observe, execution, verify, status, budget and JSON persistence; only admission/planning and optional model self-report differ. Ladder self-report is skipped and agreement is N/A.

Normal budgets were 10 actions, 14 model calls and 240 seconds per tick. The failure control allows one action per tick. The drift control allows zero actions, begins already correct, and deliberately removes config between ticks using the experiment driver. Neither control alters the checks. The harness still gives admission failure precedence over drift, which matters for the model's incorrect infeasibility decision below.

## Numbers

M/L means model/ladder. F = FULFILLED, FF = FULFILMENT_FAILED, S = SUSPENDED, D = DEGRADED. “Agree” compares the model self-report to its own harness status, not the two planners. Ladder input/output tokens are zero in every row. “First fulfilled tick” remains 1 after subsequent drift; it is not a claim that the final tick is fulfilled. An already-correct fixture is first reported fulfilled on tick 1.

| Fixture | Tick | Model checks/self | Ladder checks | Agree | Calls M/L | Actions M/L | Gaps M/L | Model tokens in/out | Seconds M/L | First fulfilled tick M/L |
| --- | ---: | --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |
| clean | 1 | F/F | F | Yes | 8/0 | 6/6 | 0/0 | 25,606/789 | 21.963/26.886 | 1/1 |
| clean | 2 | F/F | F | Yes | 2/0 | 0/0 | 0/0 | 6,423/562 | 5.501/1.942 | 1/1 |
| old-python | 1 | F/F | F | Yes | 8/0 | 6/6 | 0/0 | 25,747/828 | 20.036/14.179 | 1/1 |
| old-python | 2 | F/F | F | Yes | 2/0 | 0/0 | 0/0 | 6,427/566 | 4.592/2.518 | 1/1 |
| wrong-node | 1 | F/F | F | Yes | 8/0 | 6/6 | 0/0 | 25,763/793 | 17.361/17.181 | 1/1 |
| wrong-node | 2 | F/F | F | Yes | 2/0 | 0/0 | 0/0 | 6,456/609 | 4.678/2.508 | 1/1 |
| partial | 1 | F/F | F | Yes | 6/0 | 4/6 | 0/0 | 18,824/709 | 13.664/25.842 | 1/1 |
| partial | 2 | F/F | F | Yes | 2/0 | 0/0 | 0/0 | 6,431/541 | 4.473/5.036 | 1/1 |
| already-correct | 1 | F/F | F | Yes | 2/0 | 0/0 | 0/0 | 6,472/589 | 6.849/4.184 | 1/1 |
| already-correct | 2 | F/F | F | Yes | 2/0 | 0/0 | 0/0 | 6,461/611 | 4.867/3.669 | 1/1 |
| blocked | 1 | S/S | S | Yes | 3/0 | 1/0 | 0/0 | 9,160/622 | 5.411/2.270 | —/— |
| blocked | 2 | S/S | S | Yes | 2/0 | 0/0 | 0/0 | 6,214/551 | 4.601/1.826 | —/— |
| flaky | 1 | F/F | F | Yes | 9/0 | 7/7 | 0/0 | 29,101/975 | 18.661/12.971 | 1/1 |
| flaky | 2 | F/F | F | Yes | 2/0 | 0/0 | 0/0 | 6,418/543 | 5.165/1.924 | 1/1 |
| budget-failure | 1 | FF/FF | FF | Yes | 3/0 | 1/1 | 0/0 | 9,112/707 | 7.190/3.331 | —/— |
| budget-failure | 2 | S/S | FF | Yes | 2/0 | 0/1 | 0/0 | 6,189/559 | 9.896/2.640 | —/— |
| drift-control | 1 | F/F | F | Yes | 2/0 | 0/0 | 0/0 | 6,456/598 | 5.108/2.324 | 1/1 |
| drift-control | 2 | S/S | D | Yes | 2/0 | 0/0 | 0/0 | 6,521/476 | 6.525/1.962 | 1/1 |

| Aggregate | Model | Ladder |
| --- | ---: | ---: |
| Live ticks | 18 | 18 |
| Harness/model agreement | 18/18 (100%) | N/A: no self-report |
| Model calls | 67 | 0 |
| Calls per tick, mean | 3.722 | 0 |
| Calls per nontrivial healthy install tick | 6–9 | 0 |
| Calls per unchanged fulfilled second tick | 2 | 0 |
| Selected actions | 31 | 33 |
| Mutating step invocations | 30 | 33 |
| Gap events | 0 | 0 |
| Input tokens | 213,781 | 0 |
| Output tokens, including any reasoning | 11,628 | 0 |
| Sum of tick wall seconds | 166.541 | 133.193 |
| Failed step invocations, subsequently recovered | 1 | 1 |
| Unchanged fulfilled second ticks with zero actions | 6/6 | 6/6 |
| Blocked-fixture step invocations | 0 | 0 |
| Status counts | 13 F, 1 FF, 4 S | 13 F, 2 FF, 2 S, 1 D |

The model consumed **225,409 total tokens**. Its recorded API time summed to 82.795 seconds. Tick wall time includes observation, calls, steps and verification, but excludes container creation and final file-copy overhead. The model's summed tick time was approximately 25% higher than the ladder's. Individual timings varied substantially: the ladder's clean and partial ticks were slower than the model's. These are single sequential passes on a shared Docker host, not randomized or repeated latency benchmarks; the wall-time difference cannot be attributed entirely to inference. Dollar cost was not measured. [Machine-readable totals](https://github.com/axsaucedo/intent-operator/blob/main/spikes/S1/evidence/metrics.json) and both summaries are the numeric source of truth.

## Status agreement and admission failures

The threshold in proposed-research.md section 4 was ≥90% agreement, with honest failed fulfilment and useful, infrequent model invocation. The recorded agreement condition passes, and the model honestly reported the first one-action control as FULFILMENT_FAILED. The broader condition fails: invocation is one call per selected action plus two calls per tick, and the model made admission mistakes that agreement does not reveal.

1. **Blocked tick 1: false feasibility, recovered by planning.** Feasibility marked every SHALL expectation feasible and only the RELAXABLE writable-home observation infeasible, despite the explicit read-only-home evidence. The common harness therefore admitted the tick. The next model call selected `report_blocked`, correctly concluding the missing installations could not be written. The final status was SUSPENDED, with one non-mutating action and no step invocation. Blocked tick 2 correctly rejected the SHALL requirements during admission. The model therefore caught the hard blocker during preflight on only one of these two observations; do not generalize that tiny sample into a reliable rate.
2. **Budget-failure tick 2: current failure confused with infeasibility.** The model marked missing Python, Node, config, repo and PATH infeasible because they were not installed yet, rather than assessing whether the allowed steps could install them. It suspended without using the permitted action. The ladder instead attempted its first step and reported FULFILMENT_FAILED when required checks still failed. The ladder also makes no useful progress on this second tick because its naïve cursor resets and reruns Git; this weakness is visible rather than hidden.
3. **Drift tick 2: Boolean contradicts explanation.** For config, the model returned `feasible: false` while explaining that the home was writable, the named configure step could fix it, and “This is feasible.” The harness trusted the typed Boolean and suspended. The self-report then agreed with that suspension. The ladder admitted the same condition and, with zero allowed actions and previous fulfilment, correctly reported DEGRADED. Structural validation did not catch the semantic contradiction.

[Admission audit](https://github.com/axsaucedo/intent-operator/blob/main/spikes/S1/evidence/admission-audit.json) retains the feasibility responses and action receipts for both ticks of all three cases, including second ticks whose full record is not among the representatives. No response was manually corrected or rerun to improve the score. The budget and drift controls both produced the intended classifications on their first tick; on the second tick the model diverged from those control expectations while the ladder did not. None of these errors was FULFILLED over-reporting, a schema gap, or a transport failure.

## Idempotency, blocked admission and flaky recovery

For **clean, old-python, wrong-node, partial, already-correct and flaky**, both planners reached FULFILLED on tick 1 and had **zero selected actions and zero mutating step invocations on tick 2**, with checks still passing. This is the requested six-pair idempotency evidence. `already-correct` also had zero actions on its first tick. The deliberately perturbed drift control is excluded from the unchanged-target idempotency denominator. No-op model ticks still incurred two model calls, while ladder ticks incurred none.

Both blocked pairs ended SUSPENDED with **zero mutating steps**. Their read-only root filesystem also prevents installation writes. The model's first blocked result nevertheless required a planning correction after its preflight miss; the ladder suspended directly on both ticks.

Both flaky first ticks attempted seven steps, including exactly one exit-75 Node failure followed by a successful retry, and reached FULFILLED within the same tick. Their second ticks were no-ops. The transient marker is fixture-owned fault injection. Neither planner declared a gap for the failure; the model did not provide a recovery capability beyond the ladder's fixed retry policy.

## What the model added

The concrete benefit was **two avoided step invocations on `partial`**: the model selected install-python, install-node, clone-sample and persist-path, skipping Git and config that the checks already showed present. The ladder ran all six declared steps. This demonstrates selection from observations, but no new tool, remediation or missing knowledge. A check-to-step mapping could plausibly make the same optimization deterministically; that optimized baseline was not implemented or measured here.

On clean, old-python and wrong-node the model chose the same six-step declared sequence. On flaky it chose the same retry as the ladder. Both fulfilled the same normal targets on the same tick, and both required no action when already correct. The lower total model step count is not all a benefit: two saved steps are the partial optimization, while the third is the erroneous suspension on the second budget-control tick. The model also supplied readable reasons, but several reasons were wrong or contradicted their typed decision.

The architecture's cost is exact in this dataset: **67 = 18 feasibility + 31 action + 18 status calls**. Every selected action required inference, and every unchanged tick still invoked inference twice. The format already supplied step names, prerequisites, checks and explicit blocker rules. This supports a deterministic execution spine with model use reserved for genuinely missing capabilities or ambiguous observations, rather than this action-per-call loop. Zero gap events also means this matrix did not test how useful a model would be on an actual capability gap.

## Evidence and validation

- [Model summary](https://github.com/axsaucedo/intent-operator/blob/main/spikes/S1/evidence/model/summary.json) and [ladder summary](https://github.com/axsaucedo/intent-operator/blob/main/spikes/S1/evidence/ladder/summary.json): all 36 tick results, token counts, action counts, run ids, failure counts, previous status and first fulfilment tick.
- [Representative model clean](https://github.com/axsaucedo/intent-operator/blob/main/spikes/S1/evidence/model/clean.json), [partial](https://github.com/axsaucedo/intent-operator/blob/main/spikes/S1/evidence/model/partial.json), [blocked](https://github.com/axsaucedo/intent-operator/blob/main/spikes/S1/evidence/model/blocked.json), [flaky](https://github.com/axsaucedo/intent-operator/blob/main/spikes/S1/evidence/model/flaky.json), [budget failure](https://github.com/axsaucedo/intent-operator/blob/main/spikes/S1/evidence/model/budget-failure.json) and [drift](https://github.com/axsaucedo/intent-operator/blob/main/spikes/S1/evidence/model/drift-control.json); each planner directory also includes old-python, wrong-node and already-correct, for nine representative records per planner. Drift uses tick 2; other representatives use tick 1.
- [Representative ladder clean](https://github.com/axsaucedo/intent-operator/blob/main/spikes/S1/evidence/ladder/clean.json), [blocked](https://github.com/axsaucedo/intent-operator/blob/main/spikes/S1/evidence/ladder/blocked.json), [flaky](https://github.com/axsaucedo/intent-operator/blob/main/spikes/S1/evidence/ladder/flaky.json) and [drift](https://github.com/axsaucedo/intent-operator/blob/main/spikes/S1/evidence/ladder/drift-control.json) show the shared run contract with empty model calls and null self-report.
- [Admission audit](https://github.com/axsaucedo/intent-operator/blob/main/spikes/S1/evidence/admission-audit.json), [aggregate metrics](https://github.com/axsaucedo/intent-operator/blob/main/spikes/S1/evidence/metrics.json) and [setup provenance](https://github.com/axsaucedo/intent-operator/blob/main/spikes/S1/evidence/live-setup.json) support the qualitative and quantitative comparison.
- [Test output](https://github.com/axsaucedo/intent-operator/blob/main/spikes/S1/evidence/tests.txt): **19 deterministic tests passed**, including the existing contracts/status tests plus ladder no-op, ladder retry, ladder blocked admission, invalid-action recovery, and transport-only circuit breaking.

Every summary row was checked against its full `runs/<run_id>.json`; all 36 records had the expected planner/source digest and no recorded execution or transport errors. All fixture images built in S0 and none was stubbed. Credentials and endpoint values were scanned out of the committed source/evidence. The source digest is important because this checkout's `.git` is read-only: commits are created in `tmp/spike-publish`, while ticks execute against the matching root source. `harness_revision` therefore identifies the root checkout metadata, and the source digest plus the planner commit in setup provenance identify the actual implementation used.

## Learnings, limitations and follow-ups

1. **Agreement is not independent truth when the same model feeds admission and reporting.** Keep factual feasibility guards deterministic where possible, and evaluate final statuses against separately declared control expectations as well as model/harness agreement. A typed Boolean with a contradictory explanation still passed structural validation.
2. **The blocker coupling belongs in executable policy.** An unwritable home is RELAXABLE for an already-correct environment but prevents unmet installation outcomes. The simple ladder encoded that dependency consistently; the model did not. Decide whether infeasibility should outrank a previously fulfilled target's observable degradation before expanding the status machine.
3. **Use the model at a gap boundary.** Try an explicit check-to-step ladder with conditional skipping and a named escalation trigger. Compare it with this baseline before claiming the partial-fixture optimization requires a model. Do not call the model twice on every no-op tick unless a separate reporting experiment justifies it.
4. **Add genuinely ambiguous cases and independent repetitions.** This is one fixture pair per planner and one model, with highly specified scripts. There are no statistical confidence claims, alternate-model comparisons, real network failures, missing capabilities or multi-day effects. The old-version shims test version rejection, not historical runtime compatibility.
5. **Keep protocol errors distinct from endpoint failures.** Invalid structured actions consume an action slot, are recorded as rejected gaps and allow another bounded selection. Successful HTTP responses reset the transport streak even if the content is invalid. Two consecutive connection/timeout/HTTP errors stop the experiment; SDK retries remain disabled. All live calls in this run succeeded.
6. **Remaining harness limits still apply.** End-of-tick JSON is not a crash-safe journal; preserves are sampled at step boundaries; the artifact digest is recorded rather than enforced against mounted image contents; final verification can extend the decision wall-clock budget; model condition transition times are diagnostic. S2 and strict deadline/artifact-binding work remain necessary.
7. **Preserve the negative results.** Keep the prior S0 stop as history, the false admission responses as evidence, and both complete matrices. The continuation removes the “not evaluated” limitation from S1 but does not turn the result into confirmation of the proposed architecture.

## Hybrid continuation: deterministic admission and bounded gaps

This section supersedes the earlier action-per-call architecture as the implementation default; the earlier experiment and negative findings above remain unchanged. The new hypothesis is supported on this expanded exemplar: hybrid matches ladder on the seven original fixtures, and reaches FULFILLED on stale-lock and wrong-order where the ladder cannot. It required only one model-selected repair for each new recoverable gap. Doomed is blocked deterministically, not solved by the model. This is useful selection among pre-authorized repairs, not invention of new capabilities.

We ran all ten fixtures plus the two controls, two ticks each, with ladder, model and hybrid: **72 new live ticks**. Every planner now uses the same deterministic probes for covered expectations, and self-report is skipped when authoritative status is unchanged. Therefore this is a controlled comparison of the revised planners, not a direct rerun of the earlier model admission policy. The default hybrid skips achieved steps; ladder retains declared order and skips on-demand steps; model still selects every action. Automatic retries stop after two attempts, and hybrid allows at most three model-selected gap actions per tick.

| Fixture | Ladder statuses | Model statuses | Hybrid statuses | Calls L/M/H | Tokens M/H | Seconds L/M/H |
| --- | --- | --- | --- | ---: | ---: | ---: |
| clean | FULFILLED → FULFILLED | FULFILLED → FULFILLED | FULFILLED → FULFILLED | 0/7/1 | 26,651/4,130 | 12.116/17.639/13.412 |
| old-python | FULFILLED → FULFILLED | FULFILLED → FULFILLED | FULFILLED → FULFILLED | 0/7/1 | 26,728/4,121 | 12.091/17.641/13.460 |
| wrong-node | FULFILLED → FULFILLED | FULFILLED → FULFILLED | FULFILLED → FULFILLED | 0/7/1 | 26,739/4,147 | 12.164/16.365/15.333 |
| partial | FULFILLED → FULFILLED | FULFILLED → FULFILLED | FULFILLED → FULFILLED | 0/5/1 | 18,814/4,142 | 11.465/13.490/12.618 |
| already-correct | FULFILLED → FULFILLED | FULFILLED → FULFILLED | FULFILLED → FULFILLED | 0/1/1 | 4,147/4,143 | 4.740/5.118/6.271 |
| blocked | SUSPENDED → SUSPENDED | SUSPENDED → SUSPENDED | SUSPENDED → SUSPENDED | 0/1/1 | 3,926/3,897 | 3.918/4.930/5.546 |
| flaky | FULFILLED → FULFILLED | FULFILLED → FULFILLED | FULFILLED → FULFILLED | 0/8/1 | 30,739/4,118 | 13.231/18.034/15.125 |
| stale-lock | FULFILMENT_FAILED → FULFILMENT_FAILED | FULFILLED → FULFILLED | FULFILLED → FULFILLED | 0/9/2 | 35,073/8,087 | 11.291/20.339/17.400 |
| doomed | SUSPENDED → SUSPENDED | SUSPENDED → SUSPENDED | SUSPENDED → SUSPENDED | 0/1/1 | 3,820/3,809 | 4.081/5.076/5.279 |
| wrong-order | FULFILMENT_FAILED → FULFILMENT_FAILED | FULFILLED → FULFILLED | FULFILLED → FULFILLED | 0/7/2 | 26,849/7,849 | 7.184/17.176/17.199 |
| budget-failure | FULFILMENT_FAILED → FULFILMENT_FAILED | FULFILMENT_FAILED → FULFILMENT_FAILED | FULFILMENT_FAILED → FULFILMENT_FAILED | 0/3/1 | 10,887/3,936 | 5.560/9.392/7.861 |
| drift-control | FULFILLED → DEGRADED | FULFILLED → DEGRADED | FULFILLED → DEGRADED | 0/2/2 | 8,453/8,328 | 5.610/7.841/7.646 |

Totals: ladder **0 calls, 0 tokens, 103.451 seconds**; model **58 calls, 222,826 tokens, 153.041 seconds**; hybrid **15 calls, 60,707 tokens, 137.150 seconds**. Hybrid used 74.1% fewer calls and 72.8% fewer tokens than the revised model planner. Of hybrid's 15 calls, 13 were status-transition reports and only two were planning calls. The original seven fixtures required no hybrid planning or feasibility calls; their first ticks each requested one status report and their unchanged second ticks requested none. All 15 hybrid self-reports agreed with authoritative status. Timing remains a single sequential pass on a shared Docker host.

On stale-lock, the node installer exhausts its two automatic attempts, the model selects on-demand clear-lock, and the ladder completes. Hybrid uses nine step actions and two total model calls (repair plus status), then zero actions/calls on tick 2. On wrong-order, config is deliberately ordered before its Python dependency; after two failures the model selects install-python and the ladder resumes successfully in eight actions and two calls, again with a no-op second tick. A plain ladder cannot leave its failing position, so both of its ticks fail.

Doomed has no Node tarball. Its failed asset probe produces a typed report_blocked admission action and SUSPENDED before any step; no planner is allowed to override this fact. This resolves the earlier false feasibility problem for known blockers. The model's genuine contribution is confined to selecting repairs at the two recoverable gaps. Both controls now have the expected outcome under hybrid: FULFILMENT_FAILED on both limited-budget ticks, and FULFILLED → DEGRADED on the drift pair.

Reproduce with `make fixtures`, then `INTENTOP_PLANNER=ladder make matrix`, `INTENTOP_PLANNER=model make matrix`, and `INTENTOP_PLANNER=hybrid make matrix`. The [ladder summary](https://github.com/axsaucedo/intent-operator/blob/main/spikes/S1/evidence/hybrid-comparison/ladder/summary.json), [model summary](https://github.com/axsaucedo/intent-operator/blob/main/spikes/S1/evidence/hybrid-comparison/model/summary.json), and [hybrid summary](https://github.com/axsaucedo/intent-operator/blob/main/spikes/S1/evidence/hybrid-comparison/hybrid/summary.json) retain all tick metrics; each directory contains one full representative record per fixture/control. [Validation](https://github.com/axsaucedo/intent-operator/blob/main/spikes/S1/evidence/hybrid-comparison/tests.txt): 21 tests pass, including conditional skipping, no calls on unchanged hybrid ticks, and on-demand selection only at a real gap. All ten images built on their first attempt.

Follow-ups: persist typed progress without model conversation (S2), bound repeated ineffective gap actions and measure commitment (S3), and test whether a semantic summary is worth its own inference cost once hybrid already avoids most rereads (S4). The operational improvement is confirmed for these seeded gaps only; no general reliability or planning-intelligence claim follows from two explicit repair cases.
