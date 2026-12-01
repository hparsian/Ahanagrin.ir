# Price Bot Source Research — Stages 1–2

**Review date:** 2026-11-25 (Iran time; exact per-fetch timestamps were not exposed)  
**Branch:** `research/price-source-audit`  
**Scope:** public-page and policy reconnaissance only. During this research stage no source was contacted, no automated collector was run, no price was imported or published, and no production data or settings were changed.

> **Subsequent owner-reported update (2026-11-25):** The project owner reports receiving written permission from Pivan and AhanTime, understood to include automated collection and public republication. The source-issued wording and full terms are not stored in this repository and have not been independently reviewed here. This report and its CSV retain the findings/status from the research review; they do not themselves establish the scope or validity of that permission. Keep both sources disabled until the written evidence is retained in an appropriate controlled record and its allowed paths, frequency, retention, term and other conditions are confirmed. Operational weights remain zero.

## Executive result

This is a deliberately incomplete second research stage, not approval to use any source operationally.

- There are 33 category/source-page observations across nine unique domains. Every requested group has at least one observed page, but this is not 70-source research.
- Black sheet has 7 candidate pages and profile/tube has 7; colored sheet has 5. Oil sheet and galvanized sheet have 2 each; beams 3; rebar 4; angle, channel and pipe 1 each.
- The two groups with seven observations still do not have seven verified independent origins. Independence is unverified for every matrix row.
- At the time of this research review, no source had explicit permission verified for commercial automated retrieval and republication. Pivan and AhanTime state that reuse of their price data/content requires permission. The subsequent owner-reported permission for these two sources is recorded above but has not been independently reviewed; the other reviewed sources remain unclear or their terms were not found.
- No source has three time-separated stability observations. No source is eligible for production collection or publication.
- The inspected pages expose material data-quality hazards: stale timestamps, contradictory page/table dates, quote-only records, missing row-level timestamps, and unclear units/tax treatment.

The old source draft said AhanOnline's `robots.txt` could not be retrieved. That is no longer accurate: it was retrieved in this review and disallows paths matching `/PriceList/*` and `*price-list*`. No price-list URL was fetched. A public homepage and visible product-category links do not override those disallow rules or establish reuse rights.

## Method and evidence limits

1. Read the local project/source-spec context before external review. The schema and manual price UI exist; no source registry, collector worker, collection-run model, or review queue was identified in the prior read-only audit.
2. Used public sitemaps only to discover candidate page URLs, then made single public-page reads and reviewed relevant `robots.txt`/terms evidence. A sitemap `lastmod` is not treated as a price timestamp. No login, API-private endpoint, CAPTCHA, rate-limit workaround, or repeated polling was used.
3. A page was counted as an observation only when its product coverage or category was visible in the fetched page. Homepage category links alone are not treated as proof of a usable numeric price.
4. No source was contacted during this research stage and no legal conclusion is offered. A later owner-reported contact/permission is described in the update above. `robots.txt` is an access preference, not a license. Scores describe the single observed page snapshot, not source trustworthiness or legal permission.
5. Scores use the requested data-quality rubric: coverage /15, technical detail /15, numeric price and unit /15, freshness /15, factory/location /10, access/stability evidence /10, independence /10, business transparency /5, and VAT/sales clarity /5. They are provisional, low-confidence, and must not be used to activate a connector.
6. Exact observation `collected_at` timestamps were not exposed by the fetch tool, so all 33 matrix rows honestly use `UNAVAILABLE`; `collection_date` records the known review date, 2026-11-25. `source_timestamp_raw` preserves source wording; `source_timestamp_iso` remains `UNAVAILABLE` unless no source timestamp was published. No invented collection timestamps or normalized source timestamps are present.

The component order in the score table is **C/T/N/F/M/S/I/B/V**: coverage, technical detail, numeric price+unit, freshness, manufacturer/location, stability/access, independence, business transparency, VAT/sales clarity. The total is the arithmetic sum, out of 100. Stability and independence are deliberately low because only one page read per observation was made and upstream-feed relationships were not established. These scores are not legal scores.

## Category coverage

