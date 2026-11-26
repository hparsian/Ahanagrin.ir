# Price Bot Data Standard — Proposal

**Status:** research-stage proposal; not a Prisma migration or implementation instruction.  
**Scope:** standardize product identity, observed evidence, commercial conditions and normalized prices before any price can enter the existing manual publication flow.

## Design principles

- Keep what a source actually said separate from normalized values. Never overwrite evidence with a conversion.
- A source-announced timestamp and our collection timestamp are different facts.
- A source page's public accessibility or a matching `robots.txt` allow rule is not a reuse license.
- Never infer a factory, grade, VAT status, delivery location, unit, or stock state.
- Preserve the current product and price history; future migrations must be additive and reviewed before application.
- Never include full source HTML or copyrighted tables by default. Keep only the licensed evidence needed to substantiate an observation (URL, timestamp, a short permitted excerpt or hash, parser version).

## Canonical product identity

Use a stable key assembled from relevant fields, not just a translated display name:

| Field | Type | Notes |
|---|---|---|
| `category` / `subcategory` | controlled string/enum | e.g. sheet / black, profile / structural |
| `productName` | string | normalized label; retain raw source title separately |
| `manufacturerId` / `manufacturerName` | nullable reference/string | do not equate dealer with manufacturer |
| `grade` / `standard` | nullable string | normalize aliases only with an auditable mapping |
| `thicknessMm`, `widthMm`, `lengthMm`, `diameterMm` | nullable decimal | dimensions are not interchangeable |
| `dimensionsRaw` | nullable string | source wording retained |
| `color`, `coating`, `zincCoatingGsm` | nullable string/decimal | relevant to painted/galvanized products |
| `form` | enum | `COIL`, `SHEET`, `BAR`, `PIPE`, `BUNDLE`, `UNKNOWN` |
| `weightKg`, `weightPerPieceKg` | nullable decimal | source/verified value and method recorded |
| `unitOfSale` | enum/string | e.g. kg, tonne, piece, 6 m branch, sheet, coil, metre |
| `deliveryLocation` | nullable canonical location | factory gate, warehouse, city, delivered destination |
| `stockStatus` | enum | `IN_STOCK`, `ORDER_ONLY`, `OUT_OF_STOCK`, `UNKNOWN` |

Product-specific required dimensions must be enforced by category: sheet needs thickness, width, form and grade where stated; profile needs section dimensions, thickness and branch length; beam/rebar/angle/channel need size, standard/grade and piece weight when price is per piece; pipe needs type, diameter, wall thickness and length.

## Observation and normalized-price fields

| Field | Type | Meaning |
|---|---|---|
| `rawPrice` | decimal/string | exact number/text as shown; preserve Persian digits and separators in evidence |
| `rawCurrency` | enum/string | `IRR`, `IRT`, `UNKNOWN`; never silently assume rial or toman |
| `rawUnit` | enum/string | exact basis, including branch/sheet/tonne/kg |
| `normalizedPrice` | decimal(20,4), nullable | conversion only when every required factor is verified |
| `normalizedCurrency` | enum | `IRR` or `IRT`; store conversion factor and rule |
| `normalizedUnit` | enum | canonical comparison basis, normally price/kg |
| `vatStatus` | enum | `INCLUDED`, `EXCLUDED`, `UNKNOWN` |
| `vatRate` | decimal, nullable | preserve as a rate, not baked into base price |
| `deliveryCost` | decimal, nullable | separate from product price |
| `deliveryLocation` | nullable canonical location | only compare like-for-like locations |
| `priceType` | enum | `NUMERIC_OFFER`, `QUOTE_ONLY`, `REFERENCE_INDEX`, `UNKNOWN` |
| `sourceAnnouncedAt` | nullable timestamp/date | time the source says price was valid/updated |
| `collectedAt` | timestamp with timezone | actual system fetch time |
| `validUntil` | nullable timestamp | explicit expiry only; otherwise use freshness policy, not invented expiry |
| `sourceUrl` / `sourceName` | URL/string/reference | exact public evidence location |
| `sourceRecordId` | nullable string | source's stable ID, if public and permitted |
| `parserVersion` | string | immutable parser release identifier |
| `rawEvidenceReference` | nullable URI/hash | restricted evidence store reference, subject to license/retention |
| `matchConfidence` | decimal and reason codes | must be explainable; low confidence never aggregates |

