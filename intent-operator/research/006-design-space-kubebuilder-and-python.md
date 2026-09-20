# 006 - Design space: intent reconciliation on controller-runtime and in Python

## Summary

- Spike **B: a standalone Python reconciler over a repository**, using the marketplace install/repair loop as the example.
- Keep a small JSON run/result contract so **C: a language-agnostic harness scheduled by Go** remains an inexpensive next experiment.
- **A: a Go Intent operator** fits Kubernetes operations best, but CRDs do not solve nondeterministic execution or approval correctness.
- KAOS already supplies useful controller scaffolding; its Agent readiness currently measures deployment health, not intent satisfaction.
- Freeze intent, stage, checks, policy and harness revisions for each run; changing that contract requires human approval.
- Let deterministic checks constrain success, with explicit LLM assessment for criteria that cannot be scripted.
- Make retries repeat observations safely, preserve budgets across restarts, and stop when satisfied, blocked or exhausted.
- Treat conditions as the current observation summary; retain execution evidence and approval history separately.

## Findings

### 1. KAOS is a concrete foundation, with an important boundary

Inspected the local KAOS checkout at commit `4da3a114bba9b4563c78d8cf9c768c064475fd85`; the cited implementation files were unmodified. Its [Go module](https://github.com/axsaucedo/kaos/blob/4da3a114bba9b4563c78d8cf9c768c064475fd85/operator/go.mod) pins controller-runtime `v0.25.0`. Types live in `operator/api/v1alpha1/`; reconcilers live in `operator/controllers/`, rather than `internal/controller/`.

[Agent types](https://github.com/axsaucedo/kaos/blob/4da3a114bba9b4563c78d8cf9c768c064475fd85/operator/api/v1alpha1/agent_types.go#L239) separate spec from status, enable the status subresource, and expose `Phase`, `Ready`, linked resources, deployment status and `[]metav1.Condition` keyed by type. There is no top-level `AgentStatus.ObservedGeneration`; the inspected condition setters also omit condition-level `ObservedGeneration`. An Intent API should add freshness tracking deliberately.

The [Agent reconciler](https://github.com/axsaucedo/kaos/blob/4da3a114bba9b4563c78d8cf9c768c064475fd85/operator/controllers/agent_controller.go#L58) fetches the current object, handles a finalizer, resolves dependencies, and creates or updates Deployments and Services. It uses deterministic names, a pod-spec hash to avoid unnecessary deployment updates, owner references, five-second dependency retries, and watches for owned resources and referenced ModelAPI/MCPServer/MemoryStore changes. Readiness follows ready replicas. Its finalizer currently removes itself without external cleanup. [Webhook registration remains a TODO](https://github.com/axsaucedo/kaos/blob/4da3a114bba9b4563c78d8cf9c768c064475fd85/operator/main.go#L243).

The Python [autonomous executor](https://github.com/axsaucedo/kaos/blob/4da3a114bba9b4563c78d8cf9c768c064475fd85/pydantic-ai-server/pais/a2a.py#L536) distinguishes perpetual autonomous execution, with per-iteration timeouts, from bounded async tasks. Bounded tasks can stop when no tools are called; autonomous mode skips the overall task-budget checks. Neither behavior establishes independently verified intent satisfaction. Reuse the runtime/tool access, but introduce a separate satisfaction and durable-budget contract.

The marketplace precedent is more specific than “agents improve themselves”: [INSTALL.md](https://github.com/zalando-slt/slt-agentic-marketplace/blob/8053d444633179c823db27f0fa98d4b834a1e826/INSTALL.md) combines prerequisite scripts with environment-sensitive instructions; [CONTRIBUTING.md](https://github.com/zalando-slt/slt-agentic-marketplace/blob/8053d444633179c823db27f0fa98d4b834a1e826/CONTRIBUTING.md) separates private retrospective reports from explicit consent to open an upstream PR. These organization-restricted sources were inspected locally. This is evidence of the mechanism, not a quantitative evaluation of its effectiveness.

### 2. All three shapes need the same execution contract

The following are proposed designs, not APIs already present in KAOS. Controller-runtime's real entry point is `Reconcile(context.Context, ctrl.Request) (ctrl.Result, error)`. Requests identify objects; they do not carry authoritative event history. Reconciliation reads current state. A non-nil error ordinarily triggers backoff and overrides `RequeueAfter`; successful delayed polling returns `RequeueAfter` with a nil error. See the [reconcile API](https://pkg.go.dev/sigs.k8s.io/controller-runtime/pkg/reconcile).

Define an immutable run snapshot containing intent text, selected stage, target revision, checks, policy, harness digest and budget allocation. For example, `bootstrap` means “prerequisites installed and authentication validated”; `operate` means “installation remains usable”; `retire` means “owned temporary resources removed.” Each stage selects different text, checks and permitted tools. Keep lifecycle stage separate from run states such as `Running`, `AwaitingApproval` and `Blocked`. In the first implementation, changing stage is an approved spec change. Later, automatic transitions may follow an already-approved transition table; discovering a new transition still requires approval.

Checks execute pinned scripts with argument arrays, deadlines and structured results: `pass`, `fail`, or `unknown`, plus evidence references. A deterministic executor validates an LLM's structured action plan against tool/path policy. Required check failure cannot be overridden by model confidence. Semantic criteria receive a separate rubric-based judgment, evidence and reviewer/model revision; unresolved criteria remain unknown or require human review. Candidate changes to checks are evaluated alongside the approved baseline, so an agent cannot pass by weakening its own tests.

Conditions summarize present observations, not an append-only ledger, following [Kubernetes API conventions](https://github.com/kubernetes/community/blob/main/contributors/devel/sig-architecture/api-conventions.md#typical-status-properties). Use `ChecksPassed`, `JudgmentAccepted`, `Satisfied`, `ApprovalRequired` and `BudgetExhausted`, with reason, timestamp and observed generation/revision. Keep run IDs, artifact digests and approval references beside them; store detailed histories elsewhere. `Satisfied=True` applies to a particular stage and evidence freshness window, not forever.

### 3. Shape A: Go library plus Intent and IntentProposal CRDs

Expose a small Go package with `Observe`, `Plan`, `Execute` and `Verify` interfaces and a generic `IntentReconciler`. Domain developers register tools and checks; the library supplies persistence, proposal gating and budget enforcement. The Go reconciler owns the plan/act/verify state machine. Execute one bounded step per reconcile, in a restricted subprocess if scripts are involved; do not put an unbounded agent conversation inside a controller worker.

`Intent.spec` contains text, stage, deterministic checks/actions and policy. `IntentProposal.spec` contains the target UID, base generation, stage, change kind (`intent`, `checks`, `policy`, `harness`), exact patch/artifact digest, rationale, evidence and expiry. Its immutable payload is the review unit. An approver-only status decision records approval/rejection and authenticated identity. Workers may create proposals but cannot approve them or mutate Intent specs. A separate trusted applier validates the approval binding and updates the intended resource; harness changes reference a reviewed release digest, never overwrite the running binary.

Enable `/status` for both CRDs. Kubernetes separates status writes from ordinary resource writes, but does not automatically authorize individual status fields. Use separate service-account roles for proposing, approving and applying; derive approver identity from authenticated requests. Validate schema and immutability with CEL where possible; use a deterministic admission webhook for identity-sensitive decisions. Never call an LLM during admission. These build on [CRD subresource semantics](https://kubernetes.io/docs/tasks/extend-kubernetes/custom-resources/custom-resource-definitions/#status-subresource) and [Kubebuilder webhook support](https://book.kubebuilder.io/reference/webhook-overview.html).

Illustrative proposed schema, with abbreviated digests:

```yaml
apiVersion: intent.example.io/v1alpha1
kind: Intent
metadata: {name: marketplace-install}
spec:
  text: Make the approved marketplace usable on this host.
  stage: bootstrap
  bundle: {ref: marketplace, revision: "8053d444..."}
  checks:
    - id: prerequisites
      argv: [python3, checks/prerequisites.py, --json]
      timeoutSeconds: 20
  policy:
    tools: [readFile, runApprovedScript, proposePatch]
    improvementApproval: Required
    maxAttempts: 3
    maxToolCalls: 20
    maxCostUSD: "2.00"
---
apiVersion: intent.example.io/v1alpha1
kind: IntentProposal
metadata: {name: marketplace-windows-fix}
spec:
  target: {name: marketplace-install, uid: "intent-uid"}
  baseGeneration: 4
  stage: bootstrap
  changeKind: intent
  patchRef: {uri: "artifact://fix-17", digest: "sha256:abcd..."}
  evidenceRef: "artifact://run-17"
```

A conceptual controller adapter; helper methods below represent the proposed library, not existing APIs:

```go
func (r *IntentReconciler) Reconcile(
    ctx context.Context, req ctrl.Request,
) (ctrl.Result, error) {
    var obj Intent
    if err := r.Get(ctx, req.NamespacedName, &obj); err != nil {
        return ctrl.Result{}, client.IgnoreNotFound(err)
    }
    // Tick handles deletion, claims, approvals and one bounded step.
    out, err := r.Engine.Tick(ctx, &obj)
    if err != nil { return ctrl.Result{}, err }
    // Conflict retries must reuse Tick's durable action receipts.
    if err := r.PatchObservedStatus(ctx, &obj, out); err != nil {
        return ctrl.Result{}, err
    }
    return ctrl.Result{RequeueAfter: out.NextObservation}, nil
}
```

Watch proposal decisions and dependencies as well as Intent changes. Patch status only when it changes; apply [generation predicates](https://pkg.go.dev/sigs.k8s.io/controller-runtime/pkg/predicate#GenerationChangedPredicate) selectively so status-only approval/completion events and deletion updates are not lost. Use [owner references](https://kubernetes.io/docs/concepts/overview/working-with-objects/owners-dependents/) for disposable child resources, retaining proposal evidence independently. Add a [finalizer](https://book.kubebuilder.io/reference/using-finalizers.html) only for real obligations such as cancelling an external run; cleanup must be deterministic and must not await model judgment.

**Trade-off:** strongest Kubernetes integration and familiar operations, but CRD evolution, admission and approval UX are substantial work. In-process LLM/tool failures share the operator's fault domain. Durable receipts and counters survive controller restarts; envtest covers the API boundary, while fake planner/tool adapters test the engine.

### 4. Shape B: standalone Python library, repository as the environment

Start with plain functions and typed records: `observe(repo)`, `tick(intent, state)`, `judge(evidence)` and `propose(diff)`. An agent run is one bounded tick, triggered by a command, repository change or timer. The filesystem is observed reality; approved git commits contain desired intent and harness versions. Kopf is useful inspiration for handlers and retry control, but its [subhandler idempotence](https://docs.kopf.dev/en/stable/idempotence/) is scoped to a handling cycle and does not make arbitrary external effects exactly-once. A standalone implementation need not depend on Kopf or Kubernetes.

Store `intent.yaml`, stage-specific text/checks and approved policy on the protected default branch. Store compact observation records, receipts, counters and proposal IDs on a separate state ref, excluded from the desired-state fingerprint. Use one local runner and a lock initially. Git provides history and [conditional ref updates](https://git-scm.com/docs/git-update-ref), but it supplies neither an etcd-like distributed watch/lease service nor atomic transactions with external tools. Multiple machines require an authoritative shared claim service or an explicit single-writer restriction; separate clones' local locks are insufficient.

Every improvement becomes a worktree diff plus a proposal manifest containing base commit, stage, patch digest, evidence, checks and intended harness revision. A human-reviewed PR is the gate; only its merged commit becomes desired state. Require independent review, checks and stale-review dismissal, and prevent the worker credential from bypassing protection or merging its own proposals. These are configurable [protected-branch controls](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches), not properties inherent in a PR. Preserve the marketplace's separate consent to publish a PR when that policy applies.

Illustrative Python API; helpers stand for the proposed library:

```python
def reconcile(repo, agent, store):
    with store.single_writer_lock():
        intent = repo.load_approved_intent()
        snapshot = repo.observe(intent.stage)
        key = fingerprint(intent, snapshot)
        state = store.resume(key)  # persisted budgets and receipts
        if state.waiting_or_exhausted():
            return state
        evidence = run_pinned_checks(intent, snapshot)
        if acceptance_is_fresh(intent, evidence, state):
            return store.satisfied(key, evidence)
        if not state.reserve_attempt():
            return store.exhausted(key)
        plan = agent.plan(intent, evidence, budget=state.remaining)
        validate_tools_and_paths(plan, intent.policy)
        with repo.isolated_worktree(snapshot.commit) as candidate:
            execute_with_receipts(plan, candidate, state)
            result = verify_with_baseline(intent, candidate)
            proposal = candidate.review_bundle(result)
        # Persist locally; publication follows the consent policy.
        return store.await_review(key, proposal)
```

The sketch is deliberately proposal-only for writes: execute changes in the candidate workspace, then await review. A merged stage change selects a new contract next tick; a proposed harness change cannot alter the current runner. A trusted supervisor owns the git state ref and budgets; the agent's sandbox cannot write them. Poll pending approvals cheaply without further model calls. Test with temporary repositories under `./tmp`, actual scripts, a fake clock, scripted model replies and a fake PR service.

**Trade-off:** fastest route to the owner's demonstrated use case and simplest review experience. You must build locking, status display, cancellation and recovery yourself. Git cannot represent live authentication or host state without fresh probes, and a local process lock is not a sandbox.

### 5. Shape C: language-neutral harness; Go schedules and records

Keep Intent and proposal approval in Kubernetes, but let the operator create a bounded Job or dispatch a run to an existing worker. The harness receives a versioned JSON request and emits a result artifact. It owns the bounded observe/plan/act/verify implementation; the operator owns scheduling, claims, budget allocation, cancellation, approval validation and status publication. This extends KAOS's existing [Go controller/Python runtime separation](https://github.com/axsaucedo/kaos/blob/4da3a114bba9b4563c78d8cf9c768c064475fd85/pydantic-ai-server/pais/server.py#L202).

An illustrative transport-neutral envelope, written as YAML for readability:

```yaml
protocol: intent.run/v1
runId: install-g4-bootstrap-attempt2
intent:
  uid: intent-uid
  generation: 4
  stage: bootstrap
  bundleDigest: "sha256:abcd..."
observationDigest: "sha256:ef01..."
harnessImage: "registry.example/harness@sha256:2345..."
claim: {epoch: 7, expiresAt: "2026-09-20T12:05:00Z"}
budget: {maxTokens: 12000, maxToolCalls: 20, timeoutSeconds: 120}
tools: [readFile, runApprovedScript, proposePatch]
result:
  destination: "artifact://runs/install-g4-bootstrap-attempt2"
  schema: intent.result/v1
# Result carries checks, judgment, usage, receipts and proposal digests.
```

The approved Intent generation selects stage and harness digest; workers cannot change either. Workers return improvement bundles, and the operator records an IntentProposal. Use one authoritative approval gate: if review occurs in a PR, an authenticated bridge imports the exact approved/merged digest instead of treating two independent approval flags as interchangeable. The trusted applier activates the approved change for future runs.

Name Jobs from a persisted run ID; adopt an existing Job after restart. Configure `activeDeadlineSeconds`, low retry limits and scoped credentials. A single-completion Job can still start its program twice, as the [Job documentation explicitly warns](https://kubernetes.io/docs/concepts/workloads/controllers/job/), so external actions still need receipts and idempotency keys. Reject late results from superseded generations or claim epochs; actual side effects also need tool-side fencing, since rejecting a result cannot undo them.

Checks run in a pinned verifier environment separate from candidate modifications; LLM judgment is a distinct result field. The scheduler reserves budget durably, the harness enforces call limits, and a trusted model/tool gateway can enforce shared spend limits. Job deadlines alone do not cap tokens. Test the operator with synthetic Job/results in envtest, test the harness as in B, and run one real container integration test for the protocol.

**Trade-off:** best isolation and runtime freedom, with the largest initial surface: artifact storage, protocol compatibility, credentials and cancellation across processes. It is justified once multiple environments or long-running workers are real requirements.

### 6. Nondeterministic planning needs deterministic replay boundaries

The following mechanisms are design requirements inferred from controller-runtime's [level-based contract](https://pkg.go.dev/sigs.k8s.io/controller-runtime/pkg/reconcile) and the duplicate-execution behavior above:

- **Re-observe before planning.** Fingerprint approved intent/stage/check/policy/harness revisions plus relevant observed content. Exclude timestamps, logs and the runner's own status. Record evidence expiry so an unchanged spec still detects external drift.
- **Persist before effects.** Claim the run, reserve budget, save the accepted plan, then record each action's key and receipt. On restart, reuse the plan and inspect outcomes. A crash after an external write but before its receipt is ambiguous: query by idempotency key, verify a postcondition, or stop for review. Do not promise generic exactly-once execution.
- **Deduplicate proposals.** Repeated ticks reuse a pending proposal for the same base and change. Rejection suppresses resubmission until new evidence or explicit human reopening; generation/base changes invalidate approval and require revalidation.
- **Bound attempts across ticks.** Example spike limits: three planning attempts, twenty tool calls, two minutes per attempt, a cost ceiling and a daily intent budget. Reserve pessimistically before calls and settle measured usage afterward. Restart, requeue and new observation hashes must not reset the enclosing spend budget.
- **Stop on lack of progress.** Compare check failures or an explicit rubric against prior attempts; two equivalent failures lead to `Blocked`, not another paraphrased plan. `Satisfied` returns to cheap observation; `AwaitingApproval` waits without LLM calls; exhaustion resumes only through an authorized budget change. A new event must still respect persisted terminal state.

### 7. Test the execution contract separately from model quality

KAOS already starts a real API server and etcd, installs generated CRDs and runs controller managers in its [integration suite](https://github.com/axsaucedo/kaos/blob/4da3a114bba9b4563c78d8cf9c768c064475fd85/operator/controllers/integration/suite_test.go). Extend that pattern for A/C: validate schemas, status separation, approval authorization, conflicts, watches and restart recovery. Configure restricted test identities explicitly; an administrator client cannot demonstrate denied approval writes. [Envtest omits built-in controllers](https://book.kubebuilder.io/reference/envtest.html), so it neither runs Jobs nor garbage-collects children; assert owner references there and test execution/cleanup in a real cluster separately.

For B, the equivalent fixture is a repository, state store, fake approval endpoint, fake clock and deterministic planner/tool transcripts. Kopf's [KopfRunner](https://docs.kopf.dev/en/stable/testing/) runs against the configured cluster; it is not an isolated envtest replacement by itself. Across all three, test duplicate notifications, a crash after a successful action, malicious attempts to edit checks, stale approval after a stage change, cancellation, repeated model disagreement and exhausted budget after restart. Assert effects and invariants, not exact model prose. Add a small separately budgeted live-model evaluation for proposal usefulness and semantic false positives; passing replay tests does not establish judgment quality.

### 8. Comparison and first-spike decision

This is an engineering judgment based on the code and documented platform behavior above, particularly the [KAOS controller](https://github.com/axsaucedo/kaos/blob/4da3a114bba9b4563c78d8cf9c768c064475fd85/operator/controllers/agent_controller.go) and [marketplace contribution loop](https://github.com/zalando-slt/slt-agentic-marketplace/blob/8053d444633179c823db27f0fa98d4b834a1e826/CONTRIBUTING.md).

| Dimension | A: Go owns execution | B: Python over git | C: operator + harness |
|---|---|---|---|
| Best first user | Kubernetes operator author | Repository/skill maintainer | Platform operating many runners |
| Approval authority | Proposal decision + trusted applier | Protected PR merge | Proposal decision or one PR bridge |
| Durable state | API status + action receipts | Git state ref + single writer | API run claim + result artifacts |
| Main burden | CRDs, admission, worker occupancy | Locking, host isolation, git recovery | Protocol and distributed cancellation |
| Model test boundary | Injected Go planner/tools | Local transcript fixtures | Harness fixtures + API integration |

**Choose B first.** Reproduce a missing Windows prerequisite rule: detect the gap, propose a bounded repair, verify it, await human review, then prove the next run uses the approved revision and performs no duplicate work. That tests intent reconciliation directly. Keep the run/result JSON small; choose C next if durable remote execution is needed, or A if Kubernetes resources become the primary target. Do not start with a code generator before the contract survives a restart.

## Ideas to extract for intent-operator

- Scaffold one intent file, one stage-aware check, one tool adapter and one crash/replay test; this is the useful initial “kubebuilder” surface.
- Keep two explicit loops: repair the environment under approved intent; propose improvements to that intent or harness for human review.
- Bind every success and approval to revisions and evidence; expose a concise reason when blocked.
- Keep retrospective reports separate from publish/merge permission, matching the marketplace precedent.

## Anti-patterns / things to avoid

- One model call on every watch event, unconditional status writes, or budget counters held only in memory.
- Treating deployment readiness, zero tool calls, or the model saying “done” as sufficient evidence of success.
- Letting a proposal author approve itself, change acceptance tests silently, or activate a new harness mid-run.
- Claiming git is distributed etcd, conditions are an audit log, or Jobs provide exactly-once effects.
- Building a workflow DSL, plugin registry and several CRDs before one bounded repair survives duplicate delivery.

## Open questions

- Is the first real target an install environment, a skill repository, or a live Kubernetes workload?
- Which semantic criteria can humans specify clearly enough to measure false acceptance?
- Which actions may run immediately under policy, and which require a concrete proposal first?
- Who owns stage promotion, budget replenishment, rejection reopening and emergency cancellation?
- Must runs survive multiple hosts immediately, or can the first library explicitly promise one writer?

## Candidate spikes

1. **Python install repair, first (<1 day).** Hypothesis: a repository-based tick captures the marketplace loop without Kubernetes. Build two staged fixture environments, one check, a bounded planner, isolated worktree diff and fake human-review gate. Confirm if an approved repair satisfies the fixture and the next tick does no duplicate work; refute if hidden conversation state or automatic intent editing is necessary.
2. **Crash and approval race (<1 day).** Hypothesis: persisted receipts and revision-bound approval are sufficient for the chosen tools. Inject crashes before/after an idempotent fake tool write and before receipt persistence; advance the base revision while review is pending. Confirm one effective write, rejection of stale approval and preserved spend; refute on duplicate effects, self-approval or budget reset.
3. **Go scheduling adapter (<1 day, after spike 1).** Hypothesis: C can reuse the same harness contract without moving reasoning into Go. Build minimal Intent/proposal schemas, an envtest controller creating a named Job, and synthetic completion artifacts. Confirm duplicate events create one logical run and stale results cannot mark the new generation satisfied; refute if transport changes the core semantics. Real Job execution remains a separate cluster check.
