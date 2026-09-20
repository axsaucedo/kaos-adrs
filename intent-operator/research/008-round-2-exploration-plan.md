# 008 - Round 2: exploration and spike programme (the map)

Owner instruction 2026-09-20: research further projects and frameworks (he authors KAOS but is open to others), lean towards a kubebuilder-like framework but explore, run spikes end to end (Docker and kind available, Kubernetes optional), use zllm or harnesses such as pi for LLM calls, create a repo under github.com/axsaucedo for spike code with comprehensive commits, and document all learnings comprehensively under research/. Do not stop until done.

## Tracks

Track R (research, parallel Claude agents, files 009-012):

- 009 KAOS as substrate and the harness PRs #345/#346: what they give an intent reconciler, what is missing, whether an Intent CR belongs in KAOS.
- 010 Harness executors for the reconcile tick, hands-on: pi (rpc mode), Claude Code headless, Codex exec, Claude Agent SDK, OpenAI Agents SDK, pydantic-ai, dsh, Hermes; invocation, resume, tool allowlists, cost accounting, OpenAI-compatible endpoints, sandboxing.
- 011 Builder frameworks: kubebuilder plugin/scaffold internals, Operator SDK (Go, Ansible, Helm operators), kopf, metacontroller, shell-operator, KRO, Crossplane functions, kagent, Argo; which builder surface to copy.
- 012 Follow-ups on the open questions from proposed-research.md: natural-language CRD spec precedents, stage-scoped policy, Managed Agents sandbox as a Pod, Go durable execution vs controller-runtime, AIOpsLab/ITBench as evaluation fixtures.

Track S (spikes, Codex sessions in github.com/axsaucedo/intent-operator, reports copied here as files 101+):

- Wave 0/1: S0 exemplar intent, S1 typed reconcile tick against a Docker fixture matrix (101, 102), then S2 crash/resume, S3 loop control, S4 semantic diff (103-105).
- Wave 2: S5 proposal channel with policy gate (106), S7 golden-case replay (107); S6 needs the private tracker export and is run only if access is quick.
- Wave 3: Kubernetes adapter on kind (Intent CRD plus Job-per-tick or KAOS harness pod) (108); S8 persisted-learning falsification if time allows (109).

## Gates and steer triggers

- S1 refuted on LLM over-reporting FULFILLED: status becomes check-derived only and S5 triggers on checks alone.
- S1 refuted on the LLM being invoked every tick: the intent format is reworked before Wave 2 (more scripts, fewer prose clauses).
- S2 refuted (correctness depends on conversation state): Wave 3 adopts a durable-execution engine instead of a journal.
- S7 non-deterministic beyond a few percent: the merge gate becomes statistical and Wave 3 is descoped to the CRD plus Job only.
- Any spike over its 45-minute self-limit twice: descope that spike and record why.

## Deliverables

Every spike ends with `spikes/<id>/REPORT.md` in the repo (index, setup, numbers, verdict against confirm/refute, learnings, follow-ups) and a copy here as `research/1NN-spike-<id>-<slug>.md`. Round 2 closes with `research/proposed-research-v2.md` consolidating 001-012 and 101-109 into the input for `adrs/proposed-adr.md`.

## Revision after round-2 research (2026-09-20, later the same day)

Research 009 to 012 landed and reshape Wave 3. The deferred "Go scheduling adapter over KAOS" is dropped: 009 shows KAOS creates no Job anywhere, its status conventions must not be inherited, and a CRD inside the operator is 1,400 to 2,000 net-new Go lines that buy nothing a Python reconciler over the harness HTTP contract lacks. Wave 3 becomes: K2 (build the pi image from PR #346, deploy the operator from PR #345 on a fresh kind cluster, drive one tick through the harness pod; running now as a parallel Codex session in a KAOS worktree, report 108), then K1 (kaos_harness as a local library executor behind the tick's executor interface) and K3 (intent status derived from a harness turn over HTTP) if K2 passes, and K4 as a types-only paper costing of the CRD to settle whether the intent lives in git or etcd. Research 010 adds an executor bake-off (plain loop versus pydantic-ai versus pi with builtin tools disabled) as a candidate once S3 exists, and fixes an ADR criterion: the tick's tool surface must be enumerable from our own source, which rules out Claude Code and Codex as tick executors. Research 012 adds Kargo's promotion graph as the stage model to test against S0's flat overlay (F1) and body-matched cassette replay as the S7 matcher.

S1 outcome so far: the first session implemented the tick, fixtures and tests but stopped before the live matrix under the fail-fast rule after two truncated authoring responses (a 4,000-token cap on a reasoning model). A continuation is running the matrix with `openai/gpt-5.4-mini` and a no-model step-ladder baseline so "what the model adds" has a denominator (report 102).
