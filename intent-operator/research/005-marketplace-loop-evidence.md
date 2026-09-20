# 005 - The marketplace as an intent reconciliation loop: evidence from the code

## Summary

The marketplace demonstrates an agent-executed intent loop: instructions define the outcome, scripts observe concrete facts, the agent diagnoses gaps, and bounded actions attempt repair.
Its second loop improves the instructions themselves: retrospective → private report → consent → contribution → checks → PR → plugin update.
This is executable practice, not merely an operator metaphor: installation history records Windows failures becoming reusable gates, and data history records discoveries becoming shared knowledge.
The inspected snapshot contains 108 `INSTALL.md` path-history commits from six author identities and 219 data-documentation commits across historical skill paths, from 13 human author names plus one bot.
However, “every skill reports” is qualified: only 12 of 17 shipped skills carry the generated baseline; five are explicitly excluded.
The claim “no drift detection” is false literally: version checks, generated-content comparisons, and scheduled external-data refresh proposals already exist.
What is absent is a general durable reconciliation status, a resource lifecycle/stage model, and crash-safe finalization; upstream change approval lives in the contribution/PR workflow.
The useful extraction is a small harness around these mechanisms, preserving deterministic probes and human-approved instruction changes rather than replacing the repository with a speculative framework.

## Findings

### 1. Scope and evidence standard

