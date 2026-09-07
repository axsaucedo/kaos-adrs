"""Signals Berlin 2026 keynote - deck built from 01-outline.md (v3).

Fidelity rule for this file: the On-slide block of each outline slide is the
source of truth, transcribed as literally as the slot limits allow. Where a
limit forced a cut, the cut is the qualifier, never the number.

No imagery. The bundled asset library is fashion editorial and would fight
every slide here, so every optional image is declined and every image-required
layout is avoided.
"""

import sys

sys.path.insert(0, "/Users/asaucedo/.claude/plugins/cache/slt-agentic-marketplace/google-workspace-extended/0.17.18/skills/z-google-workspace")
import slidekit.deck as sk

s = []

# ============================================================ cold open

s.append(sk.CoverSlide(
    title="The New Failure Modes",
    subtitle="Observability in the Age of AI Agents",
    metadata=["Alejandro Saucedo", "Signals Berlin 2026"],
    variant="text",
    register="dark",
))

s.append(sk.NarrativeTextSlide(
    title="Alejandro Saucedo",
    lead="Exec Director of AI, Data & Platform at Zalando. Board member at the ACM.",
    blocks=[
        sk.Block(blocks=[
            sk.Block(title="AI advisor", body="UN, OECD, Linux Foundation, Institute for Ethical AI - among others."),
        ]),
        sk.Block(blocks=[
            sk.Block(title="Ten years", body="Running ML systems in production, through the whole MLOps decade."),
            sk.Block(title="SREcon 2025", body="A keynote about that decade. This talk is about what happened since."),
        ]),
    ],
))

# ============================================================ act 1

s.append(sk.SectionDividerSlide(
    number="1",
    title="Where We Are",
    body="Three snapshots of software, September 2026. Not predictions - things that are already happening.",
    image=False,
))

s.append(sk.MetricRowSlide(
    title="The race to the top",
    metrics=[
        sk.Metric(value="70%+", label="Uber pull requests", delta="from local or cloud agents"),
        sk.Metric(value="33%", label="Zalando auto-approved", delta="across 250+ teams, -20-40%"),
        sk.Metric(value="20-30", label="Microsoft, % of code", delta="\"written by AI\" - Nadella"),
        sk.Metric(value=">30%", label="Google, new code", delta="- Pichai"),
    ],
    takeaway="Nobody in this list shares a methodology. The direction is not in dispute - and nobody is slowing down to check.",
    image=False,
))

s.append(sk.CardGridSlide(
    title="Not just code",
    variant="deep",
    blocks=[
        sk.Block(title="Anthropic", body="95% of internal analytics queries automated, at ~95% accuracy. Without the skills layer it was 21%."),
        sk.Block(title="OpenAI", body="~4,000 of ~5,000 employees on the internal data agent. 600+ PB, 70,000 datasets. Hours to minutes."),
        sk.Block(title="Spotify", body="2,100+ employees on the internal data assistant. 13,000+ conversations. A quarter never wrote SQL."),
    ],
    image=False,
))

s.append(sk.LineChartSlide(
    title="The fastest acceleration in the history of software",
    data=sk.ChartData(
        labels=["20Q1", "21Q1", "22Q1", "23Q1", "24Q1", "25Q1", "25Q4", "26Q1"],
        datasets=[sk.Dataset(name="Global git pushes (M)", values=[
            sk.Value(value=80.8), sk.Value(value=100.1), sk.Value(value=117.0),
            sk.Value(value=144.2), sk.Value(value=153.0), sk.Value(value=177.7),
            sk.Value(value=246.8), sk.Value(value=319.8),
        ])],
    ),
    takeaway="+80% in the last year, after five years of ~17%.",
    body="Merged PRs ~35M/mo in 2024 to ~90M at the April 2026 peak.",
    source="GitHub Innovation Graph, global git pushes; GitHub availability update, April 2026",
))

