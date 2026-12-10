# Toolora — One Place. Infinite Tools.

Version 0.6.0-rc.2 — Phase 09 launch preparation. Sapphire Glass Workspace, bilingual English/Vietnamese, static website. All 40 MVP tools across Sprints A–D are implemented; This is a pre-release candidate, not a deployed production website.

## Requirements

- Node.js 22 or newer (tested with Node 24.22.3)
- pnpm 11.25.0
- Windows PowerShell, macOS or Linux

Install Node from its official website, then install the pinned pnpm (if not present):

```powershell
npm install --global pnpm@11.25.0
```

In the extracted `toolora` folder:

```powershell
pnpm install --frozen-lockfile
pnpm dev
```

Open http://localhost:3000/en/ (English) or http://localhost:3000/vi/ (Vietnamese). Ctrl+C stops the server.

## Build and verify

```powershell
pnpm validate:catalog
pnpm typecheck
pnpm audit
pnpm test
pnpm build
pnpm exec playwright install chromium
pnpm test:e2e
```

Playwright tests serve the static export using `scripts/serve-static.mjs`. On a machine with an existing compatible Chromium, set CHROMIUM_PATH before running if needed.

The release ZIP includes the pre-built `out/` folder. To preview it manually from the extracted `toolora` folder (Node.js is required; dependency installation is not):

```powershell
node scripts/serve-static.mjs
```

Open http://127.0.0.1:4173/en/. Ctrl+C stops the server. The deployable output is `out/`; no Next.js server or database is required for all 40 working tools. No hosting or payment has been activated.

## What works

- Toolora app shell, logo, responsive home, catalog and category directory (17 planned categories, counts derived from working tools).
- English/Vietnamese routes, search by localized metadata, favorites, recently opened tools, light/dark theme.
- Developer (6): JSON Formatter, JSON Minifier, JSON Validator, Base64 Encoder Decoder, URL Encoder Decoder, UUID Generator. JSON formatting preserves exact numeric literals.
- Text (4): Word Counter, Case Converter, Remove Duplicate Lines, Text Sorter.
- Calculators (3): Percentage, Ratio, Date Difference.
- Converters (2): Length and Mass.
- Image (5): resize, compressor, format converter, crop and rotate/flip. PNG/JPEG/WebP with local canvas processing and download.
- Design (3): HEX/RGB/HSL converter, gradient and box-shadow generator with live previews.
- File (2): rename file copies in ZIP and SHA-256 checksum.
- Security (1): password generator using Web Crypto. Business (1): downloadable QR PNG.
- PDF (3): merge with reorder, split/extract (PDF or ZIP), rotate selected pages.
- Data (4): CSV preview, CSV to JSON, JSON to CSV, duplicate rows by selected key columns.
- Office (2): XLSX worksheet to CSV, CSV to XLSX. Audio (1): duration and file properties.
- Gaming (2): timed CPS Test and randomized Reaction Time Test. Game development (1): Sprite Sheet Packer with PNG and JSON coordinates.
- All 40 tools have EN/VI pages, reset and explanatory notes; text/file tools provide copy or downloads as appropriate.
- Tool input/output never saved to preference storage; only tool IDs and theme are stored. No backend/API calls required by these tools.
- Provisional limits: one million input characters, 128 non-empty JSON nesting levels, four million output characters. Limits need browser benchmarking before release.

## Sprint B boundaries

- Images: accepted PNG/JPEG/WebP, 15 MiB, maximum 8192 px per side and 20 MP; decoded image and output dimensions validated. Static output; metadata and animation removed, JPEG white background. Compression may not reduce already optimized files. Crop via pixel coordinates.
- Files: 30 MiB total, up to 30 files for rename; ZIP contains copies and does not change originals. SHA-256 requires secure context (HTTPS/localhost).
- QR: up to 1000 UTF-8 bytes, correction level M and 512 px PNG. Password: 8–128 characters, selected classes included, secure randomness.
- Dependencies: qrcode 1.5.4 and fflate 0.8.4 (MIT); jsQR 1.4.0 (Apache-2.0) test only. Notices in docs/licenses and public/licenses.

