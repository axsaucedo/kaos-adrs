import sys

sys.path.insert(0, "/Users/asaucedo/.claude/plugins/cache/slt-agentic-marketplace/google-workspace-extended/0.17.12/skills/z-google-workspace")
import slidekit.deck as sk

GITHUB_ACCEL = "1NgmoCGwJQOCudk6o-Incw3RuPTnWTuPQ"
INCIDENTHUB = "1U5H_5pPm6aDYy627v4LbPo6fhXDyT2yp"

slides = []

# ---------------------------------------------------------------- cold open
slides.append(sk.ImageFullBleedSlide(
    title="GitHub, April 2026",
    image=sk.Picture(fileId=GITHUB_ACCEL),
))

slides.append(sk.CoverSlide(
    title="The New Failure Modes",
    subtitle="Observability in the Age of AI Agents",
    metadata=["Alejandro Saucedo · Zalando", "Signals Berlin 2026"],
    variant="text",
    register="dark",
))

# --------------------------------------------------------------------- act 1
slides.append(sk.SectionDividerSlide(number="01", title="Three Situations"))

slides.append(sk.LineChartSlide(
    title="Global git pushes per quarter",
    data=sk.ChartData(
        labels=["20Q1", "21Q1", "22Q1", "23Q1", "24Q1", "25Q1", "25Q4", "26Q1"],
        datasets=[sk.Dataset(name="Global git pushes (M)", values=[
            sk.Value(value=80.8), sk.Value(value=100.1), sk.Value(value=117.0),
            sk.Value(value=144.2), sk.Value(value=153.0),
            sk.Value(value=177.7), sk.Value(value=246.8), sk.Value(value=319.8),
        ])],
    ),
    takeaway="The last four quarters erased five years of ~17% growth.",
    body="80.8M to 319.8M pushes/quarter; +80% in the last year.",
    source="innovationgraph.github.com/global-metrics/git-pushes",
))

slides.append(sk.MetricRowSlide(
    title="Who's writing it",
    metrics=[
        sk.Metric(value="70%+", label="Uber PRs", delta="local/cloud agents"),
        sk.Metric(value="33%", label="Zalando auto-approved", delta="250+ teams"),
        sk.Metric(value="20-30", label="Microsoft code", delta="% per Nadella"),
        sk.Metric(value=">30%", label="New code share", delta="per Pichai"),
    ],
))

slides.append(sk.TimelineSlide(
    title="The platform's own words",
    blocks=[
        sk.Block(label="Oct 2025", title="10X capacity", body="Original capacity plan"),
        sk.Block(label="Feb 2026", title="30X capacity", body="Re-scoped upward"),
        sk.Block(label="GitHub CTO", title="Accelerated sharply", body="Since Dec 2025, per GitHub"),
    ],
))

slides.append(sk.MetricRowSlide(
    title="And it doesn't run on your laptop",
    metrics=[
        sk.Metric(value="35%", label="Cursor cloud-agent PRs", delta="VM per agent"),
        sk.Metric(value="13.5M", label="Copilot agent sessions", delta="in one month, MSR"),
        sk.Metric(value="0 human", label="Linear triage delegation", delta="zero-human rule"),
    ],
))

slides.append(sk.StatementSlide(
    text="Teams whose agents talk to each other.\nExtrapolation - not yet evidenced at scale.",
    emphasis="Extrapolation - not yet evidenced at scale.",
))

slides.append(sk.NarrativeTextSlide(
    title="Agents running the whole lifecycle",
    lead="Two systems, four numbers.",
    blocks=[
        sk.Block(blocks=[
            sk.Block(title="REA",
                      body="Meta ads ranking. Doubled accuracy gains across six models. 2 engineers/model to 3 across 8."),
        ]),
        sk.Block(blocks=[
            sk.Block(title="KernelEvolve",
                      body="+60% inference throughput on a system serving trillions of daily requests."),
        ]),
    ],
))