Inspected the requested clone read-only on 2026-09-20, at [commit `8053d444`](https://github.com/zalando-slt/slt-agentic-marketplace/commit/8053d444633179c823db27f0fa98d4b834a1e826), dated 2026-09-19. The conventional path resolves to `~/.config/zllm/upstream-repos/slt-agentic-marketplace`; it is a full, non-shallow repository. Sources below are pinned to that snapshot or individual historical commits. Counts use locally available history reachable from this HEAD, not remote live state. No installers, validators, report submissions, refreshers, or tests were executed: several write temporary files or contact services even when their names suggest checking. Source inspection establishes implementation and test assertions, not a fresh passing test run.

### 2. INSTALL.md is a conditional procedure, not an installer binary

The [install gate](https://github.com/zalando-slt/slt-agentic-marketplace/blob/8053d444633179c823db27f0fa98d4b834a1e826/INSTALL.md) separates observation from admission. Step 0 probes executable presence, versions, and non-interactive PATH; failure branches into dependency bootstrap. Step 1 fixes the base plugin set and reserves optional plugins for explicit requests. Step 2 obtains the source; Step 3 validates plugin prerequisites; Steps 4–7 register, install passing plugins, handle activation, and confirm availability. Steps 8–10 cover user setup, subsequent installations, and updates/migrations. Claude uses a replacement branch for the Copilot-specific installation steps.

Failure is scoped: a rejected Databricks credential skips that plugin while unrelated plugins continue. The [credential validator](https://github.com/zalando-slt/slt-agentic-marketplace/blob/8053d444633179c823db27f0fa98d4b834a1e826/scripts/tools/validate-access.sh) resolves cached CLI OAuth, probes SCIM `Me`, and maps HTTP outcomes to PASS/FAIL and remediation. It does **not** prove table authorization. Google authentication occurs after installation because its commands ship inside the plugin; `authenticated`, `expired`, `unreachable`, and `error` require different actions. Thus “all prerequisites before installation” has an explicit bootstrap exception.

[INSTALL_DEPENDENCIES.md](https://github.com/zalando-slt/slt-agentic-marketplace/blob/8053d444633179c823db27f0fa98d4b834a1e826/INSTALL_DEPENDENCIES.md) says reuse working tools, install only missing dependencies, default to a per-user pixi route, re-probe after attempts, and return to the gate. It documents PowerShell translation, TLS 1.2, npm `.cmd` versus `.ps1`, PATH persistence, and conditional Node requirements. Commands and versions are deterministic; selecting applicable branches and translating shell syntax remain agent judgement. These are instructions interpreted by an LLM, not machine-enforced admission controls.

### 3. The baseline distributes update and learning obligations mechanically

The [template](https://github.com/zalando-slt/slt-agentic-marketplace/blob/8053d444633179c823db27f0fa98d4b834a1e826/scripts/ci/skill-baseline-block.md) first compares published and installed plugin versions. Equal means no update; behind means refresh/update, at most one attempt per session. Minor changes trigger ordered migration reading. Failures preserve the installed version and surface the error. After updating, the agent must read the installed file directly because re-invoking a skill may return cached instructions.

REPORT applies after success **or** failure. It selects wrong results, stale documentation, substantial blockers, and verified knowledge gaps; excludes transient retries and agent mistakes; groups by root cause; and caps investigation at three minutes across all reports. It submits privately without prompting, then seeks explicit user consent before an organisation-visible contribution. Severity is impact-based. This is a bounded retrospective, not unbounded self-improvement.

The [synchronizer](https://github.com/zalando-slt/slt-agentic-marketplace/blob/8053d444633179c823db27f0fa98d4b834a1e826/scripts/ci/sync-skill-baseline-block.sh) substitutes the plugin name, relocates the baseline immediately after frontmatter, handles legacy markers, rejects malformed skill marker pairs, and compares regenerated content using `cmp`/`diff`. It injects only the shared REPORT region into INSTALL and CONTRIBUTING, validates shared-region markers, and rejects unregistered document carriers. `--check` fails on differences; apply mode rewrites them. Both modes create scratch files.

There are 17 shipped skills and 12 baseline carriers. Explicit exclusions are writing-skills, cheatsheet, user-guide, meeting-prep, and soul: respectively template propagation, simple output/opening, an upstream routing entry point, and self-reference. The script enforces a hard-coded total of 17; adding a skill requires updating that assumption. Generated consistency guarantees identical text, **not** that an interrupted or disobedient agent actually executes REPORT.

### 4. Reporting has a real transport and fallback, but no durable delivery controller

[report_issue.py](https://github.com/zalando-slt/slt-agentic-marketplace/blob/8053d444633179c823db27f0fa98d4b834a1e826/plugins/helpers/report_issue.py) validates kind/title, loosely normalizes severity, generates a six-character identifier, and POSTs to Google Forms with a 15-second timeout. It tries 20,000 body characters, then 10,000 on HTTP 413. Identity resolves from Z-SOUL, git configuration, then `GIT_AUTHOR_EMAIL`. Missing identity saves locally and exits 2 unless explicitly anonymous. Transport failure saves the full report under the user state directory and normally exits 0 with JSON `ok: false`.

Therefore process success does not mean report delivery. The inspected implementation contains neither a fallback replay worker nor durable root-cause deduplication; “one report per root cause” is an agent instruction. The private/safe classification comes from the contribution contract: the transport itself does not redact sensitive body text. [Tests](https://github.com/zalando-slt/slt-agentic-marketplace/blob/8053d444633179c823db27f0fa98d4b834a1e826/tests/test_report.py) cover fallback preservation, HTTP 413 retry, identity precedence/refusal, anonymous submission, and severity tolerance. They make these mechanics more than aspirational prose.

### 5. Helpers provide observation, bounded repair, and instruction authoring

[Healthcheck](https://github.com/zalando-slt/slt-agentic-marketplace/blob/8053d444633179c823db27f0fa98d4b834a1e826/plugins/helpers/skills/z-healthcheck/SKILL.md) inventories installed plugins, checks versions before probes, examines dependencies and credentials, verifies the Google tool catalogue and loaded MCP tools, then prints PASS/FAIL/SKIP plus remediations. Absent plugins are SKIP. Lite is the default; full end-to-end execution requires the documented trigger. Repairs require agreement to named commands, get one attempt each, and re-check only failed probes. It explicitly says healthy connectivity cannot establish answer correctness.

[Update-plugins](https://github.com/zalando-slt/slt-agentic-marketplace/blob/8053d444633179c823db27f0fa98d4b834a1e826/plugins/helpers/skills/z-update-plugins/SKILL.md) reuses baseline version comparison/migration handling across installed plugins, refreshes metadata once, updates laggards, and returns previous/latest/result rows. This closes the distribution leg: merged knowledge can affect subsequent runs.

[Writing-skills](https://github.com/zalando-slt/slt-agentic-marketplace/blob/8053d444633179c823db27f0fa98d4b834a1e826/plugins/helpers/skills/z-writing-skills/SKILL.md) explicitly assigns repeatable API/authentication/build work to scripts and source selection, content creation, and quality assessment to agent judgement. It requires conditional reading and proportionate verification. Its suggested blind execution trials measure where a procedure fails; they are an authoring recommendation, not an automatic CI evaluation system.

### 6. The data skill makes the deterministic/judgement boundary concrete

[z-data-insights](https://github.com/zalando-slt/slt-agentic-marketplace/blob/8053d444633179c823db27f0fa98d4b834a1e826/plugins/zalando-data-extended/skills/z-data-insights/SKILL.md) routes conceptual questions directly to documents, known sources to SQL planning, and ambiguous questions to discovery. Scripts perform table search, access verification, and read-only SQL transport. The agent chooses business definitions, grain, numerator/denominator, joins, and filters; checks completeness and plausible scale; and explains confidence using the weakest source. It classifies durable documentation gaps separately from one-off results. This is an intent evaluator with deterministic instruments, not an LLM replacing every function.

The [data contribution instructions](https://github.com/zalando-slt/slt-agentic-marketplace/blob/8053d444633179c823db27f0fa98d4b834a1e826/.github/instructions/zalando-data.instructions.md) constrain what learning becomes shared: indexed domain/table/metric files, table ownership/grain, official column descriptions, caveats, executable query patterns, a 200-line table-document cap, and same-PR governance updates. They also require conventions at the source-selection point, routing for ambiguous business vocabulary, and contradiction sweeps against runnable SQL. Their reported behavioural measurements are maintainer-recorded evidence, not experiments reproduced in this research.

### 7. The contribution contract is partly executable

[Global instructions](https://github.com/zalando-slt/slt-agentic-marketplace/blob/8053d444633179c823db27f0fa98d4b834a1e826/.github/copilot-instructions.md) and [CONTRIBUTING](https://github.com/zalando-slt/slt-agentic-marketplace/blob/8053d444633179c823db27f0fa98d4b834a1e826/CONTRIBUTING.md) require source worktrees, no cache edits, upstream-based branches, topic PRs, plugin version bumps, labels, and migrations for breaking changes. `.github/instructions/` scopes Google Workspace, Jira, Linear, slidekit, and data rules. Root AGENTS/CLAUDE and Claude rules symlink to the same sources. [Instruction tests](https://github.com/zalando-slt/slt-agentic-marketplace/blob/8053d444633179c823db27f0fa98d4b834a1e826/tests/test_instruction_files.py) enforce symlinks, matching `applyTo`/`paths`, and globs that actually match tracked files.

The [Makefile](https://github.com/zalando-slt/slt-agentic-marketplace/blob/8053d444633179c823db27f0fa98d4b834a1e826/Makefile) checks frontmatter, manifests, skill prefixes, baseline equality, version increments, Markdown, references, Python compatibility, and functional regressions. [Frontmatter tests](https://github.com/zalando-slt/slt-agentic-marketplace/blob/8053d444633179c823db27f0fa98d4b834a1e826/tests/test_skill_frontmatter.py) parse YAML and require name/description; [domain tests](https://github.com/zalando-slt/slt-agentic-marketplace/blob/8053d444633179c823db27f0fa98d4b834a1e826/tests/test_domain_structure.py) check overview naming and selected headings. These do not enforce the entire prose contract or business truth.

CDP runs `test_ci`, adding links when lychee installation succeeds; some local tools skip when unavailable. Credential-dependent metric/dashboard checks are outside both `test_ci` and `test_all`. Consequently “tests pass” must name coverage and skips. The repository documents PR approval, but local files cannot establish live branch-protection settings or prove that every merged PR received human review.

### 8. History shows learning and correction, with explicit counting limits

Counts use `git log --format=... HEAD -- <pathspec>` and the same command with `--no-merges`; default path-history simplification applies. Contributors are commit authors, excluding co-author trailers and reviewers. The historical docs pathspec is `:(glob)plugins/zalando-data-extended/**/docs/**`, covering renamed skill directories without claiming complete pre-plugin ancestry. Sources: [INSTALL history](https://github.com/zalando-slt/slt-agentic-marketplace/commits/8053d444633179c823db27f0fa98d4b834a1e826/INSTALL.md) and [plugin history](https://github.com/zalando-slt/slt-agentic-marketplace/commits/8053d444633179c823db27f0fa98d4b834a1e826/plugins/zalando-data-extended).

| Scope | Commits / non-merge | Authors | Earliest included author date |
| --- | ---: | --- | --- |
| INSTALL.md, current path | 108 / 98 | 6 identities | 2026-07-17 |
| INSTALL_DEPENDENCIES.md | 27 / 26 | 4 identities | 2026-07-22 |
| Data docs, current z-data-insights path | 137 / 122 | 6 human names + 1 bot | 2026-08-25 |
| Data docs, historical skill paths | 219 / 191 | 13 human names + 1 bot | 2026-07-22 |

Historical docs have 15 distinct name/email pairs because one human appears with two email representations. Alejandro accounts for 186 of 219 commits; the bot has four. This demonstrates multiple contributors, not evenly distributed maintenance. The current docs tree has 194 Markdown files; file count alone is not quality evidence.

Concrete samples:

- **Windows feedback:** Alexander Lepeshkin's [August 21 commit](https://github.com/zalando-slt/slt-agentic-marketplace/commit/7b883235a8bbfcb1ad93a61c729b3d790f3be349) explicitly records a first-time Windows setup encountering undocumented blockers. It adds forced TLS 1.2, npm shim guidance, long-path configuration, Git Bash validators, and then-current Windows runtime adaptations. [Same-day consolidation](https://github.com/zalando-slt/slt-agentic-marketplace/commit/c7d728b59b8492ad2df2095e0173ea0699132ae9) folds the platform instructions into one bootstrap. The [September 3 correction](https://github.com/zalando-slt/slt-agentic-marketplace/commit/29c3a2993600250bef7ce6383b26fbd579383e4c) rejects fragile `fcntl` shimming and gates unsupported zllm/Sunrise off Windows while preserving Databricks functionality. Reconciliation sometimes means narrowing the supported intent.
- **Knowledge corrected twice:** Soren Hoj Thomsen's [gift-card source correction](https://github.com/zalando-slt/slt-agentic-marketplace/commit/974fe3d044f2ef3058e16e628931958f36197305) replaces misleading redemption signals with a documented usable source. His [subsequent correction](https://github.com/zalando-slt/slt-agentic-marketplace/commit/6352ea9b143176c7e5e8e0b31735f5fd4b0603cf) admits an erroneous grain assumption and changes MAX to SUM after validation. The lesson is error correction, not proof that contributed knowledge is automatically true.
- **Report-linked contribution:** Alberto Rey Villaverde's [SEO addition](https://github.com/zalando-slt/slt-agentic-marketplace/commit/bd872b573fb81b6f0316eb35f5bd9121992701f6) carries report IDs `b28718`, `04dbf2`, and `5d33d1`; adds authoritative-versus-partial GSC source guidance, ratio weighting and traffic-comparability caveats; updates routing/governance; and bumps the plugin. This is strong traceability evidence, although private report contents and consent transcripts were not inspected.
- **Evaluation feeds the spec:** [Four September knowledge fixes](https://github.com/zalando-slt/slt-agentic-marketplace/commit/57f449948091a3ede4fd1ec8bbbf0133af2f3e6e) explicitly attribute forecast-source, reporting-basis, and routing improvements to evaluation probes. Learning comes from both real use and deliberate tests.

### 9. Drift detection already exists; a universal controller does not

[delivery.yaml](https://github.com/zalando-slt/slt-agentic-marketplace/blob/8053d444633179c823db27f0fa98d4b834a1e826/delivery.yaml) schedules weekly metric-term refreshes and monthly dashboard/usage refreshes. [propose-refresh-pr.sh](https://github.com/zalando-slt/slt-agentic-marketplace/blob/8053d444633179c823db27f0fa98d4b834a1e826/scripts/ci/propose-refresh-pr.sh) restricts operation to main, suppresses another proposal when a matching open PR exists, runs the generator, skips unchanged output, bumps the plugin version, and proposes changed content through a GitHub App with reviewer requests. Missing/renamed dashboards remain editorial decisions. [Bot-authored history](https://github.com/zalando-slt/slt-agentic-marketplace/commit/bd3bbe3a90e41bd0e6ae89971d5e5d3abe5235c6) confirms refresh output entered the inspected history.

This is an existing narrow observe/diff/propose loop. It does not continuously reconcile arbitrary user intent. Scheduled PR creation also differs from interactive reporting: the job opens a proposal under its configured authority rather than asking a session user first.

### 10. Operator vocabulary: useful analogues and missing guarantees

This mapping is an interpretation of the mechanisms above, not a claim that the repository implements Kubernetes APIs.

| Term | Actual marketplace mechanism | Boundary / missing analogue |
| --- | --- | --- |
| **spec** | INSTALL, SKILL, scoped contribution rules, manifests, baseline template | Natural-language procedure and package versions; no typed desired-intent resource/generation |
| **status** | Health tables, auth JSON, report IDs, installed versions, fallback files | No unified persisted reconciliation status, observed generation, or resumable attempt record |
| **observe** | Dependency/credential probes, healthcheck, SQL, external refreshers | Mostly invocation-driven; selected scheduled observers exist |
| **diff** | Version comparison, generated-file comparison, semantic gap classification | Mechanical differences are reproducible; semantic differences depend on judgement |
| **act** | Install, authenticate, migrate, update, query, propose a patch | Bounded in prose; no general idempotency or transaction framework |
| **finalizer** | Mandatory end-of-run REPORT resembles a completion hook | No deletion finalizer, crash-safe cleanup obligation, or guaranteed execution after cancellation |
| **conditions** | PASS/FAIL/SKIP, auth states, answer confidence/blockers | No common persisted condition schema with reason, transition time, and generation |
| **owner** | User consenting to contribution; maintainers/reviewers merging; named data owners | No resource owner references, ownership-based cleanup, or durable approval authority |

There is **no general stage/lifecycle model**: install steps, fast/standard/discovery routes, and lite/full modes are branches, not stage-specific intent transitions. For upstream intent/harness changes, approval is the conversational consent plus PR process, not a first-class signed approval object. “Approval only via PR” must not erase browser authentication, healthcheck repair consent, or other runtime gates. Likewise “no persisted status” means no controller status, not no persisted files; “no drift detection” means no general intent-drift controller, not an absence of the concrete checks above. Sources: [baseline](https://github.com/zalando-slt/slt-agentic-marketplace/blob/8053d444633179c823db27f0fa98d4b834a1e826/scripts/ci/skill-baseline-block.md), [contribution contract](https://github.com/zalando-slt/slt-agentic-marketplace/blob/8053d444633179c823db27f0fa98d4b834a1e826/CONTRIBUTING.md), and [refresh proposal implementation](https://github.com/zalando-slt/slt-agentic-marketplace/blob/8053d444633179c823db27f0fa98d4b834a1e826/scripts/ci/propose-refresh-pr.sh).

## Ideas to extract for intent-operator

- Separate the execution loop from instruction improvement: satisfy the current approved spec; record proposed spec changes without making them authoritative.
- Give deterministic probes JSON results with reason/evidence fields; let the agent interpret business ambiguity. Persist spec hash, observations, attempts, and conditions in one small run record.
- Turn REPORT into a harness completion hook with durable enqueue, explicit delivery status, and retry keys. Preserve the three-minute investigation budget and root-cause grouping.
- Bind approval to a concrete patch and spec revision. Reuse PR review initially; invalidate approval when the patch changes.
- Keep generated shared policy and narrowly scoped checks. Port the existing refresh-job pattern before inventing a universal watcher.

## Anti-patterns / things to avoid

- Calling prose a safety boundary. Current healthcheck permits shared `~/.mcp-auth` deletion after consent while INSTALL forbids it; healthcheck also names an outdated validator path. The baseline can update before healthcheck's own “do not update” step. These are real specification conflicts in the cited files.
- Assuming one document is internally coherent: dependency bootstrap forbids new winget installs globally but later offers winget for Databricks-only installation. A harness needs explicit precedence or executable policy for such decisions.
- Treating generation/tests as semantic proof. Identical REPORT text cannot ensure execution; valid headings cannot ensure correct SQL grain.
- Equating exit zero with success: report transport failure deliberately returns zero. Persist semantic outcomes.
- Advertising autonomous self-improvement. History supports reviewed shared maintenance, not verified automatic learning or universal convergence.

## Open questions

- Which failures must resume after interruption, and which user actions make retries unsafe?
- Who reconciles offline reports, and how are delivery, deduplication, and report-to-PR closure tracked?
- What live branch protections enforce human approval, beyond repository instructions and reviewer requests?
- Which stage transitions deserve distinct intent, rather than another conditional workflow branch?
- How should contradictory instructions be surfaced before execution, and which invariants belong in code?

## Candidate spikes

1. **Resumable install gate.** Hypothesis: minimal persisted conditions improve recovery without a workflow engine. In under one day, wrap three mocked prerequisite/install/verify steps with a JSON journal keyed by spec hash. Kill execution between actions. Confirm if restart probes reality and avoids duplicate mutation; refute if correctness still depends on recovering the conversation.
2. **Crash-safe retrospective.** Hypothesis: a completion hook plus outbox makes learning reliable. In under one day, implement local enqueue, root-cause keys, and a mocked sender with interruption/HTTP-error fixtures. Confirm one delivered record per key after restart; refute if loss or duplication remains ambiguous.
3. **Patch-bound approval.** Hypothesis: Git can be the first approval backend. In under one day, create a local patch proposal carrying report ID, base/spec hash, and validation evidence, with simulated approval. Confirm approved patches apply only to the approved revision; refute if changing the proposal preserves authority.
4. **Narrow drift-to-proposal loop.** Hypothesis: the refresh pattern generalizes to one more intent condition. In under one day, compare a mocked dependency capability catalogue to an approved snapshot and draft a correction. Confirm unchanged input creates nothing, changed input creates one proposal, and an open proposal suppresses duplicates; refute if drift is silently accepted or proposals accumulate.
