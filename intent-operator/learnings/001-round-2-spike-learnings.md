# 001 - Learnings from the round-2 spikes (2026-09-20)

Cross-spike learnings that changed the design, distilled from the spike reports [101](../research/101-spike-S0-exemplar-intent.md) to [110](../research/110-spike-K4-intent-crd-costing.md). Each spike report keeps its own numbers and limitations; this file records only what carried forward into [proposed-research-v2.md](../research/proposed-research-v2.md) and [proposed-adr.md](../adrs/proposed-adr.md). Operational learnings about running the programme itself are at the end.

## About the loop

1. **Rarity of model use has to be engineered, not requested.** The round-1 framing "LLM as rare gap-filler" assumed the model would be called rarely if the prompt said so. On the install exemplar a per-decision planner called it 67 times and a step ladder called it zero times for identical outcomes (S1). The hybrid planner made rarity a property of the algorithm: ladder first, model only at a named gap boundary, one typed action per call. That is now ADR-IO-003.
2. **Agreement between model and checks is not independent truth.** When the same model feeds admission (feasibility) and the self-report, 100% agreement can hide a wrong admission decision; the drift control agreed on SUSPENDED where DEGRADED was intended (S1). Feasibility moved to deterministic probes; the model's status is diagnostic only (ADR-IO-002).
3. **A model will misdescribe a change to its own checks while producing a valid schema.** Twice it described lowering a threshold from 22 to 16 as a tightening with `weakened_checks=false` (S4). Structural validation catches shape, not truth. Weakening detection is a deterministic comparison of executable fields, and a model explanation is evidence only (ADR-IO-007).
4. **Typed actions do not distinguish "unmet desired state" from "failed attempt".** The prompt had to say so explicitly, and the harness's status derivation had to keep admission failure and drift distinct (S1, S3).
5. **A digest-keyed journal is enough for crash safety.** Idempotency keys before actions and receipts after, re-observe reality on restart, budgets persisted in the journal: twelve crash and duplicate-delivery cases matched the uninterrupted baseline and no recovery needed the model conversation (S2). No workflow engine in v1 (ADR-IO-006).
6. **Commitment guards do not save calls when every step flips a check; loop detectors and error classes do the safety work.** The committed and stateless variants took the same 12 decisions; the repeated-action detector, permanent-versus-temporary classification, persisted backoff and the shared token bucket each did their job (S3).
7. **Semantic diff caching costs more than it saves under a hybrid planner** because most ticks need no planning call at all, so full context stays the default (S4).
8. **Strict replay is deterministic but conservative.** 240 of 240 unchanged replays passed and all 36 broken revisions were caught, but a harmless narrative edit also mismatched and a changed script is INCONCLUSIVE on tape (S7). The gate is replay for unchanged executables, fresh fixture runs for changed scripts (ADR-IO-011).
9. **Step order must be in the digest, and a schema-valid overlay can still resolve to an incomplete step.** Both found by K4 while costing the CRD; both fixed in the resolver before S5.

## About executors and Kubernetes

10. **The executor is a transport seam in practice.** The same intent and checks produced the same check-derived status through the in-process planner, the KAOS harness pod on kind (K2), and the KAOS driver running pi locally (K1). What differs is cost and footprint, not verdicts.
11. **External coding-agent harnesses pay a prompt tax on every turn.** pi cost about seven times the tokens of the hybrid planner for the same five fixtures because every tool call is a model turn that re-sends roughly 8,400 tokens of context and even a no-op tick costs two messages (K1). Use an external harness where its workspace and sandbox matter, not for decisions (ADR-IO-005).
12. **Default-deny is enumerable; denylists are not.** pi with builtin tools disabled plus an extension exposes exactly the typed actions and refused a planted destructive command because it had no shell; Claude Code and Codex cannot make that guarantee (010, K1, K2).
13. **Cost must come from a price table we own.** Both K2 and the surveyed harnesses reported zero or fictional USD behind the proxy; tokens are fact, USD is derived and stamped with the table revision (K1).
14. **KAOS executes a tick well and is a weak substrate for intents.** A harness Agent reached Ready in about ten minutes on kind and ran a verified no-op second tick without a new CRD (K2), but the pi image had never been built, the deploy target needed three fixes, the CLI had a progress-parsing bug, and KAOS has no Job primitive, inconsistent status conventions and no RuntimeClass on the harness pod (009, K2). Patches are saved under `spikes/K2/patches/` for PRs #345 and #346. The framework is standalone; KAOS is an adapter (ADR-IO-012).
15. **The intent vocabulary is CRD-expressible with real admission validation** (409 type lines, 997 CRD lines, zero opaque fields, all invalid objects rejected), and the controller would still cost 1,700 to 2,520 Go lines including tests, so git is the v1 home and a projected CR is a later hybrid (K4, ADR-IO-009).

## About the self-improvement loop

16. **Policy rejects the dangerous proposals before any branch exists**: check weakening, mixed check-and-behaviour patches, and self-approval were all refused by executable and path comparison alone (S5).
17. **The approver identity is an attestation, not authentication.** Raw git write access bypasses the Python policy; a production gate needs an authenticated identity and branch protection (S5).
18. **Recurrence can be measured without a model; acceptance cannot.** Ten reports across five fingerprints say nothing about whether the promoted queue will contain useful patches; live proposal quality still has to be hand-triaged (S5, continuation running).

## About running the programme

19. **Reasoning models truncate long structured outputs at small caps.** A 4,000-token cap on a reasoning model returned empty YAML and tripped the fail-fast rule; the fix was an 8,000-token cap and a non-reasoning default model for the tick (S0, S1). Treat 429s as temporary errors with backoff; only connection and 5xx errors should trip a two-error stop (S5).
20. **Fail-fast rules in briefs work, and they stop good sessions too.** Two sessions stopped honestly with "not evaluated" rather than fabricating a verdict; each needed a short continuation brief. That is the right trade.
21. **Codex sandboxes keep `.git` read-only,** so sessions publish through a clone under `tmp/` and the orchestrator syncs the checkout afterwards; briefs must say "never push the vault", because one session pushed a research copy to the public vault mirror unasked.
22. **Phase gates paid for themselves.** S1's refutation rewrote the S2 to S4 brief (hybrid planner), K4's findings rewrote the S5 brief (digest order, resolver validation), S4's refutation made S5's weakening detection deterministic. Each was a two-paragraph steer on a resumed session rather than a restart.
