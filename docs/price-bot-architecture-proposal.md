# Price Bot Architecture Proposal

**Status:** design proposal only. No code, Prisma schema, database, server unit or scheduler has been changed.

## Recommended system boundary

Run collection in a separate, least-privilege worker process, not inside a Next.js request or server action:

```text
Admin policy/source registry
          |
          v
Scheduler -> isolated collector adapter -> permitted public page / approved feed
          |                                   |
          +-> run log                         v
                                    evidence + parser output
                                             |
                                             v
                           identity match -> normalize -> validate
                                             |
                                             v
                              outlier/aggregate proposal
                                             |
                                             v
                                human review queue
                                             |
                           explicit reviewer publish action
                                             v
                     existing PriceEntry/Product price history
```

Default state for every source and scheduler is disabled. A source may be enabled only after a recorded policy decision and permitted access method. `robots.txt` is checked before each adapter path is approved; it is not treated as a legal license. No CAPTCHA/login/private endpoint/rate-limit workaround is permitted. On 403/429, CAPTCHA, robots denial, schema drift or unclear response, pause that source and alert; do not retry aggressively.

## Components

1. **Source Registry:** owner, host, verified public price URLs, category coverage, source type, identity and contact URL.
2. **Source Policy Registry:** terms/robots snapshot references, legal status, permission/license evidence, allowed paths, request interval, retention rules, approver, review date. Non-approved policy makes a source ineligible.
3. **Independent adapters:** one parser per approved source; parser version pinned and covered by fixtures. Prefer official API/contract feed/authorized CSV when offered.
4. **Scheduler/worker:** separate Node service, single-flight per domain, global and per-source kill switches, bounded jobs, retries with exponential backoff and jitter only for transient permitted errors.
5. **Raw Evidence Store:** restricted object/row storage. Default to metadata, URL, hash and short permitted excerpt; full HTML only when the license explicitly permits it.
6. **Product Matching Engine:** deterministic normalized keys first. Ambiguous manufacturer/spec/location matches go to human review; no fuzzy auto-match may publish.
7. **Normalizer:** unit/currency/weight/tax/delivery transformations with stored input, formula and version.
8. **Validation Engine:** required fields, freshness, product match, source policy, numeric bounds, VAT and delivery comparability.
9. **Outlier and Aggregation Engine:** robust median/MAD flags and transparent source-weight calculation; the aggregation is a proposal, never a published price.
10. **Review Queue:** reviewer sees raw/normalized values, cited evidence, differences, flags, source permission and history; approve/reject/request-correction actions are audited.
11. **Publishing Service:** explicit guarded action creates the current `PriceEntry` and updates the relevant product/variant atomically. No automatic publishing in the first release.
12. **Source Health Dashboard/Run History:** last success, last source timestamp, page status, extracted/accepted/rejected counts, parser version, latency and pause reason.
13. **Alerts:** email first if already configured; Telegram only after explicit configuration approval. Never put secrets in documentation or logs.

The repository currently has manual single/bulk price actions and a global `pricesEnabled` switch, but no collector/run/source/review entities. Direct manual publication also exists through product editing, so any future approval workflow must consolidate or explicitly govern all publication paths.

## Proposed entities (not migrations)

