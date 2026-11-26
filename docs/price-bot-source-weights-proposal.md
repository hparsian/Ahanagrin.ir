# Price Bot Source Weights — Proposal

**Status:** canonical current proposal; no operational weights are assigned. This is a staged research result, not a pricing configuration. It supersedes the historical experimental weight tables in [`price-bot-source-audit-and-spec.md`](./price-bot-source-audit-and-spec.md), which must not be used operationally.

Quality score, legal permission, and source independence are separate assessments. A high score in one does not establish either of the other two.

## Decision

At the time of the source-research review, no source had `EXPLICITLY_ALLOWED` permission verified for automated commercial retrieval and republication. The project owner subsequently reports written permission from Pivan and AhanTime, understood to cover automated collection and public republication; the source-issued terms are not stored in this repository or independently reviewed here. The other observed sources have `UNCLEAR` or `NOT_REVIEWED` terms. AhanOnline price-list paths are disallowed by its robots rules. The 33 matrix observations cover nine domains and all ten groups, but only black sheet and profile/tube have seven observed candidate pages; source independence remains unverified for every row. Therefore:

- Every current operational source weight is **0 / disabled**.
- Pivan and AhanTime remain operationally disabled until their written permission and conditions are recorded in an appropriate controlled record and verified against the intended paths, collection frequency, retention, term and publication scope.
- No group has a valid active source set, so a 100% normalized weight distribution is **not applicable**.
- Do not normalize provisional page-quality scores into weights. They are not independent-source evidence and do not account for legal permission.

## Per-category status

| Category | Observed candidate pages in stages 1–2 | Operational weight distribution | Why no weight is proposed |
|---|---|---|---|
| Black sheet | 7: Ahan Melal, Pivan, Ahan Pakhsh, Ahan Bazar, AhanTime, AhanInfo, AsreAhan | None; all disabled | owner-reported permission for Pivan and AhanTime is not independently reviewed here; other permissions unclear/required; stale or inconsistent rows; no source-independence proof |
| Oil sheet | 2: Ahan Bazar, AsreAhan | None; all disabled | short by 5; one page is quote-only and the other has stale/malformed rows; permission unclear |
| Galvanized sheet | 2: Ahan Bazar, AhanInfo | None; all disabled | short by 5; unit/freshness/structure unresolved; permission unclear |
| Colored sheet | 5: Ahan Melal, Ahan Pakhsh, AhanTime, AsreAhan, Ahan Bazar | None; all disabled | short by 2; quote-only/stale rows; AhanTime permission is owner-reported but not independently reviewed; other permissions unclear/required |
| Profile/tube | 7: Pivan, Ahan Melal, Ahan Bazar, AhanTime, AsreAhan, Asroon, Sabaprofile | None; all disabled | candidate count met, but source independence and permissions are unverified here; quote-only/stale/inconsistent rows |
| Beam | 3: Pivan, Ahan Melal, AsreAhan | None; all disabled | short by 4; mixed units, stale rows and ambiguous card values; Pivan permission is owner-reported but not independently reviewed; other permissions unclear/required |
| Rebar | 4: Ahan Melal, Ahan Pakhsh, AsreAhan, Ahan Bazar | None; all disabled | short by 3; stale/malformed or quote-only observations; permission unclear |
| Angle | 1: Ahan Melal | None; all disabled | short by 6; permission unclear |
| Channel | 1: AsreAhan | None; all disabled | short by 6; observed cards are quote-only and permission unclear |
| Steel pipe | 1: Ahan Melal | None; all disabled | short by 6; manufacturer/delivery details incomplete and permission unclear |

These are observed pages, not endorsements or verified independent sources. Quality scores describe page observations only and do not establish legal permission or independence. Source-level evidence is in [`price-bot-source-research.md`](./price-bot-source-research.md) and [`price-bot-source-matrix.csv`](./price-bot-source-matrix.csv).

## Future weighting method (only after permission)

For each category and each verified independent pricing origin:

1. Set a hard eligibility gate. A source is excluded if it is restricted, its license is unapproved, its path is robots-disallowed, the row is stale, unit/tax/location is unknown, or product matching fails.
2. Calculate a transparent provisional score:

   `rawWeightScore = (qualityScore / 100)^2 * freshnessFactor * independenceFactor`

   - `freshnessFactor`: 1.0 within the approved age window, linearly decreasing to 0 at expiry.
   - `independenceFactor`: 1.0 for a verified independent origin; reduce or set to 0 for shared feed/unknown dependency.
   - Legal eligibility is a separate binary gate; a high quality score cannot compensate for missing permission.
3. Normalize only eligible raw scores within the same exact product key and conditions:

   `weight_i = rawWeightScore_i / sum(rawWeightScore_eligible)`

4. Require at least three current, permitted, independent origins and at least 70% agreement inside the category threshold. Otherwise do not compute a publishable weighted price; leave the observation in review.
5. Keep weights versioned by category and effective period. Require an audited manager approval to change them.

The observed score is a one-page snapshot and confidence is low. Once seven page candidates per group are researched, terms are approved, independence is verified, and multiple time-separated observations exist, recompute scores and show the arithmetic for each category. No fixed source percentage is justified today.
