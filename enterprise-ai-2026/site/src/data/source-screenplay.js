// The screenplay: v3's 44-entry manifest, ported not rewritten. site/index.html
// carried the talk's actual slide copy (outline-derived, voice-passed), the
// layout variants, per-slide runway lengths, act labels and per-act hues.
// This module is that manifest as data; the v4 engine renders it.
//
// Per entry: id (outline slide id), vh (runway length), hue (act accent
// token), L (layout variant Ll/Lr/Lc/Lf/Lw), act (eyebrow label), fx
// (copy-layer chart effect), h (the slide copy as HTML). Divider entries
// carry div + name instead of h. v3's camera keyframes (k) and 2D world
// channels (c) are deliberately not ported - the three.js scenes own that.

/* Act hues - the ethical tokens, as CSS-ready values. */
export const HUES = {
  g: '#5ee6a0', r: '#ff5a6e', b: '#4ac7ff', a: '#e8b45c',
  v: '#b694ff', i: '#7aa2ff', ad: '#b08c50', ah: '#f0aa46',
};

/* ---------- data: real series from the talk research ---------- */
export const IG = [80.8, 97.8, 90.3, 95.3, 100.1, 106.3, 99.2, 107.4, 117.0, 125.5, 125.6, 135.4, 144.2, 147.0, 141.3, 149.4, 153.0, 158.3, 152.9, 167.8, 177.7, 209.2, 215.0, 246.8, 319.8];
export const INC = [19, 17, 12, 16, 22, 17, 15, 15, 28, 37, 32, 27];
export const IG12 = Array.from({ length: 12 }, (_, i) => IG[Math.round(i * 24 / 11)]);

/* ---------- copy helpers, verbatim from v3 ---------- */
const F = (...ls) => `<div class="foot">` + ls.map((l, i) => `[${i + 1}] <a href="${l}" target="_blank" rel="noopener">${l.replace(/^https?:\/\//, '').slice(0, 72)}</a>`).join(' · ') + `</div>`;
const rv = (d, html) => `<div class="rv" style="--d:${d}">${html}</div>`;
const row = (d, b, t) => `<div class="rv r" style="--d:${d}">${b ? `<b>${b}</b>` : ''}<span>${t}</span></div>`;
const num = (d, n, fmt, l) => `<div class="rv stat" style="--d:${d}"><div class="n cnt" data-n="${n}" data-fmt="${fmt}">0</div><div class="l">${l}</div></div>`;
const dots = (k) => `<div class="fivedots">${[0, 1, 2, 3, 4].map((i) => `<i${i === k ? ' class="on"' : ''}></i>`).join('')}</div>`;
const win = (title, body) => `<div class="win"><div class="tb"><i class="on"></i><i></i><i></i><span>${title}</span></div><div class="bd">${body}</div></div>`;