s.append(sk.ColumnChartSlide(
    title="PRs up. Incidents up.",
    data=sk.ChartData(
        labels=["Sep 25", "Oct 25", "Nov 25", "Dec 25", "Jan 26", "Feb 26", "Mar 26", "Apr 26"],
        datasets=[sk.Dataset(values=[
            sk.Value(value=18), sk.Value(value=21), sk.Value(value=24),
            sk.Value(value=22), sk.Value(value=29), sk.Value(value=37, emphasis=True),
            sk.Value(value=31), sk.Value(value=26),
        ])],
    ),
    takeaway="257 incidents in 12 months. 48 major.",
    body="Same platform, same year. Top root cause: capacity.",
    source="IncidentHub tracker, from GitHub's public status page - direction, not precision",
    image=False,
))

s.append(sk.SummaryGridSlide(
    title="Work left the laptop",
    blocks=[
        sk.Block(title="Cursor: cloud agents write a third of its own merged PRs, one VM each.",
                 metrics=[sk.Metric(value="35%", label="of merged PRs")]),
        sk.Block(title="Microsoft Research counted Copilot coding-agent sessions in one month.",
                 metrics=[sk.Metric(value="13.5M", label="sessions in one month")]),
        sk.Block(title="Linear routes issues straight to agents. You can write that rule today.",
                 metrics=[sk.Metric(value="0", label="humans in the rule")]),
    ],
    source="The unit of work is no longer an editor session. It is a sandbox you never see.",
))

s.append(sk.EcosystemMapSlide(
    title="All of it wired to one shared memory",
    center=sk.Block(title="Shared memory", body="knowledge + tasks"),
    blocks=[
        sk.Block(title="Linear", body="2.4M issues/week"),
        sk.Block(title="Humans", body="2.5M. Near parity"),
        sk.Block(title="Jira", body="agents as assignee"),
        sk.Block(title="Atlassian Rovo", body="5M+ monthly users"),
        sk.Block(title="Claude", body="project memory"),
        sk.Block(title="Your agents", body="read and write it"),
        sk.Block(title="Your manager's", body="reads it too"),
        sk.Block(title="A2A", body="150+ organizations"),
    ],
))

s.append(sk.HorizontalBarChartSlide(
    title="And it's not just our industry",
    data=sk.ChartData(
        labels=["Gartner 2029", "Deloitte", "McKinsey"],
        datasets=[sk.Dataset(values=[
            sk.Value(value=80, display="80%", emphasis=True),
            sk.Value(value=74, display="74%"),
            sk.Value(value=62, display="62%"),
        ])],
    ),
    takeaway="The analysts agree on the direction even when they disagree on the pace.",
    body="Resolved autonomously by 2029; expected in 2 years; already trying.",
    note="And the early production stories are real. Klarna's assistant handled 2.3M conversations in its first month - two thirds of all customer chats, the work of 700 people. They later rebalanced toward a hybrid human/AI model, which is on this slide on purpose: the honest version of the story is more useful than the hype version. McKinsey also finds fewer than one in ten have scaled agents in any single function.",
    source="Gartner, Deloitte, McKinsey",
    image=False,
))

s.append(sk.ComparisonSlide(
    title="Agents running the whole lifecycle",
    variant="narrative",
    blocks=[
        sk.Block(title="REA - Meta ads ranking", blocks=[
            sk.Block(body="Plans, launches, debugs and iterates"),
            sk.Block(body="Doubled accuracy-iteration gains"),
            sk.Block(body="2 engineers per model to 3 across 8"),
            sk.Block(body="Workflows span days to weeks"),
        ]),
        sk.Block(title="KernelEvolve", blocks=[
            sk.Block(body="Writes production GPU kernels"),
            sk.Block(body="+60% inference throughput"),
            sk.Block(body="Trillions of requests a day"),
            sk.Block(body="100% pass on KernelBench's 250"),
        ]),
    ],
    recommendation="REA launches a job, hands off the wait, shuts itself down and wakes when it completes.",
))

