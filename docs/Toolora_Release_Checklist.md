# Toolora 0.6.0-rc.1 — Release checklist
Date: 2026-12-10. Candidate only; no live site.

## Changes
- Preserve 40/40 working non-AI tools and current bilingual design.
- Replace production ExcelJS with read-excel-file, and write literal inline-string XLSX cells. Reject oversized standard worksheet references, unsafe ZIP paths, macros, XML DTD/entity declarations and oversized ZIP expansions; not a malware scanner or execution sandbox.
- CSP: per-page hash allowlist of Next inline scripts; script self only plus hashes; no unsafe-inline/unsafe-eval scripts. Inline styles permitted for existing dynamic styles. Same-origin resources, image/media blob URLs, no third-party connections. The static preview server and _headers supply additional protection, including X-Frame-Options, no-referrer, nosniff, Permissions-Policy and CORP. Host must actually support these headers.
- Localized SEO metadata, HTTPS origin validation, canonical/hreflang, sitemap excluding planned empty categories, favorites, recent and draft terms. Noindex on preview build. Privacy and draft terms pages reachable in EN/VI.
- Breadcrumb visibility and keyboard navigation enhancements; automated WCAG checks cover initial page state only.
- Production dependency audit: zero reported by the registry at test time. RC.2 removes ExcelJS entirely; the full audit was clean at verification time. Use trusted synthetic fixture files; do not ship node_modules or expose a development server.

## Verified release checks
- 52 unit tests, 184 browser tests (including 88 initial-state accessibility scans), 128 localized HTTP paths plus 404, catalog and TypeScript checks passed.
- Preview and configured builds verified using reserved test origin https://toolora.example.test; canonical/hreflang, noindex and 119 sitemap entries passed. The packaged export is restored to preview mode.

## Deployment (after owner selects hosting and domain)
1. Confirm domain ownership, review legal copy and publisher/contact details, choose an HTTPS static host. No payments, accounts or analytics assumed.
2. On clean checkout: pnpm install --frozen-lockfile; pnpm validate:catalog; pnpm typecheck; pnpm audit; pnpm test.
3. Run preview pnpm build, install Chromium with Playwright, run pnpm test:e2e; review limitations below.
4. Set TOOLORA_SITE_URL to the actual HTTPS origin, rebuild. Publish only out/; ensure directory index routing and actual HTTP 404. Configure host headers from out/_headers, HTTPS redirect and HSTS after confirming TLS policy. Do not route arbitrary requests to index.html.
5. Verify deployed headers, CSP, canonical/hreflang, robots and sitemap, localized pages, HTTPS downloads, no external requests during tool workflows, and realistic browser/mobile stress tests. Submit sitemap only after owner approval.
6. Validate Safari, Firefox, real Android/iOS, keyboard/screen reader/manual contrast, performance/usability with realistic non-sensitive input. Review development audit and update fixtures as feasible. Draft legal copy requires owner/legal review. Do not represent automated checks as conformance certification.
7. Rollback: archive each immutable release export and previous host configuration. Redeploy the earlier known-good out/ and configuration if smoke tests fail; recheck redirects, CSP headers, domain-specific metadata and caches. Keep noindex on staging and verify last known-good production build rather than accidentally publishing the bundled preview.

## Performance measurements
Comparing static output to v0.5.0: sum of JS file sizes (uncompressed) 2,086,947 bytes → 1,200,904 bytes in RC build (~42.5% reduction); summed gzip sizes 661,619 → 420,279 bytes (~36.5%). This measures all emitted JS assets, not per-page startup or field performance. Initial HTML/direct-script gzip budget for home ~196 KiB and JSON formatter ~220 KiB; slightly higher than v0.5 due to CSP/metadata and new UI. Real-world LCP/INP and memory stress still require measurements on deployed devices.

## Remaining gates
Production hosting/domain, review draft terms/privacy, test real devices and non-Chromium engines, manual accessibility review, production CDN header/cache verification, stress benchmarking and dev-only dependency remediation. No public release claim, security guarantee or accessibility certification.
