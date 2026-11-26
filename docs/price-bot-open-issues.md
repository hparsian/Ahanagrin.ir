# Price Bot Open Issues

**Status date:** 2026-11-25  
**Current phase:** staged public-source research; no implementation or operations approval.

> **Owner-reported permission update (2026-11-25):** The owner reports written permission from Pivan and AhanTime, understood to cover automated collection and public republication. The source-issued wording and detailed conditions are not stored in this repository or independently reviewed here. Both sources remain disabled, and operational weights remain zero until permission evidence and its scope are verified in an appropriate controlled record.

## Research completion

- [x] Update the 33-row matrix with component score columns, unique evidence IDs, separate collection/source timestamps, and an independence evidence status; record unavailable timestamps explicitly rather than inventing them.
- [x] Keep quality score, legal permission and source independence as separate dimensions in the report and matrix.
- [x] Keep the legacy source-spec weight tables visibly historical/non-operational; use the new weights proposal as the sole current reference, with all operational weights zero.
- [x] Keep the 24-hour freshness and percentage-deviation thresholds marked experimental and disabled pending authorized historical validation.
- [ ] Complete seven evidence-backed candidate pages for colored sheet (5 observed; short by 2).
- [x] Observe seven candidate pages for profile/tube; independent-source status remains unverified, and the reported permission has not been independently reviewed here.
- [ ] Continue research for oil sheet (2; short by 5), galvanized sheet (2; short by 5), beams (3; short by 4), rebar (4; short by 3), angle (1; short by 6), channel (1; short by 6), and steel pipe (1; short by 6). No group may be padded with guessed candidates.
- [ ] Confirm legal business identity and primary contact for each source.
- [ ] Find current terms/privacy pages for Ahan Melal, Ahan Bazar, AhanInfo and Ahan Pakhsh; current guessed terms paths were missing or content was placeholder.
- [ ] Verify and securely retain the written permission reportedly received from Pivan and AhanTime. Confirm the permitted URLs/categories, automated collection frequency, retention, term, attribution, payment/contract conditions and public-republication scope. Do not place confidential terms in this repository; keep both sources disabled until scope is verified.
- [ ] Review AhanOnline rules with the correct path semantics; do not fetch paths matching its price-list exclusions.
- [ ] Confirm the correct AhanYek domain; the previously suggested `ahanyek.com` did not resolve.
- [x] Find and record Sabaprofile's numeric profile-price page; terms and reuse permission remain unreviewed.
- [ ] Establish whether source sites are independent sellers, use common suppliers, or reuse a shared feed.
- [ ] Perform at least three time-separated observations only after permitted access is confirmed.

## Data-quality questions

- [ ] Resolve the Ahan Bazar discrepancy between same-day page headlines and older detail rows across black, oil, galvanized, colored and rebar pages; investigate malformed price/tax cells and extreme displayed percentage changes.
- [ ] Verify whether AhanInfo's black/galvanized price fields are per kg for every row and whether its tax toggle modifies displayed values.
- [ ] Verify row-level update timestamps and delivery-location meanings for Ahan Melal.
- [ ] Confirm Ahan Pakhsh price range and exact VAT treatment at row level.
- [ ] Confirm whether AhanTime's “24 hours” means delivery estimate and obtain source-announced timestamps; it is not freshness evidence.
- [ ] Reconcile Pivan profile headline range with identical low/high values and its individual rows.
- [ ] Reconcile Pivan beam rows that mix per-kg and per-branch prices; do not compare or normalize unlike units.
- [ ] Verify Sabaprofile terms, price units, VAT treatment and independence evidence before considering any future use.
- [ ] Verify Ahan Melal beam row dates, and pipe manufacturer/delivery details.
- [ ] Exclude Asroon's observed 1401 dates from current-price calculations unless a current row is separately verified.
- [ ] Distinguish published numeric offers from “call/quote”; never synthesize numbers for quote-only rows.
- [ ] Independently verify weight, grade, dimensions, factory identity and delivery location before converting or matching.

## Product and legal decisions

- [ ] Confirm commercial use case: internal purchasing research, public indicative pricing, or public republication. Permission scope differs.
- [ ] Decide whether sources can be used as evidence only, stored as short excerpts/hashes, or retained as raw documents.
- [ ] Define source independence groups and what evidence counts as separate origins.
- [ ] Approve unit/currency/VAT normalization and category-specific review thresholds using a permissioned historical sample.
- [ ] Set evidence-retention periods with the applicable source licenses; do not assume raw HTML may be retained.
- [ ] Choose official feed/API/CSV/manual quote path for sources with restrictive or unclear rules.

## Project and security dependencies before implementation

- [ ] Confirm admin account exists and identify an authorized reviewer through a separate secure process; do not put credentials in this report.
- [ ] Fix and test the previously identified fail-open rate-limit behavior before operational account exposure.
- [ ] Reconcile local source revision `e72d784`, VPS release checkout `c880a04`, and the separate standalone deployment artifact before any deploy work. This research branch is documentation-only.
- [ ] Verify backup archive readability and perform a restore test before any schema change. A successful systemd exit is not a restore drill.
- [ ] Consolidate/authorize all existing manual price publication paths before adding a bot review workflow.
- [ ] Design an additive migration and test rollback/compatibility before any Prisma change.
- [ ] Obtain explicit project-owner approval before implementation, migration, collector execution, schedule activation, or publication. Permission outreach to Pivan and AhanTime is reported complete; other external outreach still requires approval.
- [ ] Treat checked security/SEO checklist items as documentation claims only; they are not an independent code, server or search-index audit.

## Decisions intentionally not made

- No source has been operationally enabled. Pivan and AhanTime permission is owner-reported but not independently verified in this repository.
- No source weights have been activated or normalized.
- No price is recommended for the public site.
- No database schema, server, credentials, site setting, collector, or schedule was changed.
- The owner reports contacting Pivan and AhanTime and receiving written permission; the exact source-issued messages/terms are not stored here.