| Group | Observed pages | Remaining to seven | Current disposition |
|---|---:|---|---|
| A. Black sheet | 7 | 0 | Candidate count met; permissions and independence unverified |
| B. Oil sheet | 2 | 5 | One source has malformed/stale rows; the other is quote-only |
| C. Galvanized sheet | 2 | 5 | Numeric rows observed, but units/row freshness or structure need review |
| D. Colored sheet | 5 | 2 | Two pages showed numeric rows; Ahan Bazar rows are malformed/stale |
| E. Profile/tube | 7 | 0 | Candidate count met; source permissions and independence unverified |
| F. Beams | 3 | 4 | Mixed units, stale rows and ambiguous card values |
| G. Rebar | 4 | 3 | Mix of numeric, quote-only and malformed/stale rows |
| H. Angles | 1 | 6 | One current numeric page; permission unclear |
| I. Channels | 1 | 6 | Observed cards are quote-only; generic prose range is unlinked |
| J. Steel pipe | 1 | 6 | One current numeric page; manufacturer/delivery details incomplete |

These counts are observed category pages, not evidence that pages from different domains are independent. The full machine-readable set is in [`price-bot-source-matrix.csv`](./price-bot-source-matrix.csv). It stores nine separate component scores; `data_quality_score` is their sum, and the redundant `total_score` column has been removed. Legal status and independence status are separate fields and are not inferred from the quality score. Unfilled positions are intentionally not padded with guesses.

## Provisional data-quality score arithmetic

| Category / source | C | T | N | F | M | S | I | B | V | Total |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| Black sheet — Ahan Melal | 14 | 13 | 15 | 12 | 8 | 4 | 3 | 4 | 4 | 77 |
| Black sheet — Pivan | 15 | 14 | 15 | 15 | 9 | 4 | 3 | 4 | 4 | 83 |
| Black sheet — Ahan Pakhsh | 15 | 14 | 15 | 14 | 8 | 4 | 3 | 3 | 4 | 80 |
| Black sheet — Ahan Bazar | 14 | 13 | 13 | 4 | 8 | 3 | 3 | 4 | 4 | 66 |
| Black sheet — AhanTime | 13 | 12 | 15 | 5 | 7 | 4 | 3 | 4 | 5 | 68 |
| Black sheet — AhanInfo | 14 | 14 | 11 | 12 | 7 | 4 | 3 | 4 | 4 | 73 |
| Black sheet — AsreAhan | 12 | 10 | 0 | 2 | 6 | 4 | 3 | 4 | 4 | 45 |
| Colored sheet — Ahan Melal | 15 | 14 | 15 | 15 | 8 | 4 | 3 | 4 | 4 | 82 |
| Colored sheet — Ahan Pakhsh | 15 | 14 | 15 | 14 | 7 | 4 | 3 | 3 | 4 | 79 |
| Colored sheet — AhanTime | 14 | 14 | 0 | 4 | 7 | 4 | 3 | 4 | 5 | 55 |
| Colored sheet — AsreAhan | 10 | 10 | 0 | 2 | 5 | 4 | 3 | 4 | 4 | 42 |
| Profile/tube — Pivan | 15 | 15 | 15 | 15 | 9 | 4 | 3 | 4 | 4 | 84 |
| Profile/tube — Ahan Melal | 14 | 13 | 15 | 15 | 8 | 4 | 3 | 4 | 4 | 80 |
| Profile/tube — Ahan Bazar | 14 | 13 | 13 | 4 | 8 | 3 | 3 | 4 | 4 | 66 |
| Profile/tube — AhanTime | 14 | 12 | 5 | 3 | 7 | 4 | 3 | 4 | 5 | 57 |
| Profile/tube — AsreAhan | 12 | 10 | 0 | 2 | 6 | 4 | 3 | 4 | 4 | 45 |
| Profile/tube — Asroon | 10 | 12 | 10 | 0 | 4 | 2 | 2 | 4 | 4 | 48 |
| Oil sheet — Ahan Bazar | 13 | 12 | 8 | 4 | 8 | 3 | 3 | 4 | 4 | 59 |
| Oil sheet — AsreAhan | 10 | 10 | 0 | 0 | 4 | 4 | 3 | 4 | 3 | 38 |
| Beam — Pivan | 14 | 14 | 15 | 15 | 9 | 4 | 3 | 4 | 4 | 82 |
| Rebar — Ahan Melal | 15 | 14 | 15 | 14 | 9 | 4 | 3 | 4 | 4 | 82 |
| Rebar — Ahan Pakhsh | 8 | 10 | 0 | 12 | 8 | 3 | 3 | 3 | 2 | 49 |
| Profile/tube — Sabaprofile | 15 | 15 | 15 | 15 | 9 | 4 | 3 | 4 | 5 | 85 |
| Galvanized sheet — Ahan Bazar | 13 | 12 | 8 | 4 | 8 | 3 | 3 | 4 | 4 | 59 |
| Beam — Ahan Melal | 14 | 13 | 15 | 10 | 7 | 4 | 3 | 4 | 4 | 74 |
| Rebar — AsreAhan | 14 | 13 | 9 | 10 | 8 | 4 | 3 | 4 | 4 | 69 |
| Galvanized sheet — AhanInfo | 14 | 14 | 10 | 12 | 8 | 4 | 3 | 4 | 4 | 73 |
| Angle — Ahan Melal | 14 | 14 | 15 | 14 | 7 | 4 | 3 | 4 | 4 | 79 |
| Channel — AsreAhan | 12 | 10 | 0 | 2 | 6 | 4 | 3 | 4 | 4 | 45 |
| Rebar — Ahan Bazar | 12 | 12 | 8 | 4 | 8 | 3 | 3 | 4 | 4 | 58 |
| Beam — AsreAhan | 14 | 13 | 8 | 10 | 8 | 4 | 3 | 4 | 4 | 68 |
| Pipe — Ahan Melal | 14 | 14 | 15 | 14 | 6 | 4 | 3 | 4 | 4 | 78 |
| Colored sheet — Ahan Bazar | 13 | 12 | 8 | 4 | 8 | 3 | 3 | 4 | 4 | 59 |

