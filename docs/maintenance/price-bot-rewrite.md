# Price bot: collection, review, and live publication

## Phase 1 — source intake and truthful scan results

- The source registry is separate from parsing and matching. Three priority
  category tables (AhanOnline profile, Pivan 40x40 profile and Pivan 2 mm black
  sheet) have dedicated parsers. Adding a URL does not certify its rates or
  guarantee a successful fetch from the VPS.
- Historical source rows and admin-disabled records are preserved. Legacy
  generic URLs continue to retire without deleting their evidence.
- A manual scan does not count matching undated rows as a successful
  profile/sheet refresh. It reports no dated focus rows explicitly and does
  not publish anything.
- On 2026-12-19, the public AhanOnline profile table showed an independently
  reported date on at least one 40x40x2 row. The examined Pivan profile table
  did not have a same-day mild-steel 40x40x2 row; the Pivan sheet example was
  dated earlier. This was not a publishable consensus and is not seed data.

## Boundaries for subsequent phases

1. **Collect:** confirm each feed from the production server; record success,
   timeout and empty results separately. A failure is not a zero price.
2. **Match:** only collect against active catalog targets; validate exact grade,
   thickness, dimensions, delivery, unit and tax before approval. Never let a
   manually linked observation substitute for independent corroboration.
3. **Review:** require same-day observations from three independent sources.
   Inspect the latest run rather than reusing a previous empty/failed attempt.
   Surface reasons by product without implying that scan results are live.
4. **Publish:** preserve current manual sales prices. Publish a vetted batch in
   one admin action, then verify both product and price-board display, recorded
   unit and expiry. Do not prefill price history or touch existing orders.
5. **Remove:** retain source/price history and the manual sales workflow. Retire
   legacy collection paths only after confirming they have no admin, cron, or
   production consumers. No schema migration is required for phase 1.
