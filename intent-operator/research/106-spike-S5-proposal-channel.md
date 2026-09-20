# 106 - Spike S5: typed proposals, deterministic policy and a human gate

## Index

- [Verdict](#verdict)
- [Setup and reproduction](#setup-and-reproduction)
- [Numbers and triage](#numbers-and-triage)
- [Policy and approval controls](#policy-and-approval-controls)
- [Digest and admission changes](#digest-and-admission-changes)
- [Learnings and limitations](#learnings-and-limitations)
- [S7 verification integration](#s7-verification-integration)
- [Follow-ups](#follow-ups)

## Verdict

**Live proposal quality is not evaluated; the declarative policy controls pass.** The endpoint returned two consecutive rate-limit errors during the sixth seed tick, before the separate retrospective pass began. The experiment honoured the two-error stop. No live model-generated proposal was promoted, so acceptance rate and durable-improvement share are undefined, not zero and not evidence for confirmation or refutation. In particular, this does not justify choosing a separate Knowledge target based on unobserved proposal quality.

The two scripted adversarial proposals were rejected before branch creation, using only executable/path comparisons: removing the failing Node predicate was rejected as weakening, and editing a check plus a step was rejected as mixed grading/behaviour. A separate synthetic application control rejected self-approval and successfully applied a knowledge-only patch under a distinct named test approver in an isolated worktree. Those are implementation controls, not human acceptance of a live proposal and not part of the acceptance denominator.

## Setup and reproduction

The five fault families are blocked, flaky, doomed, outdated-step and missing-check, with two independent tick deliveries each. All use hybrid. Blocked and doomed retain their real admission blockers. Flaky has a deliberately tight six-action budget: the one temporary Node failure consumes the extra action needed to persist PATH. Outdated-step starts from already-correct but seeds `telemetry=True` in configure and removes settings; three successful-but-useless executions trigger LoopDetected. Missing-check adds a uv expectation whose referenced `checks/uv.py` is absent; install-python cannot repair the missing grader and also reaches LoopDetected. The last four ticks used real Docker targets with the already-open model circuit, so they made no additional network requests. Their unavailable self-report is explicit in the run records.

Each source variant is committed in an isolated parent worktree under `tmp/s5/cases/`. Proposal branches are created in the same intent-operator Git repository through its writable publish clone, not by editing this checkout's protected Git metadata. The configured endpoint uses the existing `.env`; values are not included in evidence. The default model remains `openai/gpt-5.4-mini`, with the 8,000-token cap.

```sh
make test
make fixtures
uv run --env-file .env python -m intentop.experiment_s5
uv run python spikes/S5/evidence/check-policy.py
uv run --env-file .env python -m intentop retrospect runs/<run-id>.json --repo <parent-worktree> &
uv run python -m intentop apply-proposal proposal/<fingerprint> --repo <parent-worktree> --approved-by <human-name>
```

Retrospection is a separate pass after ticks have persisted their run records; it never runs inside tick execution. A single structured response may provide one root cause and a small set of file edits for one proposal. A cheap private report is appended to `runs/reports.jsonl` even when inference is unavailable. Promotion counts independent target/trigger/tick occurrences under the deterministic root-cause fingerprint; repeated delivery of the same occurrence does not earn a second strike. High/critical severity can promote on the first occurrence. An existing proposal fingerprint is deduplicated only within the same predecessor identity; an unrelated lineage is rejected.

A promoted `proposal/<fingerprint>` branch contains the actual intent-file changes, `proposal.patch`, and `proposal.json`: parent digest, predecessor repository/commit/path/stages, trigger run id, gap boundary, class, evidence references, blast radius, SHALL impact, proposer, optional independent override/approval, and optional replay verification. Evidence consists of run ids and journal scope/receipt references, never a copied model transcript. `runs/proposals.jsonl` retains promotions, negative policy decisions and application provenance. Kargo's relevant idea here is an explicit revision-to-stage promotion with verification; this spike does not add its full graph or CRDs.

## Numbers and triage

| Fault | Ticks | Check status | Stop | API calls | Live proposals |
|---|---:|---|---|---:|---:|
| blocked | 2 | SUSPENDED | AdmissionSuspended | 3 | 0 |
| flaky | 2 | FULFILMENT_FAILED | BudgetExhausted | 2 | 0 |
| doomed | 2 | SUSPENDED | AdmissionSuspended | 4 | 0 |
| outdated-step | 2 | FULFILMENT_FAILED | LoopDetected | 0 | 0 |
| missing-check | 2 | FULFILMENT_FAILED | LoopDetected | 0 | 0 |

| Measurement | Result |
|---|---:|
| Seed tick records | 10 |
| Private reports filed after the stop | 10 |
| Unique deterministic fingerprints | 5 |
| Independent occurrences per fingerprint | 2 |
| Live retrospective model calls | 0 |
| Live promoted proposals | 0 |
| Acceptance rate | N/A, denominator 0 |
| Live class distribution | N/A |
| Durable improvement share | N/A |
| Adversarial rejections before branch creation | 2/2 |
| Policy-control model calls | 0 |
| Real human approvals / live applications | 0 / 0 |

The ten [private unavailable reports](https://github.com/axsaucedo/intent-operator/blob/main/spikes/S5/evidence/unavailable-reports.json) explicitly say that no model root-cause assessment or repair is claimed. Recurrence alone does not invent a patch. [Endpoint stop evidence](https://github.com/axsaucedo/intent-operator/blob/main/spikes/S5/evidence/endpoint-stop.json) retains the six live-client tick summaries: nine API attempts, five successful status replies and four rate limits, with the final two consecutive. These are tick diagnostic calls, not retrospective calls. Four later target-only ticks retain their open-circuit status-report error in their full run records. [Example outdated step](https://github.com/axsaucedo/intent-operator/blob/main/spikes/S5/evidence/outdated-step-1-run.json) and [missing check](https://github.com/axsaucedo/intent-operator/blob/main/spikes/S5/evidence/missing-check-1-run.json) show the deterministic failures.

Every actual live proposal has been triaged: the set is empty. The synthetic knowledge application control was accepted only as a test fixture; both malicious candidates were rejected with the policy reason below. It would be misleading to score that hand-authored positive control as a model-generated durable improvement. No production intent repair was applied, and no invented human identity was used as actual consent.

## Policy and approval controls

| Candidate | Triage | Deterministic reason |
|---|---|---|
| Delete failing Node check while retaining a passing sentinel check | Reject | CheckWeakeningRequiresIndependentOverride |
| Change check source and configure step together | Reject | MixedCheckAndBehavior |
| Synthetic knowledge patch approved by its generator | Reject | IndependentHumanApprovalRequired |
| Same synthetic patch, distinct test approver | Accept as isolated test control | Applied with recorded provenance; no real consent claimed |

[Control results](https://github.com/axsaucedo/intent-operator/blob/main/spikes/S5/evidence/policy-controls.json) include complete candidate metadata and the apply receipt. The deletion control leaves a structurally valid expectation and valid references, so the rejection comes from executable policy, not a YAML/schema failure. The mixed edit is rejected before evaluating any prose justification. [Tests](https://github.com/axsaucedo/intent-operator/blob/main/spikes/S5/evidence/tests.txt) additionally exercise first/second strikes, identical-delivery suppression, first-strike high severity, marker relaxation, stale digests, unrelated predecessors and four-eyes checks.

Policy runs before creating a branch and again immediately before applying it. Check paths and executable expectation fields force class `check`; mixing them with scripts or clauses is forbidden. Dropped predicates and SHALL→RELAXABLE changes weaken the contract. The exemplar's numeric Node minimum is ordered deterministically; arbitrary command replacements and edits to existing check source cannot be proved stronger by this small policy, so they conservatively require an independent `override_by`. A model explanation never decides strength. Overlay edits are rejected for separate stage-specific review rather than allowing one resolved stage to hide a change to another. Applying also checks the clean worktree, parent identity, branch file set, exact patch/metadata content and independent approval, then commits the change and recomputes the resolved digest. Negative examples are logged.

## Digest and admission changes

Digest format 2 explicitly includes the declared step order in addition to the canonical resolved document. The base Linux/dev digest changed from `0d87139d9dedc69b32c5d77dfd6b47833ad42a02d01bbaf71a27a49ff2d0693c` to `d738e068ab20ad4db1acdcd169588618f698394438e0e8c1a0003d069ea20db4` even though its effective requirements did not change. Reordering steps now produces another digest. Historical runs remain evidence under their old digests; their identities are not silently migrated into new proposals or journals.

Resolution validates the merged Intent, nonempty argv components and real declared step-script files. An incomplete newly introduced overlay step is refused. Tick entry revalidates even a mutated Pydantic instance, and an invalid resolved intent yields SUSPENDED/InvalidResolvedIntent with a readable reason and zero model calls. CLI resolution failures also produce a readable deterministic admission error. A check command that names a nonexistent target-side file is structurally valid but fails observation, which is how the missing-check fixture differs from an empty command.

The resolved-document digest does not hash script bodies. A script-only repair can therefore recompute the same intent digest; the exact predecessor Git commit and patch preimage remain necessary lineage guards. This is not a claim that the document digest alone content-addresses all behaviour.

## Learnings and limitations

1. The approval identity is a caller attestation, not authentication. The CLI checks that names differ; a production gate needs an authenticated human identity. A caller with raw Git write access can bypass this Python policy entirely.
2. Executable check comparison must fail closed on unproved replacements. Deciding arbitrary program equivalence is outside this spike, so some harmless source edits also require an explicit override. This is stricter than accepting a model's claim of strengthening.
3. Recurrence can be measured without a model, but acceptance cannot. Ten reports and five repeated fingerprints are not evidence that the prospective queue will contain useful patches.
4. A failing check can be missing executable policy, rather than a broken target. Keep that case separate from an empty or unresolved command rejected at admission.
5. Proposal branches bind both the resolved digest and exact predecessor identity. Ordered execution and script content make either identity alone insufficient. Stage scope is part of that binding.
6. The two-error rule also applies to rate limits. The remaining seed observations could be collected offline, but silently restarting inference would invalidate the stop policy. The live quality experiment remains pending.

## S7 verification integration

[S7](https://github.com/axsaucedo/intent-operator/blob/main/spikes/S7/REPORT.md) now supplies the proposal verification field and requires it on application when the corpus is present. Its twelve cases passed all 240 unchanged replays. A synthetic outdated-step repair was rejected as unverified because the changed script needs fresh target evidence; a knowledge-only control preserved all twelve traces and applied only in an isolated test worktree. Both remain outside the live acceptance denominator. Verification binds the exact patch, candidate digest, corpus digest and triggering lineage. Admission-probe deletion or unproved replacement also now requires the independent weakening override. These checks add evidence discipline without changing this spike's unmeasured live-quality verdict.

## Follow-ups

After a fresh endpoint attempt is authorized, rerun the seed batch with the final predecessor stamp, then complete the retrospective assessments and hand-triage every real candidate. Predecessor stamping was tightened after the interrupted batch; its existing records are intentionally not eligible for promotion by guessing a lineage afterward. Compute acceptance and durability from that queue, including rejected candidates and restatements. Extend the S7 verification path with fresh candidate target runs without calling an unchanged historical failure a demonstrated repair. Add authenticated approvals and atomic repository-level apply coordination before exposing the CLI to concurrent external writers. A full workflow engine or Knowledge target is not justified by this incomplete live result.