## Sprint C boundaries

- PDF: 20 MiB total, up to 10 files and 500 pages; separate split up to 50 pages; output cap 40 MiB. Encrypted PDFs unsupported; merging/extraction can omit document-level forms, signatures, bookmarks and annotations. No sanitization guarantee.
- CSV/JSON: UTF-8, 1 million input characters, 10,000 rows, 100 columns, 200,000 cells; flat JSON only, unsafe large integer numbers rejected (use strings), missing/null values become empty. CSV views treat data as text and first row as headers. CSV output defaults to prefixing formula-like text with apostrophes; disabling protection can permit spreadsheet formulas.
- Excel: XLSX only, 8 MiB compressed / 40 MiB verified expanded; max 50 sheets, 10,000 rows, 100 columns, 200,000 rectangular cells per standard worksheet; selected sheet exported as text, cached formula results only and formatting is not preserved. CSV to Excel writes literal text cells, preserving leading zeros. ZIP preflight is not a malware scanner.
- Audio: max 30 MiB, metadata duration and file name/type/size, browser codec dependent; no embedded artist/title tags.
- pdf-lib 1.17.1 and read-excel-file 9.3.25 are pinned runtime libraries; the XLSX writer is local code. ExcelJS is no longer installed; independent synthetic XLSX fixtures and direct OOXML verification cover spreadsheet tests. Runtime notices in public/licenses/sprint-c.

## Sprint D boundaries

- CPS test: 5, 10 or 15 seconds, the first activation counts; strict monotonic deadline. Keyboard/touch supported.
- Reaction test: random delay of 1.5–4.5 seconds, early attempts excluded, best and median of up to 20 recent successful attempts in memory. Timing is approximate and includes device/browser latency, not a medical or hardware benchmark. Hidden tabs cancel active attempts. No score persistence or leaderboard.
- Sprite packer: PNG/JPEG/WebP; up to 50 files, each 15 MiB max and total 30 MiB; source aggregate and output each limited to 20 MP, output max 8192 px per side; 1–20 columns, 0–32 px padding. Row-major equal-cell layout without scaling, preserves alpha, exports PNG and JSON coordinates. Not a tight-packing algorithm. Only local static rasters.
- No additional runtime dependencies for Sprint D.

## Project structure

```text
src/app/                 Static pages by locale and tool slug
src/catalog/registry.ts Metadata, localization, search
src/components/          Shared shell, directory, cards, icons, hero
src/features/json/       JSON engine, editor, unit tests
src/features/sprint-a/   Shared utility editor, config, engines and unit tests
src/features/sprint-b/   Image, design, file, password and QR tools
src/features/sprint-c/   PDF, CSV, Excel and audio tools
src/features/sprint-d/   CPS, reaction time and sprite grid tools
src/styles/              Design system and responsive CSS
public/brand/            Selected logo asset
scripts/                 Registry validation and static test server
tests/                   Desktop/mobile browser tests
docs/                    Product catalog, architecture and UI/UX baseline
.github/workflows/       CI
```

The registry currently includes all 40 implemented MVP tools from Sprints A–D; the 340-tool catalog is the roadmap. There is no fake working route for unfinished tools. Category pages with no tools explicitly show a planned/empty state.

## Release candidate and deployment

The bundled export is a private preview with robots noindex/disallow. For eventual production, set TOOLORA_SITE_URL to the chosen HTTPS origin and run a fresh build. That generates localized canonical/hreflang metadata and sitemap.xml. The preview build must not be deployed as the public launch.

See docs/Toolora_Release_Checklist.md for security headers, audit limitations, deployment and rollback. Owner-only staging exists on ChatGPT Sites. Public launch and branded domain are not yet authorized; Safari/Firefox, actual devices, and manual accessibility checks remain open.

Track implementation progress in docs/Toolora_Foundation_Status.md.