These are conservative analyst scores for a single snapshot, not an assertion that the source is stable, independent, lawful to reuse, or suitable for publication.

## Observed source pages

### A. Black sheet — seven candidates

1. **Ahan Melal** — [black-sheet price page](https://ahanmelal.com/steel-sheet/steel-black-sheet-price). The page says the tables were updated on 1405/09/04 and exposes manufacturer, thickness, sheet/coil format, loading area, unit and price. An observed row displays 170,000 toman for a 2 mm Mobarakeh sheet; other rows show older 1405/09/01 dates, so freshness is row-specific. The page offers a VAT toggle; whether the displayed row includes tax depends on that setting.
2. **Pivan** — [ST37 black-sheet page](https://pivan.co/product-category/sheet/st37-sheet/). The page reports 1405/09/04, 15:02, gives manufacturer, dimensions, format, delivery location and toman/kg. The 2 mm section shows numeric prices and some rows say “call”; another summary reports a range. This is the best observed field completeness in this sample, but it is still a single read and reuse requires permission (see legal review).
3. **Ahan Pakhsh** — [black-sheet page](https://www.ahanpakhsh.com/sheet/black-sheet). The page reports a same-day range of 145,000–179,500 toman/kg and identifies products by factory/thickness/format. The headline is dated 1405/09/04, but a row-level timestamp was not visible in the inspected portion.
4. **Ahan Bazar** — [black-sheet category](https://ahanbazar.com/product-category/sheet/hot-sheet/black-sheet-hot-sheet/). The page headline says 1405/09/04 and updated 08:37, with a price range; the displayed detailed table is dated 3 Aban 1405 and has concatenated price/VAT values and implausible percentage changes. Do not treat the headline as proof that each row is current.
5. **AhanTime** — [black-sheet page](https://ahantime.com/prices/sheet/black). It exposes product, thickness, factory, toman/kg, ex-VAT pricing and 24-hour delivery wording. Several rows are numeric, but no row-level announced timestamp is shown on the fetched page. “24 hours” is a delivery estimate, not a price timestamp.
6. **AhanInfo** — [black-sheet page](https://www.ahaninfo.ir/products/%d9%88%d8%b1%d9%82-%d8%b3%db%8c%d8%a7%d9%87). The page says product data updated 4 Azar 1405 and includes grade, thickness, width, coil/sheet form, loading location and a mixture of numeric prices and “call”. The table header does not make the unit of every displayed price explicit; do not normalize it without confirmation.
7. **AsreAhan** — [sheet-price page](https://asreahan.com/steel-sheet). The page lists black, galvanized, oil and colored sheets, factories and loading areas, but the inspected cards show “call” and update time `---`. A later generic content paragraph gives a different-looking range without tying it to a row. This is a candidate for manual inquiry, not a usable numeric observation.

### D. Colored sheet — four observations

1. **Ahan Melal** — [colored-sheet page](https://ahanmelal.com/steel-sheet/steel-color-coated-sheet-price). The page says 4 Azar 1405 and shows colors, 0.5 mm, width 1.25, coil format, factory, loading area, toman/kg, and an update time around 11:16. A VAT toggle is present.
2. **Ahan Pakhsh** — [colored-sheet page](https://www.ahanpakhsh.com/sheet/color-sheet). The headline is dated 1405/09/04 and reports a 309,500–311,000 toman/kg range; product descriptions include color, thickness, roll, width and factory. The page also says prices may be viewed with tax, but the exact tax treatment of each displayed figure needs confirmation.
3. **AhanTime** — [colored-sheet page](https://ahantime.com/prices/sheet/vrgh-rngy). Product rows list color, thickness and factory, but every inspected row says “call”; page says prices are ex-VAT and does not provide an announced update timestamp.
4. **AsreAhan** — the [general sheet-price page](https://asreahan.com/steel-sheet) exposes colored sheet as a category filter, but the observed manufacturer cards are quote-only with no update timestamp. A color-specific detail page and numeric observation were not verified.

### E. Profile and tube — six observations

1. **Pivan** — [profile category](https://pivan.co/product-category/profile/). The page says 4 Azar 1405, 13:25 and shows dimensions, thickness, theoretical weight, factory/warehouse location, toman/kg and numeric rows. The page's headline range has identical low/high values despite multiple products, so it needs reconciliation against the underlying rows.
2. **Ahan Melal** — [profile/tube page](https://ahanmelal.com/steel-profile-square-tube). It exposes subcategories (including industrial, furniture, galvanized, column, C and Z profiles), current-day update time around 08:45, thickness, length, weight, unit and numeric prices. VAT is toggle-based.
3. **Ahan Bazar** — [profile category](https://ahanbazar.com/product-category/profile/). The headline is dated 4 Azar, but the detailed table inspected is dated 3 Aban and contains concatenated price/tax values and extreme change percentages. Treat as stale/structurally ambiguous.
4. **AhanTime** — [profile page](https://ahantime.com/prices/profile). The page lists construction, industrial, column, furniture, galvanized, Z and related profile subcategories. A numerical range is shown, but the sample rows inspected say “call”; no row timestamp or delivery location was shown.
5. **AsreAhan** — [profile page](https://asreahan.com/steel-profile). It identifies factories, provinces/loading locations and 5–10 working-day lead times, but observed cards say “call” and update `---`.
6. **Asroon** — [hollow-section page](https://asroon.com/products/hollow-section/). It has product/factory fields, VAT columns and numeric figures, but the observed timestamps are 1401/06/29 and 1401/10/07, making them years stale relative to this review. Exclude these values from current-price analysis.

### Stage 2 — additional category pages (16 observations)

| Category | Source/page | Observed evidence and limitation |
|---|---|---|
| Oil sheet | [Ahan Bazar](https://ahanbazar.com/product-category/sheet/cold-sheet/oil-sheet/) | Headline says 4 Azar 1405, 08:37; detailed mill rows say 3 Aban and concatenate price/tax values with implausible changes. Unit is not explicit. |
| Oil sheet | [AsreAhan](https://asreahan.com/oiled-sheet) | Category/filter page asks buyers to call; no product price rows or update time were shown. |
| Beam | [Pivan](https://pivan.co/product-category/beam-h/iron-girder/) | Dated 4 Azar 1405, 15:03; rows include size, theoretical weight, delivery place and numeric prices, but mix kg and branch pricing. The headline range is not comparable across those units. Written permission is required for reuse. |
| Rebar | [Ahan Melal](https://ahanmelal.com/rebar/ribbed-rebar-price/aria-foolad-takestan-rebar) | Dated 4 Azar 1405, 09:53:19; A2/A3 sizes include numeric Toman/kg and “call” rows; the page says prices are ex-VAT. |
| Rebar | [Ahan Pakhsh](https://www.ahanpakhsh.com/round-bar/ribbed-round-bar/product/2601-%D9%82%DB%8C%D9%85%D8%AA-%D9%85%DB%8C%D9%84%DA%AF%D8%B1%D8%AF-10-%D8%B0%D9%88%D8%A8-%D8%A2%D9%87%D9%86-%D8%A7%D8%B5%D9%81%D9%87%D8%A7%D9%86) | A single 10 mm product page says updated “1 hour ago” but the offer is “call”; its history says prices were not announced. |
| Profile/tube | [Sabaprofile](https://sabaprofile.com/price/profile/) | Dated 4 Azar 1405, 10:30; numeric ranges and per-row profile details/history are visible, with 10% VAT included and freight excluded. Terms were not reviewed. |
| Galvanized sheet | [Ahan Bazar](https://ahanbazar.com/product-category/sheet/cold-sheet/galvanized-sheet/) | Headline says 4 Azar 1405, 08:37; detailed rows say 3 Aban and contain concatenated values and implausible changes; unit is not explicit. |
| Beam | [Ahan Melal](https://ahanmelal.com/beam/h-beam-price/hea) | HEA page dated 4 Azar 1405, 07:16:46; rows show size, length, weight and Toman/kg, but row dates range from 28 Aban to “today” and several sizes say “call”. |
| Rebar | [AsreAhan](https://asreahan.com/rebar) | Cards show mill, location, lead time and relative dates such as “today/yesterday”; the main amount appears adjacent to an unlabeled second amount, so no change or unit is inferred. |
| Galvanized sheet | [AhanInfo](https://www.ahaninfo.ir/products/%d9%88%d8%b1%d9%82-%da%af%d8%a7%d9%84%d9%88%d8%a7%d9%86%db%8c%d8%b2%d9%87/%d9%88%d8%b1%d9%82-%da%af%d8%a7%d9%84%d9%88%d8%a7%d9%86%db%8c%d8%b2%d9%87-%d9%81%d9%88%d9%84%d8%a7%d8%af-%d9%85%d8%a8%d8%a7%d8%b1%da%a9%d9%87) | Product page says updated 4 Azar 1405; numeric rows include thickness, width, coil form, mill and Isfahan loading place. The unit is not explicit in the table header. |
| Angle | [Ahan Melal](https://ahanmelal.com/steel-t-bars-studs-angles/steel-angle-price/esfahan-market-angle) | Dated 4 Azar 1405, 10:43:32; numeric Toman/kg rows identify size, thickness, length and Ahan Melal warehouse; some sizes are quote-only. |
| Channel | [AsreAhan](https://asreahan.com/channel-beam) | Observed cards are all “call” with update `---`; a generic prose price range is not tied to any row and is not treated as an offer. |
| Rebar | [Ahan Bazar](https://ahanbazar.com/product-category/rebar/ribbed-rebar/) | Headline says 4 Azar 1405, 14:03; detailed rows include 3 Aban/18 Aban dates, concatenated price values and large change percentages. |
| Beam | [AsreAhan](https://asreahan.com/beam) | Cards show several mills, locations and relative update labels; some amounts have an unlabeled adjacent figure and others say “call”. A generic per-kg range is not row-level evidence. |
| Pipe | [Ahan Melal](https://ahanmelal.com/metal-pipe/industrial-pipe-price/sepahan-water-test-pipe) | Dated 4 Azar 1405, 08:53:32; numeric Toman/kg rows show pipe size, wall thickness and 6 m length. Sampled rows do not identify mill or delivery location. |
| Colored sheet | [Ahan Bazar](https://ahanbazar.com/product-category/sheet/cold-sheet/colored-sheet/) | Headline says 4 Azar 1405, 08:37; detailed rows say 3 Aban, many are blank, and numeric cells concatenate values with implausible changes. Unit is not explicit. |

## Highest observed data-quality scores (not source approval)

- **Black sheet:** Pivan (83), Ahan Pakhsh (80), Ahan Melal (77). Pivan's reviewed terms require permission; the owner subsequently reports written permission, but its terms are not available here. Ahan Pakhsh and Ahan Melal remain legally unclear.
- **Oil sheet:** Ahan Bazar (59), AsreAhan (38). Both remain legally unclear; AsreAhan was quote-only.
- **Galvanized sheet:** AhanInfo (73), Ahan Bazar (59). Both remain legally unclear; AhanInfo's unit is not explicit and Ahan Bazar's rows are stale/ambiguous.
- **Colored sheet:** Ahan Melal (82), Ahan Pakhsh (79), Ahan Bazar (59). AhanTime (55) and AsreAhan (42) are lower-scoring; AhanTime's reviewed terms require written permission, and the owner subsequently reports permission whose terms are not available here.
- **Profile/tube:** Sabaprofile (85), Pivan (84), Ahan Melal (80). Sabaprofile's terms were not reviewed; Pivan's owner-reported permission is not independently reviewed here, and Ahan Melal remains legally unclear.
- **Beam:** Pivan (82), Ahan Melal (74), AsreAhan (68). Pivan's owner-reported permission is not independently reviewed here; the others remain legally unclear.
- **Rebar:** Ahan Melal (82), AsreAhan (69), Ahan Bazar (58), Ahan Pakhsh (49). All remain legally unclear; the latter two had stale/malformed or quote-only observations.
- **Angle:** Ahan Melal (79); permission remains unclear.
- **Channel:** AsreAhan (45); the inspected cards were quote-only.
- **Pipe:** Ahan Melal (78); permission remains unclear.

These are only the highest observed page-data scores within the small sample, not the “best sources” or operational recommendations. No permission is independently verified in this research; the subsequent owner-reported permissions for Pivan and AhanTime are described in the update above.

## Robots, terms, and legal status

| Source | robots.txt finding | Terms/privacy evidence | Legal classification for commercial automated reuse |
|---|---|---|---|
| AhanOnline | [robots.txt](https://ahanonline.com/robots.txt) disallows `/PriceList/*` and `*price-list*` among other paths. Those price-list paths were not fetched. | Terms not reviewed in this stage. | `UNCLEAR`; independently, do not request paths disallowed by robots. |
| Ahan Melal | [robots.txt](https://ahanmelal.com/robots.txt) did not show a matching disallow for the inspected category paths. | Common `/terms-and-conditions` path returned 404; no license established. | `UNCLEAR` |
| Pivan | [robots.txt](https://pivan.co/robots.txt) has an empty `Disallow:` value for `User-agent: *`. [Terms page](https://pivan.co/privacy-policy/) says the site's tables, content and price data are proprietary and exploitation without permission is prohibited. | Reuse requires permission. | `API_OR_LICENSE_REQUIRED` |
| Ahan Pakhsh | [robots.txt](https://www.ahanpakhsh.com/robots.txt) does not disallow the inspected `/sheet/` pages. `/terms-and-conditions` returned 404; [privacy page](https://www.ahanpakhsh.com/privacy-policy) contains placeholder text, not usable terms. | No permission established. | `UNCLEAR` |
| Ahan Bazar | [robots.txt](https://ahanbazar.com/robots.txt) disallows admin/API and search-query paths, not the inspected category pages. `/terms` returned 404. | No license established. | `UNCLEAR` |
| AhanTime | [robots.txt](https://ahantime.com/robots.txt) allows `/prices`; it disallows API/search/login paths. It specifies a 10-second crawl delay for certain named agents. [Terms](https://ahantime.com/terms), updated Shahrivar 1405, state that price data and other platform content may not be copied, republished or commercially used without written permission. | Written permission required. | `API_OR_LICENSE_REQUIRED` |
| AhanInfo | [robots.txt](https://www.ahaninfo.ir/robots.txt) does not disallow the inspected `/products/` path. Common terms and privacy paths checked returned 404. | No license established. | `UNCLEAR` |
| AsreAhan | [robots.txt](https://asreahan.com/robots.txt) says `Allow: /`. [Terms](https://asreahan.com/terms) describe a marketplace and seller listings; no explicit public data-reuse grant or scraping permission was found in the reviewed text. | No permission established. | `UNCLEAR` |
| Asroon | [robots.txt](https://asroon.com/robots.txt) allows `/` and disallows account/admin/search/cart-related paths. Terms were not reviewed. | Not reviewed. | `NOT_REVIEWED` |
| Sabaprofile | [robots.txt](https://sabaprofile.com/robots.txt) allows public pages other than listed admin/search paths. | Terms were not reviewed. | `NOT_REVIEWED` |

At the time of the research review, no source was classified `EXPLICITLY_ALLOWED`. The subsequent owner-reported permission for Pivan and AhanTime has not been independently reviewed and does not change the matrix classifications. An allowed robots path never grants commercial reuse rights. No legal conclusion is offered; these classifications are operational safeguards, not legal advice.

The CSV classifications are a snapshot of the initial public research and must not be interpreted as a record of the later owner-reported permission. Keep the sources disabled until the written conditions are verifiably recorded and checked.

## Independence and source type

The observed sites are commercial suppliers, dealers, or market platforms. Their tables attribute products to factories, but a factory label does not prove that the displayed price is a first-party factory quote. This review found no evidence sufficient to establish feed ownership, shared supplier relationships, or independent price formation across the observed domains. Assign no source more than 3/10 independence until documented otherwise; do not count three websites as three independent witnesses merely because their domains differ.

## Prior candidates not admitted as evidence

- **AhanOnline:** no price-list fetch due explicit robots exclusions described above.
- **AhanPrice:** [robots.txt](https://ahanprice.com/robots.txt) disallows price/data endpoints including `/Base/GetPrices` and `/Base/TablePrice`; no endpoint was accessed. The brand remains a candidate for policy and permitted human-visible page review, not a current usable source.
- **AhanYek:** the previously suggested `ahanyek.com` host did not resolve during the check. The correct business/domain was not established; no substitute domain is guessed.
- **Sabaprofile:** now admitted as a profile/tube price-page observation in Stage 2; its terms remain unreviewed and its independence is unverified.
- **Ahan Asa:** its general `/prices` page was viewed, but no category-specific product page was included in this stage's scored observations. Ahan Pakhsh, Ahan Melal, Pivan, AhanTime, AhanInfo, Ahan Bazar, AsreAhan and Asroon are kept as distinct names/domains; no assumed ownership or feed independence is made.

## Stability and publication decision

Only single observations were made. No three-time stability test, parser drift test, rate-limit test, source identity verification, or independent supplier check has been completed. Do not run these pages on a schedule yet. All sample prices are evidence of page content only and must not be imported, averaged, used to update site listings, or represented as a live market quote.

## Next research stage

1. Continue to seven evidence-backed page candidates for the eight incomplete groups: oil sheet, galvanized sheet, colored sheet, beams, rebar, angles, channels, and steel pipe. Do not treat seven pages as seven independent sources.
2. For each domain, find and review the exact current terms, privacy policy and official permission/API channel. Keep `UNCLEAR`, `NOT_REVIEWED`, and `API_OR_LICENSE_REQUIRED` sources disabled.
3. Perform at least three time-separated, low-rate observations only for sources whose access/use policy permits the test; stop immediately on 403/429, CAPTCHA, login requirement, or robots-disallowed path.
4. Verify source type and correlated suppliers. Do not calculate source weights until legal gates and independence evidence are documented.
5. Return for project-owner approval before architecture implementation, database migration, collector execution, or any production-price workflow.