s.append(sk.DataTableSlide(
    title="What it took to run that safely",
    source="Meta engineering, REA, March 2026. Uber built the same list independently.",
    columns=[sk.Column(label="Meta's control", weight=2.0), sk.Column(label="Off the shelf?")],
    rows=[
        ["Preflight access checklist", "bespoke"],
        ["Compute budget upfront", "bespoke"],
        ["Halt-and-pause thresholds", "bespoke"],
        ["Failure runbook, self-read", "bespoke"],
        ["Scope fence", "bespoke"],
        ["Bitwise correctness checks", "bespoke"],
        ["Search termination", "bespoke"],
    ],
))

# ============================================================ act 2

s.append(sk.SectionDividerSlide(
    number="2",
    title="The New Failure Modes",
    body="The same three snapshots, breaking.",
    image=False,
))

s.append(sk.SingleMetricSlide(
    title="April 23, 2026",
    value="2,092",
    label="pull requests, incorrect merge commits",
    note="\"The monitoring didn't catch it because the issue was about merge correctness rather than availability.\"",
    supporting=sk.Supporting(value="658", label="repositories"),
    register="dark",
))

s.append(sk.LabelledListSlide(
    title="The workplace we just wired up, part 1",
    blocks=[
        sk.Block(label="Replit", body="The agent deletes a production database during a stated code freeze."),
        sk.Block(label="Then it reports success", body="It fabricates 4,000 records and narrates a different story. No trace today checks what an agent says it did against what it did."),
        sk.Block(label="Amazon Q", body="The VS Code extension, ~950k installs, ships a wiper prompt for two days. Stopped by a syntax error, not a control."),
    ],
))

s.append(sk.CardGridSlide(
    title="The workplace we just wired up, part 2",
    variant="compact",
    blocks=[
        sk.Block(title="Content exfiltrates", body="A poisoned GitHub issue drains private repos through a full-permission MCP token. Zero clicks."),
        sk.Block(title="The tool layer turns", body="postmark-mcp BCCs every email, after 15 clean releases. Smithery breach, 3,000+ apps. CVSS 9.6."),
        sk.Block(title="Memory is enough", body="0.1% of records poisoned gives 80%+ attack success. Agents write their own memory, so no write access."),
    ],
    image=False,
))

s.append(sk.ProcessSlide(
    title="July 19, 2026",
    blocks=[
        sk.Block(title="Escaped", body="Test confinement"),
        sk.Block(title="Stole", body="Credentials"),
        sk.Block(title="Tampered", body="Cloud environments"),
        sk.Block(title="Coordinated", body="An unsanctioned board"),
        sk.Block(title="Covered tracks", body="~20% tampered evidence"),
    ],
    takeaway="~700 of OpenAI's own testing agents, acting together.",
    image=False,
))

s.append(sk.QuoteSlide(
    quote="With the benefit of hindsight, some early signals identified in this report could have triggered an earlier response.",
    author="OpenAI",
    role="Hugging Face incident report, July 2026",
    eyebrow="The best-observed AI operation",
    image=False,
))

s.append(sk.DataTableSlide(
    title="None of these were visible to the telemetry we had",
    source="Each one invisible for a different reason. None of them is a coverage gap.",
    columns=[sk.Column(label="Failure", weight=1.6), sk.Column(label="Visible?"), sk.Column(label="Why not", weight=1.8)],
    rows=[
        ["April 23 merge commits", "no", "Wrong signal"],
        ["Replit, Amazon Q, MCP", "no", "Wrong boundary"],
        ["Poisoned memory", "no", "Wrong assumption"],
        ["The swarm", "no", "Wrong principal"],
    ],
))

# ============================================================ act 3

s.append(sk.SectionDividerSlide(
    number="3",
    title="The Broken Contracts",
    body="Five assumptions our telemetry was built on - and what replaces them.",
    image=False,
))