| Entity | Purpose and key fields | Relations, constraints and indexes | Status / retention |
|---|---|---|---|
| `PriceSource` | source name, canonical domain, source type, active flag, categories, contact URL | unique canonical domain + source key; relations to policies/runs/observations | `DRAFT`, `DISABLED`, `ENABLED`, `PAUSED`; retain registry history |
| `PriceSourcePolicy` | terms/robots URLs and hashes, legal status, license reference, allowed paths, interval, retention, reviewer and review date | many policies per source; index `(sourceId, reviewedAt)` | `NOT_REVIEWED`, `UNCLEAR`, `API_OR_LICENSE_REQUIRED`, `EXPLICITLY_ALLOWED`, `RESTRICTED`; preserve prior snapshots |
| `PriceCollectionRun` | source, start/end, result, trigger, parser version, response class, duration, counts, pause reason | source FK; index `(sourceId, startedAt)` | `QUEUED`, `RUNNING`, `SUCCEEDED`, `PARTIAL`, `FAILED`, `PAUSED`; retain operational metadata per ops policy |
| `RawPriceSnapshot` | run, URL, response code, observed time, source timestamp, content hash, permitted excerpt/object reference | unique `(runId, sourceRecordId)` when available; index `(sourceId, collectedAt)` | `CAPTURED`, `PARSED`, `REJECTED`; content retention strictly license-controlled |
| `SourceProduct` | source-native item ID/title/category and source-specific attributes | unique `(sourceId, sourceRecordId)`; FK to source | `ACTIVE`, `MISSING`, `RETIRED`; retain mapping history |
| `ProductMatch` | source item to local product/variant, match method, confidence, rationale, reviewer | FK to source product and local product/variant; unique active match per source item; index local target | `SUGGESTED`, `APPROVED`, `REJECTED`, `REVIEW_REQUIRED`; retain audit history |
| `NormalizedPrice` | raw and normalized amount/currency/unit, VAT, freight/location, product key, source/collected times, parser/matcher versions | FK to snapshot/match; indexes `(target, observedAt)` and `(sourceId, observedAt)` | `VALID`, `STALE`, `INVALID`, `QUOTE_ONLY`, `REVIEW_REQUIRED`; retain per license/policy |
| `PriceValidation` | ruleset version, checks, flags, outlier stats, reason codes | FK to normalized price; index `(status, createdAt)` | `PASS`, `FLAGGED`, `FAIL`; immutable decisions |
| `PriceReview` | proposed values, reviewer, decision, comments, timestamps | FK to validation/proposal/reviewer; index `(status, createdAt)` | `PENDING`, `APPROVED`, `REJECTED`, `CHANGES_REQUESTED`; retain audit evidence |
| `PriceSourceWeight` | category, source/origin, proposed weight, evidence, effective period, approver | unique `(category, sourceId, effectiveFrom)`; index active period | `DRAFT`, `APPROVED`, `RETIRED`; version rather than overwrite |
| `PricePublication` | reviewed proposal, resulting `PriceEntry`, actor, publication/unpublish time | unique proposal-to-publication; FK to existing `PriceEntry`; index `(productId, publishedAt)` | `PUBLISHED`, `UNPUBLISHED`, `SUPERSEDED`; align retention with existing price history |
| `PriceAlert` | source/run/product, severity, code, message, sent/ack times | FK to source/run/target; index `(status, createdAt)` | `OPEN`, `SENT`, `ACKNOWLEDGED`, `RESOLVED`; avoid secrets/customer data |

Before any migration: produce a migration plan, confirm backup and restore, preserve current `Product`, `ProductVariant`, `PriceEntry`, `AuditLog` rows, and review transaction/locking behavior. Do not add a direct foreign key between external source text and product prices without a migration compatibility plan.

## Operational safeguards

- Global scheduler off switch and per-source pause; default false.
- Per-domain serialized work, explicit allowed paths, modest request interval, bounded response size and timeout.
- Read-only DB account for collection; separate reviewed publication action with existing admin permission, same-origin and audit checks.
- Dry-run output cannot change `Product`, `ProductVariant`, `PriceEntry` or `SiteSetting`.
- Alert when source timestamps stop advancing, data is quote-only, row count changes unexpectedly or parser fields disappear.
- Test fixture coverage for Persian digits, separators, VAT toggles, malformed rows, stale timestamps, source refusal, 403/429 and structural drift.
- Retain no full page content unless terms/license explicitly permit it; delete/expire observations according to the policy registry.
- Keep optional AI out of the critical pipeline; normalization, matching thresholds and price calculations must be deterministic and explainable.

## Phased rollout

1. Complete source and license research; obtain written permissions or use official feeds.
2. Approve the data standard and entity/migration proposal.
3. Build fixtures and dry-run adapters for one permitted source; no database writes to production.
4. Validate product matching and normalized outputs on a test database and manually curated set.
5. Add review UI, audit events, alerts, stop controls and run history; keep publication manual.
6. Pilot one category after explicit owner approval; require manual review for every observation.
7. Consider publication automation only after separate approval and measurable acceptance criteria. No such approval is included here.