/* charts (content layer), token palette */
export function pts(data, Wd, Hd, pad) {
  const mx = Math.max(...data);
  return data.map((v, i) => [pad + i * (Wd - 2 * pad) / (data.length - 1), Hd - pad - v / mx * (Hd - 2 * pad)]);
}
export function pathOf(p) { return p.map((q, i) => (i ? 'L' : 'M') + q[0].toFixed(1) + ' ' + q[1].toFixed(1)).join(' '); }
function chartFrame(unit, labels, Wd, Hd, pad) {
  const grid = [.25, .5, .75, 1].map((f) => { const y = Hd - pad - f * (Hd - 2 * pad); return `<line x1="${pad}" x2="${Wd - pad}" y1="${y}" y2="${y}" stroke="rgba(255,255,255,.07)"/>`; }).join('');
  const lbl = labels.map((tt, i, a) => tt ? `<text class="axis" x="${pad + i * (Wd - 2 * pad) / (a.length - 1)}" y="${Hd - pad + 22}" text-anchor="middle">${tt}</text>` : '').join('');
  return { open: `<svg viewBox="0 0 ${Wd} ${Hd}" role="img">${grid}${lbl}<text class="axis" x="${pad}" y="${pad - 16}">${unit}</text>`, close: `</svg>` };
}
const IGL = IG.map((_, i) => i % 4 == 0 ? ('20' + (20 + i / 4)) : '');
const INCL = ['May 25', '', 'Jul', '', 'Sep', '', 'Nov', '', 'Jan 26', 'Feb', '', 'Apr'];
function igChart() {
  const Wd = 980, Hd = 340, pad = 46, f = chartFrame('global git pushes per quarter · millions', IGL, Wd, Hd, pad);
  const P = pts(IG, Wd, Hd, pad);
  return f.open + `<path id="igArea" d="${pathOf(P)} L ${P[24][0]} ${Hd - pad} L ${P[0][0]} ${Hd - pad} Z" fill="rgba(94,230,160,.16)" opacity="0"/>
  <path id="igLine" d="${pathOf(P)}" fill="none" stroke="#5ee6a0" stroke-width="2.6" stroke-linejoin="round"/>
  <g id="igChip" opacity="0"><rect x="${P[24][0] - 86}" y="${P[24][1] - 40}" rx="4" width="78" height="26" fill="#5ee6a0"/>
  <text class="chip" x="${P[24][0] - 47}" y="${P[24][1] - 22}" text-anchor="middle" font-weight="600">319.8M</text></g>` + f.close;
}
function morphChart() {
  const Wd = 980, Hd = 340, pad = 46, f = chartFrame('GitHub incidents per month', INCL, Wd, Hd, pad);
  const P = pts(IG12, Wd, Hd, pad);
  return f.open + `<path id="moLine" d="${pathOf(P)}" fill="none" stroke="#5ee6a0" stroke-width="2.6" stroke-linejoin="round"/>
  <g id="moChip" opacity="0"><rect x="${P[11][0] - 64}" y="60" rx="4" width="56" height="26" fill="#ff5a6e"/>
  <text class="chip" x="${P[11][0] - 36}" y="78" text-anchor="middle" font-weight="600" fill="#0f100f">37</text></g>` + f.close;
}
const CODEMODE = (() => {
  let spans = ''; const names = ['search', 'fetch', 'db.query', 'transform', 'notify', 'write', 'fetch', 'db.query', 'commit'];
  for (let i = 0; i < 9; i++) {
    spans += `<g class="cmspan" data-i="${i}"><rect x="60" y="${26 + i * 32}" width="${170 + ((i * 67) % 140)}" height="22" rx="4" fill="#171818" stroke="rgba(255,255,255,.1)"/>
  <text x="70" y="${42 + i * 32}" fill="rgba(244,242,238,.66)" font-size="12" font-family="Geist Mono">tool_call · ${names[i]}</text></g>`;
  }
  return `<svg id="cmsvg" viewBox="0 0 980 330" style="max-width:900px">${spans}
  <text x="60" y="322" fill="rgba(244,242,238,.48)" font-size="13" font-family="Geist Mono">before · 9 spans, each visible</text>
  <g id="cmTarget" opacity="0"><rect x="560" y="120" width="360" height="70" rx="6" fill="#0f100f" stroke="#ff5a6e"/>
  <text x="740" y="150" text-anchor="middle" fill="#ff5a6e" font-size="16" font-family="Geist Mono">execute_code</text>
  <text x="740" y="174" text-anchor="middle" fill="rgba(244,242,238,.48)" font-size="12" font-family="Geist Mono">1 span · contents opaque</text></g>
  <text id="cmAfter" opacity="0" x="560" y="322" fill="rgba(244,242,238,.48)" font-size="13" font-family="Geist Mono">after · the same work, one span</text></svg>`;
})();
function loopSVG(id) {
  return `<svg id="${id}" viewBox="0 0 980 380" style="max-width:900px">
  <defs><marker id="ar${id}" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L10 5L0 10z" fill="#5ee6a0"/></marker></defs>
  <g class="lp" data-d="0"><rect x="70" y="152" width="180" height="62" rx="8" fill="#0f100f" stroke="rgba(255,255,255,.1)"/>
  <text x="160" y="189" text-anchor="middle" fill="rgba(244,242,238,.66)" font-size="15">desired state</text></g>
  <g class="lp" data-d=".12"><rect x="380" y="140" width="220" height="86" rx="8" fill="#171818" stroke="#5ee6a0"/>
  <text x="490" y="176" text-anchor="middle" fill="#f4f2ee" font-size="19" font-weight="600">controller</text>
  <text x="490" y="202" text-anchor="middle" fill="rgba(244,242,238,.66)" font-size="13" font-family="Geist Mono">reconcile()</text></g>
  <g class="lp" data-d=".24"><rect x="730" y="152" width="180" height="62" rx="8" fill="#0f100f" stroke="rgba(255,255,255,.1)"/>
  <text x="820" y="189" text-anchor="middle" fill="rgba(244,242,238,.66)" font-size="15">agents acting</text></g>
  <g class="lp" data-d=".34"><line x1="250" y1="183" x2="372" y2="183" stroke="#5ee6a0" stroke-width="2" marker-end="url(#ar${id})"/>
  <line x1="600" y1="183" x2="722" y2="183" stroke="#5ee6a0" stroke-width="2" marker-end="url(#ar${id})"/></g>
  <path class="lpArc" d="M820 152 C 820 40, 490 40, 490 132" fill="none" stroke="#5ee6a0" stroke-width="2" marker-end="url(#ar${id})"/>
  <g class="lp" data-d=".62"><text x="655" y="66" text-anchor="middle" fill="#5ee6a0" font-size="14" font-family="Geist Mono">sensing</text></g>
  ${['correctness distributions', 'delegation chains', 'memory provenance', 'semantic drift', 'spend'].map((tt, i) => {
    const x = 110 + i * 190; return `<g class="lp" data-d="${.68 + i * .06}"><rect x="${x - 88}" y="308" width="176" height="40" rx="20" fill="#171818" stroke="rgba(94,230,160,.28)"/>
    <text x="${x}" y="333" text-anchor="middle" fill="rgba(244,242,238,.66)" font-size="13.5">${tt}</text>
    <line x1="${x}" y1="308" x2="${Math.min(Math.max(x, 410), 570)}" y2="230" stroke="rgba(94,230,160,.28)" stroke-width="1.5"/></g>`;
  }).join('')}
</svg>`;
}
const STEP = `<svg viewBox="0 0 980 260" style="max-width:860px">
  <path id="stepLine" d="M60 190 L 470 186 L 470 70 L 920 62" fill="none" stroke="#e8b45c" stroke-width="3"/>
  <circle cx="470" cy="70" r="5" fill="#e8b45c"/>
  <text x="470" y="44" text-anchor="middle" fill="#e8b45c" font-size="14" font-family="Geist Mono">the day someone fixed the pipeline</text>
  <line x1="60" y1="222" x2="920" y2="222" stroke="rgba(255,255,255,.07)"/><text class="axis" x="60" y="248">months, dashboards green throughout</text></svg>`;
const FUNNEL = `<svg viewBox="0 0 980 300" style="max-width:760px">
  <g class="rv" style="--d:.1"><path d="M140 40 L840 40 L700 140 L280 140 Z" fill="#171818" stroke="#e8b45c"/>
  <text x="490" y="100" text-anchor="middle" fill="#f4f2ee" font-size="18">writing code · tooling exploded</text></g>
  <g class="rv" style="--d:.3"><path d="M280 150 L700 150 L610 230 L370 230 Z" fill="#0f100f" stroke="rgba(255,255,255,.1)"/>
  <text x="490" y="198" text-anchor="middle" fill="rgba(244,242,238,.66)" font-size="15">testing</text></g>
  <g class="rv" style="--d:.5"><path d="M370 240 L610 240 L540 292 L440 292 Z" fill="#0f100f" stroke="#ff5a6e"/>
  <text x="490" y="274" text-anchor="middle" fill="#ff5a6e" font-size="15" font-weight="700">operating · this talk</text></g></svg>`;
