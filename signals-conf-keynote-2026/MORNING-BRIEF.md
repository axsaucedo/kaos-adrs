# Morning brief - Signals keynote, Thu 10 Sep

Read this first. It is a map, not a summary. The corrections themselves are in `research/correction-patch.md` and I have not touched `01-outline.md`.

**We found 36 things to change. 17 of them are blocking, meaning as the outline stands you would say something false on stage.** The pre-talk checklist you had been working from was not where the risk lived - most of those 11 items came back clean, and nearly every serious error was somewhere nobody had flagged. Two of the worst are on slides carrying no warning marker at all.

Whole set is about 4 hours, of which 3.11 is the only real rebuild.

**Separately, and bigger than any of it: the talk does not fit.** The outline's own per-slide times sum to 47.8 minutes, not the 44-45 its header claims, and realistically it is a 60-minute talk in a 45-minute slot. That needs a structural decision, not seven trims. `research/timing-audit.md` has the numbers and a ranked cut list. **Do the cuts before applying the patch**, or you will fix citations on slides that will not be in the deck.

---

## 1. What must change, ranked

If you only have an hour, do the first six. They are all text swaps and they cover everything that could actually embarrass you.

| # | Slide | What | Entry | Time |
|---|---|---|---|---|
| 0 | - | Decide the cuts first - see the timing audit | timing | 20 min |
| 1 | 3.10 | EU AI Act Art. 12 is not in application. Deferred to Dec 2027 | B9 | 10 min |
| 2 | 2.2 | The quoted sentence is LeadDev's, not GitHub's | B1 | 10 min |
| 3 | 2.4 | We name Postmark as shipping a backdoor. It was an impersonation | B12 | 15 min |
| 4 | 3.1 | Majors walked back "1.0", not "2.0", and her post title is wrong | B14 | 10 min |
|   |     | *(the timing audit recommends cutting 3.1 outright, which retires this)* | | |
| 5 | 1.2 | Pichai never said ">30%". Real figure is 75% | B11 | 5 min |
| 6 | 5.5 | Alex Palcuie's talk title is invented | B6 | 5 min |

That is the hour. Everything below is real but none of it will get you corrected from the floor.

| # | Slide | What | Entry | Time |
|---|---|---|---|---|
| 7 | 3.11 | The 6x cost claim is unsourced and Uber's own numbers move the other way | B2, S2 | 45 min, rebuild |
| 8 | 1.4 | MSR is one week not one month; Linear "zero human" is wrong; Cursor is stale | B4, B10, S1 | 20 min |
| 9 | 3.4 | Two of the three "no convention" bullets are false | B3 | 15 min |
| 10 | 2.5 | "~700 agents" is in no source; the 20% is the wrong verb | B5 | 15 min |
| 11 | 2.3 | Amazon Q was an over-scoped CI token, not a merged PR | B17, D17 | 15 min |
| 12 | 3.8 | Both arXiv footnotes point at the wrong papers | B15 | 10 min |
| 13 | 1.6, 1.7, 5.4 | Meta quote is a stitched composite; +60% is one model | B13, B16, D14 | 20 min |
| 14 | 3.2 | "Voice-specific span kinds" do not exist | B8, D5 | 10 min |
| 15 | Everything else | D1-D17, S1 - footnotes, dates, precision | see patch | 45 min |

**If you are short on time on 3.11**, do not rebuild it this week. Just delete "6x" and "flat" from the slide and speak the honest version. The rebuild can wait for the next outing.

---

## 2. What only you can decide

Four calls in the patch and one new one. My recommendation on each, with the reason.

**Do we keep the GitHub quote and re-attribute it, or replace it with GitHub's own words?** Keep and re-attribute to Charles Humble at LeadDev. The sentence is the best diagnosis anyone has written of that incident and it is no weaker for being a journalist's - arguably stronger, since GitHub would never write it about themselves. (B1)

**Does 3.11 change its argument, or just its numbers?** Change the argument. There is no honest number that supports "costs are exploding", because Uber's unit costs are falling. "Spend is up 7x, unit costs are down, and the company doing it still cannot link it to output" is a harder problem than an expensive one, and your landing line survives untouched. (B2)

**Gartner 85% - cite the licensed report with no link, or swap to a linkable number?** Cite the report. "Gartner, Market Guide for AI Site Reliability Engineering Tooling, 26 Jan 2026" with no URL reads as "I have read this", not as a gap, and the "up from less than 5% in 2025" half makes it land harder than the bare 85%. (D2)

**Cursor - one current number or the three-point slope?** The slope. 1 in 10 in December, 35% in February, more than half in July. Act 1 is an argument about acceleration and this is the only place you can show it inside one company inside one year. (S1)

