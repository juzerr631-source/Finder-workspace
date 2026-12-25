# Finder Workspace 3.2.1 — Ra’s al Excel

A source-only, browser-based RFQ and quotation workstation, adapted from Finder 2.6.2. The repository contains no catalogue, company product records, prices, customer data or quotation files. Import authorised source files each session. No backend or runtime CDN required.

## Run locally

Extract the ZIP and keep all folders together. Open `index.html` in current Chrome or Edge. If local file restrictions prevent the scripts from loading, open a terminal in this folder and run `python -m http.server 8080 --bind 127.0.0.1` (Windows may use `py` instead of `python`), then open `http://127.0.0.1:8080`. Stop the server with Ctrl+C. Do not place sensitive files in the served source folder.

## Import and work

1. Workspace: attach the catalogue PDF for local viewing. PDF contents are not automatically parsed in 3.0; page links require mapped page numbers.
2. Optional: import your own Finder 2.6.2 HTML in the legacy importer to recover its local product index and page references. Only JSON is parsed, not HTML code. Verify that the PDF edition matches.
3. Import the product master or price workbook (XLSX/CSV/TSV), confirm sheet, header row, article/SKU and description columns. Map optional page, HSN, category and datasheet fields. Build product index. A new workbook replaces the SKU set; matching legacy page references are preserved. Duplicate conflicting descriptions are excluded.
4. Use this workbook for prices or import a separate authorised price list in quotation mode. Confirm the correct price column (list price vs MRP etc.), currency and tax basis. Load mapped prices. Up to 150 MB file size, 60 MB per uncompressed workbook component, 100,000 rows per sheet and 50,000 products; large spreadsheets may exhaust mobile browser memory. Legacy XLS is unsupported. XLSX hyperlink targets that are not actual cell text may not be imported.
5. Search using trade vocabulary, SKU or specifications; verify results. Add to Studio, enter quantities, UOM, prices, discounts and GST. Save draft or print/save PDF. Disable browser print headers and footers for clean output.
6. Refresh/close to discard imported source data. The current document and imported source data are held in memory unless you explicitly save a quotation draft. Saved drafts and custom vocabulary can remain in browser storage. Backups may contain customer information and quoted prices; protect them. Clear source data does not delete saved quotations or current document lines.

## GitHub

Only upload the contents of this source folder, not your old single-file Finder, catalogue PDF, spreadsheets or draft backups. Get employer approval before hosting work-related software. Use a private repository for source management where appropriate; a private repo does not necessarily mean a private Pages site. Use local hosting or company-approved restricted hosting for confidential work. This package is not yet published or deployed.

## Structure

- `index.html`: workspace layout and controls
- `css/app.css`: screen and print styles
- `js/search.js`: search, vocabulary, shortlist and CSV
- `js/studio.js`: RFQ, quotation math, draft and print handling
- `js/workbook.js`: Excel/CSV reader, price mapping
- `js/workspace.js`: local source imports, index management and dashboard

## Validation

JavaScript syntax checks; Chromium functional checks using locally injected HTML/scripts and a synthetic workbook, with a storage shim (browser navigation was blocked in the test environment). Checked initial empty index, auto column mapping, price load, synonym search, line pricing, discounts and GST, print document generation, draft-save logic, source clearing, and local migration of a 2.6.2 index. Actual deployment, browser storage persistence, physical PDF opening/printing, large production Excel files and mobile use require further testing. Generic quotation layout, not company approved. No automatic PDF-only catalogue extraction or PWA in this release.

## Classic edition
The default screen theme evokes Windows 98/2000; switch to Modern dark or Dark Knight from the title bar. Theme preference alone is saved if browser storage permits. The print stylesheet is unchanged. The separate standalone HTML release embeds the same local CSS and scripts so Android content:// does not need to resolve sibling files. Keep source ZIP for future edits.


## Lead Calculator (3.2)

- Import an authorised product master and map category (A/B/C), SKU and description. Map the ready-stock quantity and optionally an upcoming-quantity column in the existing Ready stock integration; the same mappings are reused by Google Sheet refreshes.
- The Lead Calculator tab shows the available-now quantity, remaining balance, upcoming quantity and estimated lead time. Upcoming stock is never counted as ready, and the ETA is always tentative. The default rules are A = TBC, B = 10–12 weeks (Sea, estimated), C = 3–4 weeks (estimated); edit them in session settings. Unknown category means TBC for unfulfilled demand.
- Missing/duplicate SKU stock, invalid quantities and failed Google sync are not interpreted as zero stock. Repeated SKU lines in RFQ Studio are checked against combined demand, not independently. Estimates update when stock, quantities, category or settings change.
- Add a calculated article to RFQ Studio with its requested quantity. Lead estimates are for internal review; use the existing document Lead time field for approved commercial terms. Existing Excel/PDF layouts are unchanged. No actual inventory or customer data is included in this repository.

Run the synthetic integration check with `node tests/lead-check.cjs` (no network or external dependencies). It exercises the loaded application scripts in a minimal DOM scaffold; test the actual browser and authorised source files before production use.