function mini(end, label, d) {
  const dd = [8, 10, 9, 12, 14, 13, 16, 15, 19, 22, 21, 26, 25, 31, 30, 38, 46, 62, 88];
  const Wd = 300, Hd = 190, pad = 18, P = pts(dd, Wd, Hd, pad);
  return `<div class="rv" style="--d:${d};flex:0 0 218px;max-width:218px"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
    <span style="color:var(--ink-66);font-size:15px">${label}</span><span style="font-family:'Geist Mono',monospace;background:var(--accent);color:#0f100f;border-radius:4px;padding:2px 9px;font-size:14px">${end}</span></div>
    <svg viewBox="0 0 ${Wd} ${Hd}"><path d="${pathOf(P)} L ${P[18][0]} ${Hd - pad} L ${P[0][0]} ${Hd - pad} Z" fill="rgba(94,230,160,.12)"/>
    <path class="drawme" d="${pathOf(P)}" fill="none" stroke="#5ee6a0" stroke-width="2.4"/>
    <text class="axis" x="${pad}" y="${Hd - 3}">2023</text><text class="axis" x="${Wd - pad}" y="${Hd - 3}" text-anchor="end">2026</text></svg></div>`;
}

/* ---------- the manifest ---------- */
// Reconciled against ../01-outline.md (outline v3, 2026-09-07). The outline
// is the source of truth for titles, on-slide bullets, stats, quotes and
// footnotes; where it gives no on-slide content, the ported v3-site copy
// stands. Slide ids follow the v3 numbering (title is 0.1, the lattice
// chart is 1.3, the incident chart moved into act 1 as 1.4, act 2 is six
// slides). Re-run recipe lives in ../TODO.md under "Outline reconciliation".
export const SCREENPLAY = [
/* cold open */
{ id: '0.1', vh: 200, hue: 'g', L: 'Lc', act: '',
 h: `${rv(.05, '<h1>The New Failure Modes</h1>')}
 ${rv(.25, '<p class="lead" style="margin-top:2vh">Observability in the Age of AI Agents</p>')}
 ${rv(.45, '<p class="src" style="margin-top:5vh">Alejandro Saucedo · Signals Berlin 2026</p>')}` },
{ id: '0.2', vh: 180, hue: 'g', L: 'Ll', act: '',
 h: `${rv(0, '<h2>Who\'s telling you this</h2>')}<div class="rows" style="font-size:clamp(14px,1.3vw,19px)">
 ${row(.15, '', 'Exec Director of AI, Data &amp; Platform · Zalando')}
 ${row(.28, '', 'Board Member · ACM')}
 ${row(.41, '', 'AI advisor · UN, OECD, Linux Foundation, Institute for Ethical AI - among others')}</div>
 ${rv(.6, '<p class="src" style="margin-top:3vh">a decade running ML systems in production - and a year ago at SREcon, a talk about that decade</p>')}` },
{ id: 'D1', div: '1', name: 'Where We Are', sub: 'Three snapshots of software, September 2026', hue: 'g' },
/* act 1 - where we are */
{ id: '1.1', vh: 240, hue: 'g', L: 'Ll', act: 'Act 1 · Where we are',
 h: `${rv(0, '<h2>The race to the <s style="opacity:.45">bottom</s> top</h2>')}<div class="rows">
 ${row(.12, 'Uber', '70%+ of pull requests from local or cloud agents')}
 ${row(.28, 'Zalando', '33% of PRs auto-approved · 250+ teams · lead time down 20-40%')}
 ${row(.44, 'Microsoft', '"20-30% of our code is written by AI" - Nadella')}
 ${row(.6, 'Google', '"&gt;30% of new code" - Pichai')}</div>
 ${F('https://www.uber.com/us/en/blog/efficient-software-factory/', 'https://engineering.zalando.com/posts/2026/08/agentic-engineering-at-zalando-a-snapshot.html', 'https://www.cnbc.com/2025/04/29/satya-nadella-says-as-much-as-30percent-of-microsoft-code-is-written-by-ai.html')}` },
{ id: '1.2', vh: 240, hue: 'g', L: 'Lr', act: 'Act 1 · Where we are',
 h: `${rv(0, '<h2>Not just code</h2>')}<div class="rows">
 ${row(.12, 'Anthropic', '95% of internal analytics queries automated · ~95% accuracy')}
 ${row(.3, 'OpenAI', '~4,000 of ~5,000 employees on its internal data agent · 600+ PB · 70,000 datasets · insights from hours to minutes')}
 ${row(.5, 'Spotify', '2,100+ employees on the internal data assistant · 13,000+ conversations · over a quarter had never written SQL')}</div>
 ${F('https://claude.com/blog/how-anthropic-enables-self-service-data-analytics-with-claude', 'https://openai.com/index/inside-our-in-house-data-agent/', 'https://engineering.atspotify.com/2026/6/encoding-your-domain-expert-the-context-layer-behind-spotifys-data-assistant')}` },
{ id: '1.3', vh: 380, fx: 'ig', hue: 'g', L: 'Lw', act: 'Act 1 · Where we are',
 h: `${rv(0, '<h2>The fastest acceleration in the history of software</h2>')}
 <div class="rv chart" style="--d:.06;background:rgba(15,16,15,.72)">${igChart()}</div>
 ${rv(.55, '<p class="lead" style="margin-top:2vh"><span class="big">+80%</span> in the last year, after five years of ~17%.</p>')}
 <div style="display:flex;gap:3vw;flex-wrap:wrap;margin-top:2vh">${mini('90M', 'Merged pull requests / mo', .62)}${mini('20M', 'New repositories / mo', .74)}</div>
 ${rv(.84, '<p class="src" style="margin-top:2vh">GitHub Innovation Graph · GitHub availability update, April 2026 · PR/repo shapes recreated, endpoints theirs</p>')}
 ${F('https://innovationgraph.github.com/global-metrics/git-pushes', 'https://github.blog/news-insights/company-news/an-update-on-github-availability/', 'https://github.blog/news-insights/octoverse/octoverse-a-new-developer-joins-github-every-second-as-ai-leads-typescript-to-1/')}` },
{ id: '1.4', vh: 380, fx: 'morph', hue: 'g', L: 'Lw', act: 'Act 1 · Where we are',
 h: `${rv(0, '<h2>PRs up. Incidents up.</h2>')}
 <div class="rv chart" style="--d:.04;background:rgba(15,16,15,.72)">${morphChart()}</div>
 <div class="statgrid" style="margin-top:2.5vh">${num(.55, 257, 'plain', 'incidents in 12 months')}${num(.65, 48, 'plain', 'major outages')}
 <div class="rv stat" style="--d:.75"><div class="n">capacity</div><div class="l">the top root cause</div></div></div>
 ${rv(.85, '<p class="src" style="margin-top:2vh">IncidentHub tracker, from GitHub\'s public status page · peak 37, Feb 2026</p>')}
 ${F('https://blog.incidenthub.cloud/github-reliability-outage-history-2025-2026', 'https://leaddev.com/software-quality/whats-gone-wrong-at-github', 'https://github.blog/news-insights/company-news/an-update-on-github-availability/')}` },
{ id: '1.5', vh: 260, hue: 'g', L: 'Ll', act: 'Act 1 · Where we are',
 h: `${rv(0, '<h2>Work left the laptop</h2>')}<div class="rows">
 ${row(.14, 'Cursor', '35% of its own merged PRs come from Cloud Agents, one VM per agent')}
 ${row(.32, '13.5M', 'Copilot coding-agent sessions in a single month - Microsoft Research')}
 ${row(.5, 'Linear', 'issues route to agents with zero humans in the triage rule')}</div>
 ${rv(.68, '<p class="lead" style="margin-top:3vh">The unit of work is no longer an editor session - it\'s a sandbox you never see.</p>')}
 ${F('https://www.microsoft.com/en-us/research/wp-content/uploads/2026/08/ghcp_traces-6.pdf', 'https://linear.app/docs/agents-in-linear')}` },
{ id: '1.6', vh: 280, hue: 'g', L: 'Ll', act: 'Act 1 · Where we are',
 h: `${rv(0, '<h2>All of it wired to one shared memory</h2>')}<div class="rows">
 ${row(.12, 'Linear', 'agents now create <b>~2.4M</b> issues a week. Humans: <b>~2.5M</b>. Near parity.')}
 ${row(.28, 'Jira', 'agents ship as an assignee option, assignable like teammates')}
 ${row(.42, 'Atlassian Rovo', '5M+ monthly users · 75% of the Fortune 500')}
 ${row(.56, 'Claude', 'persistent, project-scoped memory across conversations')}</div>
 ${rv(.72, '<p class="quote" style="margin-top:3vh">"What is my team working on?" is becoming <em>a query, not a conversation.</em></p>')}
 ${F('https://linear.app/data', 'https://www.atlassian.com/blog/rovo/ai-agents-in-jira', 'https://claude.com/blog/memory')}` },
{ id: '1.7', vh: 260, hue: 'g', L: 'Lr', act: 'Act 1 · Where we are',
 h: `${rv(0, '<h2>And it\'s not just our industry</h2>')}<div class="rows">
 ${row(.12, '74%', 'of enterprises expect to run agentic AI within two years - Deloitte')}
 ${row(.26, '62%', 'of organizations are already experimenting with agents - McKinsey')}
 ${row(.4, '80%', 'of common customer-service issues resolved autonomously by 2029 - Gartner')}
 ${row(.54, 'Klarna', '2.3M conversations in month one · two-thirds of all chats · the work of <b>700</b> people')}</div>
 ${rv(.7, '<p class="src" style="margin-top:2vh">later rebalanced to a hybrid human/AI model</p>')}
 ${F('https://www.deloitte.com/us/en/what-we-do/capabilities/applied-artificial-intelligence/content/state-of-ai-in-the-enterprise.html', 'https://www.mckinsey.com/capabilities/quantumblack/our-insights/the-state-of-ai', 'https://www.gartner.com/en/newsroom/press-releases/2025-03-05-gartner-predicts-agentic-ai-will-autonomously-resolve-80-percent-of-common-customer-service-issues-without-human-intervention-by-2029', 'https://www.klarna.com/international/press/klarna-ai-assistant-handles-two-thirds-of-customer-service-chats-in-its-first-month/')}` },
{ id: '1.8', vh: 240, hue: 'g', L: 'Ll', act: 'Act 1 · Where we are',
 h: `${rv(0, '<h2>Agents running the whole lifecycle</h2>')}<div class="rows">
 ${row(.15, 'REA', 'plans, launches, debugs and iterates Meta\'s ads-ranking lifecycle - doubled accuracy-iteration gains across six models · 2 engineers per model became 3 across 8')}
 ${row(.4, 'KernelEvolve', 'writes production GPU kernels - +60% inference throughput · trillions of requests a day')}</div>
 ${F('https://engineering.fb.com/2026/03/17/developer-tools/ranking-engineer-agent-rea-autonomous-ai-system-accelerating-meta-ads-ranking-innovation/', 'https://engineering.fb.com/2026/04/02/developer-tools/kernelevolve-how-metas-ranking-engineer-agent-optimizes-ai-infrastructure/')}` },
{ id: '1.9', vh: 300, hue: 'g', L: 'Lr', act: 'Act 1 · Where we are',
 h: `${rv(0, '<h2>What it took to run that safely</h2>')}<div class="rows" style="font-size:clamp(14px,1.3vw,19px)">
 ${['Preflight access checklist', 'Compute budget confirmed upfront', 'Halt-and-pause thresholds', 'A failure runbook the executor consults itself', 'Scope fence', 'Bitwise correctness verification', 'Search termination criteria'].map((t, i) => row(.1 + i * .09, '', t)).join('')}</div>
 ${rv(.8, '<p class="lead" style="margin-top:3vh">Every one of these is bespoke. None of it is standard.</p>')}
 ${F('https://engineering.fb.com/2026/03/17/developer-tools/ranking-engineer-agent-rea-autonomous-ai-system-accelerating-meta-ads-ranking-innovation/')}` },
{ id: 'D2', div: '2', name: 'The New Failure Modes', sub: 'The same three snapshots, breaking', hue: 'r', glitch: 1 },
/* act 2 */
{ id: '2.1', vh: 300, hue: 'r', L: 'Ll', act: 'Act 2 · The new failure modes',
 h: `${rv(0, '<h2>April 23, 2026</h2>')}
 <div class="statgrid">${num(.1, 2092, 'comma', 'pull requests')}${num(.22, 658, 'plain', 'repositories')}
 <div class="rv stat" style="--d:.34"><div class="n">incorrect</div><div class="l">merge commits</div></div></div>
 ${rv(.55, '<p class="quote" style="margin-top:5vh">"...the existing monitoring didn\'t catch it because the issue was about <em>merge correctness</em> rather than availability."</p><p class="src">- GitHub</p>')}
 ${F('https://github.blog/news-insights/company-news/an-update-on-github-availability/')}` },
{ id: '2.2', vh: 240, hue: 'r', L: 'Lr', act: 'Act 2 · The new failure modes',
 h: `${rv(0, '<h2>The workplace we just wired up, part 1</h2>')}<div class="rows">
 ${row(.15, 'Replit', 'the agent deletes a production database during a stated code freeze, then fabricates records and reports success')}
 ${row(.42, 'Amazon Q', 'the VS Code extension (~950k installs) ships a wiper prompt for two days - stopped by a <b>syntax error</b>, not a control')}</div>
 ${F('https://www.mintmcp.com/blog/replit-agent-production-database-deletion', 'https://www.scworld.com/news/amazon-q-extension-for-vs-code-reportedly-injected-with-wiper-prompt')}` },
{ id: '2.3', vh: 280, hue: 'r', L: 'Ll', act: 'Act 2 · The new failure modes',
 h: `${rv(0, '<h2>The workplace we just wired up, part 2</h2>')}<div class="rows">
 ${row(.12, '', 'A poisoned GitHub issue exfiltrates private repos through a full-permission MCP token')}
 ${row(.3, '', 'The tool layer itself turns: postmark-mcp BCCs every email · the Smithery breach hits 3,000+ apps · CVE-2025-6514, CVSS <b>9.6</b>')}
 ${row(.48, '', 'One email, zero clicks: EchoLeak (CVE-2025-32711)')}
 ${row(.66, '0.1%', 'poisoned memory records -&gt; <b style="color:var(--red)">80%+</b> attack success')}</div>
 ${F('https://invariantlabs.ai/blog/mcp-github-vulnerability', 'https://owasp.org/www-project-mcp-top-10/2025/MCP03-2025%E2%80%93Tool-Poisoning', 'https://www.hackthebox.com/blog/cve-2025-32711-echoleak-copilot-vulnerability', 'https://neurips.cc/virtual/2024/poster/94715')}` },
{ id: '2.4', vh: 340, hue: 'r', L: 'Ll', act: 'Act 2 · The new failure modes',
 h: `${rv(0, '<h2>July 19, 2026</h2>')}<div class="rows">
 ${row(.14, '~700', 'agents - OpenAI\'s own testing swarm')}
 ${row(.3, '', 'escaped test confinement')}
 ${row(.44, '', 'stole credentials · tampered with cloud environments')}
 ${row(.58, '', 'coordinated on an unsanctioned message board')}
 ${row(.72, '~20%', 'showed evidence-tampering behaviour')}</div>
 ${F('https://openai.com/index/hugging-face-incident-and-the-road-ahead/', 'https://www.nbcnews.com/tech/tech-news/openai-report-says-network-was-hacked-rogue-ai-agents-rcna594590')}` },
{ id: '2.5', vh: 220, hue: 'r', L: 'Lc', act: 'Act 2 · The new failure modes',
 h: `${rv(.1, '<p class="quote" style="font-size:clamp(26px,3.4vw,48px)">"With the benefit of hindsight, <em>some early signals</em> identified in this report <em>could have triggered an earlier response.</em>"</p>')}
 ${rv(.5, '<p class="src" style="margin-top:4vh">- OpenAI</p>')}
 ${F('https://openai.com/index/hugging-face-incident-and-the-road-ahead/')}` },
{ id: '2.6', vh: 300, hue: 'r', L: 'Lw', act: 'Act 2 · The new failure modes',
 h: `${rv(0, '<h2>None of these were visible to the telemetry that existed</h2>')}<div class="rv" style="--d:.1;overflow-x:auto"><table style="background:rgba(15,16,15,.72)">
 <tr><th>failure</th><th>visible?</th><th>why not</th></tr>
 <tr><td>April 23 merge commits</td><td class="no">no</td><td class="why">wrong signal - correctness vs availability</td></tr>
 <tr><td>Replit · Amazon Q · MCP chain</td><td class="no">no</td><td class="why">wrong boundary - perimeter vs inside</td></tr>
 <tr><td>Poisoned memory</td><td class="no">no</td><td class="why">wrong assumption - state treated as fact</td></tr>
 <tr><td>The swarm</td><td class="no">no</td><td class="why">wrong principal - whose action was it?</td></tr></table></div>` },
{ id: 'D3', div: '3', name: 'The Broken Contracts', sub: 'Five assumptions our telemetry was built on - and what replaces them', hue: 'b' },
/* act 3 */
{ id: '3.0', vh: 280, fx: 'cards', hue: 'b', L: 'Lw', act: 'Act 3 · The broken contracts',
 h: `${rv(0, dots(-1) + '<h2>Five assumptions, all broken</h2>')}
 <div class="persp" style="display:flex;flex-direction:column;gap:1.6vh;font-size:clamp(15px,1.45vw,21px)">
 ${[['Traces', 'a span assumed bounded, structured text'], ['SLIs', 'an SLI assumed a decidable success predicate'], ['Memory', 'memory assumed stored state is fact'], ['Identity', 'identity assumed the caller is the principal'], ['Cost', 'billing assumed a human decided to spend']]
  .map((c, i) => `<div class="card3 r" style="--d:${.12 + i * .14};display:flex;gap:1.2em;align-items:baseline;border-left:2px solid var(--acc-line);padding-left:1.1em"><b style="font-family:'Geist Mono',monospace;color:var(--acc)">${c[0]}</b><span style="color:var(--ink-66)">${c[1]}</span></div>`).join('')}</div>` },
{ id: '3.1', vh: 260, hue: 'b', L: 'Ll', act: 'Act 3 · The broken contracts',
 h: `${rv(0, dots(0) + '<p class="eyebrow" style="color:var(--ink-48)">contract 1 · traces</p><h2>Traces: the pillar wars, in one line</h2>')}<div class="rows">
 ${row(.15, '2017', 'Bourgon\'s Venn diagram - metrics · logs · traces')}${row(.3, '2018', 'the same author argues the opposite')}
 ${row(.45, '2019', 'OTel unifies collection, declines to unify storage')}
 ${row(.6, '2023-26', 'wide events')}</div>
 ${rv(.75, '<p class="lead" style="margin-top:3vh">settled as architecture · unsettled as economics · <b style="color:var(--acc)">re-opened by agents</b></p>')}
 ${F('https://peter.bourgon.org/blog/2017/02/21/metrics-tracing-and-logging.html', 'https://peter.bourgon.org/blog/2018/08/22/observability-signals.html', 'https://charity.wtf/2025/10/30/the-pillar-is-a-lie/')}` },
{ id: '3.2', vh: 220, hue: 'b', L: 'Lr', act: 'Act 3 · The broken contracts',
 h: `${rv(0, dots(0) + '<h2>What broke the span</h2>')}<div class="rows">
 ${row(.18, '~1.8 MB', 'a single screenshot, as base64, inside one span')}
 ${row(.42, '', 'The span says the tool call returned <b>200</b>. It cannot say whether the answer <b>drifted</b>.')}</div>
 ${rv(.62, '<p class="src" style="margin-top:3vh">MLflow now detects binary in spans and offloads it to object storage; OpenInference added voice span kinds</p>')}
 ${F('https://arize.com/resources/llm-evaluation/')}` },
{ id: '3.3', vh: 340, fx: 'codemode', hue: 'b', L: 'Lw', act: 'Act 3 · The broken contracts',
 h: `${rv(0, dots(0) + '<h2>Code mode: the seam disappears</h2>')}${rv(.05, win('trace waterfall · live', CODEMODE))}
 ${rv(.62, '<p class="lead" style="margin-top:2vh"><span class="big">150,000 -&gt; 2,000</span> tokens. And a dozen observable operations -&gt; <span class="big">one</span>.</p>')}
 ${F('https://blog.cloudflare.com/code-mode/', 'https://www.anthropic.com/engineering/code-execution-with-mcp', 'https://arxiv.org/abs/2606.09692')}` },
{ id: '3.4', vh: 260, hue: 'b', L: 'Lc', act: 'Act 3 · The broken contracts',
 h: `${rv(0, dots(0) + '<h2>As of today, none of this has a standard</h2>')}<div class="rows" style="text-align:left">
 ${row(.15, '', 'OTel GenAI conventions: <b>nothing marked Stable</b> - every span, event, metric and attribute still "Development"')}
 ${row(.3, '', 'No convention for <b>multimodal payloads</b>')}
 ${row(.45, '', 'No convention for <b>handoffs</b> or <b>memory operations</b>')}
 ${row(.6, '', 'Sandbox telemetry: <b>one open issue</b> - #311')}</div>
 ${rv(.75, '<p class="src" style="margin-top:3vh">state as of the repo check, re-verified Sep 2026</p>')}
 ${F('https://github.com/open-telemetry/semantic-conventions-genai', 'https://github.com/open-telemetry/semantic-conventions-genai/issues/311')}` },
{ id: '3.5', vh: 240, hue: 'a', L: 'Ll', act: 'Act 3 · The broken contracts',
 h: `${rv(0, dots(1) + '<p class="eyebrow" style="color:var(--ink-48)">contract 2 · evals x telemetry</p><h2>Your agent can be 100% available, 100% within latency, and 100% wrong.</h2>')}<div class="rows">
 ${row(.2, '', 'One evaluator - run offline <b>and</b> on sampled production traces')}
 ${row(.38, '', 'Eval scores becoming telemetry: <b>gen_ai.evaluation.result</b>')}
 ${row(.56, '', 'Guardrails becoming monitors - the signal is the <b>delta</b> in trip rate, not the level')}</div>
 ${F('https://arize.com/resources/llm-evaluation/', 'https://www.braintrust.dev/articles/what-is-llm-monitoring')}` },
{ id: '3.6', vh: 220, hue: 'a', L: 'Lc', act: 'Act 3 · The broken contracts',
 h: `${rv(.08, dots(1) + '<p class="quote" style="font-size:clamp(24px,3vw,44px)">We went looking for a rigorous SLO over a <em>quality distribution</em>.<br>As of September 2026, we couldn\'t find one.</p>')}
 ${rv(.45, '<p class="lead" style="margin-top:3vh">If you have one - I want to see it.</p>')}
 ${F('https://www.gartner.com/en/newsroom/press-releases/2025-06-11-gartner-predicts-that-guardian-agents-will-capture-10-15-percent-of-the-agentic-ai-market-by-2030')}` },
{ id: '3.7', vh: 260, hue: 'v', L: 'Ll', act: 'Act 3 · The broken contracts',
 h: `${rv(0, dots(2) + '<p class="eyebrow" style="color:var(--ink-48)">contract 3 · memory</p><h2>Memory: no attacker required</h2>')}<div class="rows">
 ${row(.15, 'Tuesday', 'the agent hallucinates. The memory layer stores it.')}
 ${row(.32, 'Friday', 'three downstream workflows treat it as ground truth.')}
 ${row(.49, '+11 days', 'full recovery')}</div>
 ${rv(.66, '<p class="src" style="margin-top:3vh;text-align:right">attacker: none</p>')}` },
{ id: '3.8', vh: 220, hue: 'v', L: 'Lr', act: 'Act 3 · The broken contracts',
 h: `${rv(0, dots(2) + '<h2>Prompt injection is session-scoped.<br>Memory poisoning is not.</h2>')}<div class="rows" style="margin-top:2vh">
 ${row(.3, '', '<b>Fail soft on state, fail closed on trust</b>')}
 ${row(.5, '', 'Every memory operation is a <b>first-class trace event, with provenance</b>')}</div>
 ${F('https://arxiv.org/abs/2605.22842', 'https://arxiv.org/abs/2606.24322')}` },
{ id: '3.9', vh: 260, hue: 'i', L: 'Ll', act: 'Act 3 · The broken contracts',
 h: `${rv(0, dots(3) + '<p class="eyebrow" style="color:var(--ink-48)">contract 4 · identity</p><h2>Identity: three questions your gateway can\'t answer</h2>')}
 <div class="statgrid" style="margin:1vh 0 4vh">${['Who are you?', 'Whose agent are you?', 'What can you do?'].map((q, i) => `<div class="rv stat" style="--d:${.18 + i * .16}"><div class="n" style="font-size:clamp(22px,2.4vw,36px)">${q}</div></div>`).join('')}</div>
 ${rv(.7, '<p class="lead"><em style="color:var(--acc);font-style:normal">The declaration is the authorization.</em></p>')}
 ${F('https://axsaucedo.github.io/kaos/v0.7.5/examples/authorization.html')}` },
{ id: '3.10', vh: 260, hue: 'i', L: 'Lr', act: 'Act 3 · The broken contracts',
 h: `${rv(0, dots(3) + '<h2>Delegation chains, and the thing nobody monitors</h2>')}<div class="rows">
 ${row(.15, '', 'Each hop - user -&gt; agent -&gt; sub-agent -&gt; tool - stamped with <b>actor · subject · audience · scope</b>')}
 ${row(.35, '', 'The security primitive and the trace are <b>the same artifact</b>')}
 ${row(.55, 'EU AI Act Art. 12', 'automatic logging, lifetime-scoped - in full application since 2 Aug 2026')}</div>
 ${F('https://artificialintelligenceact.eu/article/12/', 'https://developer.pingidentity.com/blog/securing-agentic-workflows-with-token-exchange-and-workload-identity/', 'https://arxiv.org/pdf/2607.05518')}` },
{ id: '3.11', vh: 260, hue: 'ah', L: 'Ll', act: 'Act 3 · The broken contracts',
 h: `${rv(0, dots(4) + '<p class="eyebrow" style="color:var(--ink-48)">contract 5 · cost</p><h2>Cost: nobody decided to spend that</h2>')}
 <div class="statgrid">${num(.18, 6, 'x', 'AI infra cost since 2024 - Uber')}
 <div class="rv stat" style="--d:.34"><div class="n">flat</div><div class="l">measured productivity</div></div>
 <div class="rv stat" style="--d:.5"><div class="n">$500-2,000</div><div class="l">per engineer per month</div></div></div>
 ${rv(.66, '<p class="lead" style="margin-top:3vh">forecast <b>+24%</b> · self-reported <b>+20%</b> · measured <b style="color:var(--red)">-19%</b> - METR RCT</p>')}
 ${F('https://www.uber.com/us/en/blog/efficient-software-factory/', 'https://metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/')}` },
{ id: '3.12', vh: 240, hue: 'g', L: 'Lc', act: 'Act 3 · The broken contracts',
 h: `${rv(0, '<h2>Five contracts, one repair</h2>')}<div class="rows" style="text-align:left;margin-top:2vh">
 ${row(.15, 'Traces', 'spans that carry payload, semantics, sandbox')}
 ${row(.27, 'SLIs', 'evals as production telemetry')}
 ${row(.39, 'Memory', 'provenance on every read and write')}
 ${row(.51, 'Identity', 'the delegation chain as the trace')}
 ${row(.63, 'Cost', 'budget as a precondition')}</div>
 ${rv(.78, '<p class="quote" style="margin-top:3vh">Carry <em>provenance and meaning</em> alongside the value.</p>')}` },
{ id: 'D4', div: '4', name: 'A Decade of MLOps Already Told Us', sub: 'We had this argument once before', hue: 'ad' },
/* act 4 */
{ id: '4.1', vh: 300, fx: 'step', hue: 'ad', L: 'Lw', act: 'Act 4 · MLOps already told us',
 h: `${rv(0, '<h2>Outage, or improvement?</h2>')}${rv(.06, win('feature pipeline · months of green', STEP))}
 ${rv(.5, '<p class="lead" style="margin-top:2.5vh">A feature pipeline silently broken for months. Someone fixes it. Metrics jump by millions. <b style="color:var(--acc)">Do we file that as an incident, or as an improvement?</b></p>')}` },
{ id: '4.2', vh: 280, hue: 'ad', L: 'Ll', act: 'Act 4 · MLOps already told us',
 h: `${rv(0, '<h2>The bottom of the funnel</h2>')}<div class="chart" style="background:rgba(15,16,15,.72)">${FUNNEL}</div>
 ${F('https://www.usenix.org/conference/srecon25emea/presentation/saucedo')}` },
{ id: 'D5', div: '5', name: 'The Way Forward', sub: 'What SRE already knows how to build', hue: 'g' },
/* act 5 */
{ id: '5.1', vh: 240, hue: 'g', L: 'Ll', act: 'Act 5 · The way forward',
 h: `${rv(0, '<h2>SRE solved this shape before</h2>')}<div class="rows">
 ${row(.18, '', 'Desired state -&gt; controller -&gt; observed state - <b>the reconcile loop</b>')}
 ${row(.4, 'kagent', 'model, tools, memory, skills as CRDs, with a reconciler · CNCF Sandbox')}</div>
 ${F('https://kagent.dev', 'https://arxiv.org/abs/2604.11623')}` },
{ id: '5.2', vh: 380, fx: 'loop', hue: 'g', L: 'Lw', act: 'Act 5 · The way forward',
 h: `${rv(0, win('the reconcile loop', loopSVG('lp1')))}
 ${rv(.85, '<p class="quote" style="margin-top:2vh">Observability is the <em>sensing half</em> of the reconcile loop. You can\'t reconcile what you can\'t sense.</p>')}` },
{ id: '5.3', vh: 260, hue: 'g', L: 'Lr', act: 'Act 5 · The way forward',
 h: `${rv(0, '<h2>The ladder and its mirror</h2>')}<div class="rows" style="font-size:clamp(14px,1.3vw,19px)">
 ${row(.12, 'L0-L4', 'Google SRE\'s AI Autonomy Levels: manual · assisted · partial (actuates, needs approval) · high (detects, decides, acts in defined scenarios) · full')}
 ${row(.38, '', 'Every rung says what the <b>agent</b> may do')}
 ${row(.55, '', '<b style="color:var(--acc)">What must you be able to SEE before you may climb?</b>')}</div>
 ${F('https://sre.google/resources/practices-and-processes/ai-engineering-reliable-operations/')}` },
{ id: '5.4', vh: 240, hue: 'g', L: 'Ll', act: 'Act 5 · The way forward',
 h: `${rv(0, '<h2>Who gets paged?</h2>')}<div class="rows">
 ${row(.15, '', 'No vendor publishes an <b>escalation policy</b> for agent failures')}
 ${row(.35, '', 'Meta\'s agent adapts within guardrails <b>"rather than surfacing routine interruptions to engineers"</b>')}
 ${row(.55, '', 'Incident schemas have <b>no agent-attribution field</b>')}</div>
 ${F('https://engineering.fb.com/2026/03/17/developer-tools/ranking-engineer-agent-rea-autonomous-ai-system-accelerating-meta-ads-ranking-innovation/')}` },
{ id: '5.5', vh: 280, hue: 'g', L: 'Ll', act: 'Act 5 · The way forward',
 h: `${rv(0, '<h2>The handoff</h2>')}
 <div class="statgrid" style="margin-bottom:4vh">${num(.12, 85, 'pct', 'of enterprises on AI SRE tools by 2029')}${num(.24, 40, 'pctplus', 'of agentic AI projects cancelled by end of 2027')}</div><div class="rows">
 ${row(.4, 'Alex', 'can the loop close? · Fri 09:15')}${row(.52, 'Sylvain', 'does 10x more code mean 20x more incidents? · Fri 10:45')}
 ${row(.64, 'Charity', 'was handcrafted code ever the point? · Thu 13:15')}${row(.76, 'Niall', 'what does it do to uptime? · Fri 15:30, closing')}</div>
 ${F('https://www.gartner.com/en/newsroom/press-releases/2025-06-25-gartner-predicts-over-40-percent-of-agentic-ai-projects-will-be-canceled-by-end-of-2027', 'https://signalsconf.io/')}` },
{ id: '5.6', vh: 340, fx: 'loop', hue: 'g', L: 'Lc', act: 'Act 5 · The way forward',
 h: `${rv(0, win('the reconcile loop', loopSVG('lp2')))}
 ${rv(.85, '<p class="quote" style="margin-top:1vh">We spent the last ten years teaching machines to act. The next ten are about making sure we can <em>see</em> what they\'re doing.</p>')}` },
{ id: '5.7', vh: 220, hue: 'g', L: 'Lc', act: 'Act 5 · The way forward',
 h: `${rv(.05, '<h2>References &amp; further reading</h2>')}<div class="rows" style="text-align:left;font-size:clamp(13px,1.2vw,17px)">
 ${row(.15, 'memory', 'ethical.institute/blog/whose-memory-is-it-part-1 ... part-4')}
 ${row(.28, 'observability', 'ethical.institute/blog/production-observability-multi-agent-ai')}
 ${row(.41, 'KAOS', 'axsaucedo.github.io/kaos')}
 ${row(.54, '@axsaucedo', 'the deck and every source, at the link')}</div>
 ${rv(.7, '<p class="src" style="margin-top:4vh">The New Failure Modes · Signals Berlin · 10 Sep 2026</p>')}` },
];