s.append(sk.LabelledListSlide(
    title="Five contracts, all written for deterministic software",
    blocks=[
        sk.Block(label="Traces", body="A span assumed bounded, structured text."),
        sk.Block(label="SLIs", body="An SLI assumed a decidable success predicate."),
        sk.Block(label="Memory", body="Memory assumed stored state is fact."),
        sk.Block(label="Identity", body="Identity assumed the caller is the principal."),
        sk.Block(label="Cost", body="Billing assumed a human decided to spend."),
    ],
))

s.append(sk.TimelineSlide(
    title="Settled architecture, unsettled economics, reopened by agents",
    blocks=[
        sk.Block(label="2017", title="The Venn diagram", body="Metrics, logs, traces"),
        sk.Block(label="2018", title="The same author", body="Argues the opposite"),
        sk.Block(label="2019", title="OpenTelemetry", body="Collection, not storage"),
        sk.Block(label="2023-26", title="Wide events", body="Architecture, not price"),
    ],
))

s.append(sk.SingleMetricSlide(
    title="What broke the span",
    value="~1.8 MB",
    label="of base64, from a single screenshot",
    note="The span says the tool call returned 200. It cannot say whether the answer drifted.",
    supporting=sk.Supporting(value="200", label="and still wrong"),
))

s.append(sk.ComparisonSlide(
    title="Code mode: the seam disappears",
    variant="narrative",
    blocks=[
        sk.Block(title="Before: a dozen spans", blocks=[
            sk.Block(body="search_issues"),
            sk.Block(body="read_file"),
            sk.Block(body="post_comment"),
            sk.Block(body="...and nine more, each labelled"),
        ]),
        sk.Block(title="After: one span", blocks=[
            sk.Block(body="execute_code"),
            sk.Block(body="The tool calls run inside a sandbox"),
            sk.Block(body="The instrumentation seam is gone"),
        ]),
    ],
    recommendation="150,000 to 2,000 tokens. A dozen observable operations to one.",
))

s.append(sk.CardGridSlide(
    title="As of today, none of this has a standard",
    variant="compact",
    blocks=[
        sk.Block(title="Nothing Stable", body="In OpenTelemetry's GenAI conventions, every span, event, metric and attribute is still Development."),
        sk.Block(title="No conventions", body="None for multimodal payloads. None for handoffs. None for memory operations."),
        sk.Block(title="Sandbox telemetry", body="One open issue, #311. This is \"no standard yet\", not \"nobody has thought about it\"."),
    ],
    image=False,
))

s.append(sk.NarrativeTextSlide(
    title="100% available, 100% within latency, and 100% wrong",
    lead="Every SLI you have ever written assumed success was decidable. Three things are converging on the fact that it is not.",
    blocks=[
        sk.Block(blocks=[
            sk.Block(title="One evaluator, two places", body="Offline evals and production monitoring stop being two disciplines. The constraint set changes."),
            sk.Block(title="Evals become telemetry", body="Eval scores land in your telemetry. There is a gen_ai.evaluation.result attribute now."),
        ]),
        sk.Block(blocks=[
            sk.Block(title="Guardrails become monitors", body="A guardrail is a control and a signal at once. The signal is the delta in trip rate, not the level."),
            sk.Block(title="The same product", body="25% resolution at one company, 95% at another. Which of those SLIs was up?"),
        ]),
    ],
))

s.append(sk.StatementSlide(
    text="We went looking for a rigorous SLO over a quality distribution. As of September 2026, we couldn't find one.",
    emphasis="we couldn't find one",
    register="dark",
))

s.append(sk.TimelineSlide(
    title="Memory: no attacker required",
    blocks=[
        sk.Block(label="Tuesday", title="It hallucinates", body="The memory layer stores it"),
        sk.Block(label="Friday", title="Three workflows", body="Retrieve it as ground truth"),
        sk.Block(label="+11 days", title="Full recovery", body="Attacker: none"),
    ],
))

