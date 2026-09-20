# 103 - Spike S2: crash recovery and duplicate delivery with a JSON journal

## Index

- [Verdict](#verdict)
- [Setup and reproduction](#setup-and-reproduction)
- [Numbers](#numbers)
- [Journal contract](#journal-contract)
- [Learnings and limitations](#learnings-and-limitations)
- [Follow-ups](#follow-ups)

## Verdict

**Confirmed for the tested idempotent hybrid actions.** All 12 baseline/crash/concurrency cases reached FULFILLED. Every case recorded exactly one achieved-outcome transition for each of the six install steps. All eight killed workers resumed with their action/model-call counters and original elapsed-time origin intact. No recovery read model conversation state. Both fresh concurrent-delivery cases had one executor and one duplicate reader; duplicate deliveries after the other ten cases performed no additional step execution.

This is one effective outcome per step, not exactly-once execution. A crash after execution but before its receipt replayed the same action key in four cases, as intended. An idempotent replay produced no second achieved-outcome transition. A JSON journal is sufficient for these effects because the actions themselves are idempotent; it is not a transactional guarantee for arbitrary external side effects. No observed conversation dependency triggers adoption of a workflow engine in this spike.

## Setup and reproduction

The experiment used the hybrid planner, real Docker clean/flaky fixtures, the default `openai/gpt-5.4-mini` client and the same declared intent. Each case started a fresh container. The third logical action is install-node, so the flaky case exercises the crash window around its first temporary failure as well as eventual successful installation. Eight subprocesses were killed with SIGKILL; restarts were fresh Python processes. The scenario driver asserts the killed worker's return code is -9.

```sh
make fixtures
make test
uv run --env-file .env python -m intentop.experiment_s2
```

The [driver](https://github.com/axsaucedo/intent-operator/blob/main/intentop/experiment_s2.py) runs an uninterrupted baseline, four crash boundaries and a fresh concurrent trigger for each fixture. For baseline and crash cases it also delivers the completed trigger twice concurrently. The [worker](https://github.com/axsaucedo/intent-operator/blob/main/intentop/replay.py) runs exactly one trigger, and the [journal](https://github.com/axsaucedo/intent-operator/blob/main/intentop/journal.py) serializes workers with `flock` while persisting JSONL records under `runs/<intent-digest>/journal.jsonl`. Full reports remain in `runs/`; filtered journals, fixture-side audit records and representative reports are committed under [evidence](https://github.com/axsaucedo/intent-operator/blob/main/spikes/S2/evidence/summary.json).

`INTENTOP_CRASH_AT=before_action:3` kills after the durable intent and budget reservation but before execution. `after_action:3` kills immediately after the target returns, before observation/receipt. `before_receipt:3` kills after observation but before the receipt. `after_receipt:3` is an additional explicit boundary for the requested post-receipt test. Clear the variable before restarting with the same `--trigger`. Different triggers create different tick numbers; identical trigger/target/planner deliveries reuse one journal scope.

## Numbers

| Fixture | Fault at action 3 | Status | Effective outcome transitions | Step executions | Replayed key executions | Charged actions | Calls | Budget retained | Case seconds |
| --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- | ---: |
| clean | baseline | FULFILLED | 6 (one/step) | 6 | 0 | 6 | 1 | Yes | 15.686 |
| clean | before_action | FULFILLED | 6 (one/step) | 6 | 0 | 7 | 1 | Yes | 19.444 |
| clean | after_action | FULFILLED | 6 (one/step) | 7 | 1 | 7 | 1 | Yes | 18.430 |
| clean | before_receipt | FULFILLED | 6 (one/step) | 7 | 1 | 7 | 1 | Yes | 19.172 |
| clean | after_receipt | FULFILLED | 6 (one/step) | 6 | 0 | 6 | 1 | Yes | 17.778 |
| clean | concurrent | FULFILLED | 6 (one/step) | 6 | 0 | 6 | 1 | Yes | 14.374 |
| flaky | baseline | FULFILLED | 6 (one/step) | 7 | 0 | 7 | 1 | Yes | 17.367 |
| flaky | before_action | FULFILLED | 6 (one/step) | 7 | 0 | 8 | 1 | Yes | 18.756 |
| flaky | after_action | FULFILLED | 6 (one/step) | 7 | 1 | 7 | 1 | Yes | 18.245 |
| flaky | before_receipt | FULFILLED | 6 (one/step) | 7 | 1 | 7 | 1 | Yes | 19.107 |
| flaky | after_receipt | FULFILLED | 6 (one/step) | 7 | 0 | 7 | 1 | Yes | 18.481 |
| flaky | concurrent | FULFILLED | 6 (one/step) | 7 | 0 | 7 | 1 | Yes | 15.138 |

Every row has the same six effective transitions: install-git, install-python, install-node, configure, clone-sample and persist-path each equal one. The normal flaky retry uses a new logical action key, so it is not counted as duplicate delivery; replay after a lost receipt reuses the original key. On flaky, that replay can replace the normal second attempt, leaving the same seven total executions as baseline. On clean it causes one extra invocation, seven instead of six, with no extra effective outcome.

The before-action crash reserves an action without executing it. Recovery reserves another attempt, so charged actions exceed actual executions by one; this deliberately conservative accounting prevents crashes from refunding budget. Model calls before the real crash points were zero because hybrid performs these installs deterministically. One status-report call completes each case. Nonzero model-call persistence is separately covered by the journal restart unit test; we do not claim the fixture runs exercised a crash inside a paid API call. All restarted elapsed budgets were checked to exceed the resumed process's own wall time, proving that pre-crash time was retained rather than reset.

[Summary JSON](https://github.com/axsaucedo/intent-operator/blob/main/spikes/S2/evidence/summary.json) contains all counts and budget snapshots. Each `<fixture>-<fault>.json` contains the scoped journal, target audit and duplicate-delivery results; each corresponding `-run.json` contains the complete recovered tick. For example: [clean before receipt](https://github.com/axsaucedo/intent-operator/blob/main/spikes/S2/evidence/clean-before_receipt.json), [flaky before receipt](https://github.com/axsaucedo/intent-operator/blob/main/spikes/S2/evidence/flaky-before_receipt.json), and [fresh concurrent clean](https://github.com/axsaucedo/intent-operator/blob/main/spikes/S2/evidence/clean-concurrent.json). [Validation](https://github.com/axsaucedo/intent-operator/blob/main/spikes/S2/evidence/tests.txt): 24 tests pass, including retained nonzero counters, torn-tail recovery and re-observation of drift on a completed duplicate trigger.

## Journal contract

The digest directory is shared, but every event carries target id, trigger id, planner and a monotonically allocated tick number. Action keys hash `(intent digest, tick number, action index, step name)`. Before execution the harness fsyncs an action-intent event and an action reservation; afterwards it fsyncs a receipt with the typed result. Model-call reservations are written before the API request. Seconds come from the journal's persisted start time, including downtime; completion freezes that tick's elapsed accounting. Interrupted writes at the JSONL tail are discarded before appending, while corruption in the middle is rejected.

On restart, the harness runs all checks and probes again. It reconstructs typed action receipts, not observations as truth and not a conversation. A pending action without a receipt is replayed even if its effect is already visible; this tests idempotency directly. Completed actions are not replayed. Subsequent hybrid selection uses current checks to choose unmet outcomes. The final run record is written through a temporary file under `tmp/` and atomically renamed before the completion event is appended.

The fixture-side [audit wrapper](https://github.com/axsaucedo/intent-operator/blob/main/examples/dev-toolchain/scripts/audit.py) survives host-process death and records each actual invocation and its covered achieves checks before/after. “Effective mutation” is defined as the step's checked outcome changing from unmet to met. It excludes retry-marker/audit bookkeeping and does not equate repeated timestamp writes with new semantic outcomes. The ordinary preserves checks still protect the sentinel and unprivileged identity.

A completed duplicate also probes reality instead of blindly returning success. A separate test changes the target after completion and verifies DEGRADED plus a false Ready condition, without rerunning the completed trigger's actions. A fresh trigger is required for new repair work. This duplicate-drift report projection was tightened after the live fault matrix and covered by the final unit test; the live cases themselves were unchanged targets.

## Learnings and limitations

- Durable action reservation and observed target state serve different purposes: the journal protects accounting and delivery identity; probes determine reality. Neither can replace the other.
- There is an unavoidable lost-receipt window. Idempotency resolves its outcome in this exemplar; no claim of exactly-once shell execution is made.
- A digest alone is not a delivery identity. Target, trigger, planner and tick number are needed to distinguish independent work from redelivery while retaining a simple per-digest lock.
- Budget reservations must precede effects. A conservative overcharge after a crash is preferable to an unlimited retry loophole. Input/output usage for an API request killed before its usage receipt remains unknown; a reserved model call is still charged.
- The tested clean/flaky path has no gap-planning call before the crashes. It demonstrates conversation-free deterministic recovery and typed action replay, but does not establish arbitrary multi-step model-gap recovery.
- Faults occur at explicit action boundaries, not during a long-lived in-container command. Killing the host while a docker-exec child is still running can leave that child alive; a target-side execution lock or lease is needed before claiming general mid-command concurrency safety.
- The test covers process death on one local filesystem, not machine power loss, network filesystems, distributed leases or multi-host locking. A full workflow engine would not by itself make non-idempotent external effects exactly-once.

## Follow-ups

1. Carry only typed intentions and check deltas into S3, keep the journal authoritative for counters, and preserve model-call reservations through rate limits and retry paths.
2. Add target-side fencing and crash-during-command cases before using nontrivial long-running steps; test a model-selected repair in the lost-receipt window as a separate extension.
3. Add replay assertions for a deliberately exhausted budget across multiple restarts and a paid call whose response is lost. The existing durable counter tests establish the mechanism, not provider-side exactly-once billing.
4. Keep the workflow-engine decision open for multi-day approvals and distributed coordination; this spike did not require one for the measured boundary failures.
