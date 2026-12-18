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
