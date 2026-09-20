# 009 - KAOS as substrate: the Agent CRD, the harness PRs #345/#346, and where an Intent reconciler would live

## Summary

- KAOS is a genuinely reusable substrate for exactly one half of the problem — **executing a tick** — and a weak substrate for the other half, **persisting and reconciling an intent**. The two PRs make the execution half nearly free; nothing in KAOS makes the reconciliation half cheaper than writing it.
- The load-bearing discovery in [#345](https://github.com/axsaucedo/kaos/pull/345) and [#346](https://github.com/axsaucedo/kaos/pull/346) is that **the operator never talks to the process inside an agent pod**: it resolves dependencies into env vars and talks HTTP to `:8000`. So "a coding agent with a git workspace and a real toolchain" is now a ~12-line `Agent` CR, and an intent reconciler can treat it as an executor over an HTTP contract it does not own.
- The `spec.harness` + `kaos-harness-runtimes` ConfigMap pattern is worth stealing wholesale: **a registry read live on every reconcile, so adding a capability is a data edit rather than a code release**, with an empty image meaning bring-your-own and a `Failed` phase carrying a human-readable message.
- Of the three integration shapes, the ranking by cost-to-first-signal is the reverse of the ranking by architectural ambition. Shape (c), importing `kaos_harness.harnesses` as a local library, is **~15 lines of glue and available today**. Shape (b), a separate reconciler calling a harness `Agent` over HTTP, is **~250 net-new lines**. Shape (a), `Intent`/`IntentProposal` CRDs inside the KAOS operator, is **~1,400-2,000 net-new hand-written Go lines**, by comparison with KAOS's own reconcilers and the spike's own AgentHarness estimate.
- KAOS's status conventions are thin and internally inconsistent, and an Intent must not inherit them uncritically: **three of the five CRDs have no `status.conditions` at all**, there is no `observedGeneration` on any status struct, `Phase` is a four-value enum about deployment health, and `Ready` means "ready replicas", never "intent satisfied".
- KAOS creates **no `batchv1.Job` anywhere** — no Job, no CronJob, no one-shot primitive. "Schedule a tick as a Job" is not reuse; it is new RBAC, a new watch, owner references and a completion-detection path. **And a new CRD gets no CLI and no UI for free** either: both already omit `MemoryStore` and `AccessGrant`, which is what KAOS's own extension story costing nothing past the API server looks like.
- Four known issues in the open PRs will bite a kind-based spike directly: the `pi` image is **written but never built**, **neither PR was ever applied to a cluster**, the `claude` runtime is unusable against a KAOS `ModelAPI` for wire-format reasons, and `make helm` is documented as unsafe in this repo.
- Wave 3's deferred "Go scheduling adapter over KAOS" should be narrowed. The valuable experiment is not "can a controller create a Job" — it is **whether an Intent's status can be honestly derived from a harness turn's output at all**, which is testable in shape (b) without writing a CRD.

## Findings

Read-only against `origin/main` at [`01cdd05`](https://github.com/axsaucedo/kaos/tree/01cdd052b3b4c8fde9cccd6d049b3cde03ece221), `origin/feat/harness-operator` at [`70a7809`](https://github.com/axsaucedo/kaos/tree/70a78092e2092a0ff8ace23f6a15a46a29dc3968) and `origin/feat/harness-runtime` at [`3ac5bed`](https://github.com/axsaucedo/kaos/tree/3ac5bed5b5a065a4aa25b128230e1e24934bb2c1).

### 1. The CRD set, and what is and is not reusable

Five kinds in `kaos.tools/v1alpha1`, all in [`operator/api/v1alpha1/`](https://github.com/axsaucedo/kaos/tree/01cdd052b3b4c8fde9cccd6d049b3cde03ece221/operator/api/v1alpha1) with reconcilers in `operator/controllers/` (not `internal/controller/`): `Agent`, `MCPServer`, `ModelAPI`, `MemoryStore`, `AccessGrant`. Four of the five are *deployment-shaped* — their reconcile resolves dependencies, constructs a `Deployment` plus `Service`, hashes the pod spec into an annotation to avoid churn, and reports readiness from ready replicas. `AccessGrant` is the odd one and the more interesting precedent: it owns **no workload at all**, it is projected into an authorization policy, and its only status is `Conditions`.

That matters because an `Intent` is `AccessGrant`-shaped, not `Agent`-shaped. It owns no Deployment; it is a declaration whose reconciliation is a judgement about the world. [`authz_projection_controller.go`](https://github.com/axsaucedo/kaos/blob/01cdd052b3b4c8fde9cccd6d049b3cde03ece221/operator/controllers/authz_projection_controller.go) is 284 lines including that projection, and its types file is 98 lines. That is the realistic floor for a new non-workload CRD in this codebase, before the tick executor.

The `ContainerOverride` type is shared by all four workload CRDs, which is why #345's three-field addition (`securityContext`, `workingDir`, `volumeMounts`) shows up in four CRD YAMLs. Worth noting as a caution: shared shorthand types make small additions cheap and blast-radius large.

### 2. Status and conditions conventions, and their gaps

[`AgentStatus`](https://github.com/axsaucedo/kaos/blob/01cdd052b3b4c8fde9cccd6d049b3cde03ece221/operator/api/v1alpha1/agent_types.go#L277) is `Phase` (enum `Pending;Ready;Failed;Waiting`), `Ready bool`, `Endpoint`, `LinkedResources`, `Message`, `Conditions []metav1.Condition` (`+listType=map`, `+listMapKey=type`), and an embedded `DeploymentStatus`. Three gaps an Intent API must close deliberately rather than inherit:

- **Conditions are the exception, not the rule.** `Agent` is the only workload CRD with a `status.conditions` field at all; `MCPServer`, `ModelAPI` and `MemoryStore` have `phase`/`ready`/`message`/`deployment` and **no conditions whatsoever**. `AccessGrant` is the mirror image — conditions only, no phase, no ready, no print columns. KAOS contains both halves of the convention and has never had to reconcile them.
- **No `observedGeneration` anywhere on a status struct.** Condition-level `ObservedGeneration` is set in exactly two places, [`authz_projection_controller.go:276`](https://github.com/axsaucedo/kaos/blob/01cdd052b3b4c8fde9cccd6d049b3cde03ece221/operator/controllers/authz_projection_controller.go#L276) and the AIB identity projector; the Agent controller's own setters omit it, and `util.CopyDeploymentStatus` explicitly drops it. Per constraint 3 an Intent needs a content digest rather than a generation counter, but it needs *something* and KAOS supplies no pattern. Nor is `Phase` a pattern worth copying: it is bespoke and set directly at four call sites, which constraint 2 names as the anti-pattern.
- **The condition vocabulary is four types and there is no shared helper.** `Ready` and `MemoryDegraded` on Agent, `Enforced` on AccessGrant, `IdentityIssuerDegraded` on the AIB projector, each set by an inline `meta.SetStatusCondition`. An intent reconciler gets no free vocabulary and should build a helper rather than copy the inline style into a dozen sites. One pattern is worth taking: the projection controller also emits a `corev1.EventTypeWarning` whenever the condition is not True, a cheap human-visible escalation channel.

And the decisive one: `Ready` means the Deployment has ready replicas. `Ready=true` on a harness `Agent` tells you a pod is serving `:8000` and nothing about whether any intent is satisfied. Any design reading Agent readiness as intent satisfaction is wrong at the first line.

### 3. The registry-ConfigMap pattern, which is the best thing here to steal

[`harness_runtime.go`](https://github.com/axsaucedo/kaos/blob/70a78092e2092a0ff8ace23f6a15a46a29dc3968/operator/controllers/harness_runtime.go) copies the `MCPServer` runtime-registry pattern exactly. A ConfigMap named `kaos-harness-runtimes` in the operator's system namespace holds a `runtimes.yaml` key; it is fetched and unmarshalled **on every reconcile** rather than cached, so "add a harness" is `kubectl edit configmap`, not an operator release. The schema is deliberately three fields:

```yaml
runtimes:
  pi:
    image: ghcr.io/axsaucedo/kaos-harness-pi:0.1.0
    driver: pi
    description: "pi coding harness (MIT)"
  claude:
    image: ""            # empty => bring your own via spec.container.image
    driver: claude
    description: "Claude Code (proprietary, bring your own image)"
```

Two design notes in the PR body belong in intent-operator's own conventions. First, **every field has a consumer**: the PR declines to copy the MCP registry's `requiredEnv` because nothing reads it, and the earlier spike deferred the registry entirely until a second harness justified it — the same discipline the synthesis's "don't build a plugin registry first" anti-pattern asks for, applied by the same author two weeks earlier. Second, unknown runtime and BYO-without-image both resolve to `Phase: Failed` with the reason in `status.message`, which is the escalate-don't-guess behaviour the 3GPP feasibility finding (003) argues for, in a form small enough to copy.

`SYSTEM_NAMESPACE` is plumbed from `.Release.Namespace` through [`operator-configmap.yaml`](https://github.com/axsaucedo/kaos/blob/01cdd052b3b4c8fde9cccd6d049b3cde03ece221/operator/chart/templates/operator-configmap.yaml#L13), defaulting to `kaos` in `main.go`. A spike applying CRDs by hand rather than via Helm must place the ConfigMap in the namespace the operator believes it is in, or every harness Agent goes `Failed`.

### 4. The envtest approach, and what it does and does not prove

[`suite_test.go`](https://github.com/axsaucedo/kaos/blob/70a78092e2092a0ff8ace23f6a15a46a29dc3968/operator/controllers/integration/suite_test.go) is a Ginkgo suite over `envtest` — a real API server and etcd, CRDs from `config/crd/bases`, controllers started against it, `Eventually(...)` polling on real objects, with the registry ConfigMaps bootstrapped in `BeforeSuite`. #345 adds five specs in [`agent_harness_test.go`](https://github.com/axsaucedo/kaos/blob/70a78092e2092a0ff8ace23f6a15a46a29dc3968/operator/controllers/integration/agent_harness_test.go) covering runtime resolution, image precedence, the `workspace-clone` initContainer with `--branch "dev"` and a `GIT_TOKEN` secret ref, the unknown-runtime `Failed` phase, and the BYO message; 56/56 pass.

The boundary is sharp and the PR is honest about it: envtest has **no kubelet**. These specs prove the correct `Deployment` object is constructed and the correct status written. They prove nothing about whether the pod starts, whether `git clone` succeeds, or whether the driver serves anything. For an intent reconciler this is the right split to copy — reconcile logic in envtest, execution semantics in a kind e2e — but it means a Wave 3 spike gets *zero* cluster evidence for free from these branches.

### 5. What #345 actually adds (the operator half)

Five things, 5,496 additions of which the overwhelming majority is regenerated CRD YAML: `ContainerOverride` gains `securityContext`, `workingDir`, `volumeMounts` (~12 lines of types, propagated into four CRDs); `spec.harness` → `HarnessConfig{ Runtime string, Workspace *WorkspaceConfig{repoURL, branch, credentialsSecretRef} }`, where `Runtime` is deliberately an unconstrained string matching `MCPServer.Spec.Runtime` because the registry is the source of truth; the `kaos-harness-runtimes` ConfigMap with its Helm template and `harnessRuntimes.custom` values hook; `resolveHarnessRuntime` called before deployment construction, with image precedence `spec.container.image` > registry and injection of `HARNESS_DRIVER` / `HARNESS_WORKSPACE` (`/workspace`) / `HARNESS_STATE_DIR` (`/state`); and `applyHarnessWorkspace`, which appends an `alpine/git:2.45.2` initContainer named `workspace-clone` plus `workspace` and `state` `emptyDir` volumes **to the base pod spec**, before the `spec.container` and `spec.podSpec` overlays, so a user override still wins. The clone is shallow and single-branch, rewriting `https://` to `https://x-access-token:$GIT_TOKEN@` when credentials are supplied.

`harness_runtime.go` is 166 lines and the controller delta is 46. That is the entire operator-side cost of turning KAOS into a coding-agent scheduler, and it is the strongest argument in these PRs that an intent reconciler should not start by writing a controller.

Note the two `emptyDir` volumes: **the workspace does not survive a pod restart.** For a loop whose premise is level-triggered re-observation that is arguably correct — re-clone, re-probe reality, exactly the S2 hypothesis — but the durable state of an intent cannot live in the workspace.

### 6. What #346 actually adds, and the agent HTTP contract

[`driver.py`](https://github.com/axsaucedo/kaos/blob/3ac5bed5b5a065a4aa25b128230e1e24934bb2c1/harness-runtimes/kaos_harness/driver.py) is a 373-line FastAPI app serving KAOS's existing Agent contract in front of a subprocess. The contract, which is the interface an intent reconciler would actually program against:

| Route | Purpose |
|---|---|
| `GET /health`, `GET /ready` | operator liveness/readiness probes; `/ready` also reports `harness` and `available` |
| `GET /.well-known/agent.json` | A2A card; `RemoteAgent` branches on `supportedProtocols` containing `jsonrpc` |
| `GET /tools` | tool listing (harness builtins, opaque to KAOS) |
| `GET /memory/events`, `GET /memory/sessions` | kaos-ui memory tab, 2s poll |
| `POST /v1/chat/completions` | kaos-cli and kaos-ui chat; SSE when `stream: true` |
| `POST /` | A2A JSON-RPC: `SendMessage`/`GetTask`/`ListTasks`/`CancelTask` plus `tasks/*` aliases |
| `GET /sessions` | driver extra — per-session workspace mapping, explicitly noted as having "no home on `AgentStatus`" |

Sessions key off the `X-Session-ID` header, falling back to a `session_id` body field then a fresh UUID, and each gets `$HARNESS_WORKSPACE/.sessions/<sanitised-id>`. One pod serves N sessions; the earlier spike measured four concurrent sessions with distinct workspaces in 1.1s. `replicas: 1` is a literal in the operator, but it costs isolation, not concurrency.

The SSE shape is what a reconciler must handle and what is most likely to break. Progress events ride **inside `delta.content` as a JSON string**, because that is how kaos-cli and kaos-ui already detect them — "content starts with `{` and parses". A client therefore cannot distinguish a progress event from assistant text beginning with a brace except by trying to parse it. That is a wire-format wart an intent reconciler inherits.

Progress and cost accounting are why `pi` is driven over `--mode rpc` rather than `-p`. In [`harnesses.py`](https://github.com/axsaucedo/kaos/blob/3ac5bed5b5a065a4aa25b128230e1e24934bb2c1/harness-runtimes/kaos_harness/harnesses.py), `PiHarness._read_events` translates NDJSON: `tool_execution_start` → a `tool_call` event with `toolName`; `message_end` on an assistant message → a `usage` event carrying pi's per-message token/cost block plus the text; `agent_settled` ends the turn. The driver maps `tool_call` to a progress event with `step`, `max_steps` (a display bound of 25, since "the harness owns its own loop"), `action` and `target`. This is the **first per-tool-call and per-turn cost surface in KAOS** — the PR notes the pydantic-ai server hardcodes usage to zeros — and for the budget model of constraint 8 it is the only existing source of two of those four numbers.

Three adapter facts with direct consequences. `pi` is configured by writing a custom provider into `$HOME/.pi/agent/models.json` with `HOME` pointed at the state dir and `api: "openai-completions"`; it runs with `--no-extensions --no-skills --no-context-files`, and `AGENT_INSTRUCTIONS` arrives via `--append-system-prompt` — **that flag is the intent injection point**. `claude` is driven with `claude -p`, which emits the final answer only, so a Claude-backed harness gives an intent reconciler **no progress and no cost**, just a string. And `--allowedTools` is a permission allowlist that does not remove tools from the wire; only `--disallowedTools` does, and the adapter comment calls conflating them "a silent failure".

The deliberately deferred CRDs are `AgentHarness` and `CodingSession`, prototyped and estimated at ~1,400-1,700 lines of net-new operator code, buying per-session isolation and a status object. The [spike results](../../kaos-code-harness/RESULTS.md) judge the status object — "what is my session doing and where is the PR" — the likelier trigger than isolation. An intent reconciler wants exactly that status object, which is the one real argument for shape (a).

### 7. The CLI and UI contract, and why a new CRD gets nothing from it

The [CLI](https://github.com/axsaucedo/kaos/tree/01cdd052b3b4c8fde9cccd6d049b3cde03ece221/kaos-cli)'s generic plumbing is `kaos_cli/utils/crud.py`, whose `ResourceType` is a `Literal["mcpserver","agent","modelapi"]` with hardcoded plural and label maps shelling out to `kubectl` — **`MemoryStore` and `AccessGrant` are already not in it**. There is no "apply a CR and watch its status" helper either: `utils/wait.py` waits on `kubectl wait deployment/... --for=condition=available`, retrying through NotFound to avoid racing the operator's first reconcile. That is a wait on the *Deployment*, not on CR status. The [UI](https://github.com/axsaucedo/kaos/tree/01cdd052b3b4c8fde9cccd6d049b3cde03ece221/kaos-ui) talks to the Kubernetes API directly with no backend, polling nine resource types on one 30s-default loop — omitting the same two CRDs — with per-kind routes, detail pages and list components over a thin shared shell.

The conclusion for shape (a) is blunt: **`kubectl get intents` is the only client surface a new CRD gets for free**, and the two CRDs that already live without CLI or UI support are the proof.

One genuine bug is worth recording, because a spike will hit it. The UI checks `parsed.type === "progress"` before dispatching a progress event. The CLI's [`agent/invoke.py`](https://github.com/axsaucedo/kaos/blob/01cdd052b3b4c8fde9cccd6d049b3cde03ece221/kaos-cli/kaos_cli/agent/invoke.py) does **not** — it checks only that the content starts with `{`, then indexes `step`, `max_steps`, `action` and `target` directly, so any other JSON-looking assistant content raises `KeyError` and kills the stream. If an intent tick's output is structured JSON, which the S1 design implies, `kaos agent invoke` is the wrong client to debug it with.

### 8. Three integration shapes, honestly costed

#### (a) `Intent` and `IntentProposal` CRDs inside the KAOS operator

**Exists already:** the CRD scaffolding, `make generate manifests`, the Helm `crds/` wiring, the envtest suite, the registry-ConfigMap pattern, finalizer handling, and — if the tick is a harness request — the whole of #345/#346.

**Net-new, hand-written Go:** types ~250-350 (Intent, IntentProposal, stage map, check refs, conditions vocabulary); an Intent reconciler ~600-900 by comparison with `mcpserver_controller.go` at 525 and `memorystore_controller.go` at 652; a Proposal reconciler ~250-400 by comparison with `authz_projection_controller.go` at 284; envtest specs ~300-400. Call it **1,400-2,000 net-new hand-written lines**, plus generated deepcopy and CRD YAML, which lands squarely on the spike's own AgentHarness estimate and is a suspiciously good check on it.

*Tick as a Job:* KAOS creates **no `batchv1.Job` anywhere**. Not reuse: new `batch` RBAC, an `Owns(&batchv1.Job{})` watch, completion and failure detection, TTL handling, and log retrieval for the run record. Add ~200-300 lines and a real class of new failure modes.

*Tick as a request to a harness Agent pod:* materially cheaper — POST to `http://agent-<name>.<ns>.svc:8000/v1/chat/completions` with `X-Session-ID: <intent-name>/<digest>` and read the SSE stream, ~150 Go lines including the progress parse. But it introduces **a blocking HTTP call inside a reconcile worker**, which 006 already warns against, and `HARNESS_TIMEOUT_SECONDS` defaults to 600 — longer than any reconcile should hold a worker. The honest version fires asynchronously, records a session id in status, and polls `/memory/events` or the A2A `GetTask` on requeue: another ~150 lines, and the beginning of reimplementing the task management `CodingSession` was meant to provide.

*Status mapping:* `status.conditions` carries `Feasible`, `ChecksPassed`, `Satisfied`, `ApprovalRequired`, `BudgetExhausted`, with a dedicated `status.observedIntentDigest`. The 28.312 enum goes in `status.intentStatus`, **not** in `Phase` — and `Phase` should be omitted entirely rather than copied from Agent.

*Approval:* an `IntentProposal` CR with `spec.patch` and `spec.parentIntentDigest`, approved by a human writing `spec.approval: {approvedBy, approvedDigest}`. The temptation is a validating webhook — but [`main.go:243`](https://github.com/axsaucedo/kaos/blob/01cdd052b3b4c8fde9cccd6d049b3cde03ece221/operator/main.go#L243) reads "Webhooks not implemented yet in this version / TODO", so the whole admission-policy path (004's spike A, deferred in Wave 3) is net-new infrastructure here, not a hook into something existing. RBAC on an approval subresource is the cheaper first cut; the honest one is a git PR against the intent file with the CR as a projected mirror, which is D3's hybrid.

**Tradeoff, stated plainly:** you get etcd, RBAC, `kubectl get intents`, a review queue, and owner references for free. You pay 1,400-2,000 lines, a webhook gap, a blocking-call problem, no CLI or UI (finding 7), and the coupling of intent-operator's release cadence to KAOS's. For a project whose first target (D1) is a laptop-shaped install environment, this is a tax paid before any hypothesis is tested.

#### (b) A separate intent-operator depending only on KAOS's harness `Agent` as executor

**Exists already:** everything in #345/#346, unchanged and unforked. The dependency is a stable-ish HTTP contract and a `kubectl apply` of an `Agent` CR, not a Go import.

**Net-new:** an HTTP client for the contract (POST with `X-Session-ID`, SSE reader, the `content starts with { and parses` progress detection, `usage` extraction) at ~80 lines of Python; the reconcile tick itself, which the synthesis already budgets at ~200 lines for S1; and a thin admission of the intent as a file or a CR. **~250-300 net-new lines** on top of S1, most of which S1 needs regardless.

*Status mapping:* identical vocabulary to (a), but persisted wherever the reconciler persists — a JSON journal keyed by digest (D5), or a CR if one is wanted later. Because the conditions are a data shape rather than a Go struct, the Kubernetes-shaped `Type`/`Status`/`Reason`/`Message`/`LastTransitionTime` convention costs nothing to adopt and buys a free migration path into (a).

*Approval:* a git PR, per constraint 4 and the marketplace precedent. Nothing in this shape pushes toward a CR field, which is the right default.

**Tradeoff:** this is the shape that actually tests the interesting hypothesis (does a real coding harness with a real toolchain converge on a real intent?) without paying for a CRD. Its weakness is that it needs a cluster and an image to run the harness at all — and per finding 9, neither exists yet. Which is what makes (c) the first stop, not (b).

#### (c) No Kubernetes: `kaos_harness` driver reused as a local process

**Exists already:** `harness-runtimes/` is a plain `uv` Python package with `pyproject.toml`, a `kaos-harness serve` CLI, and a test suite that runs green with **no real credential and no network** thanks to `tests/mock_modelapi.py` speaking all three wire formats. Two entry points are available:

```python
from kaos_harness.harnesses import HarnessConfig, get_harness
h = get_harness("pi", HarnessConfig(model_api_url=..., model_name=..., instructions=resolved_intent))
h.prepare()
async for ev in h.run(prompt, session_id, workspace):   # ev.kind in {tool_call, usage, text}
    ...
```

or `kaos-harness serve` locally and speak the same HTTP contract shape (b) will later speak against a cluster.

**Net-new:** the library route is **~15 lines of glue**; the serve route is the same ~80-line client as (b). Either way the `HarnessEvent` stream gives per-tool-call progress and per-turn usage directly, without SSE or the JSON-string-in-`delta.content` wart.

*Status mapping:* pure data. Conditions as a list of dicts in the run journal; the 28.312 status as a field.

*Approval:* git PR. Same as (b).

**Tradeoff:** no etcd, no RBAC, no review queue, and no claim of being an operator. But it is the only shape that can run today, on this laptop, against the fixture matrix, with the *real* harness rather than a stand-in — and it keeps the JSON run/result contract that 006 argues makes the Go adapter a transport change rather than a redesign. The one thing it loses relative to (b) is the workspace-clone initContainer, which is `git clone --depth 1` and trivially replaced.

### 9. Open-PR known issues that will bite a spike

From the PR bodies and the spike results, in order of how hard they bite:

1. **`harness-runtimes/pi/Dockerfile` was written but never built** — the Docker daemon was down. The base image, the global npm install of `@earendil-works/pi-coding-agent@0.84.2`, the venv layer and the UID-65532 ownership are by analogy to `pydantic-ai-server/Dockerfile` and "entirely unverified", and `values.yaml` points `defaultImages.harnessPi` at `ghcr.io/axsaucedo/kaos-harness-pi:0.1.0`, **an image that does not exist**. A kind spike's first hour goes on building it, and the node+python dual-runtime layer is the likeliest thing to fail.
2. **Neither PR was applied to a cluster.** No KIND run, no `Agent` CR end to end. envtest proves object construction only.
3. **Wire-format gaps.** KAOS's `ModelAPI` serves OpenAI chat completions only, so `pi` works and nothing else does. **Claude Code speaks Anthropic `/v1/messages` exclusively** — an OpenAI-shaped endpoint 404s and surfaces as "There's an issue with the selected model", a misleading error rather than a connection failure — and **Codex needs `/v1/responses`**, having removed chat completions entirely. The `claude` registry entry is therefore doubly unusable today: empty image *and* no `/v1/messages` ModelAPI. Using it needs a LiteLLM passthrough, which is a `ModelAPI` change.
4. **`_session_workspace` creates the directory but does not `git clone`** — the operator's initContainer owns that, so shape (c) and any test bypassing the initContainer gets an empty workspace unless it clones itself. Per-session clone cost is unmeasured.
5. **`kaos agent invoke` will crash on structured output**, per finding 7. Debug a harness stream with `curl` or the UI until that is fixed — a one-line change (`parsed.get("type") == "progress"`) worth contributing back.
6. **Build-hygiene traps, in decreasing order of surprise:** `make helm` clobbers hand-maintained `chart/templates/deployment.yaml`, `kaos-operator-rbac.yaml` and `values.yaml` (only `chart/crds/*` was taken from it in #345); `make test-unit` exits 1 even on untouched `origin/main` on the author's machine, a `-coverprofile` artifact that must not be read as a regression; controller-gen drift, generated with v0.20.0 against CI pins of v0.19.0 and v0.20.1, means regeneration picks up unrelated CRD churn; and `docs/operator/agent-crd.md` does not mention `spec.harness` at all.
7. **The A2A peer direction is untested** — the driver serves the A2A side but has never been called as a peer by a real pydantic-ai `DelegationToolset`. Any design where an intent reconciler is itself a KAOS agent delegating to a harness agent is on untested ground.

## Ideas to extract for intent-operator

1. **Registry-ConfigMap read live on every tick.** Copy `harness_runtime.go` as a pattern: a named registry, fetched and parsed per reconcile so edits apply without a release, three fields, every field with a consumer. In intent-operator this is the natural home for a **check-runner registry** and an **executor registry**, making "add a new check type" a data edit. Carry the two disciplines with it: refuse to add a field nothing reads, and defer the registry entirely until a second entry justifies it.
2. **Empty-value-means-BYO plus a `Failed` status with a human-readable reason.** `"harness runtime claude requires a user-supplied spec.container.image"` is the model for every infeasibility message an intent emits — escalate rather than guess, which is the 28.312 admission-control behaviour in four lines.
3. **`--append-system-prompt` is the intent injection point.** The resolved, stage-selected intent body goes there, not into the user turn, keeping it out of the conversation history the harness replays. That matches the `instructions` versus `systemPrompt` distinction already on `AgentConfig`: instructions are re-evaluated every run and not retained.
4. **`pi --mode rpc` as the budget and progress source.** `tool_execution_start` gives the per-tool-call stream a loop detector needs; `message_end.usage` gives the numbers a budget ceiling needs. Both are absent from `claude -p`. **Pick the executor by what it reports, not by what it can do** — the most actionable finding here for S3.
5. **Per-session workspace keyed by a header, not a pod**, at `$WORKSPACE/.sessions/<sanitised-id>`. For intent-operator, key on `<intent-name>/<intent-digest>` so a digest change gets a clean workspace automatically — and treat the `emptyDir`'s non-survival of restart as a feature, since it forces re-observation of reality rather than resumption of conversation, which is precisely S2's confirm criterion.
6. **The envtest/e2e split as a test doctrine, and `usage` as a record type.** Reconcile logic against a real API server with no kubelet; execution semantics against a real cluster. And note the driver *records* `usage` into the event stream rather than returning it — per-turn cost is a durable fact about the tick, not a return value.

## Anti-patterns / things to avoid

- **Reading `Agent.status.ready` as intent satisfaction.** It means ready replicas. A harness pod that is up and producing garbage is `Ready: true`.
- **Copying KAOS's `Phase` enum onto an Intent.** `Pending;Ready;Failed;Waiting` is deployment vocabulary set directly rather than derived, and the synthesis already names bespoke phase enums as an anti-pattern. Omit `Phase`; derive from conditions and keep the 28.312 status in its own field. Likewise do not inherit the missing `observedGeneration` — KAOS gets away with it because its reconciles are cheap and idempotent, and an intent tick is neither.
- **Blocking a reconcile worker on a harness turn.** `HARNESS_TIMEOUT_SECONDS` defaults to 600. Any shape-(a) design must make the tick asynchronous, which reintroduces the task-management surface `CodingSession` was deferred to avoid.
- **Assuming "schedule a Job" reuses KAOS machinery.** There is no Job anywhere in the operator. It is net-new RBAC, watch, ownership and completion detection.
- **Building `Intent` + `IntentProposal` CRDs before one tick converges.** The same author's own spike deferred `AgentHarness`/`CodingSession` on exactly this reasoning, and was right to.
- **Detecting progress events by "content starts with `{`".** Consume it when reading KAOS's stream; never adopt it in intent-operator's own record format. Use a typed event field.
- **Choosing Claude Code as the spike executor.** BYO image, no `/v1/messages` ModelAPI, no per-tool-call progress, no cost — every one a blocker for what S1 and S3 measure. `pi` is the spike executor; Claude Code is a later portability test.
- **Trusting `--allowedTools` to restrict the action space.** It governs auto-approval, not availability: with `--allowedTools Read`, all 22 tools were still advertised. Only `--disallowedTools` narrows the action surface constraint 1 asks for.
- **Treating "the harness owns its own loop" as compatible with an external budget.** `MAX_STEPS = 25` is a display bound; the harness's internal iterations are invisible and uncapped from outside. An external iteration cap counts *ticks*, not steps, and those are different units.

## Open questions

1. **Can an Intent's status be honestly derived from a harness turn at all?** Does the tick run the checks *outside* the harness (reconciler runs them, harness never sees them, the S1 design) or *inside* (harness runs them as bash and we trust its report, which is what a coding harness naturally does)? Outside is safer — but if the answer is outside, the harness's toolchain is largely wasted and a plain LLM call may suffice, which materially shrinks the case for KAOS as substrate.
2. **Does the workspace belong to the intent or to the tick?** `emptyDir` plus a per-session directory says tick. A repository-shaped intent (D1's second target) wants a persistent clone with a branch per proposal. These pull in opposite directions.
3. **Where does the intent text live when the executor is a harness pod?** `AGENT_INSTRUCTIONS` is an env var on the Deployment, so changing the intent restarts the pod, conflating intent revision with executor lifecycle. Passing it in the request body avoids that but hides the digest from the CR.
4. **Is `X-Session-ID` durable enough to be the tick identity?** Sessions are in-process dicts in `DriverState`; a pod restart loses `events`, `tasks` and `workspaces` entirely. Anything needed after a restart must be persisted by the reconciler.
5. **Does `pi`'s usage block carry cost, or only tokens?** The adapter forwards `message.usage` opaquely; the PR claims "token usage and cost" but the field names were not inspected. S3's budget model depends on which.
6. **Does the operator need to know about intents at all, or only about executors?** Shape (b) implies KAOS stays a scheduler of executors and never learns the word "intent" — a cleaner boundary than (a), and one that should be falsified deliberately rather than assumed. The related question is whether an Intent status is just `CodingSession` under another name.

## Candidate spikes

**K1. The harness as a local intent executor, no Kubernetes (shape c).** *Hypothesis:* `kaos_harness` can be driven as a library against the S0 resolved intent and the fixture matrix, with per-tool-call progress and per-turn usage available, in under a day and with no cluster. *Build:* a ~15-line adapter wrapping `get_harness("pi", HarnessConfig(instructions=resolved_intent))` behind the S1 tick's executor interface; run three fixtures (missing node, wrong python, already correct) and record `tool_call` counts, `usage` blocks and final text into the S1 run record. *Confirms:* progress and usage populate the budget model and `pi` converges on at least the trivial fixture. *Refutes:* `pi` cannot be driven locally, or `usage` is tokens-only — in which case the budget ceiling is token-based and cost attribution waits for a ModelAPI-side measurement. **Run this before any Kubernetes spike, and probably before S3.**

**K2. Build the `pi` image and get one harness `Agent` running on kind.** *Hypothesis:* `pi/Dockerfile` builds and a harness `Agent` with a `workspace` reaches `Ready` on kind, serving the contract. *Build:* `docker build -f pi/Dockerfile`, load into kind, `helm install` the operator from `feat/harness-operator` with `defaultImages.harnessPi` overridden to the local tag, apply a `ModelAPI` plus the Agent CR sketched below, then port-forward and hit `/ready`, `/tools` and one streaming `/v1/chat/completions`. *Confirms:* the node+python layer is sound, the initContainer clones, the SSE stream parses. *Refutes:* any of the first four issues in finding 9 bites — which is itself the result, and belongs back on the PRs as a review finding rather than being worked around. Budget half a day and **fail fast**: if the image does not build in 90 minutes, stop and fall back to K1.

**K3. Intent status derived from a harness turn, over the HTTP contract (shape b, no CRD).** *Hypothesis:* a Python reconciler can drive a harness `Agent` over `POST /v1/chat/completions` with `X-Session-ID`, run the `achieves`/`preserves` checks *itself* outside the harness, and emit Kubernetes-shaped conditions plus a 28.312 status that agree with check-derived truth. *Build:* the ~80-line SSE client, wired as an alternative executor behind K1's interface, run against the same fixtures on K2's cluster. *Confirms:* the same run record comes out of the local and the cluster executor, proving the executor interface is a transport seam. *Refutes:* the harness's own report diverges from check-derived truth — the S1 over-reporting refutation arriving early, which forces status to be computed from checks with the harness restricted to narrative. **Depends on K2; skip if K2 fails.**

**K4. Cost the CRD honestly before writing it (shape a, paper spike).** *Hypothesis:* `Intent` + `IntentProposal` inside the KAOS operator costs 1,400-2,000 net-new hand-written Go lines and buys nothing K3 lacks except `kubectl get intents` and RBAC on approval. *Build:* write only `intent_types.go` and `intentproposal_types.go` in a scratch worktree, run `make generate manifests` (types only, no controller), count the generated CRD YAML and extrapolate the controller from `mcpserver_controller.go` (525) and `authz_projection_controller.go` (284); then validate the Intent CR sketched below against the generated schema. *Confirms:* the estimate, and that the intent vocabulary is expressible as a CRD at all — the genuinely useful output, since an OpenAPI schema that cannot express RELAX markers or a stages map would be a real finding. *Refutes:* the types need `x-kubernetes-preserve-unknown-fields` everywhere, meaning etcd stores opaque blobs and buys nothing over a git file, settling D3 in favour of git. **This replaces the deferred "Go scheduling adapter over KAOS" in Wave 3**, which tests the least interesting question at the highest cost.

### Intent CR sketch — referencing a KAOS harness `Agent` as executor

```yaml
apiVersion: intent.tools/v1alpha1
kind: Intent
metadata:
  name: marketplace-install
spec:
  stage: dev                        # selects the deltas below; see constraint 7
  executorRef:                      # a KAOS Agent deployed with spec.harness
    kind: Agent
    name: install-harness
    sessionKey: "{{ .name }}/{{ .status.observedIntentDigest }}"
  body: |
    The marketplace SHALL be installed and authenticated.
    Node >= 20 SHALL be present. [RELAX: any 20.x patch]
  checks:
    achieves: [scripts/check-installed.sh, scripts/check-auth.sh]
    preserves: [scripts/check-no-global-pollution.sh]
  stages:
    dev:  { approvalClass: auto-report, budget: { ticks: 10, tokens: 200000 } }
    prod: { approvalClass: human,       budget: { ticks: 3,  tokens: 50000  } }
status:
  observedIntentDigest: sha256:9f2c...
  intentStatus: DEGRADED            # 28.312 enum, not a bespoke Phase
  conditions:
  - { type: Feasible,  status: "True",    reason: PreflightPassed }
  - { type: ChecksPassed, status: "False", reason: AuthExpired }
  - { type: Satisfied, status: "False",   reason: ChecksFailing }
  - { type: ApprovalRequired, status: "True", reason: ProposalOpen }
```

### The KAOS `Agent` it points at, as #345 makes it expressible

```yaml
apiVersion: kaos.tools/v1alpha1
kind: Agent
metadata:
  name: install-harness
spec:
  modelAPI: zllm-proxy
  model: qwen3
  harness:
    runtime: pi                     # keys into the kaos-harness-runtimes ConfigMap
    workspace:
      repoURL: https://github.com/zalando-slt/slt-agentic-marketplace
      branch: main
      credentialsSecretRef: { name: git-creds, key: token }
  config:
    instructions: |                 # arrives as pi --append-system-prompt
      You reconcile an intent. Report what you observed and what you changed.
      Never edit files under checks/.
  container:
    workingDir: /workspace          # one of #345's three new ContainerOverride fields
```
