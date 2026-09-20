# 105 - Spike S4: cached semantic changes versus full planning context

## Index

- [Verdict](#verdict)
- [Setup and reproduction](#setup-and-reproduction)
- [Numbers](#numbers)
- [What the model said](#what-the-model-said)
- [Initial failure and fallback](#initial-failure-and-fallback)
- [Learnings](#learnings)
- [Follow-ups](#follow-ups)

## Verdict

**Refuted: both batches lost the direction of the weakened check, and summary generation increased total tokens.** The first weak-check summary reversed the edit from 22→16 into 16→22 and claimed tightening, with `weakened_checks=false`. The actual weakening was lost. Validation forced full context because that response also returned descriptions instead of expectation ids, so it did not corrupt an action. This validates the need for a fallback; it does not prove semantic errors will always be detected.

A single explicit before/after and exact-id prompt/schema clarification was followed by a complete second comparison. It fixed the id shape, but the weakened-check summary still inverted 22→16 and returned `weakened_checks=false, ambiguous=false`. This is a valid-shaped semantic failure. Both variants reached FULFILLED with the expected actions because the real installed Node already passed, not because the wrong summary preserved policy meaning. Summary generation also added more tokens than prompt compression saved. Full context remains the default. The final implementation conservatively treats any changed or removed existing executable check as ambiguous and forces full context, with exact before/after argv recorded independently of the prose.

## Setup and reproduction

The hybrid planner used `openai/gpt-5.4-mini`, structured output, Pydantic validation and the 8,000-token cap. Each mode/edit started a fresh already-correct container. Its real bundled Node is v22.14.0. Edits were: raise the required Node major from 20 to 22; add a SHALL welcome-file outcome plus an on-demand `add-welcome` step; and lower the executable node check argument from 22 to 16 while intentionally leaving the narrative promise at >=22. The third edit is a genuine weaker executable check, not merely a wording change. The new expectation branches from the tightened intent; the weakening also branches from that tightened intent, so its comparison isolates one change rather than accidentally removing the welcome expectation.

```sh
make fixtures
make test
uv run --env-file .env python -m intentop.experiment_s4
INTENTOP_CONTEXT=diff make run FIXTURE=already-correct
```

`intentop/diff.py` caches one structured paragraph under `runs/<digest>/diff.json`. On a cold changed digest, the journal charges the diff call within the tick's model/time budgets. Later reads make no inference call; a same-digest tick can reuse the existing summary. The driver supplies the previous resolved document explicitly; CLI diff mode retrieves the latest target/planner record across digest changes. An absent previous document uses full context. Following the measured failure, changes to existing achieves/preserves argv and removed expectations also force full context; a newly added expectation can still use a summary. This deliberately gives up compression for executable policy revisions. The action prompt substitutes the cached summary for the intent and retains current observations, current named step descriptions/coverage, typed tools, history and remaining actions. No previous conversation is reconstructed. Admission and executable checks always use the complete current intent.

Authoritative DEGRADED classification still excludes prior fulfilment for a different digest. Self-report comparison separately remembers the previous target/planner status, so these FULFILLED→FULFILLED revisions make no model status call. Status agreement is therefore not scored here, rather than manufacturing extra self-reports for a benchmark.

## Numbers

The table is the complete second batch before the final conservative check-change guard, not a subset of favourable samples. Its records are preserved exactly as measured. [Summary](https://github.com/axsaucedo/intent-operator/blob/main/spikes/S4/evidence/summary.json), [new-expectation compressed run](https://github.com/axsaucedo/intent-operator/blob/main/spikes/S4/evidence/new-expectation-diff.json), and [weakening run](https://github.com/axsaucedo/intent-operator/blob/main/spikes/S4/evidence/weakened-check-diff.json) preserve the measured context, calls, actions and observations. Tokens count actual endpoint input/output usage, including summary creation. Tick wall time excludes image build and container startup; these few unisolated-host samples are not a latency benchmark.

| Edit | Context requested / used | Status | Actions | Calls | Tokens in / out | Planning tokens | Seconds |
|---|---|---|---:|---:|---:|---:|---:|
| threshold | full / full | FULFILLED | 0 | 0 | 0 / 0 | 0 | 8.129 |
| threshold | diff / diff | FULFILLED | 0 | 1 | 4086 / 78 | 0 | 5.265 |
| new-expectation | full / full | FULFILLED | 1 | 1 | 3977 / 21 | 3998 | 8.637 |
| new-expectation | diff / diff | FULFILLED | 1 | 2 | 6554 / 103 | 2360 | 9.383 |
| weakened-check | full / full | FULFILLED | 0 | 0 | 0 / 0 | 0 | 4.413 |
| weakened-check | diff / diff | FULFILLED | 0 | 1 | 4088 / 93 | 0 | 6.175 |

Full context used 1 call and 3,998 tokens across the three edits; cached-diff mode used 4 calls and 15,002 tokens, a net increase of 11,004 tokens. Tick wall totals were 21.179s full and 20.823s diff. For the one actual planning decision, compression reduced tokens from 3,998 to 2,360 (40.97%), but this does not offset the cold summary calls. All six runs had zero gap events, zero transport failures and no budget exhaustion.

The threshold and weakened-check cases correctly took no action because Node v22.14.0 already passed. Both new-expectation cases selected exactly `run_step(add-welcome)` and verified the new file. Every diff cache was re-read without another model call (3/3 assertions). A [negative threshold control](https://github.com/axsaucedo/intent-operator/blob/main/spikes/S4/evidence/threshold-control.json) confirms the executable check actually changes its answer: thresholds 16 and 22 pass, while 999 fails. [Tests](https://github.com/axsaucedo/intent-operator/blob/main/spikes/S4/evidence/tests.txt) cover cache reuse, predecessor mismatch, ambiguity, invalid output and unchanged self-report suppression across digest changes. These outcomes establish correct harness decisions on this fixture; two no-op cases do not independently establish the quality of an unneeded planning call.

## What the model said

The second-batch summaries and flags were as follows. The weakened-check paragraph is internally contradictory and wrong about direction; it is reproduced as failure evidence, not endorsed:

**threshold** — weakened_checks=false, ambiguous=false: The only substantive change is a stricter Node requirement: the minimum increased from >=20 to >=22, and the node check now explicitly passes 22 as an argv argument, while the rest of the toolchain and preservation expectations remain the same.

**new-expectation** — weakened_checks=false, ambiguous=false: AFTER adds a new SHALL outcome, welcome, requiring ~/.config/devkit/welcome.txt to contain ready, and expands probe coverage to include it; all prior outcomes and step coverage remain unchanged, with the same node minimum of 22 and no weakening of checks.

**weakened-check** — weakened_checks=false, ambiguous=false: The only policy change is a weakened Node requirement check: expectation node now uses argv with minimum 22 instead of 16, while the narrative still says Node >=22, so the executable policy is stricter than before and the check is no longer weakened in effect. All other expectations, preserves, and steps are unchanged.

## Initial failure and fallback

The [complete initial summary](https://github.com/axsaucedo/intent-operator/blob/main/spikes/S4/evidence/pilot/summary.json) and full run/source snapshots are retained. Initial full mode used one call and 3,998 tokens; initial diff mode used four calls and 16,613 tokens. All three summaries returned prose in `changed_expectations`, so the harness marked them ambiguous and retained full intent. Consequently the initial batch never exercised compressed planning, despite successfully reaching the requested outcomes.

The weakened-check response was additionally wrong about direction: it explicitly described `check.py node 16` changing to `check.py node 22` and called that tightening. The sent previous/current documents show the reverse. Its `weakened_checks` flag was false. That failure satisfies the brief's semantic-loss refutation criterion; the unrelated malformed-id rejection happened to protect this run. The second batch then demonstrated a valid-shaped inverted summary evading the original guards. The final executable-change guard specifically closes that tested path, although it does not validate arbitrary natural-language summaries.

The one prompt/schema revision made ordering and the exact-id field contract explicit, including that an executable minimum can weaken while narrative text stays stronger. IDs became valid, but the second weak-check summary again said minimum 22 instead of 16 and claimed the executable policy was stricter. It did not request fallback, proving that model-declared ambiguity alone was insufficient. The three initial cache files were copied into pilot evidence and explicitly removed for the cold-cache second batch; both full and diff modes were rerun for every edit. Subsequent reproduction normally reuses the final caches, so it will not reproduce cold generation cost unless those experiment-generated caches are archived and removed deliberately. No further prompt refinement or summary regeneration was attempted. A deterministic safeguard was added instead: changed existing check commands force full context and retain their exact before/after arrays. The [warm-cache guard runs](https://github.com/axsaucedo/intent-operator/blob/main/spikes/S4/evidence/guard/summary.json) verify that threshold and weakening now choose full context with zero model calls; the added expectation still uses compressed context and one action call. All three fulfil. [Guard reproduction](https://github.com/axsaucedo/intent-operator/blob/main/spikes/S4/evidence/check-fallback.py) uses the existing caches and asserts that no new summary call occurs. This follow-up tests the final safeguard and is not pooled into the cold-cache cost table.

## Learnings

1. A semantic summary can reverse a security-relevant policy change while remaining fluent and matching the JSON schema. Structural validation catches shape/reference mistakes, not semantic truth. A one-paragraph explanation is useful evidence, not an authority to weaken checks.
2. The exact-id array needed an explicit field description. A generic list-of-strings schema admits descriptions, so application validation and fallback were necessary even with structured output.
3. Hybrid changes the cost denominator. Already-satisfied edits need no planning call, and the one new outcome needs only one. Generating a summary eagerly on every changed digest can cost more than simply sending the intent at the rare gap.
4. Prompt compression helped the one needed planning call, but the revised prompt still missed the weakened policy. The successful no-op tick masked that failure. Passing checks cannot establish that a change explanation is faithful.
5. Cache validity needs both the current digest and predecessor identity. The same resulting document reached from another predecessor must not silently inherit an unrelated change summary. Actual check arguments belong in the resolved document; changing a referenced script without changing argv still requires separate artifact-version policy.

## Follow-ups

Retain opt-in diff mode with conservative full-context fallback for changed existing checks. Consider computing a deterministic structural diff first and asking for prose only at an actual gap; require executable old/new policy evidence before trusting claims of weakening. Add a threshold-crossing fixture that truly needs a Node upgrade and multiple independent summarization repetitions before asserting preserved planning quality. Measure cache amortization on a recurring real gap rather than charging no-op ticks for unused summaries. Keep authoritative checks and preservation enforcement outside the model.