**New: do we recover the "700 agents" figure?** Only if you want to read OpenAI's technical incident report yourself. It is not in the blog post and I could not confirm it. Their own numbers are better anyway - 198 of 898 tasks never solved by any model, and 93% of message-board traffic coming from those 198. (B5)

---

## 3. What you have to supply

Three things nobody else can produce, and what stays blocked until you do.

**The stale pipeline story (4.1).** Numbers and the tellable version. It exists nowhere retrievable. Slide 4.1 has no content without it. If you would rather drop it, there is a research anchor that fits - a longitudinal study of one production agent runtime, 22 incidents with a silent phase, arXiv 2606.14589 - and its best line is better than anything currently on the slide: the system "does not merely fail to report an error - the LLM transforms it into fluent, plausible narrative delivered to the user."

**The SREcon25 EMEA deck (4.2).** USENIX 403s and no recording was retrievable, so the funnel drawing and the 22:32 quote both depend on your copy. One knock-on: the notes pair the funnel with "Uber, flat measured productivity", and that half is corrected in B2. Use Macdonald's "that link is not there yet" instead or the callback lands on something you have just fixed elsewhere.

**Comfort level on the authorisation story (3.9).** Whether to describe a named open-source project's structural gap from a keynote stage. Not a research question. Worth knowing the current setup is already the lower-risk one - the story is spoken and unattributed, and only the KAOS example is footnoted.

---

## 4. What is already fine

Do not re-audit these. All checked against primaries, all load-bearing.

- **Slide 1.1, the whole git-push series.** All 11 datapoints exact to the decimal against the raw CSV. "+80%" is +79.97%. "Five years of ~17%" is a 17.07% CAGR. The EU-exclusion note is a real methodological requirement, not a flourish. Only fix is the Octoverse-to-90M bridge in D12.
- **Slide 0.1.** The 90M figure is stated in the alt text on GitHub's own page, so you can quote it rather than reading it off the chart. Better sourced than the outline assumed.
- **Slide 1.3.** The 10X/30X pair and the agentic-acceleration sentence are verbatim from GitHub's CTO. Nothing to do.
- **Slide 3.3, the code-mode absence claim.** Both article bodies pulled and grepped in full. Cloudflare: zero hits for observability, tracing, debugging or telemetry. Anthropic: exactly the one "monitoring" mention already in your notes. This one is airtight, say it with confidence.
- **Slide 3.10, the 18-of-30 branch name.** Real and verbatim. Anthropic Frontier Red Team, 13 Aug 2026. Your TODO can close.
- **Slide 3.6, the Future AGI decomposition.** Best-sourced item in either report. Every threshold verbatim. Safe to name as prior art.
- **Also clean:** Zalando's four figures, Uber's 70% and the skills inventory, Meta's REA staffing and hibernate-and-wake, the Google SRE ladder and its five dimensions, kagent's CNCF and Solo.io lineage, Replit's numbers, MAST, and four of the six Signals slots.

---

## 5. Where things are

- `research/correction-patch.md` - **the file to act from.** 36 entries, severity order, each one quotes the current text and gives drop-in replacement wording plus the real footnote. Self-verification section at the end.
- `research/verification-report.md` - pass 1, the 11 checklist items and the 4 TODOs.
- `research/timing-audit.md` - why it does not fit, and what to cut.
- `research/verification-report-2.md` - pass 2, everything else in the outline.
- `01-outline.md` - untouched.

---

## One honest thing before you rehearse

**The corrected talk is flatter than the uncorrected one in three places, and you will feel it.**

Act 2's montage loses its accumulation. Every fix on 2.4 makes a number smaller or a claim narrower - 80% becomes 82/63, "breach" becomes a patched vulnerability, 9.6 becomes 9.3. Four softened bullets in a row is a real loss of momentum, and 2.5 gives up "700 agents" with nothing of the same shape to replace it.

3.11 loses its scary number and ends on a METR result whose confidence intervals cross zero. "Two years in and the best measurement anyone has still cannot tell" is the honest claim and nobody can knock it down, but it does not hit like "-19%" did.

3.6 loses "we couldn't find one", which was the barest and best line on the slide. It has to go, because a single blog table falsifies it and you invite the room to try.

None of this is worth trading back. Every one of those beats was borrowed against a claim that would not survive someone checking, and this room checks - Majors is in it, so is Murphy, and half the front row will have the OTel repo open. But go in knowing the deck reads slightly quieter than it did, so you are not hunting for lost energy on stage on Thursday morning.
