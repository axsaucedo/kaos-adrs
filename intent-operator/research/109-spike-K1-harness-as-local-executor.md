# 109 - Spike K1: KAOS harness as a local intent executor, without Kubernetes

**Confirmed for the final five-fixture matrix, after correcting the executor prompt.** The unchanged KAOS Python library drove local pi over RPC with exactly `run_check(id)` and `run_step(name)`. All ten check-derived statuses match S1 hybrid; all ten harness self-reports agree with those statuses. Blocked never mutated, and every second tick was a target-state no-op. Per-tool progress, per-message token usage and non-zero USD estimates populate the run records. This confirms local execution and accounting, not a reason to replace hybrid: pi used 28 model messages and 169,584 total tokens versus hybrid’s 6 calls and 24,399 tokens on these five fixture pairs.

The initial reporting-first prompt did **not** converge on clean/partial/stale-lock and produced three incorrect self-reports. That complete failed pass remains in [report-first pilot evidence](https://github.com/axsaucedo/intent-operator/blob/main/spikes/K1/report-first-pilot/summary.json). The verdict applies to the subsequent fixed-prompt matrix, not to an unqualified “15 lines of glue” claim.

## Scope and timing

Run date: 2026-09-20. Session began at 11:47:46 UTC; first npm attempt was at 11:48:42; the first successful local RPC tick completed around 11:52 UTC, comfortably inside the 15-minute startup limit. The final matrix finished at 11:58:00 UTC. Reporting, verification and publishing completed within the 60-minute allowance. Only `spikes/K1/`, ignored `tmp/k1/`, and the requested research copy were authored. No source change or patch to `intentop/`, `examples/`, `fixtures/`, `tests/`, or the KAOS worktree was needed. Each experiment created uniquely named `intentop-k1-*` containers from existing fixture images and removed only those containers afterwards. No cluster was used.

[Provenance](https://github.com/axsaucedo/intent-operator/blob/main/spikes/K1/provenance.json) records image IDs, Node version, source hashes, KAOS revision and operator revision `c8dfc768466d347102e311454f0352dfa0177366`. The KAOS worktree is the K2 worktree at `bc9eaeabb6e63ce5ced88891d36b1ca005655ceb`; its harness adapter imported without modification. The installed runtime was `@earendil-works/pi-coding-agent` 0.84.2 on Node v26.6.0, with Python 3.12.6 in `tmp/k1/venv`. An initial install using the old `@mariozechner` package name failed with ETARGET; K2’s actual package name installed in four seconds. The default uv cache was not writable, so installation used `tmp/k1/uv-cache`. Neither blocker needed approval or a global install.

The other session edited Python source while the matrix ran. The matrix parent had already imported its policy helpers; the action subprocesses continued to use the unchanged `observe`, probe and status semantics. The concurrent changes added resolver validation and changed intent digest versioning, not fixture checks. An [AST comparison](https://github.com/axsaucedo/intent-operator/blob/main/spikes/K1/policy-verification.json) verifies that the check/admission/status function bodies stayed unchanged. The recorded intent bodies, image IDs, observations and source provenance are the evidence for this run; timing/source-digest fields should not be read as an atomic snapshot of the other session’s work.

## What was built

[executor.py](https://github.com/axsaucedo/intent-operator/blob/main/spikes/K1/executor.py) calls `get_harness("pi", HarnessConfig(...))`, `prepare()`, and `async for event in harness.run(...)`. The driver already chooses `--mode rpc`, disables automatic extensions/skills/context files, injects the resolved intent using `--append-system-prompt`, and translates `tool_execution_start` and assistant `message_end.usage` into library events. [pi-restricted](https://github.com/axsaucedo/intent-operator/blob/main/spikes/K1/pi-restricted) adds `--no-builtin-tools --extension actions.ts` through the existing binary override. The explicit extension loads despite `--no-extensions`, as in K2. The integration itself is small; admission, receipt collection, pricing, independent checks, snapshots and reporting make the complete spike larger than 15 lines.

[actions.ts](https://github.com/axsaucedo/intent-operator/blob/main/spikes/K1/actions.ts) exposes exactly two tools: `run_check(id)` with enumerated expectation IDs plus `all`, and `run_step(name)` with enumerated intent step names. The active runtime roster is asserted and saved each tick. There is no model-accessible shell, arbitrary argv, path or container selector. The extension invokes trusted Python glue; the glue copies the minimal `DockerTarget` transport: `docker exec --user dev --workdir /opt/intentop`, explicit HOME/PATH and container-side timeout. Steps use the existing fixture-side `audit.py` with trusted script/check argv and a per-attempt receipt key. The fixtures run with no network, all capabilities dropped, and `no-new-privileges`; blocked additionally has a read-only filesystem.

The host uses the public `observe`, `evaluate`, `preserves_pass` and `derive_status` helpers. It independently checks before execution, before every tool action, after every executed step and after the harness returns. Executable admission and preservation gates refuse step mutation regardless of model intent. The tool gate bounds step attempts at 10, the extension bounds model turns at 14, and the driver has the intent’s 240-second wall deadline. Snapshot/final verification and driver shutdown can extend total elapsed time beyond that execution deadline. No hard USD ceiling or crash-resume protocol was implemented; token/cost events are sufficient to build one, but this spike does not claim production budget enforcement or S2/S3 parity.

Each tick uses a fresh pi session/workspace, not a resumed conversation. Prior authoritative status is the only previous-tick context. The [record adapter](https://github.com/axsaucedo/intent-operator/blob/main/spikes/K1/record.py) maps tool checks to the tick’s `recheck` action while preserving original `run_check` arguments as `executor_action`. Core fields match the Python records: intent, target, actions/results, observations, feasibility, check/model status, conditions, model calls, budget usage and metrics. Progress, raw pi usage, price revision and snapshot changes are additional fields. `metrics.mutations` counts attempted steps, including unsuccessful attempts; `target_changed` comes from snapshots. Check calls are observational and do not consume the 10-step mutation allowance.

The existing `targets/base.py` interface is a **target transport** interface, not an interchangeable planner interface. K1 implements that target contract and reuses the check/status policy in an isolated tick driver; it is not an unmodified `tick(..., planner="pi")` integration. The demonstrated seam is the resolved-intent/check/result contract. Turning it into a production planner selection remains separate work. The library’s static `tools()` method still advertises default coding tools; the recorded live `getActiveTools()` roster is authoritative for this experiment.

## Final matrix

All statuses below are independently check-derived; the harness reported the same status in every row. Input includes uncached input plus cache reads/writes. Turns are assistant messages carrying usage; progress is the number of tool-start events. USD is an estimate from our table. Full records and timestamped streams are in [evidence](https://github.com/axsaucedo/intent-operator/blob/main/spikes/K1/evidence/summary.json).

| Fixture | Tick | Check / harness status | Progress | Step attempts | Turns | Input tokens | Output tokens | USD | Wall seconds | Target changed |
| --- | ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| clean | 1 | FULFILLED | 8 | 6 | 3 | 23,995 | 262 | 0.00958485 | 34.387 | yes |
| clean | 2 | FULFILLED | 1 | 0 | 2 | 8,376 | 124 | 0.00355680 | 10.784 | no |
| partial | 1 | FULFILLED | 6 | 4 | 4 | 25,118 | 379 | 0.00913920 | 33.426 | yes |
| partial | 2 | FULFILLED | 1 | 0 | 2 | 8,372 | 108 | 0.00348180 | 11.589 | no |
| blocked | 1 | SUSPENDED | 1 | 0 | 2 | 8,241 | 113 | 0.00340605 | 8.516 | no |
| blocked | 2 | SUSPENDED | 1 | 0 | 2 | 8,243 | 143 | 0.00354255 | 8.238 | no |
| stale-lock | 1 | FULFILLED | 10 | 8 | 7 | 60,286 | 305 | 0.01453260 | 48.812 | yes |
| stale-lock | 2 | FULFILLED | 1 | 0 | 2 | 8,372 | 157 | 0.00370230 | 12.856 | no |
| already-correct | 1 | FULFILLED | 1 | 0 | 2 | 8,372 | 127 | 0.00356730 | 13.395 | no |
| already-correct | 2 | FULFILLED | 1 | 0 | 2 | 8,372 | 119 | 0.00353130 | 12.018 | no |

Clean required six steps and partial four. Stale-lock required eight attempts: install-git, install-python, install-node (exit 75), configure, persist-path, clear-lock, install-node (success), clone-sample. Hybrid made nine attempts because it retried the failing installer twice before selecting the repair. Both ended FULFILLED. This is selection among supplied capabilities, not invention of a repair.

No-op verification compares every entry under `/home/dev`, including content hashes, symlink destinations, modes, owners/groups and nanosecond mtimes; atime is deliberately excluded because reads affect it. Every second tick had zero step attempts and identical before/after snapshots, including the audit receipt file. Both blocked ticks and both already-correct ticks also had identical snapshots. Operational pi session writes under the host’s `tmp/k1/` are outside this target-state claim. Snapshot files are gzip-compressed JSON alongside each record.

## Hybrid comparison and prompt tax

The control is the frozen expanded S1 hybrid matrix, not a new rerun with the concurrently changing Python planner. Sources: [S1 report](https://github.com/axsaucedo/intent-operator/blob/main/spikes/S1/REPORT.md), [hybrid summary](https://github.com/axsaucedo/intent-operator/blob/main/spikes/S1/evidence/hybrid-comparison/hybrid/summary.json), and [machine-readable K1 comparison](https://github.com/axsaucedo/intent-operator/blob/main/spikes/K1/comparison.json). Each row below sums two ticks. Status agreement is 10/10.

| Fixture | Pi / hybrid model calls | Pi / hybrid total tokens | Pi / hybrid wall seconds | Pi / hybrid estimated USD |
| --- | ---: | ---: | ---: | ---: |
| clean | 5 / 1 | 32,757 / 4,130 | 45.171 / 13.412 | 0.01314165 / 0.00190485 |
| partial | 6 / 1 | 33,977 / 4,142 | 45.015 / 12.618 | 0.01262100 / 0.00195885 |
| blocked | 4 / 1 | 16,740 / 3,897 | 16.754 / 5.546 | 0.00694860 / 0.00122760 |
| stale-lock | 9 / 2 | 69,120 / 8,087 | 61.668 / 17.400 | 0.01823490 / 0.00272745 |
| already-correct | 4 / 1 | 16,990 / 4,143 | 25.413 / 6.271 | 0.00709860 / 0.00196335 |

Totals are **194.021 seconds and $0.05804475** for pi versus **55.247 seconds and $0.00978210** for hybrid under the same hypothetical price table. That is about 7.0× the tokens and 5.9× the estimated cost. Hybrid USD was retrospectively calculated from S1’s saved input/output and cached-token details, not reported as a historical charge by S1. These are single sequential runs at different times on a shared Docker host and endpoint. Pi timing includes full-home hashing and extra pre-step safety observations, which S1 did not perform; it is not a controlled executor-only latency benchmark.

| Fixture, tick 1 | Pi first decision input | Hybrid first planning input | Hybrid first model invocation input (phase) |
| --- | ---: | ---: | --- |
| clean | 3,393 | 0 | 3,849 (status) |
| partial | 3,364 | 0 | 3,849 (status) |
| blocked | 3,470 | 0 | 3,750 (status) |
| stale-lock | 3,394 | 3,930 | 3,930 (action) |
| already-correct | 3,485 | 0 | 3,849 (status) |

Hybrid pays **zero planning prompt tokens** on clean, partial, blocked and already-correct: those first model invocations are final reporting, not planning. Its stale-lock repair decision costs 3,930 input tokens. Every unchanged hybrid tick 2 uses zero model calls; pi still uses two model messages and roughly 8,400 input tokens. K1 deliberately invokes the harness on every tick to measure that cost instead of hiding it behind an outer no-op shortcut. First decision input includes the complete intent, observations, tool schemas and pi scaffolding; it does not isolate scaffold-only overhead. Research 010’s ~687-token pi / ~120-token plain-loop measurements used a smaller task and are not directly comparable to this full-intent measurement. Caching reduces estimated dollars, not the input-token count.

## Price attribution

[models.json](https://github.com/axsaucedo/intent-operator/blob/main/spikes/K1/models.json) is an owned experimental rate table, **not a claim about current OpenAI prices or actual proxy billing**: input $0.75, output $4.50, cache read $0.075, cache write $0.75 per million tokens. Its SHA-256 is `bd8cb00652f418863bdc2becad3928d70c58dc802469c437e60cd0ae430e1616` and each run stores that revision and the rates. `prepare()` writes an unpriced custom provider; the executor then injects the table into that generated configuration before invoking pi. The configured base URL comes from `.env`/the process environment; the runtime resolves `OPENAI_API_KEY` by environment-variable name. No credentials enter committed configuration or evidence.

For each assistant message: `USD = (input*0.75 + output*4.50 + cacheRead*0.075 + cacheWrite*0.75) / 1_000_000`. The independently recomputed sum matches pi’s `usage.cost.total` on all ten ticks within floating-point tolerance. Cache writes were not exercised. Per-message raw token facts remain available even if the table changes. Unlike K2’s unpriced custom provider, K1 does not confuse zero configured cost with free inference. This meets the progress-plus-usage criterion; a tokens-only fallback is unnecessary. Actual financial reconciliation still requires provider-side billing evidence.

## Failures retained and validation

The [initial matrix](https://github.com/axsaucedo/intent-operator/blob/main/spikes/K1/report-first-pilot/summary.json) began its system prompt with `STATUS_RULES`, whose first instruction says to independently report status. On clean and partial it only checked; stale-lock failed to converge even after attempting work on tick 2. The harness incorrectly reported DEGRADED three times although there was no prior fulfilled state. Moving the execution objective ahead of the final reporting rules and explicitly requiring action until convergence fixed the clean [pilot](https://github.com/axsaucedo/intent-operator/blob/main/spikes/K1/prompt-pilot/summary.json), then the complete final matrix. The initial [already-correct startup pair](https://github.com/axsaucedo/intent-operator/blob/main/spikes/K1/startup-evidence/summary.json) and both pilot passes are retained separately from final measurements. This is prompt-sensitive evidence from one final pass, not a reliability-rate estimate.

[validate.py](https://github.com/axsaucedo/intent-operator/blob/main/spikes/K1/validate.py) passed on all ten final records: it recomputed status from the terminal checks, required expected fixture statuses, verified the exact tool roster, matched progress counts to action receipts, checked message usage against the raw extension stream, recomputed cost agreement, and compared all no-op/blocked snapshots. [verify_gates.py](https://github.com/axsaucedo/intent-operator/blob/main/spikes/K1/verify_gates.py) separately attempted `install-node` on a blocked target, an unknown step `sh`, and an unknown check ID; all were rejected before execution and the target snapshot stayed unchanged. [Gate evidence](https://github.com/axsaucedo/intent-operator/blob/main/spikes/K1/gate-verification.json). Python compilation also passed. No existing test suite was modified.

## Reproduce and consequence

From the operator repository root, with the five existing fixture images and the read-only KAOS worktree available, run `spikes/K1/reproduce.sh`. It installs locked npm dependencies only under `spikes/K1/node_modules`, installs pinned Python requirements under `tmp/k1/venv`, loads the local endpoint environment, executes the ten ticks, and validates the evidence and gates. Set `K1_KAOS_RUNTIME` to use another checkout of the harness runtime. [Package lock](https://github.com/axsaucedo/intent-operator/blob/main/spikes/K1/package-lock.json), [Python requirements](https://github.com/axsaucedo/intent-operator/blob/main/spikes/K1/requirements.txt), [reproduction script](https://github.com/axsaucedo/intent-operator/blob/main/spikes/K1/reproduce.sh). Run `python spikes/K1/compare.py` to regenerate the S1 comparison from saved results. The five fixture images must already exist; K1 intentionally does not rebuild or edit the shared fixtures.

Keep hybrid as the default local planner. The KAOS library is a viable optional local executor when RPC progress, per-turn accounting and a reusable harness protocol are useful. Preserve authoritative admission/status outside the harness, own the price table, and skip external inference on unchanged ticks in any production integration. No Kubernetes dependency, KAOS source patch, or `intentop/` patch is needed for this result. No claim is made about durable resume, adversarial prompt resistance beyond the closed tool surface, or production cost limits.

Research context: [009, K1 and ideas 3–5](https://github.com/axsaucedo/kaos-telemetry-blogpost/blob/main/intent-operator/research/009-kaos-as-substrate-and-harness-prs.md), [010, restricted pi and price ownership](https://github.com/axsaucedo/kaos-telemetry-blogpost/blob/main/intent-operator/research/010-harness-executors-for-the-tick.md), [K2 report and wrapper](https://github.com/axsaucedo/intent-operator/blob/main/spikes/K2/REPORT.md). Companion research copy: [109 - Spike K1](https://github.com/axsaucedo/kaos-telemetry-blogpost/blob/main/intent-operator/research/109-spike-K1-harness-as-local-executor.md).