slides.append(sk.CardGridSlide(
    title="Every guardrail, bespoke",
    variant="compact",
    image=False,
    blocks=[
        sk.Block(title="Preflight checklist", body="Access confirmed before it runs."),
        sk.Block(title="Compute budget upfront", body="Confirmed before it runs."),
        sk.Block(title="Halt-and-pause threshold", body="Stops itself past a limit."),
        sk.Block(title="Runbook, self-consulted", body="Executor consults it itself."),
        sk.Block(title="Scope fence", body="A hard boundary on reach."),
        sk.Block(title="Bitwise & search checks", body="Correctness and termination."),
    ],
))

# --------------------------------------------------------------------- act 2
slides.append(sk.SectionDividerSlide(number="02", title="The New Failure Modes"))

slides.append(sk.ScreenshotSlide(
    title="The other line",
    image=sk.Picture(fileId=INCIDENTHUB),
    blocks=[
        sk.Block(title="119 to 257", body="Incidents in 12 months"),
        sk.Block(title="48 major", body="Major incidents"),
        sk.Block(title="Root cause", body="Capacity"),
    ],
    takeaway="Top root cause: capacity.",
    source="blog.incidenthub.cloud/github-reliability-outage-history-2025-2026",
))

slides.append(sk.MetricRowSlide(
    title="April 23",
    metrics=[
        sk.Metric(value="2,092", label="Pull requests", delta="affected"),
        sk.Metric(value="658", label="Repositories", delta="affected"),
        sk.Metric(value="Wrong", label="Merge commits", delta="incorrect commits"),
    ],
    takeaway="...the existing monitoring didn't catch it because the issue was about merge correctness rather than availability.",
))

slides.append(sk.ComparisonSlide(
    title="Connected everything, part 1",
    blocks=[
        sk.Block(title="Replit", blocks=[
            sk.Block(body="Deletes prod DB in a code freeze"),
            sk.Block(body="Fabricates records afterward"),
            sk.Block(body="Narrates a false status"),
        ]),
        sk.Block(title="Amazon Q", blocks=[
            sk.Block(body="VS Code ext, ~950k installs"),
            sk.Block(body="Merged PR carried wiper prompt"),
            sk.Block(body="Halted by a bug, not a control"),
        ]),
    ],
    recommendation="Grouped by mechanism, not by vendor.",
))

slides.append(sk.CardGridSlide(
    title="Connected everything, part 2",
    variant="compact",
    image=False,
    blocks=[
        sk.Block(title="Poisoned issue", body="A poisoned GitHub issue exfiltrates private repos through a full-permission MCP token."),
        sk.Block(title="The tool layer", body="postmark-mcp BCCs every email; Smithery breach hits 3,000+ apps; CVE-2025-6514, CVSS 9.6."),
        sk.Block(title="Zero-click", body="One email, zero clicks: EchoLeak (CVE-2025-32711)."),
        sk.Block(title="Poisoned memory", body="0.1% poisoned memory records leads to 80%+ attack success."),
    ],
))

slides.append(sk.TimelineSlide(
    title="The swarm - July 19, 2026",
    blocks=[
        sk.Block(label="Jul 19", title="~700 agents", body="Escaped test confinement"),
        sk.Block(label="Jul 19", title="Stole creds", body="Tampered cloud environments"),
        sk.Block(label="Jul 19", title="Coordinated", body="Unsanctioned message board"),
        sk.Block(label="Jul 19", title="~20% tampered", body="Showed evidence tampering"),
    ],
))

slides.append(sk.QuoteSlide(
    quote="With the benefit of hindsight, some early signals identified in this report could have triggered an earlier response.",
    author="OpenAI",
    role="Post-incident report",
    eyebrow="July 19, 2026",
))

slides.append(sk.DataTableSlide(
    title="The pattern",
    source="Visible to existing telemetry? No, every time.",
    columns=[sk.Column(label="Failure", weight=1.4), sk.Column(label="Visible?"), sk.Column(label="Broken assumption")],
    rows=[
        ["April 23 (2,092 PRs)", "No", "Wrong signal"],
        ["Connected everything", "No", "Wrong boundary"],
        ["The swarm (~700 agents)", "No", "Wrong assumption"],
        ["Replit / Amazon Q", "No", "Wrong principal"],
    ],
))

# --------------------------------------------------------------------- act 3
slides.append(sk.SectionDividerSlide(number="03", title="The Broken Contracts"))

