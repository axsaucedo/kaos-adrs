# 108 - Spike K2: a reconcile tick through a KAOS harness pod on kind

Index: [Verdict](#verdict) · [Measurements](#measurements) · [What ran](#what-ran) · [Reproduction](#reproduction) · [Patches and issues](#patches-and-issues) · [Design learnings](#design-learnings) · [Follow-ups](#follow-ups) · [Evidence and review](#evidence-and-review)

## Verdict

**Partially confirmed.** A real pi harness deployed as a KAOS `Agent` ran an end-to-end reconcile tick through a `ModelAPI`, emitted per-tool progress, reported token usage, and returned a 28.312 `FULFILLED` status with conditions. Tick 2 used the same session ID and was independently verified as a no-op. No new CRD or HTTP driver change was needed. However, the supplied image needed two fixes, the deployment target and streaming CLI needed patches, and **every reported cost was zero because the custom provider has no pricing table**. The execution/progress/idempotence portion is confirmed; useful per-turn cost attribution is not. Zero here is not evidence of free inference.

The optional default-deny variant also ran successfully. An executable wrapper selected through the existing `HARNESS_BIN` variable passed `--no-builtin-tools --extension /opt/k2/actions.ts`, exposing exactly `run_check` and `run_step` without changing the driver.

Run date: 2026-09-20. KAOS worktree: `/Users/asaucedo/Programming/agentic/kaos/.github/worktrees/intent-k2`, branch `intent-k2`, revision [`bc9eaeabb6e63ce5ced88891d36b1ca005655ceb`](https://github.com/axsaucedo/kaos/tree/bc9eaeabb6e63ce5ced88891d36b1ca005655ceb). The main KAOS checkout was not touched; the KAOS branch was neither committed nor pushed. Changes remain reviewable in that worktree and as the patches below.

## Measurements

Timing evidence comes from Docker image creation timestamps, Kubernetes pod conditions, captured HTTP timings, and session timestamps. See [metrics](https://github.com/axsaucedo/intent-operator/blob/main/spikes/K2/evidence/metrics.json), [images](https://github.com/axsaucedo/intent-operator/blob/main/spikes/K2/evidence/images.json), and [Ready resources](https://github.com/axsaucedo/intent-operator/blob/main/spikes/K2/evidence/ready-resources.json). This is one functional spike on a laptop with warm caches, not a performance benchmark.

| Milestone | Measured time |
| --- | --- |
| Session start | 10:40:38 UTC |
| First build/cluster commands | 10:41:51 UTC |
| Python-compatible pi image built | 10:45:29 UTC; 3m38s after first attempt |
| Operator image built from this worktree | 10:46:44 UTC |
| Configured source operator pod Ready | 10:48:28 UTC; within 6m37s of starting |
| pi image with working entrypoint built | 10:49:56 UTC; within 8m05s of starting |
| Harness pod Ready | 10:50:34 UTC; 9m56s from session start, 8m43s from first build |
| Final harness pod creation → Ready | 9s; clone init completed within 2s |
| Default-deny experiment | About 2m35s including recovery from shared-checkout interference; well below 20 minutes |

Both 30-minute fail-fast limits were met. The 90-minute overall ceiling was not approached.

| Turn | Wall time | Tool progress events | Assistant messages with usage | Uncached input | Cached input | Output | Total tokens | Reported cost | Status / changed |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| Tick 1 | 5.048s | 5 bash | 6 | 3,347 | 7,808 | 238 | 11,393 | 0 | FULFILLED / true |
| Tick 2, same session | 2.767s | 1 bash | 2 | 1,613 | 3,840 | 108 | 5,561 | 0 | FULFILLED / false |
| Restricted tick | 3.708s | 2 run_check + 2 run_step | 4 | 2,440 | 2,304 | 174 | 4,918 | 0 | FULFILLED / true |

The primary repeated experiment uses `X-Session-ID: k2-recovered-ticks`. Usage is summed over only that request's new `/memory/events` records, rather than accidentally charging tick 2 for tick 1. Pi reports `input` separately from `cacheRead`; total tokens include both. Cache writes and reported reasoning tokens were zero. No estimated dollar cost or provider billing claim has been added.

The initial run, before a concurrent checkout update removed untracked files, measured 7.977s for tick 1 and approximately 3.3s for tick 2. Its session memory was recovered, but its raw SSE and filesystem snapshots were not. The table above uses the complete, repeated experiment; see [recovery provenance](https://github.com/axsaucedo/intent-operator/blob/main/spikes/K2/evidence/evidence-recovery.md).

**Tick 2 no-op evidence:** both independent check runs returned `ok: true`; all **55 target snapshot entries were identical**, including file hashes, permissions, ownership, and mtimes. The step audit contains exactly one `configure` and one `persist-path`, both from tick 1. [Comparison](https://github.com/axsaucedo/intent-operator/blob/main/spikes/K2/evidence/noop-verification.json), [tick 1 snapshot](https://github.com/axsaucedo/intent-operator/blob/main/spikes/K2/evidence/tick1-snapshot.json), [tick 2 snapshot](https://github.com/axsaucedo/intent-operator/blob/main/spikes/K2/evidence/tick2-snapshot.json), [step audit](https://github.com/axsaucedo/intent-operator/blob/main/spikes/K2/evidence/step-audit.jsonl).

This is a target-state no-op, not a claim that the whole pod made no writes. Session transcripts and driver operational state continue to change. Snapshots cover `/state/.config`, `/state/.local`, `/state/.bashrc`, `/state/keep.txt`, and `/workspace`, excluding the driver's `.sessions` directories and their parent-directory mtime effect. The saved transcript shows the model used only the named check/step commands.

| Component | Resource measurement |
| --- | --- |
| pi image, final | 581,510,438 bytes, about 554.6 MiB uncompressed Docker image size |
| Operator image | 51,713,161 bytes, about 49.3 MiB |
| Cached LiteLLM image | 538,437,425 bytes, about 513.5 MiB |
| Harness pod, post-turn sample | 107.4 MiB working set; 5.70m CPU |
| Restricted harness, post-turn sample | 44.6 MiB working set; 2.49m CPU |
| Operator, post-turn sample | 63.3 MiB working set; 1.97m CPU |
| ModelAPI proxy, post-turn sample | 291.6 MiB working set; 2.83m CPU |
| Harness cgroup lifetime memory peak | 328.9 MiB, including several smoke requests |
| Restricted harness cgroup lifetime peak | 167.3 MiB |
| Harness request / limit | 100m CPU and 128Mi requested; 1 CPU and 512Mi limited |
| Whole kind node, one Docker sample | 1.346 GiB; includes Kubernetes and both harness pods |

These are distinct measurements: kubelet working set, cgroup peak, and Docker image size are not interchangeable. CPU is an instantaneous post-turn sample, not active-turn demand. [Kubelet statistics](https://github.com/axsaucedo/intent-operator/blob/main/spikes/K2/evidence/resource-stats.json), [harness cgroup](https://github.com/axsaucedo/intent-operator/blob/main/spikes/K2/evidence/harness-cgroup.json), [restricted cgroup](https://github.com/axsaucedo/intent-operator/blob/main/spikes/K2/evidence/restricted-cgroup.json), [node sample](https://github.com/axsaucedo/intent-operator/blob/main/spikes/K2/evidence/kind-node-stats.json).

## What ran

1. Created `intent-k2` using `make -C operator kind-create`, a private kubeconfig in the KAOS worktree's `tmp/`, registry `intent-k2-registry`, and port 5003. The existing `kaos-e2e` and `kaos-te-eval` clusters were left alone. This target creates kind plus a registry; despite the Makefile help wording, it does not install Gateway API or MetalLB. Neither was needed for direct Service port-forwarding.
2. Used `make -C operator docker-build`, loaded the resulting image into this cluster, and used the patched `make deploy`. Supplied the omitted operator configuration and harness registry ConfigMaps. The configured source operator became Ready.
3. Built pi 0.84.2 using `make -C harness-runtimes docker-build`. Changed Bookworm to Trixie to satisfy Python >=3.12, then fixed Typer command dispatch. The final image runs Python 3.13.5 and Node 22.23.2 as UID 65532.
4. Declared a `ModelAPI` pointing to `http://host.docker.internal:4000/v1`, with a dummy non-empty API key and advertised model `openai/gpt-5.4-mini`. `proxyConfig.provider: openai` makes LiteLLM route through `openai/openai/gpt-5.4-mini`, retaining the host endpoint's required `openai/` model prefix after its provider prefix is stripped. No credentials were cloned or copied.
5. Declared Agent `tick` with `spec.harness.runtime: pi`, image override, CPU/memory limits, read-only ConfigMap scripts, `fsGroup: 65532`, and `HARNESS_TIMEOUT_SECONDS=120`. The operator init container shallow-cloned public `https://github.com/octocat/Hello-World.git`, branch `master`, at `7fd1a60b01f91b314f59955a4e4d4e80d8edf11d`. Cloning needed no credentials.
6. Adapted the dev-toolchain intent to `/workspace` and `/state` (the driver's harness HOME). Dropped Python/Node installation requirements because the image already supplies them. Kept git, settings, sample-repo presence, persisted bash PATH, sentinel preservation, and unprivileged execution. The operator supplies the sample rather than an in-tick clone step. Zsh is not installed. Seeded an unrelated settings key and shell comment to verify preservation.
7. Sent two streaming chat completions through the port-forwarded Service, with identical session IDs. Tick 1 ran check → configure → check → persist-path → check. Tick 2 ran only check. Both returned JSON status and conditions. Independent host-driven `kubectl exec` checks and filesystem snapshots agreed with the model.
8. Tried `kaos agent invoke --stream`: the original handler printed `Error: 'step'` on ordinary status JSON. The patched handler printed the JSON successfully. Raw streaming and non-streaming HTTP worked; non-streaming `usage` is nevertheless hardcoded to zero even for a real model call.
9. Deployed a second reviewable Agent, `tick-restricted`, for the default-deny variant. Its recorded active tools were exactly `run_check` and `run_step`. It ran check → two steps → check and independently passed the final checks. It batched the two mutations without the prompted intermediate check: the extension limits tool names and step arguments, but this version does not enforce preservation-check ordering.

The transcript resides under one session file for the repeated pair, while the driver's process working directory is `/workspace/.sessions/k2-recovered-ticks`. That directory is not itself the cloned repository. The intent deliberately addresses `/workspace` explicitly. [Sessions](https://github.com/axsaucedo/intent-operator/blob/main/spikes/K2/evidence/sessions.json), [session files](https://github.com/axsaucedo/intent-operator/blob/main/spikes/K2/evidence/session-files.txt), [transcript](https://github.com/axsaucedo/intent-operator/blob/main/spikes/K2/evidence/ticks-transcript.jsonl).

## Reproduction

The complete known-good sequence is [scripts/reproduce.sh](https://github.com/axsaucedo/intent-operator/blob/main/spikes/K2/scripts/reproduce.sh). It uses the repository targets, applies the three saved patches, supplies only spike manifests, and refuses to reuse or delete an existing `intent-k2` cluster. Run it from a clean dedicated KAOS worktree at the revision above. The already-running review cluster need not be recreated.

```bash
export KAOS=/Users/asaucedo/Programming/agentic/kaos/.github/worktrees/intent-k2
export K2=/Users/asaucedo/Programming/agentic/intent-operator/spikes/K2
bash "$K2/scripts/reproduce.sh"
```

The script redirects Go and Buildx writable caches to `$KAOS/tmp/`. The initial sandbox failures were writes to `~/.docker/buildx/activity`, `~/Library/Caches/go-build`, and the Go checksum database under `~/go/pkg/sumdb`. Setting only `GOCACHE` and `GOMODCACHE` was insufficient; `GOPATH` also had to move. These are session-environment adaptations, not KAOS source fixes.

The measured run reused the cached LiteLLM image identified in [images.json](https://github.com/axsaucedo/intent-operator/blob/main/spikes/K2/evidence/images.json). The reproduction script uses `operator/hack/Dockerfile.litellm` if it is absent. A newly built image can resolve different transitive dependencies, so its footprint is not claimed to match the cached image. `make kind-load-images` was inspected but not run: it builds unrelated agent, MCP, and memory images and pulls Ollama. The spike instead ran the underlying `kind load docker-image ... --name intent-k2` for the three needed images. `e2e-test` was inspected; the broad suite was not run. The saved live ticks are this spike's focused end-to-end test.

For the optional variant, after the first script completes:

```bash
export KUBECONFIG="$KAOS/tmp/kubeconfig"
kubectl apply -f "$K2/manifests/agent-restricted.json"
kubectl -n intent-k2 wait agent/tick-restricted --for=jsonpath='{.status.phase}'=Ready --timeout=180s
kubectl -n intent-k2 exec -i deployment/agent-tick-restricted -- python3 - < "$K2/scripts/seed.py"
kubectl -n intent-k2 port-forward svc/agent-tick-restricted 18082:8000
# In another terminal with K2 exported:
K2_URL=http://127.0.0.1:18082 python3 "$K2/scripts/tick.py" restricted
kubectl -n intent-k2 exec deployment/agent-tick-restricted -- cat /state/k2-active-tools.json
kubectl -n intent-k2 exec deployment/agent-tick-restricted -- python3 /opt/k2/actions.py check
```

The extension and wrapper are mounted read-only with executable mode 0555. `--no-extensions` disables automatic extension discovery; the explicit `--extension` still loaded in pi 0.84.2. This was tested, not assumed. Its `/tools` endpoint still returns the adapter's static builtin list, whereas the extension records the actual active set.

To inspect the existing baseline pod or invoke the patched CLI:

```bash
export KUBECONFIG="$KAOS/tmp/kubeconfig"
kubectl -n intent-k2 get agents,pods
kubectl -n intent-k2 port-forward svc/agent-tick 18080:8000
# In another terminal:
curl -fsS http://127.0.0.1:18080/ready
curl -fsS 'http://127.0.0.1:18080/memory/events?session_id=k2-recovered-ticks&limit=1000'
PYTHONPATH="$KAOS/kaos-cli" kaos agent invoke tick -n intent-k2 --port 18081 --stream \
  --session k2-review -m 'Do not use tools. Return bare JSON {"status":"FULFILLED"}.'
```

The CLI measurement used a local `.kaos-config.yaml` with `gateway.through_gateway: false` to avoid inheriting the user's gateway configuration. Raw requests, including full intent text, are [tick1.json](https://github.com/axsaucedo/intent-operator/blob/main/spikes/K2/tick1.json), [tick2.json](https://github.com/axsaucedo/intent-operator/blob/main/spikes/K2/tick2.json), and [restricted.json](https://github.com/axsaucedo/intent-operator/blob/main/spikes/K2/restricted.json). [actions.py](https://github.com/axsaucedo/intent-operator/blob/main/spikes/K2/scripts/actions.py) owns all checks and the two named mutations; [seed.py](https://github.com/axsaucedo/intent-operator/blob/main/spikes/K2/scripts/seed.py) initializes only the spike-owned fixture files.

## Patches and issues

All patches are against the KAOS worktree revision above. They are saved and tested; no KAOS commit or push was made.

| Patch / PR | Change | Verification |
| --- | --- | --- |
| [345-deploy-target.patch](https://github.com/axsaucedo/intent-operator/blob/main/spikes/K2/patches/345-deploy-target.patch), #345 | Create namespace before RBAC; use server-side CRD apply; honor `IMG` using a local Deployment image transform before applying it. | Patched `make deploy IMG=axsauze/kaos-operator:intent-k2` succeeded on the live cluster. |
| [346-image-and-entrypoint.patch](https://github.com/axsaucedo/intent-operator/blob/main/spikes/K2/patches/346-image-and-entrypoint.patch), #346 | Node 22 Trixie supplies compatible Python; a Typer callback preserves `kaos-harness serve`; add command-dispatch regression test and concise build/accounting notes. | Image built and served real traffic; 24 harness tests passed with real pi against the mock ModelAPI; Black and ty passed. |
| [346-cli-json-progress.patch](https://github.com/axsaucedo/intent-operator/blob/main/spikes/K2/patches/346-cli-json-progress.patch), integration companion for #346 | Treat only typed progress objects as progress; preserve status JSON and partial brace-leading text. | Original failure reproduced; patched live invocation passed; 5 invoke tests and Black passed. |

Patch reverse-apply checks, `git diff --check`, and reproduction shell syntax checks passed. The final Makefile application and test outputs are in [deploy-fixed.log](https://github.com/axsaucedo/intent-operator/blob/main/spikes/K2/evidence/deploy-fixed.log), [harness-tests-and-lint.log](https://github.com/axsaucedo/intent-operator/blob/main/spikes/K2/evidence/harness-tests-and-lint.log), [cli-tests.log](https://github.com/axsaucedo/intent-operator/blob/main/spikes/K2/evidence/cli-tests.log), and [cli-lint.log](https://github.com/axsaucedo/intent-operator/blob/main/spikes/K2/evidence/cli-lint.log). No Go source or CRD type changes were required, so Go unit tests were not rerun. The original 23 driver tests had passed despite the unusable image entrypoint; the added 24th test covers that missing layer.

The following expands the open-PR concerns from research 009, including its grouped build-hygiene issues:

| Concern | K2 result / fix |
| --- | --- |
| Unbuilt pi image / unpublished default tag | Hit: Python 3.11.2 rejected by `requires-python >=3.12`; then `serve` rejected by Typer. Both patched. Used local image tags and a registry override rather than the unpublished default. |
| Neither PR exercised on a cluster | Closed for this slice: source operator, public clone, Ready pod, real host model, HTTP ticks, progress, and independent no-op evidence. |
| Other harness wire formats | Not exercised; selected pi and OpenAI completions. This spike makes no new claim about Claude or Codex compatibility. |
| Session directory is not the cloned workspace | Hit: process cwd is an empty `.sessions/<id>` directory. Used absolute `/workspace`; no per-session clone or ownership isolation is supplied. |
| CLI treats JSON as progress | Hit and patched. Original catches the `KeyError` and prints `Error: 'step'`; do not rely on its exit code to detect that failure. |
| `make helm` clobber risk / known `make test-unit` coverage artifact | Avoided `make helm`; used existing generated CRDs. Did not run Go tests because no Go source changed. Neither issue was retested or represented as fixed. |
| controller-gen version drift | Used installed v0.20.0. Regeneration produced no additional tracked CRD changes in this worktree; broader CI version consistency remains open. |
| Agent documentation omits `spec.harness` | Confirmed while reading it. Spike manifests provide a working example; comprehensive Agent documentation remains a PR follow-up. |
| Full A2A peer delegation not tested | Still open: no real pydantic-ai `DelegationToolset` was used. HTTP chat success does not prove peer delegation. |

Additional issues found during the live run:

- Client-side `kubectl apply` exceeds the 262,144-byte annotation limit on Agent, MCPServer, and ModelAPI CRDs. [Reproduced errors](https://github.com/axsaucedo/intent-operator/blob/main/spikes/K2/evidence/client-apply-failure-reproduced.log); compressed original reproduction output is retained alongside the excerpt.
- `make deploy` omitted `kaos-operator-config` and the harness registry, initially used a hardcoded `latest` image, and applied RBAC before namespace creation. The first unpatched run briefly launched the old image; the Agent then lost fields unknown to that binary and had to be reapplied after the source image was Ready. The fixed image transform prevents that startup mismatch; [supplemental manifests](https://github.com/axsaucedo/intent-operator/blob/main/spikes/K2/manifests/operator-config.json) supply the omitted configuration.
- Even a harness Agent with an explicit image requires `DEFAULT_AGENT_IMAGE` to be set because validation occurs before harness image selection. Supplied it in the ConfigMap; the controller validation order remains a follow-up.
- `spec.podSpec` requires `containers` in the generated schema. Added `containers: [{name: agent}]` as a merge anchor. `imagePullPolicy` is not a shorthand `spec.container` field; removed that attempted field before applying, relying on the controller's `IfNotPresent` default.
- Mounted `emptyDir` paths require a writable group for the non-root image, so the Agent specifies `fsGroup: 65532`. The clone init container still runs as root: `/workspace/README` was UID 0, GID 65532, mode 0644, and **not writable** by the harness. Plain `git status` returned exit 128, “dubious ownership”. The fixed check uses a per-command `safe.directory=/workspace` override for read-only observation; that is not a repair for repository editing. [Permission evidence](https://github.com/axsaucedo/intent-operator/blob/main/spikes/K2/evidence/workspace-permissions.json). Run the clone init container as the harness UID/GID and retain a writable volume group in a follow-up.
- Costs are present only as unpriced zero estimates; SSE carries no usage block. Real token accounting lives in `/memory/events`; non-streaming completion usage is all zeros. [Non-streaming response](https://github.com/axsaucedo/intent-operator/blob/main/spikes/K2/evidence/nonstream-response.json).
- `/tools` reports builtins even when the actual active set is only the two extension tools. [Actual set](https://github.com/axsaucedo/intent-operator/blob/main/spikes/K2/evidence/restricted-active-tools.json), [route response](https://github.com/axsaucedo/intent-operator/blob/main/spikes/K2/evidence/restricted-tools-route.json).
- The operator Dockerfile hardcodes `GOARCH=amd64` while Docker labels this local image `arm64`. It ran on this Docker Desktop host, but the build should use the target architecture explicitly before claiming native portability.

## Design learnings

Kubernetes gives the tick an API-addressable executor, dependency resolution through `ModelAPI`, an operator-created Deployment/Service, readiness and liveness probes, a clone init phase, CPU/memory requests and limits, a read-only check mount, and cluster-visible rollout/event evidence. Those are useful capabilities beyond the Python Docker target's explicit container lifecycle. They do not give the intent a reconciler, durable run journal, approval state, truthful status, or a per-tick Kubernetes object. This spike added no new CRD and still had to own all of those semantics outside KAOS.

The acquisition cost was roughly ten minutes to Ready, two runtime fixes, deployment plumbing, a ~555 MiB dual-runtime image, a ~514 MiB cached model proxy, and a Kubernetes node around 1.35 GiB in this sample. Once Ready, request latency was seconds. Per-tool progress is usable, but currently identifies only the tool name; arguments and results needed the pi transcript. Each tick also pays for the harness prompt and transcript: tick 2 consumed 5,561 reported tokens to verify a no-op. This is not a controlled token-cost comparison with the Python executor.

The boundary to preserve is **executor versus truth**. Model JSON agreed with independent checks here, but `Agent.status.ready` still means deployment readiness, and the model's status is not authoritative. Keep intent digest, artifact digest, observation evidence, condition transition times, and status derivation in intent-operator. The model's conditions in this spike intentionally are not a complete persisted intent status object: no claim is made that they carry `observedIntentDigest` or transition history.

Default-deny is achievable without changing the CRD. The wrapper/extension is small and mounts read-only, and the model cannot select arbitrary shell text through its two tool schemas. Nevertheless, enumerating tools is only one guard: enforce rechecks, preservation failures, action limits, and approved step sequencing in the extension or executor, because the restricted run ignored the requested between-step observation. The harness's `max_steps: 25` progress field is display metadata; neither it nor `reasoningLoopMaxSteps` enforces the intent's action budget in this driver.

Wall-clock ownership remains outside the model. This run configured a 120-second driver limit and 150-second HTTP client timeout. **It did not implement or validate a Kubernetes deadline per tick.** The existing Agent is a long-lived Deployment, so `activeDeadlineSeconds` on its pod would bound executor lifetime, not each request. A true Kubernetes-native bounded tick needs a Job or isolated per-tick worker with `activeDeadlineSeconds`, plus cancellation that actually stops the server-side harness and its child processes. A deadline on an HTTP client Job alone is insufficient. The current timeout path breaks the read loop and can still produce a normal-looking completion; propagate an explicit timeout condition before using this contract as fulfilment evidence. No intentional upstream-stall experiment was run here.

Cost needs its own contract. Persist input, output, and cache tokens as measured facts. Attach an explicit price-table revision to derived USD, or record cost as unknown. Never consume the current provider-default zero as a budget estimate. Consume usage with request boundaries and typed records; do not copy the JSON-string-in-content progress convention into intent-operator's journal.

Workspace ownership needs a deliberate choice. The shared clone and HOME are pod-wide; session-specific cwd does not isolate them. `emptyDir` survives a container restart within the same pod, but is lost when the pod is replaced. A workspace intended for editing needs correct ownership; intent satisfaction must survive replacement through re-observation and durable external records, not confidence in a session directory.

## Follow-ups

1. Land the image/entrypoint and typed-progress patches with their regression tests; fix deployment defaults and document the required registry/configuration.
2. Fix clone UID/GID and default volume permissions, then add a kind test that edits a tracked repository file as the harness user. Presence-only checks do not cover that case.
3. Make cost unknown when unpriced; expose real usage in response/event records and price it from a versioned table. Add explicit timeout, error, and cancellation semantics.
4. Have `/tools` expose the actual tool surface or an attested surface digest; enforce post-step preserves checks and action budgets in the host-owned extension.
5. Keep K3 narrow: derive 28.312 status from external checks, persist the run by intent/artifact digest, and test a Kubernetes deadline that kills the executor rather than only its caller.
6. Test pod replacement, concurrent sessions, and full A2A peer delegation separately. They were not proved by this successful HTTP tick.

## Evidence and review

The first artifact commit is [`f7c15c5`](https://github.com/axsaucedo/intent-operator/commit/f7c15c5). The report and final evidence corrections are a separate conventional commit. Publishing used the isolated clone at `/Users/asaucedo/Programming/agentic/intent-operator/tmp/k2-publish`; this avoided the read-only shared Git metadata and protected evidence from concurrent checkout updates. The [provenance note](https://github.com/axsaucedo/intent-operator/blob/main/spikes/K2/evidence/evidence-recovery.md) distinguishes recovered memory, repeated experiments, and reproduced failures.

Primary evidence: [tick 1 raw SSE](https://github.com/axsaucedo/intent-operator/blob/main/spikes/K2/evidence/tick1.sse), [tick 2 raw SSE](https://github.com/axsaucedo/intent-operator/blob/main/spikes/K2/evidence/tick2.sse), [restricted raw SSE](https://github.com/axsaucedo/intent-operator/blob/main/spikes/K2/evidence/restricted.sse), [tick 1 usage/events](https://github.com/axsaucedo/intent-operator/blob/main/spikes/K2/evidence/tick1-memory.json), [tick 2 usage/events](https://github.com/axsaucedo/intent-operator/blob/main/spikes/K2/evidence/tick2-memory.json), [restricted usage/events](https://github.com/axsaucedo/intent-operator/blob/main/spikes/K2/evidence/restricted-memory.json), [all metrics](https://github.com/axsaucedo/intent-operator/blob/main/spikes/K2/evidence/metrics.json), [independent tick 1 checks](https://github.com/axsaucedo/intent-operator/blob/main/spikes/K2/evidence/tick1-check.json), [independent tick 2 checks](https://github.com/axsaucedo/intent-operator/blob/main/spikes/K2/evidence/tick2-check.json), [restricted checks](https://github.com/axsaucedo/intent-operator/blob/main/spikes/K2/evidence/restricted-check.json), [patches](https://github.com/axsaucedo/intent-operator/tree/main/spikes/K2/patches/), and [reproduction script](https://github.com/axsaucedo/intent-operator/blob/main/spikes/K2/scripts/reproduce.sh).

**The `intent-k2` cluster and its dedicated registry are left running for review**, with `tick`, `tick-restricted`, and `host-proxy` Ready. Use the worktree's private kubeconfig; the user's default kubeconfig was not switched. `kaos-e2e` and `kaos-te-eval` remain present and were not targeted. Port-forward processes are convenience connections; restart them with the commands above if they have ended.
