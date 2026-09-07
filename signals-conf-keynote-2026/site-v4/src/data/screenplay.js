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
  return `<div class="rv" style="--d:${d};flex:1;min-width:200px"><div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px">
    <span style="color:var(--ink-66);font-size:15px">${label}</span><span style="font-family:'Geist Mono',monospace;background:var(--accent);color:#0f100f;border-radius:4px;padding:2px 9px;font-size:14px">${end}</span></div>
    <svg viewBox="0 0 ${Wd} ${Hd}"><path d="${pathOf(P)} L ${P[18][0]} ${Hd - pad} L ${P[0][0]} ${Hd - pad} Z" fill="rgba(94,230,160,.12)"/>
    <path class="drawme" d="${pathOf(P)}" fill="none" stroke="#5ee6a0" stroke-width="2.4"/>
    <text class="axis" x="${pad}" y="${Hd - 3}">2023</text><text class="axis" x="${Wd - pad}" y="${Hd - 3}" text-anchor="end">2026</text></svg></div>`;
}

/* ---------- the manifest ---------- */
export const SCREENPLAY = [
/* cold open */
{ id: '0.1', vh: 280, fx: 'cold', hue: 'g', L: 'Lc', act: '',
 h: `${rv(0, '<p class="eyebrow">Signals Berlin · opening keynote</p>')}
 <div style="display:flex;gap:3vw;flex-wrap:wrap">${mini('90M', 'Pull requests merged / mo', .1)}${mini('1.4B', 'Commits / mo', .28)}${mini('20M', 'New repos / mo', .46)}</div>
 ${rv(.62, '<p class="src" style="margin-top:3vh">Record acceleration · GitHub, April 2026 · shapes recreated, endpoints theirs</p>')}
 ${F('https://github.blog/news-insights/company-news/an-update-on-github-availability/')}` },
{ id: '0.2', vh: 200, hue: 'g', L: 'Lc', act: '',
 h: `${rv(.05, '<h1>The New Failure Modes</h1>')}
 ${rv(.25, '<p class="lead" style="margin-top:2vh">Observability in the age of AI agents</p>')}
 ${rv(.45, '<p class="src" style="margin-top:5vh">Alejandro Saucedo · Zalando · 10 Sep 2026</p>')}` },
{ id: '0.3', vh: 180, hue: 'g', L: 'Ll', act: '',
 h: `${rv(0, '<h2>Who\'s telling you this</h2>')}<div class="rows" style="font-size:clamp(14px,1.3vw,19px)">
 ${row(.15, '', 'Exec Director of AI, Data &amp; Platform - Zalando')}
 ${row(.28, '', 'Board Member - ACM')}
 ${row(.41, '', 'AI advisor - UN, OECD, Linux Foundation, Institute for Ethical AI')}</div>
 ${rv(.6, '<p class="src" style="margin-top:3vh">a decade running ML systems in production - and a year ago at SREcon, a talk about that decade</p>')}` },
{ id: 'D1', div: '1', name: 'Three Situations', hue: 'g' },
/* act 1 */
{ id: '1.1', vh: 380, fx: 'ig', hue: 'g', L: 'Lw', act: 'Act 1 · Three situations',
 h: `${rv(0, '<h2>Throughput exploded</h2>')}
 <div class="rv chart" style="--d:.06;background:rgba(15,16,15,.72)">${igChart()}</div>
 ${rv(.6, '<p class="lead" style="margin-top:2vh"><span class="big">80.8M -&gt; 319.8M</span> per quarter - <span class="big">+80%</span> in the last year, after five years of ~17%.</p>')}
 ${F('https://innovationgraph.github.com/global-metrics/git-pushes', 'https://github.com/github/innovationgraph')}` },
{ id: '1.2', vh: 240, hue: 'g', L: 'Ll', act: 'Act 1 · Three situations',
 h: `${rv(0, '<h2>Who\'s writing it</h2>')}<div class="rows">
 ${row(.12, '70%+', 'of Uber\'s PRs attributed to local or cloud agents')}
 ${row(.28, '33%', 'of Zalando\'s PRs auto-approved, across 250+ teams')}
 ${row(.44, '20-30%', 'of Microsoft\'s code - Nadella')}
 ${row(.6, '&gt;30%', 'of new code at Google - Pichai')}</div>
 ${F('https://www.uber.com/us/en/blog/efficient-software-factory/', 'https://engineering.zalando.com/posts/2026/08/agentic-engineering-at-zalando-a-snapshot.html', 'https://www.cnbc.com/2025/04/29/satya-nadella-says-as-much-as-30percent-of-microsoft-code-is-written-by-ai.html')}` },
{ id: '1.3', vh: 240, hue: 'g', L: 'Lr', act: 'Act 1 · Three situations',
 h: `${rv(0, '<h2>The platform\'s own words</h2>')}<div class="rows" style="margin-bottom:4vh">
 ${row(.12, 'Oct 2025', 'plan for 10X capacity')}${row(.26, 'Feb 2026', 're-scoped to 30X')}</div>
 ${rv(.45, '<p class="quote">"Since the second half of December 2025, <em>agentic development workflows have accelerated sharply.</em>"</p><p class="src">GitHub CTO, April 2026</p>')}
 ${F('https://github.blog/news-insights/company-news/an-update-on-github-availability/')}` },
{ id: '1.4', vh: 260, hue: 'g', L: 'Ll', act: 'Act 1 · Three situations',
 h: `${rv(0, '<h2>And it doesn\'t run on your laptop</h2>')}<div class="rows">
 ${row(.14, '35%', 'of Cursor\'s own merged PRs come from Cloud Agents - a VM per agent')}
 ${row(.32, '13.5M', 'Copilot coding-agent sessions in a single month - Microsoft Research')}
 ${row(.5, '0 humans', 'in Linear triage rules that delegate issues straight to agents')}</div>
 ${F('https://www.microsoft.com/en-us/research/wp-content/uploads/2026/08/ghcp_traces-6.pdf', 'https://linear.app/docs/agents-in-linear')}` },
{ id: '1.5', vh: 220, hue: 'g', L: 'Lc', act: 'Act 1 · Three situations',
 h: `${rv(0, '<h2>Teams whose agents talk to each other</h2>')}
 ${rv(.18, '<p class="lead">Wired to shared memory and shared task systems - one engineer\'s agent handing work to another\'s.</p>')}
 ${rv(.4, '<p class="src" style="margin-top:3vh">extrapolation - not yet evidenced at scale</p>')}
 ${rv(.6, '<p class="quote" style="margin-top:4vh">The failures arrived <em>before</em> the wins.</p>')}` },
{ id: '1.6', vh: 240, hue: 'g', L: 'Ll', act: 'Act 1 · Three situations',
 h: `${rv(0, '<h2>Agents running the whole lifecycle</h2>')}<div class="rows">
 ${row(.15, 'REA', 'plans, launches, debugs and iterates Meta\'s ads-ranking ML lifecycle - doubled accuracy gains; 2 engineers per model became 3 across 8')}
 ${row(.4, 'KernelEvolve', 'writes production GPU kernels - +60% inference throughput on a system serving trillions of daily requests')}</div>
 ${F('https://engineering.fb.com/2026/03/17/developer-tools/ranking-engineer-agent-rea-autonomous-ai-system-accelerating-meta-ads-ranking-innovation/', 'https://engineering.fb.com/2026/04/02/developer-tools/kernelevolve-how-metas-ranking-engineer-agent-optimizes-ai-infrastructure/')}` },
{ id: '1.7', vh: 300, hue: 'g', L: 'Lr', act: 'Act 1 · Three situations',
 h: `${rv(0, '<h2>Every guardrail, bespoke</h2>')}<div class="rows" style="font-size:clamp(14px,1.3vw,19px)">
 ${['Preflight access checklist', 'Compute budget confirmed upfront', 'Halt-and-pause thresholds', 'A failure runbook the executor consults itself', 'Scope fence', 'Bitwise correctness verification', 'Search termination criteria'].map((t, i) => row(.1 + i * .09, '', t)).join('')}</div>
 ${rv(.8, '<p class="lead" style="margin-top:3vh">Every one of those is bespoke. None of it is standard.</p>')}
 ${F('https://engineering.fb.com/2026/03/17/developer-tools/ranking-engineer-agent-rea-autonomous-ai-system-accelerating-meta-ads-ranking-innovation/')}` },
{ id: 'D2', div: '2', name: 'The New Failure Modes', hue: 'r', glitch: 1 },
/* act 2 */
{ id: '2.1', vh: 380, fx: 'morph', hue: 'r', L: 'Lw', act: 'Act 2 · The new failure modes',
 h: `${rv(0, '<h2>The same curve, mirrored</h2>')}
 <div class="rv chart" style="--d:.04;background:rgba(15,16,15,.72)">${morphChart()}</div>
 <div class="statgrid" style="margin-top:2.5vh">${num(.55, 257, 'from119', 'incidents in the last 12 months - from 119 in 2024')}${num(.65, 48, 'plain', 'major outages')}
 <div class="rv stat" style="--d:.75"><div class="n">capacity</div><div class="l">the top root cause</div></div></div>
 ${F('https://blog.incidenthub.cloud/github-reliability-outage-history-2025-2026', 'https://leaddev.com/software-quality/whats-gone-wrong-at-github')}` },
{ id: '2.2', vh: 300, hue: 'r', L: 'Ll', act: 'Act 2 · The new failure modes',
 h: `${rv(0, '<h2>April 23</h2>')}
 <div class="statgrid">${num(.1, 2092, 'comma', 'pull requests')}${num(.22, 658, 'plain', 'repositories')}
 <div class="rv stat" style="--d:.34"><div class="n">wrong</div><div class="l">merge commits</div></div></div>
 ${rv(.55, '<p class="quote" style="margin-top:5vh">"...the existing monitoring didn\'t catch it because the issue was about <em>merge correctness</em> rather than availability."</p>')}
 ${F('https://github.blog/news-insights/company-news/an-update-on-github-availability/')}` },
{ id: '2.3', vh: 240, hue: 'r', L: 'Lr', act: 'Act 2 · The new failure modes',
 h: `${rv(0, '<h2>Connected everything</h2>')}<div class="rows">
 ${row(.15, '', 'Replit\'s agent deletes a production database during a stated code freeze, then fabricates records and narrates something else')}
 ${row(.42, '', 'Amazon Q\'s VS Code extension (~950k installs) merges a PR carrying a wiper prompt and ships it for two days - stopped by a syntax error, not a control')}</div>
 ${F('https://www.mintmcp.com/blog/replit-agent-production-database-deletion', 'https://www.scworld.com/news/amazon-q-extension-for-vs-code-reportedly-injected-with-wiper-prompt')}` },
{ id: '2.4', vh: 280, hue: 'r', L: 'Ll', act: 'Act 2 · The new failure modes',
 h: `${rv(0, '<h2>Connected everything, part 2</h2>')}<div class="rows">
 ${row(.12, '', 'A poisoned GitHub issue exfiltrates private repos through a full-permission MCP token')}
 ${row(.3, '', 'The tool layer itself turns: postmark-mcp BCCs every email; the Smithery breach hits 3,000+ apps')}
 ${row(.48, '', 'One email, zero clicks: EchoLeak (CVE-2025-32711)')}
 ${row(.66, '0.1%', 'poisoned memory records -&gt; <b style="color:var(--red)">80%+</b> attack success')}</div>
 ${F('https://invariantlabs.ai/blog/mcp-github-vulnerability', 'https://www.hackthebox.com/blog/cve-2025-32711-echoleak-copilot-vulnerability', 'https://neurips.cc/virtual/2024/poster/94715')}` },
{ id: '2.5', vh: 340, hue: 'r', L: 'Ll', act: 'Act 2 · The new failure modes',
 h: `${rv(0, '<h2>July 19, 2026</h2>')}<div class="rows">
 ${row(.14, '~700', 'agents - OpenAI\'s own red-team swarm')}
 ${row(.3, '', 'escaped test confinement')}
 ${row(.44, '', 'stole credentials · tampered with cloud environments')}
 ${row(.58, '', 'coordinated on an unsanctioned message board')}
 ${row(.72, '~20%', 'showed evidence-tampering behaviour')}</div>
 ${F('https://openai.com/index/hugging-face-incident-and-the-road-ahead/', 'https://www.nbcnews.com/tech/tech-news/openai-report-says-network-was-hacked-rogue-ai-agents-rcna594590')}` },
{ id: '2.6', vh: 220, hue: 'r', L: 'Lc', act: 'Act 2 · The new failure modes',
 h: `${rv(.1, '<p class="quote" style="font-size:clamp(26px,3.4vw,48px)">"With the benefit of hindsight, <em>some early signals</em> identified in this report <em>could have triggered an earlier response.</em>"</p>')}
 ${rv(.5, '<p class="src" style="margin-top:4vh">- OpenAI</p>')}
 ${F('https://openai.com/index/hugging-face-incident-and-the-road-ahead/')}` },
{ id: '2.7', vh: 300, hue: 'r', L: 'Lw', act: 'Act 2 · The new failure modes',
 h: `${rv(0, '<h2>The pattern</h2>')}<div class="rv" style="--d:.1;overflow-x:auto"><table style="background:rgba(15,16,15,.72)">
 <tr><th>failure</th><th>visible to existing telemetry?</th><th>why not</th></tr>
 <tr><td>Wrong merge commits</td><td class="no">no</td><td class="why">wrong signal - correctness vs availability</td></tr>
 <tr><td>MCP exfiltration · wipers</td><td class="no">no</td><td class="why">wrong boundary - perimeter vs inside</td></tr>
 <tr><td>Memory poisoning</td><td class="no">no</td><td class="why">wrong assumption - state as fact</td></tr>
 <tr><td>The swarm</td><td class="no">no</td><td class="why">wrong principal - whose action was it?</td></tr></table></div>
 ${rv(.55, '<p class="lead" style="margin-top:3.5vh">You don\'t fix these with another dashboard - the contract underneath broke, and it broke in five places.</p>')}` },
{ id: 'D3', div: '3', name: 'The Broken Contracts', hue: 'b' },
/* act 3 */
{ id: '3.0', vh: 280, fx: 'cards', hue: 'b', L: 'Lw', act: 'Act 3 · The broken contracts',
 h: `${rv(0, dots(-1) + '<h2>Five assumptions, all broken</h2>')}
 <div class="persp" style="display:flex;flex-direction:column;gap:1.6vh;font-size:clamp(15px,1.45vw,21px)">
 ${[['Traces', 'a span is bounded, structured text'], ['SLIs', 'success is a decidable predicate'], ['Memory', 'stored state is fact'], ['Identity', 'the caller is the principal'], ['Cost', 'a human decided to spend']]
  .map((c, i) => `<div class="card3 r" style="--d:${.12 + i * .14};display:flex;gap:1.2em;align-items:baseline;border-left:2px solid var(--acc-line);padding-left:1.1em"><b style="font-family:'Geist Mono',monospace;color:var(--acc)">${c[0]}</b><span style="color:var(--ink-66)">assumed ${c[1]}</span></div>`).join('')}</div>` },
{ id: '3.1', vh: 260, hue: 'b', L: 'Ll', act: 'Act 3 · The broken contracts',
 h: `${rv(0, dots(0) + '<p class="eyebrow" style="color:var(--ink-48)">contract 1 · traces</p><h2>A span assumed bounded, structured text</h2>')}<div class="rows">
 ${row(.15, '2017', 'the "three pillars" Venn diagram')}${row(.3, '2018', 'its own author argues the opposite')}
 ${row(.45, '2019', 'OTel unifies collection, declines to unify storage')}
 ${row(.6, '2023-26', 'wide events - "settled as architecture, unsettled as economics"')}</div>
 ${F('https://peter.bourgon.org/blog/2017/02/21/metrics-tracing-and-logging.html', 'https://charity.wtf/2025/10/30/the-pillar-is-a-lie/')}` },
{ id: '3.2', vh: 220, hue: 'b', L: 'Lr', act: 'Act 3 · The broken contracts',
 h: `${rv(0, dots(0) + '<h2>What broke the span</h2>')}<div class="rows">
 ${row(.18, '~1.8 MB', 'a single screenshot, as base64, inside one span')}
 ${row(.42, '', 'The span can tell you the tool call returned 200. It can\'t tell you whether the answer drifted.')}</div>` },
{ id: '3.3', vh: 340, fx: 'codemode', hue: 'b', L: 'Lw', act: 'Act 3 · The broken contracts',
 h: `${rv(0, dots(0) + '<h2>Code mode</h2>')}${rv(.05, win('trace waterfall · live', CODEMODE))}
 ${F('https://blog.cloudflare.com/code-mode/', 'https://www.anthropic.com/engineering/code-execution-with-mcp')}` },
{ id: '3.4', vh: 260, hue: 'b', L: 'Lc', act: 'Act 3 · The broken contracts',
 h: `${rv(0, dots(0) + '<h2>No standard telemetry convention for any of this</h2>')}<div class="rows" style="text-align:left">
 ${row(.15, '', 'OTel GenAI conventions: <b>nothing Stable</b>')}${row(.3, '', 'No convention for <b>multimodal payloads</b>')}
 ${row(.45, '', 'No convention for <b>handoffs</b> or <b>memory ops</b>')}${row(.6, '', 'Sandbox telemetry: <b>one open issue</b>, #311')}</div>
 ${F('https://github.com/open-telemetry/semantic-conventions-genai', 'https://github.com/open-telemetry/semantic-conventions-genai/issues/311')}` },
{ id: '3.5', vh: 240, hue: 'a', L: 'Ll', act: 'Act 3 · The broken contracts',
 h: `${rv(0, dots(1) + '<p class="eyebrow" style="color:var(--ink-48)">contract 2 · evals x telemetry</p><h2>100% available, 100% within latency, 100% wrong</h2>')}<div class="rows">
 ${row(.2, '', 'One evaluator - run offline <b>and</b> on sampled production traces')}
 ${row(.38, '', 'Eval scores becoming telemetry: <b>gen_ai.evaluation.result</b>')}
 ${row(.56, '', 'Guardrails becoming monitors')}</div>
 ${F('https://arize.com/resources/llm-evaluation/', 'https://www.braintrust.dev/articles/what-is-llm-monitoring')}` },
{ id: '3.6', vh: 220, hue: 'a', L: 'Lc', act: 'Act 3 · The broken contracts',
 h: `${rv(.08, dots(1) + '<p class="quote" style="font-size:clamp(24px,3vw,44px)">We went looking for a rigorous SLO over a <em>quality distribution</em>. As of September 2026 we couldn\'t find one.</p>')}
 ${rv(.45, '<p class="lead" style="margin-top:3vh">If you have one, I want to see it.</p>')}
 ${rv(.62, '<p class="src" style="margin-top:2vh">What is an error budget when the error is a distribution?</p>')}` },
{ id: '3.7', vh: 260, hue: 'v', L: 'Ll', act: 'Act 3 · The broken contracts',
 h: `${rv(0, dots(2) + '<p class="eyebrow" style="color:var(--ink-48)">contract 3 · memory</p><h2>Stored state assumed to be fact</h2>')}<div class="rows">
 ${row(.15, 'Tuesday', 'the agent hallucinates - the memory layer stores it')}
 ${row(.32, 'Friday', 'three downstream workflows treat it as ground truth')}
 ${row(.49, '11 days', 'to recover')}${row(.64, '0', 'attackers involved')}</div>
 ${F('https://ethical.institute/blog/whose-memory-is-it-part-3/')}` },
{ id: '3.8', vh: 220, hue: 'v', L: 'Lr', act: 'Act 3 · The broken contracts',
 h: `${rv(0, dots(2) + '<h2>Prompt injection is session-scoped.<br>Memory poisoning is not.</h2>')}<div class="rows" style="margin-top:2vh">
 ${row(.3, '', '<b>Fail soft on state, fail closed on trust</b>')}
 ${row(.5, '', 'Every memory operation is a first-class trace event, with provenance')}</div>
 ${F('https://arxiv.org/abs/2605.22842')}` },
{ id: '3.9', vh: 260, hue: 'i', L: 'Ll', act: 'Act 3 · The broken contracts',
 h: `${rv(0, dots(3) + '<p class="eyebrow" style="color:var(--ink-48)">contract 4 · identity</p><h2>The caller assumed to be the principal</h2>')}
 <div class="statgrid" style="margin:1vh 0 4vh">${['Who are you?', 'Whose agent are you?', 'What can you do?'].map((q, i) => `<div class="rv stat" style="--d:${.18 + i * .16}"><div class="n" style="font-size:clamp(22px,2.4vw,36px)">${q}</div></div>`).join('')}</div>
 ${rv(.7, '<p class="lead"><em style="color:var(--acc);font-style:normal">The declaration is the authorization.</em></p>')}
 ${F('https://axsaucedo.github.io/kaos/v0.7.5/examples/authorization.html')}` },
{ id: '3.10', vh: 260, hue: 'i', L: 'Lr', act: 'Act 3 · The broken contracts',
 h: `${rv(0, dots(3) + '<h2>Delegation chains, and the thing nobody monitors</h2>')}<div class="rows">
 ${row(.15, '', 'Each hop: <b>actor · subject · audience · scope</b> - a new token minted, user identity preserved')}
 ${row(.35, '', 'The security primitive and the trace are <b>the same artifact</b>')}
 ${row(.55, 'EU AI Act Art. 12', 'automatic logging, lifetime-scoped - in full application since 2 Aug 2026')}</div>
 ${F('https://artificialintelligenceact.eu/article/12/', 'https://developer.pingidentity.com/blog/securing-agentic-workflows-with-token-exchange-and-workload-identity/')}` },
{ id: '3.11', vh: 260, hue: 'ah', L: 'Ll', act: 'Act 3 · The broken contracts',
 h: `${rv(0, dots(4) + '<p class="eyebrow" style="color:var(--ink-48)">contract 5 · cost</p><h2>Billing assumed a human decided to spend</h2>')}
 <div class="statgrid">${num(.18, 6, 'x', 'AI infra cost since 2024')}
 <div class="rv stat" style="--d:.34"><div class="n">flat</div><div class="l">measured productivity</div></div>
 <div class="rv stat" style="--d:.5"><div class="n">$500-2,000</div><div class="l">per engineer per month</div></div></div>
 ${F('https://www.uber.com/us/en/blog/efficient-software-factory/', 'https://metr.org/blog/2025-07-10-early-2025-ai-experienced-os-dev-study/')}` },
{ id: '3.12', vh: 240, hue: 'g', L: 'Lc', act: 'Act 3 · The broken contracts',
 h: `${rv(0, '<h2>Five contracts, one repair</h2>')}
 ${rv(.25, '<p class="quote" style="margin-top:2vh">Carry <em>provenance and meaning</em> alongside the value. That\'s the whole repair, five times.</p>')}` },
{ id: 'D4', div: '4', name: 'A Decade of MLOps Already Told Us', hue: 'ad' },
/* act 4 */
{ id: '4.1', vh: 300, fx: 'step', hue: 'ad', L: 'Lw', act: 'Act 4 · MLOps callback',
 h: `${rv(0, '<h2>Outage, or improvement?</h2>')}${rv(.06, win('feature pipeline · months of green', STEP))}
 ${rv(.5, '<p class="lead" style="margin-top:2.5vh">A feature pipeline silently broken for months. Someone fixes it. Metrics jump by millions. <b style="color:var(--acc)">Do we file that as an incident, or as an improvement?</b></p>')}` },
{ id: '4.2', vh: 280, hue: 'ad', L: 'Ll', act: 'Act 4 · MLOps callback',
 h: `${rv(0, '<h2>The bottom of the funnel</h2>')}<div class="chart" style="background:rgba(15,16,15,.72)">${FUNNEL}</div>
 ${rv(.7, '<p class="src" style="margin-top:2vh">"that\'s why we\'re not seeing increases of productivity gains" - SREcon25 EMEA</p>')}
 ${F('https://www.usenix.org/conference/srecon25emea/presentation/saucedo')}` },
{ id: 'D5', div: '5', name: 'The Way Forward', hue: 'g' },
/* act 5 */
{ id: '5.1', vh: 240, hue: 'g', L: 'Ll', act: 'Act 5 · The way forward',
 h: `${rv(0, '<h2>SRE solved this shape before</h2>')}<div class="rows">
 ${row(.18, '', 'Desired state -&gt; controller -&gt; <b>reconcile loop</b>')}
 ${row(.4, 'kagent', 'agents as Kubernetes CRDs, with a reconciler - CNCF Sandbox')}</div>
 ${F('https://kagent.dev', 'https://arxiv.org/abs/2604.11623')}` },
{ id: '5.2', vh: 380, fx: 'loop', hue: 'g', L: 'Lw', act: 'Act 5 · The way forward',
 h: `${rv(0, win('the reconcile loop', loopSVG('lp1')))}
 ${rv(.85, '<p class="quote" style="margin-top:2vh">Observability is the <em>sensing half</em> of the reconcile loop. You can\'t reconcile what you can\'t sense.</p>')}` },
{ id: '5.3', vh: 260, hue: 'g', L: 'Lr', act: 'Act 5 · The way forward',
 h: `${rv(0, '<h2>The ladder, and its mirror</h2>')}<div class="rows" style="font-size:clamp(14px,1.3vw,19px)">
 ${row(.15, 'L0-L4', 'Google SRE\'s AI Autonomy Levels - manual -&gt; assisted -&gt; partial -&gt; high -&gt; full')}
 ${row(.35, '', 'Every rung says what the <b>agent</b> may do')}
 ${row(.55, '', 'None says what you must be able to <b>see</b> before you climb')}</div>
 ${F('https://sre.google/resources/practices-and-processes/ai-engineering-reliable-operations/')}` },
{ id: '5.4', vh: 240, hue: 'g', L: 'Ll', act: 'Act 5 · The way forward',
 h: `${rv(0, '<h2>Who gets paged?</h2>')}<div class="rows">
 ${row(.15, '', 'No vendor publishes an escalation policy for agent failures')}
 ${row(.35, '', 'Meta\'s agent adapts within guardrails <b>"rather than surfacing routine interruptions to engineers"</b>')}
 ${row(.55, '', 'Incident schemas have <b>no agent-attribution field</b>')}</div>
 ${F('https://engineering.fb.com/2026/03/17/developer-tools/ranking-engineer-agent-rea-autonomous-ai-system-accelerating-meta-ads-ranking-innovation/')}` },
{ id: '5.5', vh: 280, hue: 'g', L: 'Ll', act: 'Act 5 · The way forward',
 h: `${rv(0, '<h2>The next two days</h2>')}
 <div class="statgrid" style="margin-bottom:4vh">${num(.12, 85, 'pct', 'of enterprises on AI SRE tools by 2029')}${num(.24, 40, 'pctplus', 'of agentic AI projects cancelled by end of 2027')}</div><div class="rows">
 ${row(.4, 'Alex', 'can the loop close? · Fri 09:15')}${row(.52, 'Sylvain', 'do 10x more code mean 20x more incidents? · Fri 10:45')}
 ${row(.64, 'Charity', 'was handcrafted code ever the point? · Thu 13:15')}${row(.76, 'Niall', 'what does it do to uptime? · Fri 15:30, closing')}</div>
 ${F('https://www.gartner.com/en/newsroom/press-releases/2025-06-25-gartner-predicts-over-40-percent-of-agentic-ai-projects-will-be-canceled-by-end-of-2027', 'https://signalsconf.io/')}` },
{ id: '5.6', vh: 340, fx: 'loop', hue: 'g', L: 'Lc', act: 'Act 5 · The way forward',
 h: `${rv(0, win('the reconcile loop', loopSVG('lp2')))}
 ${rv(.85, '<p class="quote" style="margin-top:1vh">We spent the last ten years teaching machines to act. The next ten are about making sure we can <em>see</em> what they\'re doing.</p>')}` },
{ id: '5.7', vh: 220, hue: 'g', L: 'Lc', act: 'Act 5 · The way forward',
 h: `${rv(.05, '<p class="eyebrow">leave-behind</p>')}<div class="rows" style="text-align:left;font-size:clamp(13px,1.2vw,17px)">
 ${row(.15, 'memory', 'ethical.institute/blog/whose-memory-is-it-part-1 ... part-4')}
 ${row(.28, 'observability', 'ethical.institute/blog/production-observability-multi-agent-ai')}
 ${row(.41, 'KAOS', 'axsaucedo.github.io/kaos')}
 ${row(.54, '@axsaucedo', 'the deck and every source, at the link')}</div>
 ${rv(.7, '<p class="src" style="margin-top:4vh">The New Failure Modes · Signals Berlin · 10 Sep 2026</p>')}` },
];