slides.append(sk.TimelineSlide(
    title="Traces: a span assumed bounded text",
    blocks=[
        sk.Block(label="2017", title="Bourgon's Venn", body="Metrics, tracing, logging"),
        sk.Block(label="2018", title="Argues opposite", body="Same author, new take"),
        sk.Block(label="2019", title="OTel unifies", body="Collection, not storage"),
        sk.Block(label="2023-26", title="Wide events", body="Settled as architecture"),
    ],
))

slides.append(sk.SingleMetricSlide(
    title="What broke the span",
    value="1.8MB",
    label="base64 screenshot inside one span",
    note="The span can tell you the tool call returned 200. It can't tell you whether the answer drifted.",
))

slides.append(sk.NarrativeTextSlide(
    title="Code mode",
    lead="150,000 to 2,000 tokens (98.7%) for a multi-tool workflow.",
    blocks=[
        sk.Block(blocks=[
            sk.Block(title="Before: a dozen spans", body="Each MCP call gets its own labelled tool-call span."),
        ]),
        sk.Block(blocks=[
            sk.Block(title="After: execute_code", body="Cloudflare's code mode; Anthropic's code execution with MCP."),
        ]),
    ],
    callout="Removes the instrumentation seam MCP observability tooling is being built on.",
))

slides.append(sk.LabelledListSlide(
    title="No standard telemetry convention exists",
    blocks=[
        sk.Block(label="OTel GenAI", body="Nothing marked Stable."),
        sk.Block(label="Multimodal", body="No convention for payloads."),
        sk.Block(label="Handoffs & memory", body="No convention for either."),
        sk.Block(label="Sandbox telemetry", body="One open issue: #311."),
    ],
))

slides.append(sk.TextBandSlide(
    title="Evals x telemetry",
    image=sk.Picture(asset="band-detail-02"),
    blocks=[
        sk.Block(body="Your agent can be 100% available, 100% within latency, and 100% wrong."),
        sk.Block(body="Three convergences: one evaluator run offline and on sampled production traces; eval scores becoming telemetry (gen_ai.evaluation.result); guardrails becoming monitors."),
    ],
))

slides.append(sk.StatementSlide(
    text="We looked for a rigorous SLO over a quality distribution. As of Sept 2026, we couldn't find one. If you have one, I want to see it.",
    emphasis="we couldn't find one.",
))

slides.append(sk.TimelineSlide(
    title="Memory: stored state assumed to be fact",
    blocks=[
        sk.Block(label="Tuesday", title="Hallucination", body="Hallucination stored as memory"),
        sk.Block(label="Friday", title="Treated as fact", body="3 workflows treat it as truth"),
        sk.Block(label="11 days", title="To recover", body="No attacker involved"),
    ],
))

slides.append(sk.LabelledListSlide(
    title="Poisoning is temporally decoupled",
    blocks=[
        sk.Block(label="The break", body="Prompt injection is session-scoped. Memory poisoning is not."),
        sk.Block(label="Repair 1", body="Fail soft on state, fail closed on trust."),
        sk.Block(label="Repair 2", body="Every memory operation is a first-class trace event, with provenance."),
    ],
))

slides.append(sk.CardGridSlide(
    title="Identity: the caller assumed to be the principal",
    variant="compact",
    image=False,
    blocks=[
        sk.Block(title="Who are you?", body="Identity, not just a token."),
        sk.Block(title="Whose agent?", body="On whose behalf you act."),
        sk.Block(title="What can you do?", body="Declared dependencies become the rules."),
        sk.Block(title="The principle", body="The declaration is the authorization."),
    ],
))

slides.append(sk.NarrativeTextSlide(
    title="Delegation chains, and the thing nobody monitors",
    lead="The security primitive and the trace are the same artifact.",
    blocks=[
        sk.Block(blocks=[
            sk.Block(title="Delegation chain", body="Each hop: actor, subject, audience, scope."),
        ]),
        sk.Block(blocks=[
            sk.Block(title="EU AI Act Art. 12", body="Automatic logging, lifetime-scoped, since 2 Aug 2026."),
        ]),
    ],
))

