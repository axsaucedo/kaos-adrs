# The State of AI in Enterprise in 2026

A separate 24-stop interactive presentation, adapted from the supplied **dsm-firmenich: AI Productivity & Agentic Engineering** PPTX and PDF. The existing Signals keynote in `~/Programming/agentic/astra-keynote` is unchanged.

## Run and edit

```sh
cd enterprise-ai-2026/site
npm ci
npm run dev -- --port 4180
```

Open http://127.0.0.1:4180. Use arrow keys, a presentation clicker, or scroll; `G` opens the index, `P` opens original speaker notes, `F` toggles fullscreen and `B` blanks the display. Up/down changes chapter. The initial loader prepares the models, shaders, fonts and images.

- **Titles, text, source links and notes:** `site/src/data/slides.js`
- **Outline:** `outline.md`
- **Weather, object placement and assembly:** `site/src/journey.js`
- **Typography and layout:** `site/src/enterprise.css`
- **Reusable 3D assets:** `site/src/objects/`

The renderer uses stock Three.js. The models and atmosphere are built on top of it. The original source text and notes are preserved in presenter view; the audience layouts preserve their substantive content. Source-deck figures remain attributed examples, not newly researched or independently verified claims. The historical timeline retains all source topics, correcting the early chronology. The original data slide repeats a lesson; both occurrences are retained and identified. The 11-component architecture keeps the source topology and named examples.

## Narrative and atmosphere

Slides 1–2 linger at sunrise; 3–10 move into daylight. Slides **11–14** follow a single left-to-right eclipse transit, including totality. Slides 15–16 return through cloud, and 17–19 progress through autumn light. The final four stops are deliberately distinct:

| Slide | Sky | Scene |
|---|---|---|
| 20 | Sunset | Data case studies and calibration bench |
| 21 | Sunset with aurora | Opening calibration bench and complete enterprise stack |
| 22 | Starry night with aurora | Exploded calibration bench and native MCP diagram |
| 23 | Full star field | Closing takeaways |
| 24 | Gathering galaxy | Thank you, live-deck link and QR |

The closing takeaways retain a star field; gathering begins only on arrival at the extra thank-you slide. Objects develop over short sequences: laptop (3–5), memory rack (6–8), swarm (9–10), enclosure (11–13), mechanical funnel (14–16), engine (17–19), and calibration bench (20–22). The laptop ends fully exploded; a flat memory cartridge becomes four side-by-side cartridges and then a complete rack. Trends and Case Studies each use two objects. Replacements exit left and enter from the right at full size and full opacity, with reversible quintic easing and enough travel to clear the screen. Objects keep moving while a speaking stop is held, and the structural poses interpolate reversibly with scrolling.

## PowerPoint animation review

All 23 slide XML files, transition definitions and animation target/build trees were inspected. `animation-audit.json` records the actual target shapes, triggers and durations.

The source chiefly uses **400 ms fades**, **200 ms builds** for the use-case and history sequences, **100–200 ms grouped builds** for the media tool landscape, a **1 second ecosystem reveal**, and several immediate appearances. These informed the website's ordered reveals. Native PowerPoint build clicks are adapted into short timed reveals on arrival, while a clicker advances to the next speaking stop. This is an adaptation of the sequencing, not an exact PowerPoint playback engine.

## Verification and packaging

```sh
cd enterprise-ai-2026/site
npm run build
npm run verify
```

Verification uses local Chromium with WebGL. It captures all 24 stops under `site/tmp/verification/` and checks content safe areas, asset loading, four eclipse states, the four closing states, reversible finite object interpolation, animated model hold states, WebGL context recovery, clicker navigation, index and chapter navigation, presenter notes, narrow screens and reduced motion. `report.json` contains the observed rendering states. Set `PREVIEW_URL` to test a production preview instead of port 4180.

`npm run build` produces `site/dist/` with relative asset paths. No public deployment is configured or performed for this new presentation. A publication URL can be chosen without replacing the Signals keynote. The copied analytics integration only activates on the Institute's production hostname, not during local rehearsal.

## Second-iteration visual approach

Chart screenshots have been removed. Revenue trajectories and the complete maturity curve are native SVG; the ecosystem taxonomy, enterprise stack and MCP relationships are editable HTML diagrams. Revenue paths are explicitly approximate reconstructions of the supplied image. The original high-resolution Zalando asset is presented as three independent garment views alongside all twelve use cases. The rejected hub and review-gate additions are removed.

`verify-content.mjs` separately checks source-derived content requirements on the audience slides, the full 11-component stack, both sets of five lessons, native charts, and short uninterrupted assembly sequences and full-size, fully opaque opposite-side handovers.

The thank-you link and QR resolve to the current hosting URL (without hash/query), so local previews point to localhost. Set `VITE_PUBLIC_DECK_URL` at build time to pin the published presentation URL.

Published at https://ethical.institute/keynotes/ai-enterprise-2026/. The Signals presentation is at https://ethical.institute/keynotes/signals-2026/. Production builds use `.env.production` for the public QR target.
