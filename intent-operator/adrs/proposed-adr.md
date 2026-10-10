# Proposed ADRs: intent reconciliation operator

**Status**: Proposed, for owner review. **Date**: 2026-09-20.

Three decisions, condensed from an earlier twelve-way and then six-way split. The test applied was whether a decision would ever be revisited on its own: format and storage never move independently of each other, nor do the status model and the journal, so they are sub-decisions inside one ADR rather than ADRs of their own. The three that remain map onto the three parts of the original brief: what an intent is, how a tick reconciles it, and how the system improves itself under human approval.

Each ADR states the question, the evidence, then every sub-decision with the options that were genuinely on the table, their pros and cons, and a recommendation. Evidence is cited as research files ([001](../research/001-operator-pattern-foundations.md) to [012](../research/012-open-question-followups.md)) and spike reports ([101](../research/101-spike-S0-exemplar-intent.md) to [110](../research/110-spike-K4-intent-crd-costing.md)); the syntheses are [proposed-research.md](../research/proposed-research.md) and [proposed-research-v2.md](../research/proposed-research-v2.md), and the cross-spike learnings are [learnings/001](../learnings/001-round-2-spike-learnings.md).

| ADR | Question | Sub-decisions |
|---|---|---|
| [001](#adr-io-001-the-intent-and-the-framework) | What an intent is and what the framework is | Framework shape, intent format, stage model, source of truth, builder surface |
| [002](#adr-io-002-the-reconcile-tick) | How one reconcile pass decides and records | Ground truth, feasibility, planner shape, status model, durability, loop control, execution surface |
| [003](#adr-io-003-the-self-improvement-loop) | How the system changes its own intent safely | Channel, root-cause gate, promotion, policy, verification, approval identity |

On approval each becomes `adrs/ADR-IO-00N-<slug>.md` with 001 as the entry point, following [../../security-and-identity/CONVENTIONS.md](../../security-and-identity/CONVENTIONS.md).

---

## ADR-IO-001: The intent and the framework

**Status**: Proposed. **Date**: 2026-09-20.

### The question

The owner asked for "kubebuilder for intent reconciliation", which names a builder but not a substrate. This ADR fixes what gets built, what an intent looks like, how it varies by stage, where it is stored, and what the builder generates. These five move together: choosing Kubernetes as the substrate pulls the format toward a CRD and the approval gate away from pull requests, so they cannot be decided separately.

### Context

KAOS with PRs [#345](https://github.com/axsaucedo/kaos/pull/345) and [#346](https://github.com/axsaucedo/kaos/pull/346) turns a coding harness with a real toolchain into a twelve-line `Agent` CR whose contract the operator never inspects, and K2 confirmed it on a live cluster ([009](../research/009-kaos-as-substrate-and-harness-prs.md), [108](../research/108-spike-K2-kaos-harness-on-kind.md)). The same research found KAOS creates no `Job` anywhere, carries no `observedGeneration`, leaves three of five CRDs without conditions, and gives a new CRD neither CLI nor UI for free. The owner has since said the project must not be limited by KAOS. The first target is a developer machine, not a cluster, and the AIOps evidence says the value is in proposal and audit rather than autonomy (AIOpsLab mitigation 0 to 54%, ITBench about 14% end to end, [002](../research/002-agentic-reconciliation-landscape.md)). S0 produced a working intent format whose clarifying-questions gate needed two iterations ([101](../research/101-spike-S0-exemplar-intent.md)); K4 then found two defects in it worth fixing regardless of storage, namely that hashing sorted step-map keys while execution depended on their order, and that a schema-valid stage overlay could merge into an incomplete step ([110](../research/110-spike-K4-intent-crd-costing.md)).

### D1: Framework shape

The foundational choice, and the one the owner's "not limited by KAOS" instruction bears on directly.

#### Option A: Standalone Python library and CLI, with adapters

The loop, the format, the status model, the journal and the proposal channel are a Python package; executors, targets and schedulers are pluggable; Kubernetes is an adapter.

Pros: runs where the first real targets are (laptops, CI runners, containers) with no cluster; this is how every spike was built, so the cost is measured rather than estimated; the same intent produced identical check-derived verdicts through docker exec, a local pi harness and a KAOS harness pod (K1, K2), which is evidence the adapter seam is real; the vocabulary stays CRD-expressible for later projection without committing now (K4).

Cons: no `kubectl get intents`, no RBAC, no admission validation until an adapter provides them; the word "operator" will mislead people; two deployment stories to document.

#### Option B: Go operator on controller-runtime, with Intent and IntentProposal CRDs

Pros: everything the operator pattern already provides (level-triggered watches, RBAC, admission validation, a review queue, audit, leader election); K4 proved the vocabulary fits a structural schema with CEL validation and zero opaque fields, at 409 hand-written type lines generating 997 lines of CRD YAML, with all invalid objects rejected by admission alone.

Cons: K4 estimates 1,700 to 2,520 hand-written Go lines including tests before the first useful tick, against roughly 200 lines of Python that already works; etcd and a control plane are pure tax on a laptop; the agent SDKs and harnesses are Python and TypeScript, so a Go loop shells out to them anyway; intents in etcd have no pull-request review, which is where the approval gate wants to live.

#### Option C: Extend KAOS with the same CRDs

Pros: reuses the harness work in flight and the genuinely good registry-ConfigMap pattern; one operator to install for existing KAOS users.

Cons: inherits status conventions the research says not to inherit; couples release cadence to KAOS against the owner's instruction; same line cost as Option B plus an existing API surface to fit; KAOS has no `Job` primitive, so scheduling a tick is net-new there too.

#### Option D: Language-agnostic reconcile hook as the architecture

A stateless JSON endpoint taking `{observed, intent, prior_status}` and returning `{action, status}`, called by any scheduler.

Pros: the cleanest separation in the survey, proven by metacontroller and shell-operator ([011](../research/011-builder-frameworks-survey.md)); makes the planner swappable.

Cons: premature as the architecture, since it fixes an interface before the loop's shape is settled; checks and steps need filesystem and process access a pure JSON hook must proxy, which was 011's own refutation case.

**Recommendation: Option A, with Option D's contract adopted as an internal seam rather than the architecture.** The library is the product and Kubernetes is a deployment target. Keep K4's types as the reference schema so a projected CR is an adapter later, not a rewrite.

### D2: Intent format

| Option | Pros | Cons |
|---|---|---|
| **A. YAML document plus a scripts directory** | Models emit it correctly first time; every field typed and diffable; path-based policy over the directory falls out naturally ([004](../research/004-self-improving-harnesses-and-approval-gates.md)); this is what S0 built and S1 to S7 exercised | Two artifact kinds to keep in sync; the usual YAML sharp edges |
| **B. Markdown with YAML frontmatter, SKILL.md-shaped** | Matches the marketplace precedent the owner already runs, and both Claude and Codex converged on this shape ([011](../research/011-builder-frameworks-survey.md)); reads well in review | Checks and expectations become prose, which is the "intent as just a prompt" anti-pattern ([003](../research/003-intent-and-autonomic-computing-theory.md)); nothing to validate; S1 showed the executable half carries the signal |
| **C. CRD-first, intent as a Kubernetes object** | Admission validation is real and K4 demonstrated it end to end; RBAC and a queue for free | 1.5 MiB object limit and no diff review; only available under D1 Option B |

**Recommendation: Option A**, with the narrative field bounded at 5,000 characters after HolmesGPT rather than left unbounded after kagent ([012](../research/012-open-question-followups.md)). An intent is a directory: `intent.yaml` with a narrative `goal`, `expectations[]` carrying `id`, `text`, `marker` (`SHALL` or `RELAXABLE`) and check references, `probes[]`, `steps` with an explicit order, a `stages` overlay map, a `tools` allowlist and a `budget`; checks and steps are executable files beside it. The intent digest is the content hash of the resolved document including the resolved step order and the digests of referenced scripts, and every run record, report and proposal binds to it.

### D3: Stage model

| Option | Pros | Cons |
|---|---|---|
| **A. Flat overlay map, base plus per-stage deltas** | One intent body, no duplicated invariants ([003](../research/003-intent-and-autonomic-computing-theory.md), [007](../research/007-intent-as-spec-tooling-and-durable-loops.md)); K4 round-tripped all six platform-by-stage combinations; trivial to explain | No notion of promotion; "prod must have passed dev" is not expressible |
| **B. Kargo-shaped promotion graph** | The strongest stage precedent in the whole programme, with explicit upstream dependency and pluggable verification ([012](../research/012-open-question-followups.md)); its Promotion object is also a clean template for the proposal object | Machinery for a pipeline that does not exist yet; a second graph to explain before the first intent ships |
| **C. One intent per stage** | Nothing to merge; each file complete | Invariants duplicate and diverge, which every standard reviewed warns against |

**Recommendation: Option A**, revisiting Option B when two or more real lifecycle stages with a promotion rule actually exist.

### D4: Source of truth

| Option | Pros | Cons |
|---|---|---|
| **A. Git, reconciling a merged ref** | Pull-request review *is* the approval gate, which is where GitOps and Terraform both put it ([001](../research/001-operator-pattern-foundations.md)); diffs, history, revert and blame free; proposals are branches | No admission validation (the resolver must do it), no RBAC, no queryable queue |
| **B. Kubernetes CR as source of truth** | Admission validation, RBAC, a queue, audit | No diff review, 1.5 MiB limit, and needs D1 Option B first |
| **C. Hybrid: git authoritative, projected CR carries status** | Both review and queryability; the projection is one-way and mechanical | Doubles the state and needs a sync path; premature before either half is proven in use |

**Recommendation: Option A**, with Option C named as the upgrade path. The resolver validates the resolved document (every ladder step exists, every check has a command) and a failed resolution is an admission failure with a human-readable reason, never a model call.

### D5: Builder surface

The "kubebuilder for" part of the brief. 011 found kubebuilder's transplantable idea is not codegen but a four-part contract: a CLI verb per artifact, scaffolds that generate working behaviour rather than stubs, markers driving a generated policy artifact, and a non-negotiable integration-test floor, plus a manifest recording scaffolding decisions.

Options were the full four-part contract, thin file templates (cheap, but drifts and generates stubs nobody trusts), or no builder at all (a library with examples). Thin templates are what most LLM-world scaffolds do, and none of them have all four parts; no builder leaves the framework as a library rather than a framework, which is the thing the owner asked for.

**Recommendation: the four-part contract.** `init`, `create intent`, `create check`, `tick`, `replay`, `propose`, `apply-proposal`. Scaffolds generate a working intent directory with a fixture and a passing tick. A project manifest records scaffolding decisions. The test floor is a fixture-backed tick with recorded model calls, standing in for envtest. Target Operator Capability Level 1 semantics for v1.

### Consequences

Vocabulary is fixed here and used throughout: **Intent**, **Expectation** (SHALL or RELAXABLE), **Check** (achieves or preserves), **Probe**, **Step**, **Stage**, **Tick**, **Gap boundary**, **Run record**, **Report**, **Status**, **Conditions**, **Journal**, **Proposal**, **Knowledge**, **Executor**. Avoid "KAOS" for the goal-modelling method in code and docs. KAOS's relationship to the framework is as one executor adapter and a possible later home for a projected CR; the gaps found during the spikes (the unbuilt pi image, three deploy-target fixes, the CLI progress-parsing bug, no RuntimeClass on the harness pod) are filed as patches against PRs #345 and #346 and are not prerequisites. If the first production intents describe cluster state rather than developer environments, D1 Option B moves from "later" to "now" and K4's types are the head start.

---

## ADR-IO-002: The reconcile tick

**Status**: Proposed. **Date**: 2026-09-20.

### The question

Given an intent and an environment, what decides the verdict, what decides the next action, what gets recorded, how a pass survives a crash, and where the actions actually run. This is one ADR because a tick is one object: the status model is meaningless without knowing what sets it, and the durability model is meaningless without knowing what the actions are.

### Context

This is where measurement overturned the round-1 design. Round 1 assumed "the LLM is a rare gap-filler" would follow from saying so in the prompt. S1 measured it: a per-decision model planner made 67 calls across 36 ticks (18 feasibility, 31 action, 18 status) while a deterministic step ladder made zero and reached the same outcome on every fixture, including recovering the flaky step and suspending the blocked target without mutation. The model's measured benefit was skipping two already-satisfied steps on one fixture; its feasibility answers caused two unjustified suspensions and missed a real blocker once ([102](../research/102-spike-S1-reconcile-tick.md)). Status agreement was 18 of 18, which is weak evidence because the same model fed both admission and self-report. S2 then tested durability across twelve crash and duplicate-delivery cases ([103](../research/103-spike-S2-crash-resume.md)), S3 tested loop control ([104](../research/104-spike-S3-loop-control.md)), and K1 and K2 ran the same intent through three different executors ([109](../research/109-spike-K1-harness-as-local-executor.md), [108](../research/108-spike-K2-kaos-harness-on-kind.md)).

### D1: What is ground truth

Either executable checks decide the verdict, or the model's judgement does, or both are treated as oracles and compared. S1 showed the third is a trap: agreement between the model's self-report and the check-derived status looks like corroboration but is not, because the same model supplied the feasibility input that the status consumed, and both agreed on SUSPENDED where DEGRADED was intended.

**Recommendation: checks only.** Executable, unprivileged, printing one JSON line `{ok, reason, evidence}`, split into `achieves` (must fail before, pass after) and `preserves` (must hold throughout) after SWE-bench's FAIL_TO_PASS and PASS_TO_PASS ([012](../research/012-open-question-followups.md)). The model's self-reported status and conditions are recorded as a diagnostic and never as the status.

### D2: Feasibility, meaning admission control

| Option | Pros | Cons |
|---|---|---|
| **A. Model judges feasibility** | Handles blockers nobody anticipated; no probe to write | Source of both wrong suspensions in S1, and it missed a real blocker once; spends a call on every tick |
| **B. Deterministic probes** | Free, reproducible, auditable; the ladder encoded the blocker coupling correctly where the model did not | Only covers anticipated blockers |
| **C. Probes first, model only where no probe exists** | Keeps the cheap correct path and leaves an honest place for an opinion | Two paths; needs a rule for what a model opinion may do |

**Recommendation: Option C.** A model feasibility opinion is recorded but is never on its own sufficient to suspend a SHALL expectation without a failing probe or check. Blocker coupling (an unwritable home is RELAXABLE when the target is already correct but blocking when it is not) belongs in probe logic, not in prose.

### D3: Planner shape

The central decision of the project, and the one with the most evidence behind it.

#### Option A: Model decides every action (the round-1 assumption)

Pros: maximum flexibility, handles environments the author never anticipated, one code path.

Cons: refuted on measurement. 67 calls against zero for identical outcomes, two wrong admission decisions, and the same shape through an external harness cost seven times the tokens for the same verdicts (K1). Every tick becomes a spend event even when nothing is wrong.

#### Option B: Deterministic ladder only, no model

Pros: free, fast, fully reproducible; S1 showed it matches the model planner on every anticipated fixture.

Cons: cannot repair anything the author did not anticipate, and the seeded `stale-lock` and `wrong-order` fixtures are exactly the class of failure the project exists to handle. Also produces no diagnosis to feed the proposal channel.

#### Option C: Hybrid, ladder first and the model only at a gap boundary

Run the declared steps in order, skipping those whose achieves checks already pass. Consult the model only when a step fails permanently after the retry cap, the ladder is exhausted with achieves checks still failing, or an expectation has no covering step. At the boundary the model sees the failing evidence and an enumerated typed action space and returns one action; the ladder then resumes.

Pros: measured to match the ladder on the original fixtures with no planning calls, repair each seeded gap with a single planning call, and terminate the doomed case with `report_blocked` rather than budget exhaustion; roughly a seventh of the tokens of an external harness for identical verdicts (K1). Rarity becomes a property of the algorithm rather than a hope about the prompt.

Cons: two code paths; the gap-boundary trigger set is a new tuning surface; a badly declared ladder can mask a gap the model would have found.

#### Option D: Plan-then-apply, the model proposes a whole plan

Pros: one call per tick, and the plan is a reviewable artifact, which is the Terraform shape ([001](../research/001-operator-pattern-foundations.md)).

Cons: a plan written before observation goes stale at the first surprise, and S3 showed a check flips after nearly every successful step, so it would be re-planned constantly anyway.

**Recommendation: Option C.** The model never emits shell, manifests or command strings; it selects from an enumerated action space with typed arguments, which is the k8sgpt rule generalised ([002](../research/002-agentic-reconciliation-landscape.md)). If a later exemplar in a genuinely under-specified domain shows the ladder cannot be written at all, the balance shifts back toward Option A for that class of intent and the planner becomes a per-intent setting.

### D4: Status model

| Option | Pros | Cons |
|---|---|---|
| **A. 3GPP TS 28.312 enum plus Kubernetes-shaped conditions** | Borrowed vocabulary with fifteen years behind it; `DEGRADED` versus `FULFILMENT_FAILED` gives drift a precise meaning; `Unknown` is a real state for "the judge could not tell"; S1 exercised the whole enum honestly | Unfamiliar to Kubernetes people; two vocabularies to explain |
| **B. Conditions only, phase derived** | The Kubernetes community's own conclusion after walking back phase enums ([007](../research/007-intent-as-spec-tooling-and-durable-loops.md)); composes cleanly | Loses the drift distinction that makes the loop's central concept nameable |
| **C. A bespoke phase enum** | Familiar and simple | The named anti-pattern; Kubernetes tried it and reverted |

**Recommendation: Option A.** Two regions with separate write paths, the intent being human-owned and the observed state harness-owned. Drift is specifically the FULFILLED to DEGRADED transition. Conditions are `type`, `status` (True, False, Unknown), CamelCase `reason`, `message`, `lastTransitionTime`, re-stamped only when the boolean flips. Any dashboard phase is derived from conditions, never set. Every tick writes an immutable run record: resolved intent and digest, stage, executor and harness revision, observations, actions with receipts, model calls with token counts, both statuses, conditions, an IntentReport per expectation, and the prompt tax.

### D5: Durability

| Option | Pros | Cons |
|---|---|---|
| **A. Status only, stateless** | The actual kubebuilder model; nothing extra to maintain | A tick dying mid-action leaves no record of what it had already done, and side effects are not safely re-runnable without one |
| **B. Digest-keyed JSON journal** | S2 confirmed it across all twelve cases: every recovered or duplicated trigger reached the same result as its uninterrupted baseline, each install step changed the outcome exactly once, budgets survived restarts, and no recovery needed the model conversation. About 150 lines | Single-writer assumption needs a lock locally and a fencing token out of process |
| **C. Durable execution engine** | Solves crash recovery, retries and multi-day waits properly; Temporal's versioning survives a self-modifying loop ([002](../research/002-agentic-reconciliation-landscape.md)) | A cluster-scale dependency for a laptop-scale problem; Temporal and controller-runtime do not compose cleanly ([012](../research/012-open-question-followups.md)); S2 showed the journal already covers the failure modes that occur |

**Recommendation: Option B.** An entry with an idempotency key before every action and a receipt after; on start the tick re-observes reality and skips only actions with receipts; budgets live in the journal, not in memory. Option C returns only if approval waits prove to need multi-day durable state, and then for the approval path alone, never for the tick.

### D6: Loop control

S3 tested a BDI-style commitment guard (carry an intention, re-plan only on a named trigger) against stateless re-planning. Both took 12 decisions with two repeats, because a check flips after nearly every successful step and forces reconsideration anyway, so commitment bought nothing measurable. What did work, and each independently: a repeated-action detector turning three identical useless remediations into FULFILMENT_FAILED with a `LoopDetected` condition; permanent-versus-temporary error classification (kopf's split, [011](../research/011-builder-frameworks-survey.md)) terminating doomed runs deterministically; persisted exponential backoff on temporary failures; and a shared token bucket across intents.

**Recommendation: ship the four controls that measured well; keep a bounded reconsideration rule as a safety bound but do not claim it as an efficiency gain.** Budgets (actions, model calls, seconds, tokens) each surface as their own condition so the status explains why a tick stopped.

### D7: Execution surface

[010](../research/010-harness-executors-for-the-tick.md) tested the candidates hands-on. pi with `--no-builtin-tools` plus a small extension exposes a surface containing exactly the typed actions, and refused a planted `rm -rf /` because it had no shell to run it with. Claude Code restricts by denylist, which genuinely strips tools from the wire but cannot start from empty, so any upgrade can hand the tick a tool nobody remembered to deny. Cost reporting is worse than imprecise: Claude Code billed $0.205 for a two-token reply behind the proxy, and K2's harness reported zero because the provider had no price table.

| Option | Pros | Cons |
|---|---|---|
| **A. In-process loop (plain client, or pydantic-ai)** | The surface is constructed by us and provably complete; pydantic-ai adds a hard in-loop USD limit, tool-call limits and filtered toolsets giving stage-scoped allowlists free; smallest footprint; measured cheapest at 24,399 tokens and about a cent for the five-fixture matrix (K1) | We own the loop, retries and streaming; no workspace isolation of its own |
| **B. External default-deny harness (pi)** | Real process isolation and a workspace; per-tool progress and per-message usage; MIT; the only external harness that can prove a negative about its surface; matched the in-process planner on all ten K1 ticks | About seven times the tokens and six times the cost for identical verdicts, because every tool call is a model turn re-sending roughly 8,400 tokens and even a no-op tick costs two messages; 201 MB; observed to hang silently on upstream stalls |
| **C. Coding agent with a denylist** | Excellent agents, already installed, good at open-ended repair | The surface cannot be enumerated from our source, so the safety property is unprovable; cost reporting is fiction behind a proxy; Codex spent 6,194 input tokens on one decision against 120 for the plain loop |
| **D. KAOS harness Agent over HTTP** | K2 ran a full tick in about five seconds with a verified no-op second tick and per-tool progress, needing no new CRD; gives a pod, a cloned workspace and a session key free; the default-deny variant worked through the existing hook | Needs a cluster, an operator and three unmerged patches; inherits B's token cost; zero cost reporting until a price table is supplied |

**Recommendation: a seam, with Option A as the default and B and D as adapters, gated on one criterion: the tick's active tool surface must be enumerable from our own source.** That criterion admits A, B and D and excludes C without further argument, and the surface is hashed into the run record so a change under an unchanged intent becomes a condition. Tokens are recorded as fact; USD is derived from a price table the framework owns, stamped with the table revision, because no harness-reported cost survived contact with a proxy. Use an external harness where its workspace, sandbox or existing deployment is the point, not for the decisions.

### Consequences

Typed actions alone do not distinguish "unmet desired state" from "failed attempt"; the prompt must say so and the status derivation must keep admission failure and drift distinct. Model calls per tick is a first-class metric. A `DEGRADED` verdict depends on prior fulfilment for the same target and digest. If a target needs real isolation for untrusted steps, D7 Option B or D becomes the default there and the token cost is the price of the sandbox; the per-tick ephemeral Pod pattern ([012](../research/012-open-question-followups.md)) is the natural extension and is unbuilt.

---

## ADR-IO-003: The self-improvement loop

**Status**: Proposed. **Date**: 2026-09-20.

### The question

How the system proposes changes to its own intent, and what stops it from making itself worse. This is the half nobody has built and the reason the project exists. It is a separate ADR because it is a separate loop: it reads run records asynchronously after ticks settle, and it could be removed entirely without changing how a tick works.

### Context

Every self-improvement loop in the literature that works is verifier-shaped, and the ones relying on self-critique regress ([004](../research/004-self-improving-harnesses-and-approval-gates.md)). The owner's marketplace already runs this loop by convention: every skill retrospectively files a report and asks consent before a pull request ([005](../research/005-marketplace-loop-evidence.md)). Two spike results constrain the design hard. S4: a model twice described a weakened check, a node threshold lowered from 22 to 16, as a tightening, with `weakened_checks=false`, in a perfectly valid schema ([105](../research/105-spike-S4-semantic-diff.md)). S5: live proposal quality was 1 of 2 accepted and 1 of 2 durable; the model correctly declined to patch the blocked and doomed environments, but twice misfiled a missing check script as an environment problem, so the one genuinely durable improvement never became a proposal ([106](../research/106-spike-S5-proposal-channel.md)).

### D1: The channel

#### Option A: Prose convention, as the marketplace does today

The intent's own instructions tell the agent to report and to ask before opening a pull request.

Pros: zero machinery, and it demonstrably produced a Windows install path and a rich data knowledge base.

Cons: prose is not a safety boundary. The marketplace's own snapshot contains real specification conflicts between INSTALL.md, the healthcheck skill and the dependency bootstrap ([005](../research/005-marketplace-loop-evidence.md)). Nothing prevents a weakened check.

#### Option B: Typed proposal object with deterministic policy

A patch, never a rewrite, bound to the parent intent digest and predecessor identity, carrying a root-cause fingerprint, a class, evidence references, blast radius and verification. Policy evaluated at creation and again at apply.

Pros: S5 showed the dangerous cases are caught mechanically before a branch exists. Deleting a failing check was rejected as weakening, editing a check together with a step was rejected as mixed grading and behaviour, and a self-approved patch was rejected for lacking an independent approver, all by executable and path comparison with no model in the loop.

Cons: more machinery; the approver identity is an attestation in a CLI rather than authentication, and raw git write access bypasses it.

#### Option C: LLM-as-judge decides mergeability

Pros: handles nuance a path policy cannot.

Cons: refuted twice over, by S4 directly and by Reflexion's documented false-positive rate in the literature. A model may open a proposal; it must never close one.

**Recommendation: Option B**, with two channels as the marketplace has them: a cheap always-on private report on every qualifying tick, and a consent-gated proposal for the subset that is recurrent or severe.

### D2: The root-cause gate

This is the one addition the evidence forced that was not in the round-1 design. S5's misses mattered more than its 1-of-2 acceptance ratio: the model patched a budget exhaustion as if it were a missing directory, and twice classified an intent-owned omission (a missing check script) as an environment problem, so the durable fix never reached the queue.

The options are no gate (round-1 design, and the source of both misses) or an explicit classification step: the retrospective must first label the root cause as intent-owned, environment-owned or budget-owned, and only intent-owned causes may produce a proposal.

**Recommendation: the classification step.** It is cheap, it is exactly the judgement the model got wrong twice, and labelling it explicitly makes the error visible in the report instead of silent in the queue.

### D3: Promotion

Either every finding becomes a proposal, which fills the queue with restatements and makes review theatre, or a two-strike rule promotes only on a second independent occurrence of the same fingerprint, with a severity escape hatch for `crit` and `high`. S5 collected ten reports across five fingerprints and promoted two, which is the ratio the rule is designed to produce.

**Recommendation: two strikes plus severity.** Carry the marketplace's own wording, which is the best anti-spam formulation found anywhere: one report per root cause; never report transient failures, your own mistakes, or friction you worked around.

### D4: Policy

Deterministic and non-negotiable, because S4 proved a model's description of a check change cannot be trusted. A patch may not touch both a check and a step or clause. Any check change is human-approved. Weakening or deleting a check is detected by structural comparison of executable fields and requires an explicit override by someone other than the proposer. A stale parent digest is rejected. Apply requires an approver distinct from the proposer. A model explanation may be attached as evidence and is never the authority for any of it.

The alternative considered was accepting a model's claim of strengthening, which S4 refutes, or deciding program equivalence properly, which is out of scope, so the comparison fails closed and some harmless edits will require an override. That is the deliberate trade.

### D5: Verification

| Option | Pros | Cons |
|---|---|---|
| **A. Golden-case replay as the gate** | S7 measured 240 of 240 unchanged replays passing with zero flaky cases, and all 36 deliberately broken revisions caught per case ([107](../research/107-spike-S7-golden-case-replay.md)) | Strict in both directions: a harmless narrative edit also mismatched in all twelve cases, and a changed step script is `Inconclusive` on tape because recorded outputs cannot vouch for new code. Both live S5 proposals came back Inconclusive |
| **B. Fresh fixture runs only** | Honest about new code; no cassette rot | Slow, and no regression signal across the corpus |
| **C. Both, split by what the patch touches** | Keeps the corpus-wide regression signal where tape is valid and demands fresh evidence where it is not | Two verification paths to implement and explain |

**Recommendation: Option C.** Replay for proposals that leave executables unchanged; a fresh run on the triggering case for anything that changes a step or check script. A replay mismatch on a narrative-only edit is reported as "needs refresh", not as a regression. Cassettes match on normalised request digests, not URLs, avoiding the documented vcrpy trap ([012](../research/012-open-question-followups.md)).

### D6: Approval identity

The CLI compares names, which is an attestation, not authentication, and S5 noted that anyone with raw git write access bypasses the Python policy entirely. The options are to accept that for v1 and document it, or to require an authenticated identity and branch protection before the loop is usable at all.

**Recommendation: attestation in v1 with the limitation stated plainly; authenticated identity plus branch protection is a precondition for any production use.** The gate that actually holds in v1 is the forge's own branch protection, not our code.

### Consequences

Approval lives in version-control review rather than an in-loop prompt, which is where both GitOps and Terraform put it, and it gives a diffable revertable audit trail for free. Proposal targets in v1 are intent clauses, checks (add or strengthen), steps, and a Knowledge artifact; the harness's own code is out of scope. A separate Knowledge target as the *default* is not justified by the evidence yet: if a rerun with the root-cause gate still yields a minority of durable proposals, the default moves to recording a fact rather than patching the intent, and the proposal channel becomes the exception.

---

## Review questions

1. **ADR-IO-002 D3**: one typed action per gap-boundary call, or a short bounded plan per boundary? One action is what was measured; a bounded plan would cut calls further on multi-step repairs.
2. **ADR-IO-003 D3**: should `knowledge`-class proposals auto-merge in a `dev` stage, or is every class human-gated in v1? Auto-merge is cheaper and is the "docs-only" exemption the research warns against, because here the documentation is the program.
3. **ADR-IO-001 D4**: git-first is recommended, but K4 showed admission validation is real and cheap. Do you want the projected CR in v1 after all?
4. **ADR-IO-001 D1**: Python library and CLI, no Go in v1. Confirm, or reserve a Go controller for a target you have in mind.
5. **Naming**: `intentop` is a placeholder in the spike repo, and "operator" may be the wrong word now that Kubernetes is an adapter.