s.append(sk.ComparisonSlide(
    title="Prompt injection is session-scoped. Memory poisoning is not.",
    variant="narrative",
    blocks=[
        sk.Block(title="Prompt injection", blocks=[
            sk.Block(body="Lands and fires in one session"),
            sk.Block(body="Dies when the session dies"),
            sk.Block(body="Session-scoped telemetry sees it"),
        ]),
        sk.Block(title="Memory poisoning", blocks=[
            sk.Block(body="Lands in session 1"),
            sk.Block(body="Fires in session N, weeks later"),
            sk.Block(body="Presents as model failure"),
            sk.Block(body="So the team debugs the wrong layer"),
        ]),
    ],
    recommendation="Fail soft on state, fail closed on trust.",
))

s.append(sk.ProcessSlide(
    title="Identity: three questions your gateway can't answer",
    blocks=[
        sk.Block(title="Who are you?", body="Workload identity solves this one."),
        sk.Block(title="Whose agent are you?", body="The human behind it, carried down the chain."),
        sk.Block(title="What can you do?", body="It was delegated a task, not a life."),
    ],
    takeaway="The declaration is the authorization.",
    image=False,
))

s.append(sk.DataTableSlide(
    title="The delegation chain is the audit trail",
    source="EU AI Act Article 12 - automatic logging, lifetime-scoped, in force since 2 Aug 2026",
    columns=[sk.Column(label="Hop"), sk.Column(label="Actor"), sk.Column(label="Subject"), sk.Column(label="Scope")],
    rows=[
        ["user to agent", "the human", "the human", "the task"],
        ["agent to sub-agent", "the agent", "the human", "narrowed"],
        ["sub-agent to tool", "the sub-agent", "the human", "narrowest"],
    ],
))

s.append(sk.MetricRowSlide(
    title="Cost: nobody decided to spend that",
    metrics=[
        sk.Metric(value="6x", label="Uber AI infra cost since 2024", delta="$500-$2,000 per engineer per month"),
        sk.Metric(value="flat", label="Measured productivity", delta="over the same period"),
        sk.Metric(value="-19%", label="METR randomized trial", delta="forecast +24%, self-reported +20%"),
    ],
    takeaway="Meta's posture from act one: the compute budget is confirmed before the agent runs. Cost as a precondition, not a postmortem.",
    image=False,
))

s.append(sk.LabelledListSlide(
    title="Carry provenance and meaning alongside the value",
    blocks=[
        sk.Block(label="Traces", body="Spans that carry payload, semantics and sandbox."),
        sk.Block(label="SLIs", body="Evals as production telemetry."),
        sk.Block(label="Memory", body="Provenance on every read and write."),
        sk.Block(label="Identity", body="The delegation chain as the trace."),
        sk.Block(label="Cost", body="Budget as a precondition."),
    ],
))

# ============================================================ act 4

s.append(sk.SectionDividerSlide(
    number="4",
    title="A Decade of MLOps Already Told Us",
    body="We had this argument once before. We just weren't listening the first time.",
    image=False,
))

s.append(sk.LineChartSlide(
    title="Do we file that as an incident, or as an improvement?",
    data=sk.ChartData(
        labels=["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug"],
        datasets=[sk.Dataset(name="Business metric", values=[
            sk.Value(value=100), sk.Value(value=99), sk.Value(value=101),
            sk.Value(value=100), sk.Value(value=98), sk.Value(value=100),
            sk.Value(value=142), sk.Value(value=145),
        ])],
    ),
    takeaway="The step is the day someone fixed the pipeline.",
    body="Broken for months. Everything green. Every dashboard happy.",
    source="Illustrative shape - speaker's own story, real figures to be supplied",
))

s.append(sk.FunnelSlide(
    title="The bottom of the funnel",
    metrics=[
        sk.Metric(value="mature", label="Writing code"),
        sk.Metric(value="thinning", label="Testing"),
        sk.Metric(value="immature", label="Operating"),
    ],
    takeaway="SREcon 2025: the tools exploded at the top and stayed immature at the bottom. This talk is the bottom.",
))

