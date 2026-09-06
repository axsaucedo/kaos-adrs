# Ref 6-1 — Signals Berlin 2026: full programme (captured 2026-09-06)

Source: [signalsconf.io](https://signalsconf.io/) (programme page). Conference: **Signals Berlin 2026 — "Reliability in the Age of AI"**, 10–11 September 2026, Kulturbrauerei Berlin (Kesselhaus & Palais), welcome reception 9 September. Organiser: Heinrich Hartmann (Hartmann IT GmbH), with a 26-person programme committee including people from Dash0, Checkly and Zalando. **Inaugural edition — no prior Signals editions exist**, so there is no in-house prior art to avoid, only the adjacent-conference and in-room prior art below.

Note on lineage: the exploration doc describes Signals as "same organisers as SRECon". More precisely, Heinrich Hartmann is an SRECon programme-committee regular rather than SRECon being the organising body; the audience overlap with SRECon EMEA is the real continuity, and that is what makes the MLOps-keynote callback land.

## Thursday 10 September

| Time | Session | Speaker | Affiliation |
| --- | --- | --- | --- |
| 09:15 | **Keynote — The New Failure Modes: Observability in the Age of AI Agents** | **Alejandro Saucedo** | **Zalando** |
| 10:45 | LLMOps in the era of agentic coding: the platform team perspective | Maria Vechtomova | Cauchy |
| 11:15 | When 200 OK Is Not OK: Reliability Engineering for AI-Powered Systems | Ehsan Khodadadi | ING |
| 11:45 | It didn't crash. It just didn't run. | Judit Kisistók | Hakio |
| 13:15 | **Keynote — What Handcrafted Servers Taught Us About Handcrafted Code** | Charity Majors | Honeycomb |
| 13:45 | From Prompt Leaks to Production Confidence: Building an Evaluation-Driven Culture | Deniz Dalkilic & Ivan Merrill | Albert Heijn |
| 14:15 | Building an LFI Wizard with AI: The Hardest Part Isn't Fixing It, It's Learning From It | Jemma Robertson | Bloomberg |
| 15:30 | The era of autonomous software delivery (Herogen) | Rodrigue Schäfer | Delivery Hero |
| 16:00 | **Panel — Reliability in the Age of AI** | Moderator Heinrich Hartmann; panelists **Alejandro Saucedo**, Rodrigue Schäfer, Niall Murphy, Hannes Lenke (Checkly), Mirko Novakovic (Dash0), Charity Majors | — |

## Friday 11 September

| Time | Session | Speaker | Affiliation |
| --- | --- | --- | --- |
| 09:15 | **Keynote — Can Claude Fix Itself? Using LLMs for Incident Response** | Alex Palcuie | Anthropic |
| 10:45 | 10x more code 20x more incidents? | Sylvain Kalache | Rootly AI Labs |
| 11:15 | Scaling Infrastructure for AI-Native Applications | Max Deichmann | Langfuse |
| 11:45 | Teaching LLM how to review and approve code… like a Senior Engineer | Kesha Mykhailov | Intercom |
| 13:30 | Lightning talks (6 × 5 min) | see below | — |
| 14:15 | Exploratory verification in the era of probabilistic code | Mourjo Sen | Booking.com |
| 15:30 | **Keynote — What AI & Observability are going to do to your uptime** | Niall Richard Murphy | Ciroos |

Lightning talks: "You should still write some code" (Mateusz Hawrus, Nobl9); "Your agent skill was right in March" (Juraci P. Kröhling, OllyGarden); "From Scratch to Mastery in Data Pipelines" (Akif Cakir, Zalando); "Why coding-agent harnesses don't fit RCA" (Omid Gosha, Ewake); "Giving AI the Map: Service Topology from Code" (Miguel de Oliveira, PagerDuty); "Safety in closed-loop AI SRE" (Panagiotis Moustafellos, NOFire.AI).

## Structural facts that constrain the keynote

- The Zalando keynote is the **first session of the conference**. Everything else is downstream of it, including the panel the speaker sits on six hours later.
- There are **four keynotes**, and the other three each occupy a slice of the same topic space: Majors on what AI-generated code does to maintenance; Palcuie on LLMs doing incident response (Direction B, with an Anthropic-scale case study); Murphy on what AI and observability do to uptime, in the **closing** slot, delivered by the CEO of an AI-SRE company.
- Kalache's "10x more code 20x more incidents?" is the throughput-versus-incidents argument as a standalone talk on day 2.
- Two lightning talks stake small claims on closed-loop safety and on why coding-agent harnesses fail at RCA.
