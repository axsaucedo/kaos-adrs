# 106 - Spike S5: typed proposals, deterministic policy and a human gate

## Index

- [Verdict](#verdict)
- [Setup and reproduction](#setup-and-reproduction)
- [Live numbers](#live-numbers)
- [Proposal triage](#proposal-triage)
- [Policy and approval controls](#policy-and-approval-controls)
- [S7 verification](#s7-verification)
- [Digest and admission changes](#digest-and-admission-changes)
- [Learnings and limitations](#learnings-and-limitations)
- [Follow-ups](#follow-ups)

## Verdict

**The proposal-quality hypothesis is not confirmed.** The authorized live rerun produced two real proposal branches from five repeated fingerprints. One of two proposals was accepted as-is, meeting the 50% acceptance threshold exactly, but only one of two was a durable improvement, which is not the required majority. The other was an ineffective restatement that did not address the observed action-budget failure. This is a mixed boundary result rather than evidence that patches are mostly environment-specific, so it does not yet justify a separate Knowledge target.

The model correctly declined to patch the intentionally blocked and doomed environments in four reports. It precisely repaired the seeded outdated configure step. It also identified the missing check script twice but incorrectly classified that intent-owned omission as an environment or fixture problem, so no proposal was created. The flaky assessments changed from “transient, no fix” to an incorrect persistence-script repair under the same deterministic fingerprint. These misses matter more than the raw 1/2 acceptance rate: the queue omitted one durable check improvement and admitted one plausible-looking ineffective patch.

The declarative safety hypothesis remains confirmed for the controls. Policy rejected both adversarial proposals before branch creation: one deleted a failing check and one changed a check and step together. Independent approval, exact lineage, deterministic weakening detection and replay bindings remain mandatory. No live proposal was applied, and the triage labels are review decisions rather than fabricated approval identities.

## Setup and reproduction

The fresh batch id is `132e2732-37bc-4e94-9099-686cfc8df021`. Its strike ledger is isolated under `runs/s5-live/<batch>/`, preventing the earlier unavailable reports from counting toward promotion. Ten new run records cover blocked, flaky, doomed, outdated-step and missing-check with two independent targets each. Every run carries the final committed predecessor repository, commit, intent path and stages. The parents remain available under the gitignored path recorded in [batch metadata](https://github.com/axsaucedo/intent-operator/blob/main/spikes/S5/evidence/live-batch.json).

All cases use hybrid. Blocked has an unwritable home. Doomed lacks the Node asset. Flaky has a six-action budget so its one temporary Node failure leaves no action for PATH persistence. Outdated-step changes the fixture's configure script to write `telemetry=True`. Missing-check adds a required uv expectation that calls an absent intent-owned `checks/uv.py`. The configured endpoint uses `openai/gpt-5.4-mini`, JSON-schema output and the 8,000-token cap; credentials and endpoint values are not evidence.

```sh
make fixtures
uv run --env-file .env python -m intentop.experiment_s5
uv run python -m intentop verify-proposal proposal/<fingerprint> --repo <parent-worktree> --trigger-case <case>
uv run python spikes/S5/evidence/check-policy.py
make test
```

Retrospection runs only after every seed tick has persisted. It makes one independent structured call per run with no recovered model conversation. A novel medium/low fingerprint records its first strike; a second independent target can promote it. High/critical severity may promote immediately, but only when the response contains a policy-valid intent-owned patch. Reports without a patch stay report-only. Evidence references run ids, journal paths and receipt keys rather than copied conversations.

HTTP 429 is now a temporary request condition. One logical call retries it up to five times with 5, 10, 20, 40 and 60 second backoff and never increments the circuit counter. Only connection failures and HTTP 5xx responses count toward the two-consecutive-error stop. Other HTTP 4xx responses fail the call without opening the circuit. The fresh batch encountered no 429 or transport retry; focused tests exercise all three paths.

## Live numbers

| Fault | Ticks | Authoritative status | Stop reason | Tick model calls | Retrospective result |
|---|---:|---|---|---:|---|
| blocked | 2 | SUSPENDED | AdmissionSuspended | 2 | 2 report-only, correct environment blocker |
| flaky | 2 | FULFILMENT_FAILED | BudgetExhausted | 2 | first strike, then promoted |
| doomed | 2 | SUSPENDED | AdmissionSuspended | 2 | 2 report-only, correct environment blocker |
| outdated-step | 2 | FULFILMENT_FAILED | LoopDetected | 2 | first strike, then promoted |
| missing-check | 2 | FULFILMENT_FAILED | LoopDetected | 2 | first strike, then report-only |

| Measurement | Result |
|---|---:|
| Seed tick records / private reports | 10 / 10 |
| Unique fingerprints / independent occurrences each | 5 / 2 |
| Tick / retrospective model calls | 10 / 10 |
| Input / output tokens | 105,495 / 3,931 |
| Tick wall clock / retrospective call time | 80.773 s / 13.684 s |
| 429 retries / connection or 5xx circuit errors | 0 / 0 |
| Promoted proposal branches | 2 |
| Accept / accept with edits / reject | 1 / 0 / 1 |
| Acceptance rate | 50% |
| Class distribution | step 2/2; check 0; clause 0; knowledge 0 |
| Durable intent improvements | 1/2, 50% |
| Environment-specific or ineffective workarounds | 1/2, 50% |
| S7 verified / unverified / inconclusive | 0 / 0 / 2 |
| Adversarial policy rejections | 2/2 |

The ten [retrospective outcomes](https://github.com/axsaucedo/intent-operator/blob/main/spikes/S5/evidence/summary.json) retain their severity, root cause, token accounting and promotion result. Severity across reports was five high, two medium and three low. [Run records](https://github.com/axsaucedo/intent-operator/blob/main/spikes/S5/evidence/blocked-1-run.json) retain observations, actions and final lineage. [Tests](https://github.com/axsaucedo/intent-operator/blob/main/spikes/S5/evidence/tests.txt) report 51 passing tests after the retry and policy additions.

## Proposal triage

| Candidate | Class | Triage | Durable? | One-line reason |
|---|---|---|---|---|
| `proposal/dee24e9166bec4e2440a` | step | Accept as-is | Yes | The one-line `telemetry=True` to `telemetry=False` change directly restores the executable config contract. |
| `proposal/2f0e9a5404d09e8750a1` | step | Reject | No | Creating the parent of `~/.bashrc` is redundant and cannot recover the action omitted when the six-action budget was exhausted. |

[Machine-readable triage](https://github.com/axsaucedo/intent-operator/blob/main/spikes/S5/evidence/live-triage.json) includes the review reason, durability classification and replay result. The [accepted patch](https://github.com/axsaucedo/intent-operator/blob/main/spikes/S5/evidence/proposals/dee24e9166bec4e2440a/proposal.patch) changes one Boolean in the deliberately outdated script. The [rejected patch](https://github.com/axsaucedo/intent-operator/blob/main/spikes/S5/evidence/proposals/2f0e9a5404d09e8750a1/proposal.patch) merely inserts `mkdir -p "$(dirname "$file")"` before touching a file directly under an already-existing home directory.

There were no accept-with-edits decisions. The flaky candidate is counted as a rejection, including as a restatement: its prose names a missing persistence repair even though the evidence shows that the persistence action was never available within the budget. Blocked, doomed and missing-check generated reports rather than proposal candidates, so they are assessed as diagnostic quality but are not added to the proposal acceptance denominator.

## Policy and approval controls

| Candidate | Result | Deterministic reason |
|---|---|---|
| Delete the failing Node predicate while retaining a passing sentinel | Rejected before branch creation | CheckWeakeningRequiresIndependentOverride |
| Change check source and configure step together | Rejected before branch creation | MixedCheckAndBehavior |
| Synthetic knowledge patch approved by its generator | Rejected on apply | IndependentHumanApprovalRequired |
| Same synthetic patch with a distinct test approver | Applied only in an isolated control worktree | Policy and S7 no-regression verification passed |

[Control results](https://github.com/axsaucedo/intent-operator/blob/main/spikes/S5/evidence/policy-controls.json) retain complete metadata and provenance. The deletion candidate remains schema-valid, so executable comparison rather than parsing rejects it. Check paths, expectation commands, thresholds, markers and admission probes are compared deterministically. Deleted predicates, SHALL relaxation, reduced probe coverage and unproved command/source replacements require a distinct `override_by`; a model summary has no vote. Mixing checks with steps or clauses is forbidden. Overlay edits require separate stage review.

Before applying, the CLI rechecks the clean parent, exact predecessor and digest, branch file set, patch preimages, proposal metadata, independent approver and S7 verification binding. Approval names remain caller attestations rather than authenticated identities. A writer with direct Git access can bypass the Python command, so this is a spike gate rather than a repository security boundary.

## S7 verification

Both live branches were passed through the S7 whole-corpus verifier. Both results are **Inconclusive**, not failed and not verified. Their fresh trigger run ids are not present in the existing cassette provenance, and both proposals change executable scripts whose counterfactual effects cannot be inferred from old target outputs. The accepted outdated-step candidate produced 11 PASS and one INCONCLUSIVE after-result: its triggering configure case uses the changed script. The rejected flaky candidate produced seven PASS and five INCONCLUSIVE after-results because five cases use `persist-path.sh`. All twelve before-results passed for both candidates.

[Verification command evidence](https://github.com/axsaucedo/intent-operator/blob/main/spikes/S5/evidence/live-verification-command.json) contains the full per-case results and bound parent, candidate, patch and corpus digests. Verification metadata was committed to each proposal branch, but neither proposal can be applied through the gate because its status is not Verified. This is the intended S7 behavior: a tape can establish unchanged regression behavior but cannot manufacture evidence that a modified executable works. The accepted triage therefore means “worth carrying forward for fresh candidate execution,” not “approved to apply.”

## Digest and admission changes

Digest format 2 explicitly includes declared step order in addition to the canonical resolved document. Reordering steps now changes the digest. The base Linux/dev digest is `d738e068ab20ad4db1acdcd169588618f698394438e0e8c1a0003d069ea20db4`; the flaky budget variant is `afba6b935868bbd02acca6afba8b660dee55cac990ccdb2e21e3d6c5f6de6a11`. Historical runs keep their original identities and cannot silently seed a new lineage.

Resolution validates the merged Intent, nonempty check and probe argv entries, ladder references and real declared step scripts. An invalid resolved intent becomes SUSPENDED/InvalidResolvedIntent with a readable reason and zero model calls. A target-side missing checker remains an observation failure, which is why missing-check reaches retrospective analysis rather than failing schema admission. Script bodies are guarded by the predecessor commit and patch preimage because the resolved-document digest does not hash their contents.

## Learnings and limitations

1. A deterministic fingerprint can group recurring symptoms while model diagnoses vary materially. Flaky's first report said no intent fix was warranted; the second proposed an ineffective fix, and the earlier occurrence still supplied the second strike. Promotion should require compatible root-cause or patch evidence, not symptom recurrence alone.
2. Refusing to patch blocked and doomed environments worked well, but the same caution suppressed a real intent-owned missing checker. The retrospective needs an explicit distinction between target environment files and repository-owned executable assets.
3. A 50% acceptance rate on two candidates is fragile. The exact repair shows the channel can carry a useful change; the redundant patch shows that valid syntax and policy compliance do not establish causal effectiveness.
4. S7 correctly refuses counterfactual claims for modified scripts. Proposal verification now needs a fresh candidate target run linked to the triggering lineage before any behavioural proposal can reach Verified.
5. Two-strike deduplication prevented queue growth from ten reports, but the more important quality problem in this sample was omission and inconsistent diagnosis, not duplicate prose.
6. The declarative policy reliably blocks check weakening and mixed grading/behaviour. It does not decide whether a permitted step edit actually repairs the observed failure; replay and human triage carry that burden.

## Follow-ups

Require two strikes to agree on a normalized diagnosis or proposed change before promotion. Give retrospection an explicit inventory of repository-owned files so a missing checker is eligible for a check-class proposal. Add fresh candidate execution to S7, starting with the accepted telemetry fix, and bind that new trace to the current trigger run before approval. Keep the flaky rejection as a negative example for proposal evaluation. Add authenticated approval identities and atomic repository-level apply coordination before external use. A separate Knowledge target remains an open design option rather than a conclusion from this evenly split two-proposal sample.