### Conversions

- **Currency:** convert IRR↔IRT only with an explicit 10:1 factor and retain the original value and unit. Reject ambiguous labels.
- **Per branch to per kg:** require verified piece weight for the exact factory, size, length and standard. Do not use a generic theoretical weight as a silent substitute.
- **Per sheet to per kg:** require sheet dimensions, thickness, grade/density assumption, and a documented weight source; otherwise leave normalized price null.
- **Per metre to per kg:** require exact diameter/section, wall thickness and verified weight-per-metre.
- **Freight and VAT:** compare base price separately; prices with unknown VAT or materially different delivery locations do not enter the same aggregate.
- **Quote-only:** retain as an observation with `priceType=QUOTE_ONLY`; never turn “call” into a number.

## Validation and outlier policy (initial test-only values; operationally disabled)

The 24-hour age limits and percentage-deviation values below are experimental review triggers, not calibrated market truths or production settings. They are **disabled for operational use** and may be exercised on fixtures/sandbox data only; no automatic deletion or publication is authorized. Reconsider them only with permitted historical observations and explicit project-owner approval.

| Group | Initial max age for a timestamped observation | Relative deviation review trigger from median | Reason |
|---|---:|---:|---|
| Black sheet | 24 h | 8% | high price sensitivity; compare exact grade/form/location |
| Oil sheet | 24 h | 8% | factory, thickness and width materially affect price |
| Galvanized sheet | 24 h | 10% | coating mass and delivery conditions add variation |
| Colored sheet | 24 h | 12% | color, coating system and factory add legitimate spread |
| Profile/tube | 24 h | 12% | section, thickness, length and actual piece weight vary |
| Beam | 24 h | 8% | mill, standard, size and branch weight must match |
| Rebar | 24 h | 8% | grade, factory and diameter must match |
| Angle | 24 h | 10% | equal/unequal legs, thickness and weight must match |
| Channel | 24 h | 10% | light/heavy series, standard and weight must match |
| Pipe | 24 h | 12% | manufacturing process, diameter, wall and length vary |

For each exact comparison key:

1. Require at least **three permitted, current observations from three verified independent pricing origins**. Multiple pages from one seller or one upstream feed count as one origin.
2. Compute median and MAD. Flag robust z-score `0.6745 * (price - median) / MAD` when absolute value exceeds 3.5, or when percentage deviation exceeds the category trigger.
3. If MAD is zero, use the percentage trigger and explicit minimum price spread guard; do not divide by zero.
4. Require at least 70% of eligible independent observations to be within the category threshold. For three sources this means at least two; a manager must still review any flagged item.
5. Outliers are **flagged**, not silently removed. Store the reason, source and reviewer decision.
6. No source-announced timestamp means the observation is ineligible for a public price aggregate. A page-level date is not automatically a row-level timestamp.
7. When fewer than three independent observations remain, show `NEEDS_REVIEW` / quote-only rather than an average.

These age and deviation values must be recalibrated from a permissioned historical sample before any real workflow uses them.

## Mapping to existing project data

Existing `Product` and `ProductVariant` already capture product/factory/specification fields and a current display price. `PriceEntry` already captures amount, unit, a free-text source, note, published flag, effective/expiry dates and optional creator. `SiteSetting` has a global price-enable switch and stale-hours value.

Those existing models do **not** by themselves provide a permissioned source registry, source policy, raw/structured observation, source timestamp, reliable VAT/location breakdown, match evidence, independent-origin grouping, validation outcome, review decision or collector-run history. Keep `PriceEntry` as the published/manual history destination; do not overload its free-text `source` field as the evidence database.
