# Proposed ADRs: intent reconciliation operator

**Status**: Proposed, for owner review. Drafted 2026-09-20 from [proposed-research.md](../research/proposed-research.md), [proposed-research-v2.md](../research/proposed-research-v2.md) and the spike reports 101 to 110. ADR-IO-007 (proposals) and ADR-IO-011 (replay gate) are provisional until spikes S5 and S7 report; everything else rests on landed evidence. On approval each section becomes its own file `adrs/ADR-IO-0NN-<slug>.md`, with ADR-IO-000 as the entry point, following the conventions in [../../security-and-identity/CONVENTIONS.md](../../security-and-identity/CONVENTIONS.md).

Naming: `ADR-IO-<n>` for the intent operator. Vocabulary throughout is fixed by ADR-IO-012.

---

## ADR-IO-000: Target picture

**Status**: Proposed. **Date**: 2026-09-20.

### Decision

Build a standalone framework, the intent operator, whose unit of work is a **tick**: a level-triggered, bounded reconcile run that observes a target through deterministic checks, drives it toward an **intent** by running declared steps in a ladder, consults a model only at a **gap boundary**, computes a check-derived **status**, and persists an immutable **run record**. A second, asynchronous loop reads run records and files **reports**; recurrent or severe reports become typed **proposals** against the intent, which a human distinct from the proposer approves as a merge. The framework is a Python library plus a small CLI that scaffolds intents; executors (where the tick's actions run) are a transport seam with docker exec, a local pi harness, and a KAOS harness pod as the first three. Kubernetes is an adapter, not the substrate.

### Why this shape

Round 1 found the pattern unbuilt and the pieces split across three communities ([002](../research/002-agentic-reconciliation-landscape.md), [003](../research/003-intent-and-autonomic-computing-theory.md), [007](../research/007-intent-as-spec-tooling-and-durable-loops.md)). Round 2 and the spikes settled the shape: a per-decision model planner is refuted on the exemplar ([102](../research/102-spike-S1-reconcile-tick.md)); a journal is enough for crash safety ([103](../research/103-spike-S2-crash-resume.md)); the model cannot be trusted to describe a change to its own checks ([105](../research/105-spike-S4-semantic-diff.md)); the KAOS harness executes a tick well but KAOS is a weak substrate for intents ([009](../research/009-kaos-as-substrate-and-harness-prs.md), [108](../research/108-spike-K2-kaos-harness-on-kind.md)); the vocabulary is CRD-expressible but git is the right v1 home ([110](../research/110-spike-K4-intent-crd-costing.md)). The owner's precedent, the marketplace install gate plus the baseline REPORT block ([005](../research/005-marketplace-loop-evidence.md)), is the loop being formalised.

### Boundaries

In scope for v1: one intent per target, the tick, run records, reports, proposals with policy, the docker and harness executors, the scaffold CLI. Out of scope for v1: multi-intent conflict arbitration (escalate instead, per 003), harness self-modification (proposals target intent, checks and knowledge only), a Go controller, and any control-theoretic guarantee.

---

## ADR-IO-001: Intent format and content addressing

**Status**: Proposed. **Date**: 2026-09-20.

### Context

The intent is the human-owned spec. It must be emittable by a model on the first try (003's warning against ontology-first formats), diffable in a PR, bounded in size (012), and hashable so every run and proposal binds to an exact revision (004, 001).

### Decision

An intent is a directory: a YAML document plus the scripts it references. The document has a narrative `goal` (bounded, 5,000 characters, after HolmesGPT); `expectations[]` each with `id`, `text`, `marker` (`SHALL` or `RELAXABLE`, after RELAX), `achieves` and `preserves` checks; `probes[]` (deterministic feasibility tests run before any model call); `steps` (named, idempotent, unprivileged scripts; an explicit `order`; `on_demand: true` for steps the ladder never runs unprompted); a `stages` overlay map deep-merged onto the base; a `tools` allowlist; and a `budget`. The **intent digest** is the content hash of the resolved document including the resolved step order and the digests of referenced scripts. Every run record, report and proposal carries the digest it acted under. A human-readable version string may exist but nothing gates on it.

### Alternatives rejected

Markdown-only SKILL.md style (no typed checks, cannot gate); RDF or ontology encodings (003); a single flat file with stages forked per stage (duplicates invariants, 003 and 007).

### Consequences

The resolver must validate the resolved document (every ladder step exists, every check has a command) because a schema-valid overlay can merge into an incomplete step (K4). Sorting map keys in the digest lost step order in S0 and is fixed by hashing the resolved order (K4 follow-up). Format is documented in the spike repo's `docs/intent-format.md` ([101](../research/101-spike-S0-exemplar-intent.md)).

---

## ADR-IO-002: Checks are ground truth; probes decide feasibility

**Status**: Proposed. **Date**: 2026-09-20.

### Context

Idempotency for a non-deterministic actor can only mean "the acceptance checks pass regardless of how many times reconciliation ran" (001). S1 showed the model's feasibility answers caused two unjustified suspensions and missed a real blocker, and that model-reported status agreeing with check-derived status is weak evidence when the same model feeds admission ([102](../research/102-spike-S1-reconcile-tick.md)).

### Decision

Checks are executable, unprivileged, and print one JSON line `{ok, reason, evidence}`; exit status is the verdict. Each expectation has `achieves` checks (must fail before and pass after, SWE-bench FAIL_TO_PASS) and `preserves` checks (must hold throughout, PASS_TO_PASS). Status is computed from checks only. Feasibility is decided by deterministic **probes** wherever a probe can exist (writable home, required asset present, network reachable); the model is asked for feasibility only on expectations that declare no probe, and its answer is recorded but cannot by itself suspend a SHALL expectation without a failing probe or check. The model's self-reported status and conditions are recorded as a diagnostic, never as the status.

### Consequences

The exemplar needed no model call on any fixture where checks and probes were complete; the model's residual value appeared only at gaps (ADR-IO-003). Blocker coupling (an unwritable home is RELAXABLE when already correct but blocking when not) belongs in probe logic, not in prose (S1 learning 2).

---

## ADR-IO-003: Planner: ladder first, model at the gap boundary, typed actions only

**Status**: Proposed. **Date**: 2026-09-20.

### Context

S1 refuted the per-decision model planner: 67 model calls against zero for a step ladder that reached identical outcomes on every fixture, including flaky recovery and blocked suspension. The hybrid variant repaired the two seeded gaps the ladder cannot fix with one planning call each and terminated the doomed case with `report_blocked` ([102](../research/102-spike-S1-reconcile-tick.md)). Every executor surveyed re-ran a failing check after a useless remediation without noticing ([010](../research/010-harness-executors-for-the-tick.md)).

### Decision

The default planner is **hybrid**: run declared steps in order, skipping steps whose achieves checks already pass; consult the model only at a **gap boundary**, defined as a step failing permanently after the retry cap, the ladder being exhausted with achieves checks still failing, or an expectation having no covering step. At the boundary the model receives the failing evidence and an enumerated, typed action space (`run_step(name)`, `recheck()`, `report_blocked(reason)`, `declare_gap(description)`) and returns exactly one action per call, bounded per boundary; the ladder then resumes. The model never emits shell, manifests or command strings (k8sgpt's mutation rule, 002). Rarity of model use is a property engineered by the planner, not requested from the prompt.

### Alternatives rejected

Model on every decision (refuted); MAPE-K as four components (003); a BDI-style commitment guard as the efficiency mechanism (S3 found no reduction because a check flips after every step; kept only as a bounded reconsideration rule, ADR-IO-006).

### Consequences

Typed actions do not by themselves distinguish "unmet desired state" from "failed attempt"; the prompt must say so (S3 learning 1). Model calls per tick become a first-class metric on the run record.

---

## ADR-IO-004: Status, conditions and the run record

**Status**: Proposed. **Date**: 2026-09-20.

### Context

The spec/status split is a permission boundary in Kubernetes, not a convention (001). KAOS's own status conventions are inconsistent and must not be inherited (009). Telecom intent management already defined a status machine in which drift has a precise meaning (003).

### Decision

Two regions with separate write paths: the intent (human-owned, ADR-IO-001) and the observed state (harness-owned). Observed state carries `observedIntentDigest`, an `intentStatus` from the 3GPP TS 28.312 enum (`ACKNOWLEDGED`, `COMPLIANT`, `FULFILLED`, `DEGRADED`, `SUSPENDED`, `FULFILMENT_FAILED`, `TERMINATED`; drift is specifically the FULFILLED to DEGRADED transition), Kubernetes-shaped conditions (`type`, `status` True/False/Unknown, CamelCase `reason`, `message`, `lastTransitionTime`, re-stamped only when the boolean flips), and a bounded history. Every tick writes an immutable **run record** (resolved intent and digest, stage, executor and harness revision, observations, actions with receipts, model calls with token counts, both statuses, conditions, an IntentReport entry per expectation, prompt tax). Any dashboard phase is derived from conditions, never set.

### Consequences

A DEGRADED verdict depends on prior fulfilment for the same target and digest; conflating admission failure with drift makes agreement misleading (S1). Model condition transition times are diagnostic only.

---

## ADR-IO-005: Executors are a transport seam; the tool surface must be enumerable from our own source

**Status**: Proposed. **Date**: 2026-09-20.

### Context

010 verified hands-on that pi with builtin tools disabled plus a small extension exposes exactly the typed actions and refused a planted destructive command because it had no shell; Claude Code restricts by denylist and Codex cannot drop its shell. Harness-reported USD is fiction behind a proxy. K2 confirmed the KAOS harness pod runs a tick with per-tool progress and a verified no-op second tick, with zero reported cost because no price table existed ([108](../research/108-spike-K2-kaos-harness-on-kind.md)).

### Decision

The tick's planner talks to an **executor** behind one interface: run a check, run a step, report progress and usage. Executors in v1: docker exec against a fixture or host container; pi in-process or as a subprocess with builtin tools disabled and an extension exposing only the typed actions; a KAOS harness Agent over its HTTP contract with a session key of intent name plus digest. Criterion for any executor: its active tool surface must be enumerable from our own source and is hashed into the run record; a changed surface with an unchanged intent is a condition. Tokens are recorded as fact; USD is derived from a price table the framework owns, stamped with the table revision. Executors that only restrict by denylist are not tick executors.

### Consequences

Claude Code and Codex are excluded as tick executors (they remain fine as development tools). The prompt tax (input tokens for the first decision) is charged to the executor and reported per run; it was 50 times higher for a coding-agent harness than for the plain loop (010). K1 measures the pi executor locally against the hybrid planner.

---

## ADR-IO-006: Loop control: journal, budgets as conditions, error classes, loop detector

**Status**: Proposed. **Date**: 2026-09-20.

### Context

S2 confirmed a digest-keyed journal with idempotency keys and receipts survives crashes at every point and duplicate delivery, with budgets persisted and no recovery needing the model conversation ([103](../research/103-spike-S2-crash-resume.md)). S3 found that a commitment guard did not reduce decisions, but a behavioural loop detector, permanent-versus-temporary error classification, persisted backoff and a shared token bucket each did their job ([104](../research/104-spike-S3-loop-control.md)).

### Decision

No workflow engine in v1. Each tick writes a journal under the intent digest: an entry with an idempotency key before every action, a receipt after; on start the tick re-observes reality and skips only actions with receipts; budgets (actions, model calls, seconds, tokens) live in the journal. Layered controls, each surfaced as its own condition: per-intent exponential backoff on temporary failures, a global token bucket across intents, iteration and token ceilings (`BudgetExhausted`), a repeated-action detector (`LoopDetected`, N identical actions with no observation delta ends the tick as FULFILMENT_FAILED), and a permanent-error class that escalates to `report_blocked` without retry. A bounded reconsideration rule (re-plan only on intent change, check flip, no-progress, budget threshold, or interrupt) is kept as a safety bound, not claimed as an efficiency gain. Single writer per intent is a lock file locally and a fencing token in the status when out of process (012).

### Consequences

Differently named ineffective actions can evade the narrow repetition detector; the ceilings bound spend regardless (S3 learning 4). Temporal, DBOS and similar remain an option for the multi-day approval wait if S5 shows the journal is not enough there.

---

## ADR-IO-007: Proposals: a typed patch, two channels, two strikes, and deterministic policy

**Status**: Proposed. **Date**: 2026-09-20.

### Context

Every self-improvement loop that works is verifier-shaped; the ones relying on self-critique regress ([004](../research/004-self-improving-harnesses-and-approval-gates.md)). The marketplace's baseline REPORT block is the best anti-spam formulation found ([005](../research/005-marketplace-loop-evidence.md)). S4 showed a model will describe a weakened check as a tightening in a valid schema ([105](../research/105-spike-S4-semantic-diff.md)). K4 showed the policy rules are expressible as admission validation ([110](../research/110-spike-K4-intent-crd-costing.md)).

### Decision

Self-modification happens only through a **proposal**: a patch (never a rewrite) against the intent directory, bound to the parent intent digest and the predecessor identity, with a root-cause fingerprint, a class (`knowledge`, `check`, `step`, `clause`), the triggering run and journal references as evidence, blast radius, whether a SHALL clause is touched, and verification results. Two channels: a cheap private report on every qualifying tick (one report per root cause; never transient failures, own mistakes, or friction worked around), and a proposal promoted on a second independent occurrence of the same fingerprint or on first sight for `crit` or `high` severity. Policy is deterministic and evaluated at creation and again at apply: a patch may not touch both a check and a step or clause; any check change is class `check` and human-approved; weakening or deleting a check is detected by structural comparison of executable fields and requires an explicit override by a human distinct from the proposer; a stale parent digest is rejected; apply requires an approver distinct from the proposer. The apply path is a merge that records provenance and recomputes the digest. Rejections are kept as negative examples. A model explanation may be attached as evidence and never as the authority for any of the above.

### Consequences

Approval lives in version control review, not in an in-loop prompt (001). Proposal targets in v1 are intent clauses, checks (add or strengthen), steps and a Knowledge artifact; the harness code is out of scope. S5's controls confirmed the policy rejects check weakening, mixed check-and-behaviour patches, and self-approval deterministically before any branch exists; the approver identity is an attestation in the CLI, so a production gate needs an authenticated identity and branch protection because raw git write access bypasses the Python policy. Live proposal quality measured 1 of 2 accepted and 1 of 2 durable on the seeded faults: the exact repair of an outdated step was accepted, an ineffective restatement of a budget exhaustion was rejected, and a missing check script was twice misclassified as an environment problem so no proposal was raised. Two additions follow: the retrospective must classify the root cause as intent-owned, environment-owned, or budget-owned before deciding to patch, and only intent-owned causes may produce a proposal; and every step-class or check-class proposal requires a fresh fixture run on its triggering case before apply, since replay returned Inconclusive for both live proposals. A separate Knowledge target is not yet justified.

---

## ADR-IO-008: Stage is a context overlay on one intent; validation happens at resolution

**Status**: Proposed. **Date**: 2026-09-20.

### Context

RFC 9316 and TM Forum guard expectations with context predicates; GitOps uses base plus overlay; forking intents per stage duplicates invariants (003, 007). No policy engine has stage scoping; Kargo's Warehouse, Freight, Stage, Promotion graph is the strongest promotion precedent (012). S0's flat overlay resolved all six platform-by-stage combinations and round-tripped through the CRD schema (K4).

### Decision

One intent body with a `stages` map of deltas (thresholds, approval class, allowed actions, budget), resolved at tick time by deep merge and then validated as a complete document. Platform and lifecycle are both stage dimensions (`linux`, `macos`, `windows`; `dev`, `prod`). Promotion between lifecycle stages is a separate, higher-class change than a proposal scoped to one stage. A Kargo-shaped promotion graph is deferred until a real multi-stage pipeline exists (spike F1).

### Consequences

Proposals must declare whether they are stage-scoped or global. The corpus and replay gate (ADR-IO-011) are partitioned by stage.

---

## ADR-IO-009: The intent lives in git; a projected CR is a later hybrid

**Status**: Proposed. **Date**: 2026-09-20.

### Context

The approval gate wants PR review of intent edits; the reconcile loop wants a queryable object with RBAC (002 open question). K4 measured the CRD route: 409 hand-written type lines, 997 generated YAML lines, zero opaque fields, real admission validation, and an extrapolated 1,700 to 2,520 Go lines including tests for a controller ([110](../research/110-spike-K4-intent-crd-costing.md)). The owner has stated the project must not be limited by KAOS.

### Decision

Git is the source of truth for intents in v1; the tick reads a merged ref and proposals are branches. The vocabulary is kept CRD-expressible (K4's types are retained as reference) so a projected, validated, status-carrying CR can be added as a Kubernetes adapter later without redesign. No Go controller in v1.

### Consequences

Diff and review UX come from the forge; admission validation is provided by the resolver and policy instead of the API server until the projection exists.

---

## ADR-IO-010: The builder surface

**Status**: Proposed. **Date**: 2026-09-20.

### Context

Kubebuilder's transplantable idea is a four-part contract, not codegen: CLI verbs backed by plugins that scaffold behaviour, markers as the bridge to generated policy, envtest as the test floor, and a PROJECT ledger of scaffolding decisions ([011](../research/011-builder-frameworks-survey.md)). Metacontroller shows the reconcile body can be a stateless JSON hook so the harness stays language-agnostic; Ansible-operator shows a routing table from kind to script; the Operator Capability Levels say start at Level 1.

### Decision

The CLI provides `intentop init`, `intentop create intent <name>` (scaffolds an intent directory with example expectations, checks, probes, steps, a stages map, and a fixture), `intentop create check`, `intentop tick`, `intentop replay`, `intentop propose` and `intentop apply-proposal`. Scaffolds generate working behaviour against a fixture, not stubs. A `PROJECT`-style ledger records every scaffolding decision. The test floor is a fixture-backed tick with recorded model responses (ADR-IO-011). The planner's gap-boundary call is reachable through a JSON hook contract `{observed, intent, prior_status} -> {action, status}` so alternative planners or languages can be plugged in. A routing table maps intent kinds to check runners and executors, read live. Target Capability Level 1 (basic install) for v1.

### Consequences

Generated baseline blocks (the proposal protocol rendered into every intent, synced by a script as the marketplace does) keep the loop's rules from drifting per intent (004).

---

## ADR-IO-011: Golden-case replay is the regression gate for unchanged executables; changed scripts need fresh evidence

**Status**: Proposed. **Date**: 2026-09-20. S7 confirmed strict replay (240 of 240 unchanged replays passed with zero flakiness; all 36 broken revisions caught) and showed its limit (a harmless narrative edit also mismatches; a changed step script is INCONCLUSIVE on tape), so the decision below splits the gate in two.

### Context

A proposal is mergeable only if the triggering case replays green and no corpus case regresses, reported per case, never as a scalar (004). Deterministic replay of model calls is unsolved at vendor level and URL-only cassette matching is a documented trap (012).

### Decision

Every tick can be recorded as a cassette: observations, actions, check results, and model requests and responses keyed by a normalised request digest (message list and tool schema with ids and timestamps stripped). A curated subset per stage is the corpus. `intentop replay` reruns a tick from a cassette and emits per-case pass or fail with a delta table against the recorded baseline; it populates a proposal's verification and is required at apply time when a corpus exists. The gate is two-part: replay for regression on proposals that leave executables unchanged (knowledge, clause, and check additions that do not alter recorded requests), and a fresh fixture run on the triggering case for any proposal that changes a step or check script, since a recorded failure cannot vouch for new code. A replay mismatch on a narrative-only edit is reported as "needs refresh", not as a regression.

---

## ADR-IO-012: Vocabulary and the relationship to KAOS

**Status**: Proposed. **Date**: 2026-09-20.

### Decision

Terms: **Intent** (outcome without the how; human-owned; content-addressed), **Expectation** (a clause, SHALL or RELAXABLE, guarded by stage), **Check** (achieves or preserves script; ground truth), **Probe** (deterministic feasibility test), **Step** (idempotent unprivileged script the ladder or the model may run), **Stage** (context selecting expectations, actions, approval class), **Tick** (one bounded reconcile run), **Gap boundary** (the condition under which the model is consulted), **Run record** (immutable per-tick evidence), **Report** (per-expectation result emitted on transitions), **Status** (the 28.312 enum; drift is FULFILLED to DEGRADED), **Conditions** (Kubernetes-shaped observed region), **Journal** (crash-safe action ledger under the digest), **Proposal** (typed patch, approval-gated), **Knowledge** (durable facts artifact distinct from intent and tick state), **Executor** (where actions run), **Loop** (governance object with suspend, resume, retarget, escalate). Avoid "KAOS" for the goal-modelling method in code and docs; the owner's operator owns the name here.

KAOS relationship: the intent operator is a separate framework. KAOS is one executor adapter (its harness driver and pod contract are reused as measured in K2 and K1) and a possible later home for a projected Intent CR (ADR-IO-009). Gaps found in KAOS during the spikes (status conventions, no Job primitive, no RuntimeClass on the harness pod, the CLI progress-parsing bug, the unbuilt pi image and deploy-target fixes) are filed as patches against PRs #345 and #346 and are not prerequisites for the framework.

---

## Review questions for the owner

1. ADR-IO-003: is "one model action per gap boundary, bounded" the right default, or should a boundary allow a short bounded plan?
2. ADR-IO-007: should `knowledge` proposals auto-merge in `dev` stage, or is every class human-gated in v1?
3. ADR-IO-009: git-first is the recommendation; confirm, or ask for the projected CR in v1 given K4 showed admission validation is real.
4. ADR-IO-010: Python library plus CLI is assumed; confirm no Go in v1.
5. ADR-IO-012: naming of the project and CLI (`intentop` is a placeholder).
