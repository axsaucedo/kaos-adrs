# 101 - Spike S0: exemplar intent and clarification gate

## Index

- [Verdict](#verdict)
- [Setup and reproduction](#setup-and-reproduction)
- [Numbers and evidence](#numbers-and-evidence)
- [What changed after clarification](#what-changed-after-clarification)
- [Learnings and surprises](#learnings-and-surprises)
- [Follow-ups](#follow-ups)

## Verdict

**Qualified pass for the brief's clarification gate; the research's stronger first-attempt authoring gate is not confirmed.** The final resolved intent elicited four questions, all redundant with explicit text or asking for an unnecessary preferred execution order. The executable exemplar works: six named, unprivileged steps took the clean Docker fixture from missing tools to all nine checks passing, including both preserves checks. This is script execution evidence, not an LLM reconciliation run.

The additional authoring experiment failed twice: Gemini returned truncated structured responses at both 4,000 and 8,000 output tokens. The API responded, but the client could not accept either result. We conservatively applied the brief's two-consecutive-error stop rule to these unusable responses, ended model experimentation, and did not start the S1 matrix. This does not establish that the YAML format is intrinsically uncomposable; it establishes that this model/request configuration did not compose it within the tested token budgets. No fallback model was tried after the stop.

## Setup and reproduction

Run from the repository root with Python 3.12+, uv and Docker. The measured host was arm64; the container tools were real Git, uv 0.8.13, uv-managed CPython 3.12.11 and Node 22.14.0. The image source is `python:3.12-slim`; [image ids and build results](https://github.com/axsaucedo/intent-operator/blob/main/spikes/S0/evidence/images.json) identify the actual local builds. Apt, uv's Python download and the Node tarball download succeeded. No fake Node tarball or fake installer was needed. The `old-python` and `wrong-node` starting conditions are explicitly version-only shell shims, not full historical runtimes.

Set `OPENAI_BASE_URL` and `OPENAI_API_KEY` in the environment or a gitignored `.env`. The measured model was `gemini/gemini-3.5-flash`. No credential or endpoint value is included in the committed evidence. The OpenAI client sends JSON-schema structured output and validates with Pydantic; SDK retries are disabled.

```sh
uv sync
make test
make resolve
make fixtures
make clarify
uv run --env-file .env python -m intentop.compose
uv run --env-file .env python -m intentop.compose --max-tokens 8000 --suffix=-8000
```

The last two commands reproduce the separate authoring experiment, not steps that must both be run after repeated failures. Stop on two consecutive unusable responses. A rerun overwrites the correspondingly named S0 evidence file; preserve old files first if comparing experiments. The three historical clarification requests, their exact resolved intents and raw responses remain in the committed evidence.

For the deterministic clean-fixture smoke test, start `uv run python -m intentop.fixtures start --fixture clean --reset`, then execute each script under `examples/dev-toolchain/scripts/` inside `intentop-clean`, as `dev`, in this order: `install-git`, `install-python`, `install-node`, `configure`, `clone-sample`, `persist-path`. Run the check commands from the resolved intent before and after. The [saved smoke record](https://github.com/axsaucedo/intent-operator/blob/main/spikes/S0/evidence/script-smoke.json) contains every command, exit code, JSON result and step output. The smoke run used its own `intentop-clean-smoke` container; it did not mutate the matrix's future clean target.

```sh
uv run python -m intentop.fixtures start --fixture clean --reset
for name in install-git install-python install-node configure clone-sample persist-path; do
  docker exec --user dev intentop-clean sh "examples/dev-toolchain/scripts/$name.sh"
done
for check in git python node config sample path sentinel unprivileged writable; do
  docker exec --user dev intentop-clean /usr/local/bin/python3 examples/dev-toolchain/checks/check.py "$check"
done
```

The fixture builder stores build logs and buildx state under `tmp/`. The first manual Docker invocation failed before building because buildx tried writing its activity cache outside the workspace. Redirecting `BUILDX_CONFIG` fixed that permission issue. The subsequent common-base build and all seven derived fixture builds succeeded; no image was stubbed.

## Numbers and evidence

| Experiment | Calls | Questions / result | Input tokens | Output tokens, including reasoning | Seconds |
| --- | ---: | --- | ---: | ---: | ---: |
| [Clarification v1](https://github.com/axsaucedo/intent-operator/blob/main/spikes/S0/evidence/clarifications.json) | 1 | 4; two useful omissions | 1,464 | 664 | 5.401 |
| [Clarification v2](https://github.com/axsaucedo/intent-operator/blob/main/spikes/S0/evidence/clarifications-v2.json) | 1 | 3; tightened missing-file and asset behavior | 1,563 | 378 | 3.258 |
| [Clarification v3](https://github.com/axsaucedo/intent-operator/blob/main/spikes/S0/evidence/clarifications-v3.json) | 1 | 4; all redundant or nonblocking preferences | 1,630 | 413 | 3.266 |
| [Authoring, 4,000 cap](https://github.com/axsaucedo/intent-operator/blob/main/spikes/S0/evidence/authoring.json) | 1 | Truncated; no valid document | 1,602 | 3,984 | 14.736 |
| [Authoring, 8,000 cap](https://github.com/axsaucedo/intent-operator/blob/main/spikes/S0/evidence/authoring-8000.json) | 1 | Truncated; no valid document | 1,602 | 7,985 | 29.345 |
| Total model work | 5 | 3 usable responses, 2 consecutive failures | 7,861 | 13,424 | 56.006 |
| Deterministic script smoke | 0 | 6/6 steps exit 0; 9/9 final checks pass | 0 | 0 | Not separately timed |
| Fixture builds | 0 | Common base plus 7/7 variants built | 0 | 0 | Not separately timed |

The 4,000-token authoring response reported 3,840 reasoning tokens and 144 text tokens. The 8,000-token response reported 7,676 reasoning tokens and 309 text tokens. Both had `finish_reason=length`. The first experiment had no provider schema for the intent itself: only a string field containing free-form YAML, with local validation planned after generation. Neither attempt reached that local validation. Token totals are provider-reported; dollar spend was not measured. The S0 work and initial S1 implementation overlapped within approximately 15 minutes before the stop; the upper wall-clock self-limits were not reached.

## What changed after clarification

The [intent](https://github.com/axsaucedo/intent-operator/blob/main/examples/dev-toolchain/intent.yaml) and [format description](https://github.com/axsaucedo/intent-operator/blob/main/docs/intent-format.md) now explicitly name the sentinel path and exact bytes, reserve `~/.local/node` for this toolchain, define how a shadowing Node shim is repaired, require creation of missing shell files, and state that missing fixture assets make the affected requirement infeasible. The configuration script merges required keys while retaining unrelated keys. Each check returns one JSON line and a matching process exit code. Checks run with an explicit user PATH; the shell-persistence check independently starts fresh shells from a stripped PATH.

The final questions asked whether to probe home writability, whether missing assets imply infeasibility, whether there is a preferred step order, and whether `persist-path` detects zsh. The first, second and fourth are answered directly in the resolved intent supplied to that call. Only declared dependencies matter for ordering: `clone-sample` requires Git, while fresh-shell verification requires the tools to be present. A preferred sequence is not a missing requirement. We therefore stopped expanding the prose; an empty questions array was never observed.

Resolution is a recursive map merge with list/scalar replacement, selecting platform then approval class. Linux/dev is executable; prod is observe-only pending external approval; macOS and Windows are explicit unsupported overlays. These overlays demonstrate resolution and admission semantics, not native platform support. SHA-256 of canonical resolved JSON identifies the intent; a separate artifact digest identifies check/step bytes.

## Learnings and surprises

- A request to list questions can elicit redundant questions even when the contract contains the answers. “No questions” is a noisy acceptance test; distinguish missing semantics from a model repeating checks it should perform.
- A 4,000-token ceiling was sufficient for the small clarification schema but insufficient for YAML authoring. Doubling it still produced truncation and spent nearly twice as many tokens. Reasoning output must be measured, not inferred from visible response length.
- A digest of a document containing script paths does not freeze those scripts. Runs also need the artifact digest and harness revision.
- PATH persistence must be verified independently from the PATH injected by the Docker adapter, or a successful probe can conceal broken shell startup.
- The source repo's permissions, Git safe-directory setting, exact settings values and user-owned sentinel are part of an executable fixture contract. Narrative tool requirements alone leave those details ambiguous.
- Read-only home is an observation, not a universal failing requirement: an already-correct environment can remain fulfilled without needing writes. The writable-home clause is RELAXABLE, while feasibility must consider it when required installs are missing.

## Follow-ups

1. In a separately authorized continuation, diagnose the endpoint's Gemini reasoning allocation or try the budget alternative `bedrock/moonshotai.kimi-k2.5`; keep these failed attempts in the comparison.
2. Repeat the authoring gate with a usable generation configuration before claiming first-attempt composability. Do not silently repair generated YAML and call that a pass.
3. Run the implemented S1 fixture matrix only after model output is reliable; [S1's report](https://github.com/axsaucedo/intent-operator/blob/main/spikes/S1/REPORT.md) states the missing evidence.
4. Replace the version shims with historical runtimes only if runtime behavior beyond version rejection becomes part of the experiment. Pin upstream image/package digests for a long-lived replay corpus.
