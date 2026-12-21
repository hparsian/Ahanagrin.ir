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
