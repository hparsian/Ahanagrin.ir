# Catalog photo provenance

- `public/images/cat-deck-sheet.jpg` is the optimized JPEG of the owner-supplied catalog photograph `public/images/category-steel-deck.webp` from the December 2026 steel-deck photo bundle. It shows stacked galvanized steel-deck sheets. The original framing is retained at 520 × 592; the public asset path stays stable.
- Existing `cat-shear-stud.jpg`, `prod-stud-ferrule.jpg`, and `prod-stud-row.jpg` were visually matched to photographs in the same supplied bundle and were not duplicated or replaced.
- `page-home.jpg` predates the photo bundle. Its location, inventory ownership, and pictured grades have not been verified. Its label describes the scene only; do not identify it as an Ahan Agrin warehouse or product certification.
- Owner-supplied photographs are reference imagery, not evidence of in-stock inventory, a producer, or compliance. Put new asset provenance here before making attribution claims.
- The superseded default deck alt can still exist in databases from the old migration. Public rendering replaces only that exact default for the bundled asset, preserving manual descriptions and uploads. No database rows are changed.
- Homepage redesign v3 expands the hero banner into a 5-photo interactive gallery (`HERO_GALLERY_MEDIA` + `cat-box-profile.jpg` + `cat-black-sheet.jpg`) with a 5-thumbnail filmstrip, pause/play control, and full `prefers-reduced-motion` support.
- The following 11 unique optimized JPEGs were added to `public/images/` (bringing the exclusive set verified by `src/lib/pages-audit.test.ts` to 41 files, ~6.6 MB total):
  - `hero-steel-warehouse.jpg`, `hero-stainless-gallery.jpg`, `hero-structural-yard.jpg` (documentary-style representative warehouse/yard scenes for the homepage hero gallery).
  - `page-about-dispatch.jpg`, `page-warehouse-bay.jpg`, `page-products-catalog.jpg` (representative loading, coil/sheet storage, and cutting-bay scenes for `/about`, `/warehouse`, and `/products`).
  - `prod-black-sheet-t2.jpg`, `prod-stainless-304.jpg`, `prod-angle-50x50.jpg` (catalog reference scenes for those product pages).
  - `art-steel-standards.jpg`, `art-door-window-profiles.jpg` (editorial article reference scenes).
- `art-box-thickness.jpg` and the newly added/updated warehouse, yard, stainless, standards, and dispatch photographs were regenerated in grounded, documentary-style realism without exaggerated scale, studio staging, garbled caliper/label text, or human-face artifacts.
- All newly added or regenerated images are representative reference imagery only — do not present them as verified photography of specific Ahan Agrin premises, stock, producers, or compliance certificates until owner-supplied photos replace them.
- Duplicate draft generations under `src/assets/images/` were removed before push to keep the repository lightweight.
- On 2026-12-27 the following 15 files were regenerated as documentary-style representative imagery (Tehran steel-market setting: corrugated sheds, packed-earth/concrete yards, overcast or available light; no faces, readable text, or logos), replacing earlier staged/studio/CGI-looking versions at the same paths and pixel dimensions. Like the other generated images, they are representative only and are not verified photographs of Ahan Agrin premises, stock, producers, or certifications:
  - `art-profile-types.jpg`, `art-sheet-comparison.jpg`, `art-stainless-grades.jpg`, `art-weight-calc.jpg`
  - `cat-black-sheet.jpg`, `cat-box-profile.jpg`, `cat-flashing-sheet.jpg`, `cat-galvanized-sheet.jpg`
  - `page-blog-engineering.jpg`, `page-prices-board.jpg`
  - `prod-black-sheet-t10.jpg`, `prod-black-sheet-t2.jpg`, `prod-box-40x40-t2.jpg`, `prod-oiled-sheet-t1.jpg`, `prod-stainless-304.jpg`
- The owner-supplied-bundle matches `cat-deck-sheet.jpg`, `cat-shear-stud.jpg`, `prod-stud-ferrule.jpg`, and `prod-stud-row.jpg` were intentionally left unchanged.

## Illustrative product photos (2026-12-27)

The 24 `public/images/prod-*.jpg` files added for products that had no photo (box/industrial/building profiles, black/oiled/galvanized/color sheets, IPE/IPB beams, rebar, channel, pipes, stainless sheets and tubes, flashing, roofing, light tubes) are AI-generated illustrative images. Their alt text ends with «(تصویر نمایشی)». They must not be presented as photos of Ahan Agrin's own warehouse or stock.

## Illustrative landing and article photos (2026-12-27)

`public/images/lp-*.jpg` (33 landing pages) and `art-tirahan-milgerd.jpg`, `art-loole-nabshi.jpg`, `art-estandard-analiz.jpg` are AI-generated illustrative images. Alt text ends with «(تصویر نمایشی)». Not photos of Ahan Agrin's warehouse or stock.
