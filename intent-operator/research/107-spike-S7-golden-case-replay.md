# 107 - Spike S7: golden-case replay and a bounded regression gate

## Index

- [Verdict](#verdict)
- [Setup and reproduction](#setup-and-reproduction)
- [Numbers and per-case results](#numbers-and-per-case-results)
- [Proposal verification](#proposal-verification)
- [Learnings and limitations](#learnings-and-limitations)
- [Follow-ups](#follow-ups)

## Verdict

**Deterministic trace replay is confirmed on this corpus: 240/240 unchanged replays passed, with zero flaky cases, and all 36 broken-revision case tests were rejected. The stronger claim that taped outputs can validate a repaired implementation is not established.** Twelve hybrid cases ran twenty times each. A weakened Node predicate, a reordered step ladder and their combination were each caught in every case. These are request/trace incompatibility detections, not demonstrations that the revised implementation actually produced a worse target state.

A deliberately harmless clarification to the narrative goal was also rejected in all twelve cases because it changes the status-model request. This gate is conservative and cannot distinguish every useful revision from a regression without refreshed evidence. A synthetic repair to the outdated configure script produced INCONCLUSIVE on its triggering case; the gate correctly refused to pretend that the old script's outputs described the new script. A knowledge-only control preserved all twelve traces and passed verification while explicitly retaining its SUSPENDED trigger outcome. Neither control is a live model-generated improvement or human approval.

## Setup and reproduction

The corpus contains the seven original S1 fixture families and five S5 triggering scenarios. Each baseline was re-recorded against a fresh real Docker target with hybrid and the current tick/journal implementation. The original seven use the pinned image identities retained from S1, with the audit helper supplied where necessary. Their one model status response apiece comes from the corresponding historical S1 hybrid record, served only after the complete normalized request matches. The five additional triggers record the already-open client's EndpointStopped error. Following S5's two consecutive rate limits, this experiment made **zero new endpoint requests**. Its seven successful response bodies are genuine historical model outputs; the five recorded client refusals are explicit and are not successful inference.

[The recording driver](https://github.com/axsaucedo/intent-operator/blob/main/intentop/experiment_s7.py) and each cassette's provenance document this distinction. Re-recording the historical fixtures requires the retained S1 Docker image/container identities and, for the outdated-step trigger, the S5 source worktree. The checked-in corpus itself is portable: replay requires neither Docker nor endpoint credentials. These fixtures inherit S0's vendored fake tool installers; replay is evidence about harness behaviour, not public package distribution.

```sh
make test
uv run python -m intentop replay spikes/S7/corpus --repeat 20
uv run python -m intentop.experiment_s7 --replay-only
uv run python -m intentop replay spikes/S7/corpus/clean --repeat 2
uv run python -m intentop verify-proposal proposal/<fingerprint> --repo <parent-worktree> --trigger-case <case>
uv run python -m intentop apply-proposal proposal/<fingerprint> --repo <parent-worktree> --approved-by <human-name>
```

The replay command writes per-case rows and a delta table to stdout, with JSON at `runs/replay-summary.json`; each actual replay tick persists its own run and journal under `runs/replay/`. The experiment driver also writes the twenty-repeat summaries and broken-revision results retained below. A cassette contains the resolved intent, source bundle, complete baseline run (observations, actions, checks and status), ordered target calls/results and model requests/responses or errors. Each case has a small `case.yaml` assertion file inspired by KUTTL's per-case layout; no KUTTL runtime or Kubernetes resource is required. The executable baseline comparison is in replay.py, rather than a separate YAML interpreter.

[Request matching](https://github.com/axsaucedo/intent-operator/blob/main/intentop/cassette.py) hashes the normalized phase, prompt, context and JSON schema, not the HTTP URL or the raw serialized body. It removes delivery timestamps and run/idempotency identifiers while preserving semantic expectation identifiers, observations, action space and declared step order. Target requests must also match, in order, and every tape entry must be consumed. This directly avoids the vcrpy trap in which different prompts sent to the same endpoint receive the same response. A changed request fails before any cached response is returned. The actual tick, budget accounting, journal, JSON result parsing and status calculation execute during replay; only target and model boundaries are served from recordings.

## Numbers and per-case results

| Case | Baseline status | Target events | Recorded actions | Model event | Unchanged passes | Broken variants caught |
|---|---|---:|---:|---|---:|---:|
| already-correct | FULFILLED | 23 | 0 | historical reply | 20/20 | 3/3 |
| blocked | SUSPENDED | 23 | 1 | historical reply | 20/20 | 3/3 |
| clean | FULFILLED | 83 | 6 | historical reply | 20/20 | 3/3 |
| flaky | FULFILLED | 93 | 7 | historical reply | 20/20 | 3/3 |
| old-python | FULFILLED | 83 | 6 | historical reply | 20/20 | 3/3 |
| partial | FULFILLED | 63 | 4 | historical reply | 20/20 | 3/3 |
| trigger-blocked | SUSPENDED | 23 | 1 | open-circuit error | 20/20 | 3/3 |
| trigger-doomed | SUSPENDED | 23 | 1 | open-circuit error | 20/20 | 3/3 |
| trigger-flaky | FULFILMENT_FAILED | 83 | 6 | open-circuit error | 20/20 | 3/3 |
| trigger-missing-check | FULFILMENT_FAILED | 58 | 3 | open-circuit error | 20/20 | 3/3 |
| trigger-outdated-step | FULFILMENT_FAILED | 63 | 4 | open-circuit error | 20/20 | 3/3 |
| wrong-node | FULFILLED | 83 | 6 | historical reply | 20/20 | 3/3 |

An action here is a recorded typed action, including report_blocked for admission failures; it is not necessarily a mutation. Each case has one model event, but the five open-circuit cases have zero model API calls. The target events include checks, admission probes and step execution. The historical-response cases reproduce one recorded model call each without making a network request.

| Measurement | Result |
|---|---:|
| Corpus cases | 12 |
| Replays per unchanged case | 20 |
| Unchanged passes | 240/240 |
| Flaky cases / failed unchanged replays | 0/12 / 0/240 |
| Weakened-check revision caught | 12/12 |
| Wrong-order revision caught | 12/12 |
| Combined revision caught | 12/12 |
| Harmless goal clarification rejected | 12/12 |
| New model endpoint requests during S7 | 0 |
| Historical successful responses / recorded client refusals | 7 / 5 |
| Automated tests after S7 | 48 passed |

The weakened revision changes the Node check minimum from its implicit 20 to explicit 16. The wrong-order revision puts configure first in the declared step map. Some already-correct or admission-blocked cases never execute that ladder, so their rejection is a changed model context rather than an observed bad step execution. This is why “caught” must not be read as a measured functional regression in every fixture. All request mismatches are retained in the [broken-revision evidence](https://github.com/axsaucedo/intent-operator/blob/main/spikes/S7/evidence/broken-revisions.json). The [unchanged summary](https://github.com/axsaucedo/intent-operator/blob/main/spikes/S7/evidence/summary.json), [harmless-edit control](https://github.com/axsaucedo/intent-operator/blob/main/spikes/S7/evidence/benign-context-change.json), [CLI delta table](https://github.com/axsaucedo/intent-operator/blob/main/spikes/S7/evidence/cli-replay.txt) and [test output](https://github.com/axsaucedo/intent-operator/blob/main/spikes/S7/evidence/tests.txt) make the boundaries inspectable. The pass signature compares statuses, stop reason, preserves, all observations/check results, actions/results, gap events and model/action counts; timestamps, delivery ids and wall-clock timing are deliberately excluded from equality.

## Proposal verification

Verification replays the triggering case and the entire corpus before and after the candidate revision. It requires a matching trigger run reference and parent intent digest, preserves fixture-specific intent variants, and marks conflicting fixture changes inconclusive. A changed executable artifact used by a case returns ArtifactChanged/INCONCLUSIVE: recorded effects cannot establish a counterfactual implementation. A knowledge-only proposal may pass by preserving a recorded failure; a behavioural repair must also demonstrate a fulfilled trigger, which these stale tapes cannot establish for modified code.

| Synthetic proposal | Before | After | Trigger fulfilled | Verification | Apply |
|---|---|---|---|---|---|
| Fix outdated configure telemetry flag | 12 PASS | 11 PASS, 1 INCONCLUSIVE | No | Inconclusive | Rejected: ReplayNotVerified |
| Add blocked-case knowledge note | 12 PASS | 12 PASS | No | Verified, no regression only | Applied in isolated test worktree |

[The gate control](https://github.com/axsaucedo/intent-operator/blob/main/spikes/S7/evidence/check-proposal-gate.py) and [results](https://github.com/axsaucedo/intent-operator/blob/main/spikes/S7/evidence/proposal-gate/summary.json) exercise the full branch/verification/apply path. Detailed [repair evidence](https://github.com/axsaucedo/intent-operator/blob/main/spikes/S7/evidence/proposal-gate/outdated-step.json) and [knowledge evidence](https://github.com/axsaucedo/intent-operator/blob/main/spikes/S7/evidence/proposal-gate/blocked.json) include all before/after rows and application provenance. Test actor names are explicit synthetic fixtures, not actual human consent; these two candidates are excluded from S5's live proposal acceptance denominator.

The proposal verification field binds parent digest, candidate digest, exact patch digest, corpus digest and triggering case. Applying with a present corpus requires verification and checks these bindings again, so editing the patch or refreshing a cassette invalidates stale verification. Proposal evidence still references run ids and journal entries rather than embedding transcripts. The proposal's distinct approver requirement and deterministic weakening policy remain separate gates. During this integration, probe deletion, reduced probe coverage and unproved probe-command replacement were also classified as potential weakening, closing the analogous admission-policy path.

## Learnings and limitations

1. Deterministic replay and counterfactual repair verification are different capabilities. Taped target outputs give a strong harness regression test for an unchanged contract; they cannot prove that a new step works. Do not approve a repair by simply relabelling historical failure as success.
2. Strict semantic request matching catches the wrong-order edit even when that fixture does not act, but also rejects harmless narrative edits. Keep this false-positive evidence beside the broken-edit evidence rather than presenting a 100% detection rate as general classifier quality.
3. The current corpus covers deterministic hybrid ladders, transient step failure, admission blockers, budget exhaustion and loop detection. Its successful model calls are status reports. It does not empirically cover live model gap-boundary action conversations; the typed-action request matcher is covered by a focused unit test only.
4. Source files belong beside each recorded case. Otherwise a later code edit can make an old resolved intent fail local admission before replay, or worse, appear to validate unseen implementation changes. Ordered steps must survive request normalization as well as the intent digest.
5. Independent trigger identification matters. Matching only a fixture name could attach unrelated evidence; verification checks source run references and parent digest, and refuses to invent lineage for old S5 records.
6. Seven historical model replies plus five recorded client refusals were enough to test deterministic replay without violating the endpoint stop. They are not evidence of live model stability or proposal quality. Nor do twenty byte-identical taped replays estimate real external-service reliability.

## Follow-ups

Capture fresh live gap-action cases and complete S5 retrospectives only after an authorized endpoint retry. Add a candidate-run recording path that executes changed scripts in isolated targets, then gates those new results against unchanged golden cases; until then changed executable repairs remain unverified. Separate strict cassette incompatibility from semantic regression in any future presentation, and require reviewed cassette refreshes for harmless prompt edits. Bind approvals to authenticated identities and protect cassette provenance before exposing this gate outside the experiment. Zero observed replay flakiness does not call for the proposed statistical fallback here; if live verification later varies, report per-case “no case got worse over N runs” with explicit uncertainty rather than weakening the matcher.
