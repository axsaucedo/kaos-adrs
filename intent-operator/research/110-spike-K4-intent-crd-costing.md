# 110 - Spike K4: Intent CRDs validate S0, but do not make the reconciler or approval gate free

## Index

- [Verdict and measurements](#verdict-and-measurements)
- [Scope and reproduction](#scope-and-reproduction)
- [Schema and S0 mapping](#schema-and-s0-mapping)
- [Admission evidence](#admission-evidence)
- [What CEL proves](#what-cel-proves)
- [Controller costing](#controller-costing)
- [D3: git, CR, or hybrid](#d3-git-cr-or-hybrid)
- [Follow-ups](#follow-ups)
- [Appendix and sources](#appendix-and-sources)

## Verdict and measurements

**Partial confirmation. The S0 vocabulary is expressible as a structural CRD with real OpenAPI and CEL validation and zero opaque fields. The 1,400–2,000-line estimate is plausible for implementation excluding tests, but is not confirmed as an all-in estimate: this costing is about 1,700–2,520 handwritten Go lines including tests. The claim that CRDs buy only a kubectl queue and RBAC is too narrow: API-server admission validation is already a demonstrated benefit. Choose git as the v1 library's source of truth.** No controller was implemented, so the controller range is an extrapolation, not a measured implementation result. The specific refutation “S0 needs opaque blobs” did not occur.

| Measurement | Result |
| --- | --- |
| Handwritten `intent_types.go` | 283 physical lines |
| Handwritten `intentproposal_types.go` | 126 physical lines |
| Handwritten types total | **409**, including comments, markers, and blank lines; 174 nonblank, noncomment lines |
| Generated Intent CRD | 665 YAML lines |
| Generated IntentProposal CRD | 332 YAML lines |
| Generated CRD total | **997 YAML lines**, 40,627 bytes |
| Generated deepcopy delta | 680 Go lines; excluded from handwritten cost |
| CEL rule occurrences in generated schemas | 22, including repeated nested-type rules |
| `x-kubernetes-preserve-unknown-fields` fields | **0** |
| S0 goal length / bound | 2,879 / 5,000 characters |
| Valid Intent / proposal fixture size | 10,614 / 1,389 bytes of formatted JSON |
| Required admission cases | Valid S0 accepted; all three deliberately invalid objects rejected |
| Extended admission matrix | 15/15 expected outcomes; includes an intentionally admitted, unresolved-overlay counterexample |
| S0 source → admitted CR → resolved source | All six platform/approval-stage combinations agree, including step order |
| Types package verification | `go test ./api/v1alpha1`, `go vet ./api/v1alpha1`, and Go formatting passed |
| Live operator | Deployment, Pod UID, and restart count unchanged; no Intent or IntentProposal persisted |

Counts are physical source lines, so they are directly comparable to the research's controller counts. [Machine-readable measurements](https://github.com/axsaucedo/intent-operator/blob/main/spikes/K4/evidence/measurements.json), [controller/deepcopy counts](https://github.com/axsaucedo/intent-operator/blob/main/spikes/K4/evidence/comparison-line-counts.json), and [operator comparison](https://github.com/axsaucedo/intent-operator/blob/main/spikes/K4/evidence/operator-unchanged.json) contain the measured values.

## Scope and reproduction

The scratch files live in the existing `kaos.tools/v1alpha1` package in the `intent-k2` KAOS worktree, based on `bc9eaeabb6e63ce5ced88891d36b1ca005655ceb`. Reusing its group and SchemeBuilder avoids a third group-registration file. Only the two handwritten type files were added; there is no controller, webhook, manager change, Helm edit, Job, or new running workload. KAOS changes remain local and uncommitted. The main KAOS checkout and branch remote were not modified.

The intent-operator starting revision was `fe403212d18565f5ce9a1855995327a3e88fb8f5`, with pre-existing uncommitted S0/hybrid changes. This spike reads that actual workspace, rather than silently substituting the older committed format. [Frozen input copies](https://github.com/axsaucedo/intent-operator/tree/main/spikes/K4/sources) and [SHA-256 hashes](https://github.com/axsaucedo/intent-operator/blob/main/spikes/K4/evidence/source-hashes.json) identify what was tested. Those copies are evidence, not changes to the source library. In particular, probes, step coverage, on-demand steps, retry caps, and the gap-action budget are included.

`make generate manifests` initially failed because the sandbox could not write the default Go cache. Redirecting `GOCACHE` and `GOTMPDIR` into the worktree's ignored `tmp/k4/` made the existing targets pass. The pre-existing Makefile permits floating-point CRD fields with `allowDangerousTypes=true`; this is needed for S0's fractional `max_seconds`, and K4 did not edit the Makefile. Generation changed only the existing deepcopy file and produced the two new CRDs; existing CRD and RBAC manifests did not change. [Initial failure](https://github.com/axsaucedo/intent-operator/blob/main/spikes/K4/evidence/generate-01.txt), [successful generation](https://github.com/axsaucedo/intent-operator/blob/main/spikes/K4/evidence/generate-final.txt), and [generation scope](https://github.com/axsaucedo/intent-operator/blob/main/spikes/K4/evidence/generation-scope.json) are retained.

The test used controller-gen v0.20.0, Go 1.25.1, Kubernetes v1.35.0 on the already-running kind cluster `intent-k2`, and kubectl v1.31.0. The client/server skew exceeds Kubernetes' supported range and kubectl warned about it; these are observed results on this combination, not a compatibility claim. A private kubeconfig under ignored `tmp/k4/` selected `kind-intent-k2`; the user's current context remained `kind-kaos-te-eval`. No credentials or kubeconfig are included in the deliverables.

To regenerate inside the KAOS worktree, copy the two type files into `operator/api/v1alpha1/`, set `KAOS_WORKTREE` to that worktree, and run:

```sh
mkdir -p "$KAOS_WORKTREE/tmp/k4/go-build" "$KAOS_WORKTREE/tmp/k4/go-tmp"
cd "$KAOS_WORKTREE/operator"
GOCACHE="$KAOS_WORKTREE/tmp/k4/go-build" GOTMPDIR="$KAOS_WORKTREE/tmp/k4/go-tmp" make generate manifests
```

To replay admission from intent-operator with PyYAML installed, set `K4_KUBECONFIG` to an explicit kubeconfig for the test cluster:

```sh
.venv/bin/python spikes/K4/validate.py --kubeconfig "$K4_KUBECONFIG"
.venv/bin/python spikes/K4/audit.py
```

The first script installs only the two CRDs using server-side apply, waits for establishment, and submits every CR using `kubectl apply --server-side --dry-run=server --validate=strict`. It records commands, server responses, exit codes, and round-trip comparisons; transcript trailing whitespace is normalized. The two CRDs remain installed for inspection; the dry-run objects do not exist in etcd. The second script audits the generated schemas and the frozen S0 format without contacting the model or running a tick.

## Schema and S0 mapping

The original S0 document is placed directly under `Intent.spec`, preserving its snake_case vocabulary. Three adapter fields are added: `executorRef.name` identifies an existing same-namespace KAOS Agent, `selectedStages` selects platform then approval stage, and `stepOrder` records ordered step names. The fixture references the existing `tick` Agent; no harness request is sent.

| S0 concept | CR representation and validation |
| --- | --- |
| Goal and clause prose | Bounded strings, minLength 1 and maxLength 5000; this is a length bound, not a semantic truth check. |
| Expectations | Required nonempty atomic list; unique bounded IDs checked by CEL; `SHALL` / `RELAXABLE` enum; at least one achieves/preserves command required. |
| Achieves / preserves | Bounded lists of bounded, nonempty argv arrays; no shell-string conversion. Script execution and truth remain external. |
| Named steps | Typed map with description, repository-relative script path, covers, on_demand, and retry_cap; path traversal rejected and base coverage references checked. |
| Probes | Typed id, argv command, and expectation references; base references checked. |
| Budget and tools | Numeric lower/upper bounds, positive fractional seconds, optional gap budget; four allowed tool enums. Defaults remain resolver-owned. |
| Stages | Map of at most eight typed partial bodies; partial step/budget maps recurse, lists replace; false, zero, and empty replacement lists survive serialization. |
| Stage selection | Exactly two existing stages, platform first and dev/prod second. The raw stage map is retained in the CR. |
| Intent status | `observedIntentDigest`, optional observedGeneration, and the seven S0 statuses: ACKNOWLEDGED, COMPLIANT, FULFILLED, DEGRADED, SUSPENDED, FULFILMENT_FAILED, TERMINATED. |
| Conditions and history | Standard `metav1.Condition` fields with digest provenance; conditions keyed by type, max eight; history max ten typed run summaries with external record references. |

Additional practical bounds are 32 expectations/steps/probes, eight checks per role per expectation, 16 arguments per command, and 512 characters per argument. These are explicit spike limits, not pre-existing S0 limits. Bounds constrain validation work and individual values; their Cartesian maximum is not a promise that every maximally populated object fits etcd. Arrays retain atomic replacement semantics. Optional overlay scalars use pointers, and optional overlay lists use pointers to slices, avoiding Go's `omitempty` loss of explicit false/zero/empty replacements. [The typed Go round-trip check](https://github.com/axsaucedo/intent-operator/blob/main/spikes/K4/evidence/go-overlay-roundtrip.txt) verifies this independently of the API-server JSON round trip.

**Step order is an actual adaptation, not cosmetic metadata.** `tick.py` selects the ladder from Python map insertion order; the API server returns maps without preserving that contract. The explicit `stepOrder` list is required to name each base step exactly once. Reconstructing that order reproduces all six current S0 resolutions. A future overlay that changes order must supply the resolved order explicitly, and a merger must validate it after resolution. The audit also reproduces an existing S0 defect: reversing steps changes ladder execution order but leaves the current sorted-key digest unchanged. A CR execution digest must retain `stepOrder`; silently hashing the reconstructed Python map with the current digest function would reintroduce the defect. [Round-trip and digest evidence](https://github.com/axsaucedo/intent-operator/blob/main/spikes/K4/evidence/roundtrip.json).

The schema does not use arbitrary JSON for the stages map. However, a partial overlay can introduce a new step without description/script, or replace expectations such that inherited coverage references are invalid. Validating individual overlays cannot establish all properties of their ordered merge. The matrix deliberately admits such a partial overlay, then the frozen S0 model rejects the resolved result. This is a runtime/admission-resolver responsibility, not a reason to use opaque fields. Bounds and enums still apply throughout the overlay.

`IntentProposal.spec` contains intent reference, required parent intent and artifact digests, triggering report/status/reason, root-cause fingerprint, research 004's `standard` / `normal` / `emergency` class, proposer, patch, evidence references, and per-case before/after verification references. Patch entries are typed `{path, hunks[]}` objects, each hunk carrying oldStart, oldLines, and newLines. They are not a free-form unified diff and not an arbitrary JSON patch. Policy derives touched targets from the actual patch entries. Logical paths are restricted to `checks/`, `steps/`, `knowledge/`, or text-only `clauses/goal` and `clauses/expectations/<id>/text`; whole-document replacements and arbitrary spec-pointer writes are excluded. A future merger must map those logical namespaces to frozen artifacts and match old lines against the parent. Script/knowledge text is ordinary bounded content, not an unknown-schema object; its semantics are not verified by OpenAPI.

Proposal status allows only Verified, PolicyAllowed, Approved, and Merged conditions, plus `approvedBy`, `approvedProposalDigest`, and `observedParentIntentDigest`. A True Approved condition requires the approver and proposal digest; True Merged requires all three prerequisite conditions to be True. These status rules compiled and were admitted with the CRD, but the dry-run creation tests do not exercise `/status` updates: Kubernetes drops status on ordinary creation when a status subresource exists. No secure approval flow is claimed from this types-only experiment.

The full `tick.py` record belongs outside bounded status. `run_id`, `intent_digest`, `artifact_digest`, `harness_revision`, `check_status`, timestamps, and the external record reference map into a run summary; conditions gain the digest as in S0. Prefixing raw S0 hashes with `sha256:` is a wire-format adaptation. Actions, observation snapshots, model reports, journal/trigger information, harness-source digest, dirty-tree flag, budget use, and metrics remain in the referenced immutable record. `IntentStatus` must be derived from checks, never from Agent readiness or a harness self-report. [An existing run's shape](https://github.com/axsaucedo/intent-operator/blob/main/spikes/K4/evidence/run-record-shape.json) and [the frozen tick implementation](https://github.com/axsaucedo/intent-operator/blob/main/spikes/K4/sources/intentop/tick.py) document that boundary; this spike did not execute a new tick.

Research 012's precedents informed specific choices: adopt the 5,000-character natural-language bound; keep scripts as references/argv rather than pretending Kyverno CEL compiles shell; defer kagent-style `*From` externalization because the exemplar fits; retain S0's flat contextual overlays rather than introducing Kargo's promotion graph. Kargo's graph answers upstream promotion dependencies, which this format and experiment do not require.

## Admission evidence

The first CRD installation admitted Intent but rejected IntentProposal because a rule incorrectly escaped `class` as `__class__`. Changing it to `self.class` fixed the error. This was caught by API-server CEL compilation, not by controller-gen. Both final CRDs established successfully with their validation-cost bounds. [Initial install failure](https://github.com/axsaucedo/intent-operator/blob/main/spikes/K4/evidence/install-01.txt), [final install](https://github.com/axsaucedo/intent-operator/blob/main/spikes/K4/evidence/install-final.txt), and [establishment](https://github.com/axsaucedo/intent-operator/blob/main/spikes/K4/evidence/crds-established.txt) retain the complete evidence.

| Required case | Server result |
| --- | --- |
| [Translated S0 exemplar](https://github.com/axsaucedo/intent-operator/blob/main/spikes/K4/evidence/valid-intent.txt) | Exit 0, accepted; returned spec equals the submitted spec. |
| [5,001-character goal](https://github.com/axsaucedo/intent-operator/blob/main/spikes/K4/evidence/invalid-long-goal.txt) | Exit 1, `spec.goal: Too long: may not be more than 5000 bytes`. The ASCII fixture makes bytes and characters coincide. |
| [Proposal touching a check and step](https://github.com/axsaucedo/intent-operator/blob/main/spikes/K4/evidence/invalid-mixed-proposal.txt) | Exit 1, CEL: `proposal must not touch a check and behaviour (step or clause) together`. |
| [Proposal missing parent digest](https://github.com/axsaucedo/intent-operator/blob/main/spikes/K4/evidence/invalid-missing-parent.txt) | Exit 1, OpenAPI required-field validation: `spec.parentIntentDigest: Required value`. |

The [complete 15-case matrix](https://github.com/axsaucedo/intent-operator/blob/main/spikes/K4/evidence/admission-results.json) also covers a valid check-only proposal, forbidden standard-class check changes, path traversal, empty commands, absent checks, undeclared fields, duplicate expectation IDs, invalid coverage references, incomplete step order, a valid partial overlay, and the admitted-but-invalid-after-resolution overlay. The valid proposal uses synthetic digests/evidence to isolate admission; acceptance does not prove the referenced Intent exists or the verifier ran. An undeclared `untyped_blob` field was rejected rather than stored or silently pruned. [No persisted CRs](https://github.com/axsaucedo/intent-operator/blob/main/spikes/K4/evidence/no-persisted-crs.txt) and before/after operator snapshots confirm the cluster scope.

## What CEL proves

| Policy or property | Result without controller code |
| --- | --- |
| No check plus step/intent-clause edits in one proposal | **Yes**, using typed patch paths; exercised by the mixed proposal. |
| Check changes cannot claim standard authority | **Yes**, exercised; normal/emergency still require a real approval mechanism. |
| Parent digest present and well shaped | **Yes**, OpenAPI required plus digest pattern; presence tested. |
| Unique expectation IDs, nonempty checks, valid base references and step order | **Yes**, OpenAPI/CEL, with negative admission cases. |
| Shape of status prerequisites and approval provenance | **Yes**, compiled structural rules; status-update behavior not exercised here. |
| Parent digest equals the live Intent and its script revision | **No**, not from CRD-local CEL. This needs trusted cross-resource comparison at admission/merge and concurrency control. |
| Approval is by an authenticated human distinct from proposer and bound to unchanged content | **No**. Strings are not identity; provenance needs a trusted writer and admission checks. |
| Arbitrary check edit strengthens rather than weakens its grader | **No**. A bounded script delta is not a semantic proof; replay/human policy must decide it. |
| All selected overlays form a valid resolved intent | **No**, demonstrated counterexample; run the resolver before admitting execution. |

CRD validation rules are scoped to the resource being validated. RBAC grants access to resources/subresources, not individual members of `status.conditions`: permission to update `intentproposals/status` cannot by itself distinguish Approved from Verified. A production design needs an identity-aware admission boundary or a separately authorized approval object/subresource, plus rejection/invalidation when the parent or proposal content changes. Kubernetes ValidatingAdmissionPolicy exposes request identity, but is a separate policy surface and does not make arbitrary live-object lookup or script verification appear for free. These distinctions are documented in [CRD validation](https://kubernetes.io/docs/tasks/extend-kubernetes/custom-resources/custom-resource-definitions/), [RBAC](https://kubernetes.io/docs/reference/access-authn-authz/rbac/), and [ValidatingAdmissionPolicy](https://kubernetes.io/docs/reference/access-authn-authz/validating-admission-policy/).

## Controller costing

The local [MCPServer controller](https://github.com/axsaucedo/kaos/blob/main/operator/controllers/mcpserver_controller.go) is **525 lines**; the [authorization projection controller](https://github.com/axsaucedo/kaos/blob/main/operator/controllers/authz_projection_controller.go) is **284**. Their associated measured tests are 414 lines across MCPServer's two integration files and 299 lines for authorization projection. The latter is the closer non-workload precedent, but both delegate substantial work to helpers; neither controller-file count is an end-to-end implementation cost. Intent adds long-running external work, durable run provenance, and an approval transaction that neither deployment readiness nor a generated CRD supplies.

This estimate assumes existing KAOS Agents execute the harness HTTP contract, S0's Python execution/check engine is reused through an explicit adapter, full records go to an existing external store, and there is no new Job controller, CLI, UI, Kargo promotion graph, or Go port of the entire tick engine. The asynchronous worker must not occupy a controller reconcile worker for a 600-second harness turn. Durable tick identity and ambiguous-delivery recovery still require implementation: `X-Session-ID` alone is not a durable execution receipt.

| Handwritten Go area | Estimated physical lines and reasoning |
| --- | --- |
| Types and validation markers | **409 measured**, including the bounded overlays and proposal patch representation. |
| Resolver/digest/record adapter | 140–240: ordered overlays, explicit step order in content addressing, script identity, frozen input, and record references. |
| Intent controller and asynchronous tick state | 280–420: approximately one projection controller plus scheduling/requeue, cancellation/deletion, recovery, conflicts, and status/history updates. |
| Harness HTTP/SSE adapter | 100–180: bounded transport, progress/usage parsing, timeouts, session/tick correlation, and error handling; the contract does not implement this Go client. |
| Proposal controller and application | 220–360: fingerprint indexing, stale parent rejection, exact patch application, prerequisite verification, merge concurrency, and audit status. |
| Approval identity/admission boundary | 120–220: trusted request identity, proposer separation, content-bound approval, invalidation, and rejection of unauthorized condition edits; not merely an approvedBy string. |
| Watches, indices, setup, RBAC markers | 80–140: watch parent/proposal/Agent changes and completion, enqueue affected objects, avoid status-only loops, register roles and controllers. Generated RBAC YAML is excluded. |
| Tests | 350–550: schema cases, fake transport, stale-parent/approval races, duplicate delivery/recovery, condition provenance, and bounded history; comparable to the existing controllers' test burden. |
| **Total including tests** | **1,699–2,519**, reported as **about 1,700–2,520** to avoid false precision. |
| **Implementation excluding tests** | **1,349–1,969**, broadly consistent with a 1,400–2,000 implementation-only claim. |

The controller/transport/approval/wiring rows alone are 800–1,320 lines; the resolver/record adapter adds 140–240. The original ceiling is therefore optimistic if “net-new handwritten Go” includes tests. A production-hardened implementation could exceed the upper bound: a new durable execution service, storage adapter, webhook deployment, or direct Go reimplementation of S0 changes the scope. No claim of a completed implementation within either bound is justified by this paper spike.

CRDs do buy native admission, discovery, list/watch, status subresources, optimistic concurrency, namespace scoping, and coarse resource authorization in addition to `kubectl get intents`. These are API integration benefits, not additional intent-reconciliation capability or a finished approval UX. A Python reconciler can also use Kubernetes APIs; they are not intrinsically benefits of writing the reconciler in Go. Conversely, a git-backed Python library must provide or reuse its own validation and durable record store. The comparison is about the intent's home and integration cost, not language superiority.

## D3: git, CR, or hybrid

| Intent in git | Intent as a CR |
| --- | --- |
| PR review, line diffs, history, revert, branch protection, and named reviewers align with a patch-based approval gate. | Resource RBAC, admission schema/CEL, discovery, watches, and a kubectl status/proposal queue align with cluster administration. |
| No etcd object/request ceiling; text, check scripts, and evidence references can be versioned together. Hosting/file-size limits still exist: “no size limit” is not literally unbounded storage. | etcd's default request limit is **1.5 MiB**, configurable and not a universal exact CR payload limit; metadata and surrounding storage requests consume space. Keep history and evidence external/bounded. |
| Diffs show the proposed governing-program change naturally; normal PR tooling supplies reviewer separation and approval invalidation when configured. | `kubectl get` is a queue, not a review or merge UI. `kubectl diff` exists, but there is no native PR discussion/approval/diff workflow; one must be integrated or built. |
| No native kubectl queue or cluster status; Python validation must run on resolution and before execution, and CI can reuse it. | Local structural policy is demonstrably enforced at admission; ordered-overlay validity, live digests, and semantic verification still need trusted code/policy. |
| Fits a v1 library that can run locally, against Docker, or over the existing KAOS harness HTTP contract. | Requires cluster installation, API/version lifecycle, RBAC/admission wiring, controller operation, and an external home for full run records. |

The 1.5 MiB figure is the documented default `--max-request-bytes`, not a measured maximum in this experiment. [etcd system limits](https://etcd.io/docs/v3.6/dev-guide/limit/).

**Hybrid:** keep git authoritative and project an immutable revision plus validated spec into a CR carrying status and external record references. Git PRs remain the only edit/approval path; the projection must reject direct spec mutation, expose the source revision/digest and projection lag, and avoid a reverse-sync writer. That buys kubectl visibility and admission while preserving review UX, at the cost of two stored representations and a projection lifecycle. It is a sensible later adapter, not a prerequisite for a library.

**Recommendation: git first for v1, keeping these schemas as an executable option rather than adopting them now.** The schema succeeded, so git is not forced by representational failure; it is the better fit for human-owned, diff-reviewed intent and script evolution. Revisit the hybrid when real users need cluster-wide queue/status discovery, multi-tenant admission, or existing Kubernetes automation consuming Intent events. Prefer a CR-authoritative design only if cluster identity/admission and a kubectl/API queue are primary requirements and the project funds the approval boundary and review UX. Revisit the schema bounds or add a digest-pinned `*From` reference only when actual intent sizes exceed the current limits. A Kargo-shaped graph becomes relevant only when promotion dependencies, rather than contextual overlays, become a requirement.

## Follow-ups

1. Make step execution order explicit in S0 and include it in the semantic digest; add an order-only-change regression case. K4 demonstrates the issue without changing the library.
2. Keep one resolver as the authority for post-overlay validation. If CR admission must reject every invalid resolved combination, cost and test a resolver-aware webhook or a validated resolved projection; do not claim that typed partial overlays already prove it.
3. Before any CR production implementation, settle approval identity ownership, parent/patch digest binding, invalidation, and compare-and-swap application. Test spoofed approvedBy, same-subject approval, stale parents, changed patches, and replay failures at the real gate.
4. Define the logical patch-to-artifact mapping and a check-weakening policy. Hunk shape/path separation is proven; semantic safety and filesystem application are not.
5. Keep execution and evidence stores outside the CRD spike. A later controller prototype must demonstrate restart recovery and duplicate-delivery handling, then update the estimate with measured code and test counts.
6. Re-run admission on the intended supported Kubernetes/controller-gen versions with a matching kubectl. Only v1.35 admission was exercised here; `/status` update semantics and history overflow remain future admission cases.

## Appendix and sources

- Types: [Intent](https://github.com/axsaucedo/intent-operator/blob/main/spikes/K4/types/intent_types.go), [IntentProposal](https://github.com/axsaucedo/intent-operator/blob/main/spikes/K4/types/intentproposal_types.go).
- Generated schemas: [Intent CRD](https://github.com/axsaucedo/intent-operator/blob/main/spikes/K4/crds/kaos.tools_intents.yaml), [IntentProposal CRD](https://github.com/axsaucedo/intent-operator/blob/main/spikes/K4/crds/kaos.tools_intentproposals.yaml).
- Reproduction: [admission runner](https://github.com/axsaucedo/intent-operator/blob/main/spikes/K4/validate.py), [schema/round-trip audit](https://github.com/axsaucedo/intent-operator/blob/main/spikes/K4/audit.py), [fixtures](https://github.com/axsaucedo/intent-operator/tree/main/spikes/K4/fixtures), [transcripts and measurements](https://github.com/axsaucedo/intent-operator/tree/main/spikes/K4/evidence), [Go overlay-round-trip program](https://github.com/axsaucedo/intent-operator/blob/main/spikes/K4/evidence/overlay-roundtrip.go.txt).
- Source format: [frozen intent format](https://github.com/axsaucedo/intent-operator/blob/main/spikes/K4/sources/docs/intent-format.md), [exemplar](https://github.com/axsaucedo/intent-operator/blob/main/spikes/K4/sources/examples/dev-toolchain/intent.yaml), [models](https://github.com/axsaucedo/intent-operator/blob/main/spikes/K4/sources/intentop/models.py), [resolver](https://github.com/axsaucedo/intent-operator/blob/main/spikes/K4/sources/intentop/resolve.py), [tick](https://github.com/axsaucedo/intent-operator/blob/main/spikes/K4/sources/intentop/tick.py), [digest](https://github.com/axsaucedo/intent-operator/blob/main/spikes/K4/sources/intentop/digest.py).
- Research basis: [009: KAOS substrate and K4 sketch](https://github.com/axsaucedo/kaos-telemetry-blogpost/blob/main/intent-operator/research/009-kaos-as-substrate-and-harness-prs.md), [012: natural-language fields and Kargo](https://github.com/axsaucedo/kaos-telemetry-blogpost/blob/main/intent-operator/research/012-open-question-followups.md), [004: proposal and approval constraints](https://github.com/axsaucedo/kaos-telemetry-blogpost/blob/main/intent-operator/research/004-self-improving-harnesses-and-approval-gates.md), [D3](https://github.com/axsaucedo/kaos-telemetry-blogpost/blob/main/intent-operator/research/proposed-research.md).