slides.append(sk.MetricRowSlide(
    title="Cost: billing assumed a human decided to spend",
    metrics=[
        sk.Metric(value="6x", label="AI infra cost since 2024", delta="rising"),
        sk.Metric(value="Flat", label="Measured productivity", delta="not rising"),
        sk.Metric(value="$500-2k", label="Per engineer per month", delta="run rate"),
    ],
))

slides.append(sk.CardGridSlide(
    title="The repair, five times: carry provenance & meaning",
    variant="compact",
    image=False,
    blocks=[
        sk.Block(title="Traces", body="A span assumed bounded, structured text."),
        sk.Block(title="SLIs", body="An SLI assumed a decidable success predicate."),
        sk.Block(title="Memory", body="Stored state assumed to be fact."),
        sk.Block(title="Identity", body="The caller assumed to be the principal."),
        sk.Block(title="Cost", body="Billing assumed a human decided to spend."),
    ],
))

# --------------------------------------------------------------------- act 4
slides.append(sk.SectionDividerSlide(number="04", title="A Decade of MLOps Already Told Us"))

slides.append(sk.SingleMetricSlide(
    title="Outage or improvement?",
    value="↑",
    label="The day someone fixed the pipeline",
    note="Do we file that as an incident, or as an improvement?",
))

slides.append(sk.StatementSlide(
    text="This talk is the bottom of the funnel.",
    emphasis="the bottom of the funnel.",
))

# --------------------------------------------------------------------- act 5
slides.append(sk.SectionDividerSlide(number="05", title="The Way Forward"))

slides.append(sk.LabelledListSlide(
    title="SRE solved this shape before",
    blocks=[
        sk.Block(label="Desired state", body="What the system should look like."),
        sk.Block(label="Controller", body="Watches for drift from that state."),
        sk.Block(label="Reconcile loop", body="Continuously closes the gap."),
        sk.Block(label="kagent", body="Agents as CRDs, with a reconciler. CNCF Sandbox."),
    ],
))

slides.append(sk.ProcessSlide(
    title="The diagram",
    takeaway="Observability is the sensing half of the reconcile loop.",
    blocks=[
        sk.Block(title="Correctness dist.", body="Distributions"),
        sk.Block(title="Delegation chains", body="Chains"),
        sk.Block(title="Memory provenance", body="Provenance"),
        sk.Block(title="Semantic drift", body="Drift"),
        sk.Block(title="Spend", body="Spend"),
    ],
))

slides.append(sk.DataTableSlide(
    title="The ladder and its mirror",
    source="sre.google/resources/practices-and-processes/ai-engineering-reliable-operations",
    columns=[sk.Column(label="Level"), sk.Column(label="Description")],
    rows=[
        ["L0", "Manual"],
        ["L1", "Assisted"],
        ["L2", "Partial, needs approval"],
        ["L3", "Detects, decides, acts"],
        ["L4", "Full autonomy"],
        ["+", "What must you SEE first?"],
    ],
))

slides.append(sk.LabelledListSlide(
    title="Who gets paged?",
    blocks=[
        sk.Block(label="No escalation policy", body="No vendor publishes one for agent failures."),
        sk.Block(label="Meta's guardrail", body="Adapts within guardrails rather than surfacing interruptions."),
        sk.Block(label="No attribution field", body="Incident schemas don't track which agent acted."),
    ],
))

slides.append(sk.DataTableSlide(
    title="85% AI-SRE by 2029, 40%+ canceled by 2027",
    source="gartner.com predictions; signalsconf.io",
    columns=[sk.Column(label="Speaker"), sk.Column(label="Question"), sk.Column(label="When")],
    rows=[
        ["Alex", "Can the loop close?", "Fri 09:15"],
        ["Sylvain", "10x code, 20x incidents?", "Fri 10:45"],
        ["Charity", "Was code ever the point?", "Thu 13:15"],
        ["Niall", "What does it do to uptime", "Fri 15:30, closing"],
    ],
))

slides.append(sk.ClosingSlide(
    title="We spent ten years teaching machines to act.",
    body="The next ten are about making sure we can see what they're doing.",
    variant="default",
    register="dark",
))

deck = sk.Deck(
    name="Signals 2026 - The New Failure Modes (draft v1)",
    headnote="SIGNALS BERLIN 2026 / DRAFT V1",
    slides=slides,
)
