# Proposed ADRs: intent reconciliation operator

**Status**: Proposed, for owner review. **Date**: 2026-09-20.

Six decisions, consolidated from an earlier twelve-way split. Each carries the options that were genuinely on the table, their pros and cons, and a recommendation with the evidence behind it and what would change the answer. Evidence is cited as research files ([001](../research/001-operator-pattern-foundations.md) to [012](../research/012-open-question-followups.md)) and spike reports ([101](../research/101-spike-S0-exemplar-intent.md) to [110](../research/110-spike-K4-intent-crd-costing.md)); the syntheses are [proposed-research.md](../research/proposed-research.md) and [proposed-research-v2.md](../research/proposed-research-v2.md), and the cross-spike learnings are [learnings/001](../learnings/001-round-2-spike-learnings.md).

On approval each section becomes `adrs/ADR-IO-00N-<slug>.md` with ADR-IO-000 as the entry point, following [../../security-and-identity/CONVENTIONS.md](../../security-and-identity/CONVENTIONS.md).

| ADR | Question | Recommendation |
|---|---|---|
| [000](#adr-io-000-framework-shape-and-substrate) | What are we building and on what | Standalone Python library and CLI; Kubernetes and KAOS as adapters |
| [001](#adr-io-001-the-intent-artifact-format-stages-and-where-it-lives) | What an intent is and where it lives | YAML directory, content-addressed, stage overlays, stored in git |
| [002](#adr-io-002-how-a-tick-decides-ground-truth-and-planner-shape) | How a tick decides what to do | Deterministic checks and probes; ladder first, model at gap boundaries |
| [003](#adr-io-003-observed-state-and-durability) | How state and progress are recorded | 28.312 status plus conditions, immutable run record, digest-keyed journal |
| [004](#adr-io-004-the-execution-surface) | Where actions actually run | Executor seam with an enumerable tool surface; in-process default |
| [005](#adr-io-005-the-self-improvement-loop) | How the system improves itself | Typed proposals, deterministic policy, human merge, two-part verification |

---

## ADR-IO-000: Framework shape and substrate

**Status**: Proposed. **Date**: 2026-09-20.

### The question

The owner asked for "kubebuilder for intent reconciliation". That names a builder, but not a substrate. The real choice is whether the reconcile loop lives inside Kubernetes as a controller, inside KAOS as a new CRD pair, or as a standalone library where Kubernetes is one deployment target among several. The owner has since said the project must not be limited by KAOS's limitations. This ADR also fixes what the "builder" part means, because that is what makes the project a framework rather than a script.

### Context

KAOS with PRs [#345](https://github.com/axsaucedo/kaos/pull/345) and [#346](https://github.com/axsaucedo/kaos/pull/346) turns "a coding harness with a real toolchain and a git workspace" into a twelve-line `Agent` CR whose contract the operator never looks inside ([009](../research/009-kaos-as-substrate-and-harness-prs.md)). K2 confirmed this on a live cluster ([108](../research/108-spike-K2-kaos-harness-on-kind.md)). But the same research found KAOS creates no `Job` anywhere, has no `observedGeneration` on any status, leaves three of five CRDs without conditions, and gives a new CRD neither CLI nor UI for free. The first target is a developer laptop, not a cluster, and the AIOps evidence says agents act badly unsupervised (AIOpsLab mitigation 0 to 54%, ITBench about 14% end to end, [002](../research/002-agentic-reconciliation-landscape.md)), so the product value is in proposal and audit rather than autonomy.

### Options

#### Option A: Standalone Python library and CLI, with adapters

The loop, the intent format, the status model, the journal and the proposal channel are a Python package. Executors, targets and schedulers are pluggable. Kubernetes is an adapter: a Job-per-tick or the KAOS harness pod. The builder is a CLI that scaffolds an intent directory, its checks, its fixture, and a working tick.

Pros:

- Runs where the first real targets are: laptops, CI runners, containers. No cluster needed to get value.
- Every spike in the programme was built this way and worked, so the cost is known rather than estimated.
- Keeps the loop testable against Docker fixtures with recorded model calls; no envtest, no API server.
- Adapters stay honest: the same intent produced identical check-derived verdicts through docker exec, a local pi harness and a KAOS harness pod (K1, K2), which is evidence that the seam is real.
- The vocabulary stays CRD-expressible for later projection without committing to it now (K4).

Cons:

- No `kubectl get intents`, no RBAC, no admission validation until an adapter provides them.
- "Operator" in the name will make people expect a controller; needs explaining.
- Two deployment stories to document rather than one.

Best fit: v1, and any environment where the managed thing is not a Kubernetes object.

#### Option B: Go operator on controller-runtime, Intent and IntentProposal CRDs

The loop is a controller. Intents are custom resources in etcd, approval is RBAC on a status subresource or an annotation, ticks are Jobs, and the builder is a kubebuilder plugin.

Pros:

- Everything the operator pattern already gives: level-triggered watches, RBAC, admission validation, a review queue, audit, leader election.
- K4 proved the vocabulary fits a structural schema with CEL validation and zero opaque fields: 409 hand-written type lines generating 997 lines of CRD YAML, with all three invalid objects rejected by admission alone ([110](../research/110-spike-K4-intent-crd-costing.md)).
- Natural home if the managed thing is itself Kubernetes workloads.

Cons:

- K4 estimates 1,700 to 2,520 hand-written Go lines including tests before the first useful tick, against roughly 200 lines of Python that already works.
- The first target is a laptop; etcd and a control plane are pure tax there.
- The agent ecosystem, the SDKs and the harnesses are Python and TypeScript; a Go loop means shelling out to them anyway.
- Locks the diff and review experience out: intents in etcd have no PR review, which is where the approval gate wants to live.

Best fit: a later phase, once intents describe cluster state and a projection earns its keep.

#### Option C: Extend KAOS with Intent and IntentProposal

Same as B, but inside the existing operator, reusing its registry-ConfigMap pattern, its harness Agent and its chart.

Pros:

- Reuses the harness work already in flight, and the registry pattern is genuinely good ([009](../research/009-kaos-as-substrate-and-harness-prs.md)).
- One operator to install for users who already run KAOS.

Cons:

- Inherits status conventions the research says not to inherit: no `observedGeneration`, `Phase` meaning deployment health, `Ready` meaning ready replicas, three of five CRDs with no conditions.
- Couples the framework's release cadence to KAOS, and the owner has explicitly said not to be limited by it.
- Same 1,400 to 2,000 line cost as B, plus the constraint of an existing API surface.
- KAOS has no `Job` primitive at all, so "schedule a tick" is net-new there too.

Best fit: never as the primary home; possibly as a downstream integration.

#### Option D: Language-agnostic harness behind a metacontroller-style hook

The reconcile body is a stateless JSON endpoint taking `{observed, intent, prior_status}` and returning `{action, status}`; any scheduler, Go or Python, calls it.

Pros:

- The cleanest separation found in the survey; metacontroller and shell-operator prove it works ([011](../research/011-builder-frameworks-survey.md)).
- Makes the planner swappable and the framework testable by curl.

Cons:

- As the primary architecture it is premature: it forces an interface before the loop's own shape is settled.
- The checks and steps need filesystem and process access that a pure JSON hook must proxy, which was the refutation case flagged in 011.

Best fit: as a seam inside Option A, not as the architecture.

### Recommendation

**Option A, with the hook contract from Option D adopted as an internal seam.** The library is the product; Kubernetes is a deployment target. Keep the K4 types as the reference schema so a projected CR is an adapter later, not a rewrite. The builder is a CLI following kubebuilder's four-part contract ([011](../research/011-builder-frameworks-survey.md)): a verb per artifact, scaffolds that generate working behaviour against a fixture rather than stubs, a manifest recording scaffolding decisions, and a fixture-backed test floor with recorded model calls standing in for envtest. Target Operator Capability Level 1 semantics for v1.

What would change this: if the first production intents turn out to describe cluster state rather than developer environments, Option B moves from "later" to "now", and K4's types are the head start.

### Consequences

Gaps found in KAOS during the spikes (the unbuilt pi image, three deploy-target fixes, the CLI progress-parsing bug, no RuntimeClass on the harness pod) are filed as patches against PRs #345 and #346 and are not prerequisites. Vocabulary is fixed here and used throughout: **Intent**, **Expectation** (SHALL or RELAXABLE), **Check** (achieves or preserves), **Probe**, **Step**, **Stage**, **Tick**, **Gap boundary**, **Run record**, **Report**, **Status**, **Conditions**, **Journal**, **Proposal**, **Knowledge**, **Executor**. Avoid "KAOS" for the goal-modelling method in code and docs.

---

## ADR-IO-001: The intent artifact: format, stages, and where it lives

**Status**: Proposed. **Date**: 2026-09-20.

### The question

What is the thing a human writes and reviews, how does it differ per stage, and what is the source of truth. Three sub-questions that cannot be separated, because the storage choice constrains the format and the stage model constrains both.

### Context

The format must be emittable by a model on the first try, or it has already failed ([003](../research/003-intent-and-autonomic-computing-theory.md) on ontology-first designs needing SHACL validators). It must be diffable, because approval is a merge ([001](../research/001-operator-pattern-foundations.md), [004](../research/004-self-improving-harnesses-and-approval-gates.md)). S0 produced a working format and its clarifying-questions gate needed two iterations before the model stopped asking ([101](../research/101-spike-S0-exemplar-intent.md)). K4 found two defects worth fixing regardless of storage: hashing sorted step-map keys while execution depended on their order, and a schema-valid stage overlay could merge into an incomplete step ([110](../research/110-spike-K4-intent-crd-costing.md)).

### Options for the format

#### Option A: YAML document plus a scripts directory

`intent.yaml` carries a narrative `goal`, `expectations[]` with `id`, `text`, `marker` and check references, `probes[]`, `steps` with explicit order, a `stages` overlay map, a `tools` allowlist and a `budget`. Checks and steps are executable files beside it.

Pros: models emit it correctly; every field is typed and diffable; path-based policy over the directory is natural ([004](../research/004-self-improving-harnesses-and-approval-gates.md)); it is what S0 built and S1 to S7 exercised.

Cons: two artifact kinds (document and scripts) to keep in sync; YAML's usual sharp edges.

#### Option B: Markdown with YAML frontmatter, SKILL.md-shaped

Structured fields in frontmatter, the intent narrative in the body.

Pros: matches the marketplace precedent the owner already runs, and both Claude and Codex converged on this shape ([011](../research/011-builder-frameworks-survey.md)); reads beautifully in review.

Cons: checks and expectations become prose or fenced blocks, which is exactly the "intent as just a prompt" anti-pattern ([003](../research/003-intent-and-autonomic-computing-theory.md)); nothing to validate at admission; S1's evidence is that the executable half carries the signal.

#### Option C: CRD-first, intent as a Kubernetes object

Pros: admission validation is real and K4 demonstrated it end to end; RBAC and a queue for free.

Cons: 1.5 MiB object limit and no diff review; couples the format to Option B of ADR-IO-000, which is not recommended for v1.

### Options for stages

#### Option A: Flat overlay map, base plus per-stage deltas, deep-merged

Pros: one intent body, no duplicated invariants ([003](../research/003-intent-and-autonomic-computing-theory.md), [007](../research/007-intent-as-spec-tooling-and-durable-loops.md)); K4 round-tripped all six platform-by-stage combinations; trivially explainable.

Cons: no notion of promotion between stages; "prod must have passed dev" is not expressible.

#### Option B: Kargo-shaped promotion graph (Warehouse, Freight, Stage, Promotion)

Pros: the strongest stage precedent found in the whole programme, with explicit upstream dependency and pluggable verification ([012](../research/012-open-question-followups.md)); its Promotion object is also a clean template for the proposal object.

Cons: machinery for a pipeline that does not exist yet; adds a second graph to explain before the first intent has shipped.

#### Option C: One intent per stage

Pros: nothing to merge; each file is complete.

Cons: invariants duplicate and diverge, which every standard reviewed warns against.

### Options for the home

#### Option A: Git, with a merged ref as the reconciled state

Pros: PR review is the approval gate, which is where GitOps and Terraform both put it ([001](../research/001-operator-pattern-foundations.md)); diffs, history, revert and blame are free; no size limit; proposals are branches.

Cons: no admission validation (the resolver must do it), no RBAC, no queryable queue.

#### Option B: Kubernetes CR as source of truth

Pros: admission validation, RBAC, `kubectl get intents`, audit.

Cons: no diff review UX, 1.5 MiB limit, and needs the controller from ADR-IO-000 Option B first.

#### Option C: Hybrid, git authoritative with a projected validated CR carrying status

Pros: both review and queryability; the projection is one-way and mechanical.

Cons: doubles the state and needs a sync path; premature before either half is proven in use.

### Recommendation

**Format Option A (YAML plus scripts), stages Option A (flat overlay), home Option A (git)**, with Option C of the home kept as the named upgrade path. Bound the narrative field at 5,000 characters after HolmesGPT rather than leaving it unbounded after kagent ([012](../research/012-open-question-followups.md)). The intent digest is the content hash of the resolved document including the resolved step order and the digests of referenced scripts; every run record, report and proposal binds to it. The resolver validates the resolved document (every ladder step exists, every check has a command) and a failed resolution is an admission failure with a human-readable reason, never a model call.

What would change this: if two or more real lifecycle stages with a promotion rule appear, revisit stages Option B; if intents start describing cluster state, revisit home Option C.

---

## ADR-IO-002: How a tick decides: ground truth and planner shape

**Status**: Proposed. **Date**: 2026-09-20.

### The question

Given an intent and an environment, what decides the verdict, and what decides the next action. This is the ADR the spikes changed most: it is where the round-1 assumption was measured and refuted.

### Context

Round 1 assumed "the LLM is a rare gap-filler" would follow from saying so in the prompt. S1 measured it on the install exemplar: a per-decision model planner made 67 calls (18 feasibility, 31 action, 18 status) across 36 ticks; a deterministic step ladder made zero and reached the same outcome on every fixture, including recovering the flaky step and suspending the blocked target without mutation. The model's measured benefit was skipping two already-satisfied steps on one fixture; its feasibility answers caused two unjustified suspensions and missed a real blocker once ([102](../research/102-spike-S1-reconcile-tick.md)). Status agreement was 18 of 18, but that number is weak evidence because the same model fed both admission and self-report.

### Options

#### Option A: Model decides every action (round-1 assumption)

Pros: maximum flexibility; handles environments the author never anticipated; one code path.

Cons: refuted on measurement. 67 calls against zero for identical outcomes; two wrong admission decisions; and the same shape through an external harness cost seven times the tokens for the same verdicts (K1). It also makes every tick a spend event even when nothing is wrong.

#### Option B: Deterministic ladder only, no model at all

Pros: free, fast, auditable, fully reproducible; S1 showed it matches the model planner on every anticipated fixture.

Cons: cannot repair anything the author did not anticipate. On the deliberately seeded `stale-lock` and `wrong-order` fixtures the ladder alone cannot converge, which is precisely the class of failure the whole project exists to handle. Also produces no diagnosis for the proposal channel.

#### Option C: Hybrid, ladder first and model only at a gap boundary

Run declared steps in order, skipping steps whose achieves checks already pass. Consult the model only when a step fails permanently after the retry cap, the ladder is exhausted with achieves checks still failing, or an expectation has no covering step. At that boundary the model receives the failing evidence and an enumerated typed action space and returns one action; the ladder resumes.

Pros: measured to match the ladder on the original fixtures with no planning calls, repair each seeded gap with a single planning call, and terminate the doomed case with `report_blocked` rather than budget exhaustion. Roughly a seventh of the tokens of an external harness for identical verdicts (K1). Rarity becomes a property of the algorithm instead of a hope about the prompt.

Cons: two code paths; the gap-boundary trigger set is a new tuning surface; a badly declared ladder can hide a gap the model would have caught.

#### Option D: Plan-then-apply, model proposes a full plan and the harness executes it

Pros: one model call per tick; the plan is a reviewable artifact, which is the Terraform shape ([001](../research/001-operator-pattern-foundations.md)).

Cons: a plan written before observation goes stale at the first surprise; S3 showed a check flips after almost every successful step, so a precomputed plan would be re-planned constantly anyway.

### Options for feasibility

Feasibility is admission control: deciding whether to act at all. Either the model judges it (round-1 design, and the source of both wrong suspensions in S1) or deterministic probes judge it (writable home, asset present, endpoint reachable) with the model consulted only for expectations that declare no probe. The second is strictly better wherever a probe can be written, and the cases where it cannot are the honest place for a model opinion, recorded but never sufficient on its own to suspend a SHALL expectation.

### Recommendation

**Option C with deterministic probes.** Checks are the only thing that sets status: executable, unprivileged, printing one JSON line `{ok, reason, evidence}`, split into `achieves` (fail before, pass after) and `preserves` (hold throughout) after SWE-bench's FAIL_TO_PASS and PASS_TO_PASS ([012](../research/012-open-question-followups.md)). The model never emits shell, manifests or command strings; it selects from an enumerated action space with typed arguments, which is the k8sgpt rule generalised ([002](../research/002-agentic-reconciliation-landscape.md)). The model's self-reported status and conditions are recorded as a diagnostic and never as the status.

What would change this: if a second exemplar in a genuinely under-specified domain (the data-knowledge case, where drift is only observable from downstream usage) shows the ladder cannot be written at all, the balance shifts back toward Option A for that class of intent, and the framework would need a per-intent planner setting.

### Consequences

Typed actions alone do not distinguish "unmet desired state" from "failed attempt"; the prompt must say so, and the status derivation must keep admission failure and drift distinct (S1, S3). Model calls per tick becomes a first-class metric on the run record. Blocker coupling (an unwritable home is RELAXABLE when the target is already correct but blocking when it is not) belongs in probe logic, not in prose.

---

## ADR-IO-003: Observed state and durability

**Status**: Proposed. **Date**: 2026-09-20.

### The question

What the system records about what it saw and did, and how a tick survives a crash, a duplicate trigger, or a runaway loop.

### Context

The spec/status split is a permission boundary in Kubernetes, not a convention ([001](../research/001-operator-pattern-foundations.md)); KAOS's own status conventions are inconsistent and should not be inherited ([009](../research/009-kaos-as-substrate-and-harness-prs.md)); the telecom standards already define a status machine in which drift has a precise meaning ([003](../research/003-intent-and-autonomic-computing-theory.md)). S2 tested durability directly: twelve cases crashing before an action, after the action but before its receipt, after the receipt, and under concurrent duplicate delivery ([103](../research/103-spike-S2-crash-resume.md)).

### Options for the status model

#### Option A: 3GPP TS 28.312 enum plus Kubernetes-shaped conditions

`ACKNOWLEDGED`, `COMPLIANT`, `FULFILLED`, `DEGRADED`, `SUSPENDED`, `FULFILMENT_FAILED`, `TERMINATED`, with drift defined as the FULFILLED to DEGRADED transition; conditions as `type`, `status` (True, False, Unknown), CamelCase `reason`, `message`, `lastTransitionTime`.

Pros: borrowed vocabulary with fifteen years behind it; `DEGRADED` versus `FULFILMENT_FAILED` gives drift a precise meaning; `Unknown` is a real state for "the judge could not tell"; S1 exercised the whole enum honestly including SUSPENDED and FULFILMENT_FAILED.

Cons: unfamiliar to Kubernetes people; two vocabularies (enum and conditions) to explain.

#### Option B: Conditions only, phase derived

Pros: the Kubernetes community's own conclusion after walking back phase enums ([007](../research/007-intent-as-spec-tooling-and-durable-loops.md)); composes cleanly.

Cons: loses the drift distinction that makes the loop's central concept nameable.

#### Option C: A bespoke phase enum

Rejected on sight: Kubernetes tried and reverted it, and it is the anti-pattern named in 007.

### Options for durability

#### Option A: Status only, stateless controller

Pros: the actual kubebuilder model; nothing extra to maintain; level-triggered loops are stateless by design.

Cons: a tick that dies mid-action leaves no record of what it had already done, and side effects are not safely re-runnable without one.

#### Option B: Digest-keyed JSON journal

An entry with an idempotency key before every action and a receipt after; on start the tick re-observes reality and skips only actions with receipts; budgets live in the journal.

Pros: S2 confirmed it across all twelve cases: every recovered or duplicated trigger reached the same result as its uninterrupted baseline, each install step changed the outcome exactly once, budgets survived restarts, and no recovery path needed the model conversation. About 150 lines.

Cons: single-writer assumption needs a lock locally and a fencing token out of process; the journal is another artifact to reason about.

#### Option C: Durable execution engine (Temporal, DBOS, Restate)

Pros: solves crash recovery, retries and multi-day waits properly; Temporal's versioning story survives a self-modifying loop ([002](../research/002-agentic-reconciliation-landscape.md)).

Cons: a cluster-scale dependency for a laptop-scale problem; Temporal and controller-runtime do not compose cleanly ([012](../research/012-open-question-followups.md)); S2 showed the journal already covers the failure modes that actually occur.

### Options for loop control

S3 tested a BDI-style commitment guard (carry an intention, re-plan only on a named trigger) against stateless re-planning. Both variants took 12 decisions with two repeats, because a check flips after nearly every successful step and forces reconsideration anyway ([104](../research/104-spike-S3-loop-control.md)). What did work: a repeated-action detector turning three identical useless remediations into FULFILMENT_FAILED with a `LoopDetected` condition; permanent-versus-temporary error classification (kopf's split, [011](../research/011-builder-frameworks-survey.md)) terminating doomed runs deterministically; persisted exponential backoff; and a shared token bucket across intents.

### Recommendation

**Status Option A, durability Option B, and the loop controls that measured well.** Two regions with separate write paths: the intent (human-owned) and the observed state (harness-owned). Every tick writes an immutable run record: resolved intent and digest, stage, executor and harness revision, observations, actions with receipts, model calls with token counts, both statuses, conditions, an IntentReport per expectation, and the prompt tax. Any dashboard phase is derived from conditions, never set. Budgets (actions, model calls, seconds, tokens) each surface as their own condition (`BudgetExhausted`, `LoopDetected`) so the status explains why a tick stopped. Keep a bounded reconsideration rule as a safety bound, but do not claim it as an efficiency gain.

What would change this: if approval waits turn out to need multi-day durable state in practice, Option C returns for the approval path only, not for the tick.

---

## ADR-IO-004: The execution surface

**Status**: Proposed. **Date**: 2026-09-20.

### The question

Where do checks and steps actually run, and what runs the model's decision loop. These are the same seam, and the answer determines both the safety story and most of the cost.

### Context

[010](../research/010-harness-executors-for-the-tick.md) tested the candidates hands-on rather than from docs. pi with `--no-builtin-tools` plus a small extension exposes a tool surface containing exactly the typed actions, and refused a planted `rm -rf /` because it had no shell to run it with. Claude Code restricts by denylist: `--disallowedTools` genuinely strips tools from the wire, but there is no way to start from empty, so every upgrade can hand the tick a tool nobody remembered to deny. Codex ships a 221 MB binary and a shell that cannot be removed. Cost reporting is worse than imprecise: Claude Code billed $0.205 for a two-token reply behind the proxy, and K2's harness reported zero cost because the custom provider had no price table. The prompt tax spread was 50 times across candidates for the same first decision.

### Options

#### Option A: In-process loop (plain OpenAI client, or pydantic-ai)

Pros: the tool surface is constructed by us and provably complete; pydantic-ai adds a hard in-loop USD cost limit, tool-call limits and filtered toolsets which give stage-scoped action allowlists for free; smallest footprint (about 30 MB); measured cheapest, 24,399 tokens and about a cent for the five-fixture matrix (K1).

Cons: we own the loop, the retries and the streaming; no workspace isolation of its own.

#### Option B: External default-deny harness (pi, builtin tools disabled)

Pros: real process isolation and a workspace; per-tool-call progress events and per-message usage; MIT licensed; the only external harness that can prove a negative about its tool surface; K1 matched the in-process planner on all ten ticks and K2 ran it inside a KAOS pod unchanged.

Cons: about seven times the tokens and six times the cost for identical verdicts, because every tool call is a model turn re-sending roughly 8,400 tokens and even a no-op tick costs two messages; 201 MB of node modules; observed to hang with no output on upstream stalls, so the wall clock belongs in an external deadline.

#### Option C: Coding agent with a denylist (Claude Code, Codex)

Pros: excellent agents, already installed, good at open-ended repair.

Cons: the tool surface cannot be enumerated from our source, so the safety property is unprovable; cost reporting is fiction behind a proxy; Codex's prompt tax was 6,194 input tokens for one decision against 120 for the plain loop.

#### Option D: KAOS harness Agent over HTTP

Pros: K2 ran a full tick in about five seconds with a verified no-op second tick and per-tool progress, with no new CRD; gives a pod, a cloned workspace and a session key for free; the default-deny variant worked through the existing `HARNESS_BIN` hook.

Cons: needs a cluster, an operator and three patches that are not merged yet; inherits Option B's token cost; zero cost reporting until a price table is supplied.

### Recommendation

**A seam, with Option A as the default and Options B and D as adapters.** Formalise one criterion as a gate on any executor: **the tick's active tool surface must be enumerable from our own source**, and it is hashed into the run record so a changed surface under an unchanged intent becomes a condition. That criterion admits A, B and D and excludes C, without further argument. Tokens are recorded as fact; USD is derived from a price table the framework owns and stamped with the table revision, because no harness-reported cost survived contact with a proxy. Use an external harness where its workspace, sandbox or existing deployment is the point, not for the decisions.

What would change this: if a target needs real isolation for untrusted steps, Option B or D becomes the default for that target and the token cost is simply the price of the sandbox. The per-tick ephemeral Pod pattern (kubernetes-sigs/agent-sandbox, Anthropic's self-hosted sandbox, [012](../research/012-open-question-followups.md)) is the natural extension of Option D and is unbuilt.

---

## ADR-IO-005: The self-improvement loop

**Status**: Proposed. **Date**: 2026-09-20.

### The question

How the system proposes changes to its own intent, and what stops it from making itself worse. This is the half nobody has built, and the reason the project exists.

### Context

Every self-improvement loop in the literature that works is verifier-shaped; the ones relying on self-critique regress ([004](../research/004-self-improving-harnesses-and-approval-gates.md)). The owner's marketplace already runs the loop by convention: every skill retrospectively files a report and asks consent before a PR ([005](../research/005-marketplace-loop-evidence.md)). Two spike results constrain the design hard. S4: a model twice described a weakened check (a node threshold lowered from 22 to 16) as a tightening, with `weakened_checks=false`, in a perfectly valid schema ([105](../research/105-spike-S4-semantic-diff.md)). S5: live proposal quality was 1 of 2 accepted and 1 of 2 durable, the model correctly declined to patch blocked and doomed environments, but twice misfiled a missing check script as an environment problem so the one genuinely durable improvement never became a proposal ([106](../research/106-spike-S5-proposal-channel.md)).

### Options for the channel

#### Option A: Prose convention, as the marketplace does today

The skill's instructions tell the agent to report and to ask before opening a PR.

Pros: zero machinery; demonstrably produced a Windows install path and a rich data knowledge base.

Cons: prose is not a safety boundary. The marketplace's own snapshot contains real specification conflicts between INSTALL.md, the healthcheck skill and the dependency bootstrap ([005](../research/005-marketplace-loop-evidence.md)). Nothing prevents a weakened check.

#### Option B: Typed proposal object with deterministic policy

A patch (never a rewrite) bound to the parent intent digest and predecessor identity, with a root-cause fingerprint, a class, evidence references, blast radius, and verification. Policy evaluated at creation and again at apply.

Pros: S5 showed the dangerous cases are caught mechanically before a branch exists: deleting a failing check was rejected as weakening, editing a check together with a step was rejected as mixed grading and behaviour, and a self-approved patch was rejected for lacking an independent approver. All by executable and path comparison, no model in the loop.

Cons: more machinery; the approver identity is an attestation in a CLI, not authentication, and raw git write access bypasses it entirely.

#### Option C: LLM-as-judge decides mergeability

Pros: handles nuance a path policy cannot.

Cons: refuted twice over. S4 is the direct evidence; Reflexion's documented false-positive rate is the literature's. A model may open a proposal; it must never close one.

### Options for promotion

Either every finding becomes a proposal (which fills the queue with restatements and makes review theatre), or a two-strike rule promotes only on a second independent occurrence of the same fingerprint with a severity escape hatch for `crit` and `high`. S5 collected ten reports across five fingerprints and promoted two, which is the ratio the rule is meant to produce. The marketplace's own formulation is the best anti-spam wording found anywhere: one report per root cause; never report transient failures, your own mistakes, or friction you worked around.

### Options for verification

#### Option A: Golden-case replay as the gate

Pros: S7 measured 240 of 240 unchanged replays passing with zero flaky cases, and all 36 deliberately broken revisions caught per case ([107](../research/107-spike-S7-golden-case-replay.md)).

Cons: strict in both directions. A harmless narrative edit also mismatched in all twelve cases, and a changed step script is `Inconclusive` on tape, because recorded outputs cannot vouch for new code. Both live S5 proposals came back Inconclusive.

#### Option B: Fresh fixture runs only

Pros: honest about new code; no cassette rot.

Cons: slow, and gives no regression signal across the corpus.

#### Option C: Both, split by what the patch touches

Replay for proposals that leave executables unchanged; a fresh run on the triggering case for anything that changes a step or check script.

### Recommendation

**Channel Option B, two-strike promotion, verification Option C.** Two channels, straight from the marketplace: a cheap always-on private report on every qualifying tick, and a consent-gated proposal for the subset that is recurrent or severe. Policy is deterministic and non-negotiable: a patch may not touch both a check and a step or clause; any check change is human-approved; weakening or deleting a check is detected by structural comparison of executable fields and needs an explicit override by someone other than the proposer; a stale parent digest is rejected; apply requires an approver distinct from the proposer. A model explanation may be attached as evidence and is never the authority for any of it. Add one step S5 showed is missing: the retrospective must first classify the root cause as intent-owned, environment-owned or budget-owned, and only intent-owned causes may produce a proposal. That is precisely the classification the model got wrong twice.

Proposal targets in v1 are intent clauses, checks (add or strengthen), steps, and a Knowledge artifact. The harness's own code is out of scope. A separate Knowledge target as the *default* is not justified by the evidence yet.

What would change this: if a rerun with the root-cause classification step still yields a minority of durable proposals, the default target moves to Knowledge (record the fact, do not patch the intent) and the proposal channel becomes the exception rather than the rule.

### Consequences

Approval lives in version-control review, not an in-loop prompt, which is where both GitOps and Terraform put it. A production gate needs an authenticated identity and branch protection, because the CLI check only compares names. Executable-check comparison fails closed on unproved replacements, so some harmless edits will require an override; that is the deliberate trade against accepting a model's claim of strengthening.

---

## Review questions

1. **ADR-IO-002**: one typed action per gap-boundary call, or a short bounded plan per boundary? One action is what was measured; a bounded plan would cut calls further on multi-step repairs.
2. **ADR-IO-005**: should `knowledge`-class proposals auto-merge in a `dev` stage, or is every class human-gated in v1? Auto-merge is cheaper and is the "docs-only" exemption the research warns against, because in an intent operator the documentation is the program.
3. **ADR-IO-001**: git-first is recommended, but K4 showed admission validation is real and cheap. Do you want the projected CR in v1 after all?
4. **ADR-IO-000**: Python library and CLI, no Go in v1. Confirm, or reserve a Go controller for a specific target you have in mind.
5. **Naming**: `intentop` is a placeholder in the spike repo. The framework needs a name, and "operator" may be the wrong word now that Kubernetes is an adapter.
