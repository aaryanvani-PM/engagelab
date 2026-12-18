# EngageLab - Martech Growth Sandbox (Prototype)

[![Live demo](https://img.shields.io/badge/demo-live-brightgreen)](https://aaryanvani-pm.github.io/engagelab/) [![License: MIT](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

**Live demo:** https://aaryanvani-pm.github.io/engagelab/

Interactive prototype of a customer-engagement growth tool: activation funnel, cohort analysis, rule-based segment builder, campaign simulation (email/WhatsApp/push), and A/B test readouts with two-proportion z-test significance.

**Honesty note:** every account, event and result is synthetic, generated in-browser from a fixed seed. Simulation only - no real users, sending, campaigns, or uplift claims.

## Run
Open `index.html` in a browser (no build step), or serve the folder:
```bash
npx serve .
```
## Test
```bash
node --test test/logic.test.js   # 7 tests: seeding, funnel math, cohorts, cohort-maturity censoring, segments, campaign caps, A/B significance
```
`logic.js` is shared between the page and the tests, so what is tested is what runs.

## Product notes
- Funnel shows step conversion and drop-off, not just totals - the growth PM question is where users leak.
- Segment builder updates live (preset: 28+ days old, never activated, no campaign — a focused minority, not a broadcast); campaign volume is capped at segment size.
- Cohort maturity censoring: week-4+ retention is "not yet observable" for cohorts younger than four weeks, and the funnel retention stage uses mature cohorts only as its denominator.
- Channel open/click/convert rates are invented for the prototype, not benchmarks; cost, consent, frequency and unsubscribes are not modelled.
- A/B verdict is plain-English with z/p values shown, and refuses to call noise a win.
- Roadmap: event-level explorer, retention curves by cohort, guardrail metrics, CSV import of real (anonymised) events.

## Why / how / design (Dec 2026 redesign)
Live: https://aaryanvani-pm.github.io/engagelab/
Why: growth-PM reasoning (find the leak, segment, simulate, doubt the experiment) is hard to show in bullets; this makes it clickable for martech/CDP/growth roles.
How: 3 chapters - funnel leak, segment builder (preset: signed up 7+ days ago, no campaign), campaign simulator + A/B readout - each with "what to notice" and a plain-English takeaway that updates.
Design token plan v2 (design-unslop sibling-difference test): pole = warm consumer martech. Peach field #ffe9d6, plum ink #401b3a, coral #e8482f, berry #8e2a6b, sunshine #f5b921; type Baloo 2 (rounded display) + Nunito Sans; pill radius 24-32px, spacious 18px story scroll, illustrated funnel bands, big friendly numbers, warm second-person voice. Opposite pole from BidLab on background value, hue, type classification, layout, radius, density, charts, voice.

Screenshot: none captured yet — use the live demo above (it is the product, one click, no install). License: MIT.
