## 3.2.1 — Dark Knight theme
- Added an original midnight-black, graphite and muted-gold screen theme with a persistent theme preference. Existing themes, calculation logic and printed documents remain unchanged.

## 3.2 — Ra’s al Excel
- Added a dedicated Lead Calculator tab with category-based shortage estimates and session-editable rules.
- Optional upcoming-quantity mapping for local and Google Sheet stock imports; incoming quantities and ETAs are tentative.
- RFQ Studio now recalculates estimated lead time against combined quantities for repeated SKUs and flags unknown or stale stock.
- Retained existing customer Excel, internal Excel and PDF output formats; verify and enter approved commercial lead time separately.
- Added synthetic script-integration checks.

## 3.0.1 Classic
- Classic desktop-inspired interface and optional modern theme.
- Live local status strip and responsive controls.
- Standalone offline HTML build alongside modular source.

# Changelog

## 3.0 — Workspace foundation
- Removed all embedded catalogue and master data.
- Split the application into HTML, CSS and four JS modules.
- Added per-session PDF attachment, product workbook mapping, optional legacy JSON migration, and reuse of a mapped workbook for pricing.
- Retained vocabulary, bulk search, RFQ, quotation math, local drafts, backup, and print support from 2.6.2.
- Added source-clear control and a restrictive content security policy for hosted use.
- PDF-only indexing and hosted production validation remain pending.