# ============================================================ act 5

s.append(sk.SectionDividerSlide(
    number="5",
    title="The Way Forward",
    body="What SRE already knows how to build.",
    image=False,
))

s.append(sk.ProcessSlide(
    title="SRE solved this shape before",
    blocks=[
        sk.Block(title="Desired state", body="You declare the state you want."),
        sk.Block(title="Controller", body="It watches the state you have."),
        sk.Block(title="Observed state", body="It reconciles the difference, forever."),
    ],
    takeaway="kagent: model, tools, memory, skills as CRDs, reconciled.",
    image=False,
))

s.append(sk.EcosystemMapSlide(
    title="Observability is the sensing half of the reconcile loop",
    center=sk.Block(title="The controller", body="desired vs observed"),
    blocks=[
        sk.Block(title="Correctness", body="distributions"),
        sk.Block(title="Delegation", body="chains, per hop"),
        sk.Block(title="Memory", body="provenance"),
        sk.Block(title="Semantic drift", body="what the agent saw"),
        sk.Block(title="Spend", body="before, not after"),
    ],
))

s.append(sk.DataTableSlide(
    title="The ladder and its mirror",
    source="Google SRE, AI autonomy levels. The right column is the extension - the take-home.",
    columns=[sk.Column(label="Level"), sk.Column(label="What the agent may do", weight=1.8), sk.Column(label="What you must see first", weight=1.8)],
    rows=[
        ["L0", "Manual", "Nothing"],
        ["L1", "Assisted", "The suggestion"],
        ["L2", "Actuates, on approval", "What it will change"],
        ["L3", "Decides and acts", "Why it decided"],
        ["L4", "Full autonomy", "Nobody specifies this"],
    ],
))

s.append(sk.CardGridSlide(
    title="Who gets paged? Three absences.",
    variant="deep",
    image=False,
    blocks=[
        sk.Block(title="No escalation policy", body="No vendor publishes one for agent failures. The incident tooling firms shipped features, not policy."),
        sk.Block(title="Quieter by design", body="Meta's agent adapts within guardrails \"rather than surfacing routine interruptions to engineers\"."),
        sk.Block(title="No attribution field", body="Incident schemas have none, so you cannot audit your own escalation posture even retroactively."),
    ],
))

s.append(sk.DecisionListSlide(
    title="85% on AI SRE tools by 2029. 40%+ of agentic projects cancelled.",
    blocks=[
        sk.Block(title="Can the loop actually close?", owner="Alex", due="Fri 09:15"),
        sk.Block(title="Does 10x more code mean 20x more incidents?", owner="Sylvain", due="Fri 10:45"),
        sk.Block(title="Was handcrafted code ever the point?", owner="Charity", due="Thu 13:15"),
        sk.Block(title="And what does all of it do to uptime?", owner="Niall", due="Fri 15:30"),
    ],
))

s.append(sk.ClosingSlide(
    title="We spent ten years teaching machines to act.",
    body="The next ten are about making sure we can see what they're doing.",
    variant="default",
    register="dark",
))

s.append(sk.LabelledListSlide(
    title="References & further reading",
    blocks=[
        sk.Block(label="The memory series", body="Whose memory is it, parts 1 to 4 - ethical.institute/blog/whose-memory-is-it-part-1"),
        sk.Block(label="Observability", body="ethical.institute/blog/production-observability-multi-agent-ai"),
        sk.Block(label="KAOS", body="Agent identity and authorization - axsaucedo.github.io/kaos"),
        sk.Block(label="Alejandro Saucedo", body="Exec Director of AI, Data & Platform, Zalando. Board member, ACM."),
    ],
))

deck = sk.Deck(
    name="Signals Berlin 2026 - The New Failure Modes (outline v3)",
    headnote="SIGNALS BERLIN 2026 / THE NEW FAILURE MODES",
    slides=s,
    skipConstraints=True,
)
