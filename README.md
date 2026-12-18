# EngageLab - Martech Growth Sandbox (Prototype)

Interactive prototype of a customer-engagement growth tool: activation funnel, cohort analysis, rule-based segment builder, campaign simulation (email/WhatsApp/push), and A/B test readouts with two-proportion z-test significance.

**Honesty note:** every account, event and result is synthetic, generated in-browser from a fixed seed. Simulation only - no real users, sending, campaigns, or uplift claims.

## Run
Open `index.html` in a browser (no build step), or serve the folder:
```bash
npx serve .
```
## Test
```bash
node --test test/logic.test.js   # 6 tests: seeding, funnel math, cohorts, segments, campaign caps, A/B significance
```
`logic.js` is shared between the page and the tests, so what is tested is what runs.

## Product notes
- Funnel shows step conversion and drop-off, not just totals - the growth PM question is where users leak.
- Segment builder updates live; campaign volume is capped at segment size.
- A/B verdict is plain-English with z/p values shown, and refuses to call noise a win.
- Roadmap: event-level explorer, retention curves by cohort, guardrail metrics, CSV import of real (anonymised) events.

## Why / how / design (Dec 2026 redesign)
Live: https://aaryanvani-pm.github.io/engagelab/
Why: growth-PM reasoning (find the leak, segment, simulate, doubt the experiment) is hard to show in bullets; this makes it clickable for martech/CDP/growth roles.
How: 3 chapters - funnel leak, segment builder (preset: signed up 7+ days ago, no campaign), campaign simulator + A/B readout - each with "what to notice" and a plain-English takeaway that updates.
Design token plan (design-unslop skill): metaphor = campaign post-room; palette sage paper #eef3e2, ink #1e2b1f, teal #0f6b5c, marigold #e9a319, tomato #c6452c; type Fraunces display + Source Sans 3 text + Caveat for handwritten takeaways; layout = editorial chapters with a postcard story summary; signature = dashed synthetic stamp + funnel bands with red drop-off counts. Deliberately unlike BidLab's auction terminal.
