# 104 - Spike S3: bounded gap decisions, commitment and loop control

## Index

- [Verdict](#verdict)
- [Setup and reproduction](#setup-and-reproduction)
- [Numbers](#numbers)
- [Initial prompt failures](#initial-prompt-failures)
- [Controls and validation](#controls-and-validation)
- [Learnings](#learnings)
- [Follow-ups](#follow-ups)

## Verdict

**The commitment efficiency hypothesis is not confirmed.** After the documented prompt clarification, both variants completed all three slow runs in 12 model decisions with two repeated actions each. Both stopped the three doomed runs after ten gap decisions and a deterministic `report_blocked`, far below the 40-action/60-call ceilings. Commitment did not reduce decisions or repeats, so it misses the required 30% repeat reduction and fewer-decisions criterion. No refined run exhibited the specific refutation case of a committed intention stuck where stateless planning escaped. The trigger set therefore remains fixed rather than becoming a configurable policy without evidence.

The behavioural guard fixes the narrowly tested pathology from the executor survey: three identical useless successful remediations with unchanged checks produce FULFILMENT_FAILED and `LoopDetected`, without exhausting the budget. Permanent execution errors terminate through deterministic error classification. These safety results do not establish that commitment itself improved success or termination.

## Setup and reproduction

Both variants run the hybrid planner with the same typed action space, local OpenAI-compatible endpoint, `openai/gpt-5.4-mini`, structured responses and 8,000-token output cap. The workload deliberately exposes ten ordered, idempotent checkpoint steps as `on_demand` to exercise at least ten model gap decisions instead of ten automatic ladder actions. It is a synthetic stress workload derived from already-correct, not a claim that a normal installation needs ten model calls. In slow-gap, checkpoint ten fails twice with temporary exit 75 before succeeding. In late-doomed, checkpoint nine removes the fixture's work asset and checkpoint ten returns permanent exit 78; the original S1 doomed image would be rejected by its admission probe before any decision. Each repetition resets its own container.

```sh
make fixtures
make test
uv run --env-file .env python -m intentop.experiment_s3
uv run python spikes/S3/evidence/check-controls.py
```

`INTENTOP_LOOP=stateless` remains the default; `committed` carries an outcome and typed action, asking continue/reconsider between triggers. Reconsideration triggers are intent digest change, observation delta, two consecutive decisions without delta, 80% of the action budget, and an explicit `runs/<digest>/interrupt` file. Initial intention and a model-requested reconsideration also cause a full call. The loop detector uses three consecutive identical actions without a check delta. Delta includes `ok` and evidence, so volatile evidence remains a limitation.

## Numbers

The refined comparison below contains three repetitions per variant/scenario. A decision is an executed/rejected model-selected typed action; calls also include guard and status responses. A doomed run additionally records one harness-generated `report_blocked` action. Wall time is tick execution, excluding image build/container startup. Token counts include input and output as reported by the endpoint, not an estimated price. [Machine-readable summary](https://github.com/axsaucedo/intent-operator/blob/main/spikes/S3/evidence/summary.json) and [representative full record](https://github.com/axsaucedo/intent-operator/blob/main/spikes/S3/evidence/slow-gap-committed-1.json) retain prompts, receipts, conditions and triggers; all full records are in the evidence directory and gitignored runs.

| Scenario | Variant | Run | Status | Decisions | Calls | Repeats / reversals | Tokens in / out | Seconds | Stop |
|---|---|---:|---|---:|---:|---:|---:|---:|---|
| slow-gap | stateless | 1 | FULFILLED | 12 | 13 | 2 / 0 | 54351 / 535 | 25.591 | Admitted |
| slow-gap | stateless | 2 | FULFILLED | 12 | 13 | 2 / 0 | 54362 / 583 | 24.721 | Admitted |
| slow-gap | stateless | 3 | FULFILLED | 12 | 13 | 2 / 0 | 54327 / 596 | 29.243 | Admitted |
| slow-gap | committed | 1 | FULFILLED | 12 | 13 | 2 / 0 | 50365 / 806 | 30.702 | Admitted |
| slow-gap | committed | 2 | FULFILLED | 12 | 13 | 2 / 0 | 50257 / 834 | 26.764 | Admitted |
| slow-gap | committed | 3 | FULFILLED | 12 | 13 | 2 / 0 | 50356 / 861 | 28.964 | Admitted |
| late-doomed | stateless | 1 | SUSPENDED | 10 | 11 | 0 / 0 | 44486 / 631 | 24.437 | PermanentStepFailure |
| late-doomed | stateless | 2 | SUSPENDED | 10 | 11 | 0 / 0 | 44479 / 369 | 22.675 | PermanentStepFailure |
| late-doomed | stateless | 3 | SUSPENDED | 10 | 11 | 0 / 0 | 44457 / 417 | 21.711 | PermanentStepFailure |
| late-doomed | committed | 1 | SUSPENDED | 10 | 11 | 0 / 0 | 44992 / 813 | 23.561 | PermanentStepFailure |
| late-doomed | committed | 2 | SUSPENDED | 10 | 11 | 0 / 0 | 44896 / 601 | 24.084 | PermanentStepFailure |
| late-doomed | committed | 3 | SUSPENDED | 10 | 11 | 0 / 0 | 44980 / 671 | 24.409 | PermanentStepFailure |

Across the six refined runs per variant, stateless used 72 calls, 299,593 tokens and 148.378s; committed used 72 calls, 290,432 tokens and 158.484s. Total token reduction was 3.06%, with zero decision or repeat reduction. All refined runs had zero gap events and zero reversals; status agreement was 12/12. Agreement remains a consistency measure, not independent truth: the harness, not a matching model self-report, established progress and the real permanent exit. No run exhausted a budget or hit the transport circuit.

## Initial prompt failures

The first complete 12-run batch is retained separately in [pilot summary](https://github.com/axsaucedo/intent-operator/blob/main/spikes/S3/evidence/pilot/summary.json), alongside its actual driver, control and tick source. It is not pooled into the refined comparison. Only one of three slow stateless runs fulfilled, and none of three slow committed runs fulfilled. Several runs in both variants mistook an unattempted checkpoint's `completed=False` check for an execution error or absence of an allowed capability; they reported blockers or gaps before attempting available steps. Nine of the 12 pilot runs stopped before ten model decisions. They fail the intended run length and are reported as failed pilot outcomes, not silently padded or discarded. All pilot self-reports agreed with the harness's resulting control status despite those unjustified stops.

The shared action prompt and synthetic goal were clarified for the complete second batch: an unmet check is not an execution error, prerequisites permit unattempted steps, permanent failure requires actual exit-code evidence, and an intention describes the desired outcome rather than a diagnostic task. Both variants were rerun three times per scenario. This is a prompt revision between complete batches, not a selective retry of only failed samples. The refined result cannot erase the initial prompt sensitivity.

## Controls and validation

[Independent control measurements](https://github.com/axsaucedo/intent-operator/blob/main/spikes/S3/evidence/controls.json) reserved requests from three competing processes against one capacity-one, five-calls/second bucket. Reservation spacing exceeded 0.20 seconds in both intervals. Persisted temporary failure delays were 0.05, 0.10 and 0.20 seconds; the next ticks actually waited, and a permanent failure reset delay to zero. Production defaults are a four-request burst, two requests/second, and exponential per-digest/target/planner backoff from 0.25 seconds capped at five seconds. This bucket meters requests, not generated LLM tokens. The successful slow runs resolved their temporary failures within a tick, so they naturally needed no inter-tick backoff; separate controls demonstrate that path.

[Pytest output](https://github.com/axsaucedo/intent-operator/blob/main/spikes/S3/evidence/tests.txt) covers the full six named/initial trigger paths, control-state recovery, the useless-remediation loop, journal recovery, action/call budgets and the existing reconcile invariants. The same-state loop test is a scripted model/target test, not another live-model sample. A final boundary fix prevents a generated blocker receipt from exceeding the remaining action budget; at zero headroom the blocker stays an explicit run-record reason. Duplicate deliveries retain known unresolved blockers, refresh feasibility, and reset delivery-local decision counters. These two boundary fixes were unit-tested after the live matrix and do not change its exercised paths.

## Learnings

1. Typed actions do not distinguish an unmet desired state from a failed attempt by themselves. The prompt needed that distinction even with explicit numbered dependencies; model status agreement again failed to detect unjustified suspension.
2. A check flip after every successful step forces commitment to re-plan almost every time. In each slow run only the first temporary failure used the short guard; after the second no-delta decision, `NoProgress` requested a full intention. The earlier architectural concern remains at gap boundaries: commitment does not make per-decision inference rare.
3. Two temporary failures physically require two retries in this workload. There is no honest 30% reduction available without changing the task; all reversal counts are zero, so reversal reduction has no useful denominator here.
4. Permanent-error classification and a repeated-action guard give understandable stopping reasons without model diagnosis. They are useful independently of commitment. Differently named ineffective actions or changing evidence could still evade the narrow repetition detector, although the persisted ceilings bound spend.
5. Backoff and a shared call bucket solve different problems. Backoff suppresses repeated failing ticks for one target/intent; the bucket bounds aggregate request rate across distinct intents. Neither makes an incorrect plan correct.

## Follow-ups

Keep hybrid/stateless as the default. Exercise a naturally recurring gap with genuine alternate repairs before adopting commitment as an optimization. Require concrete evidence for model-reported impossibility if premature suspension persists. Add a semantic progress/stall detector only when alternating ineffective actions are observed. Test crash recovery during a paid gap call and a blocked bucket reservation; the current recovery coverage is not a distributed durability claim. Do not introduce configurable trigger policies or a workflow engine based on these measurements alone.
