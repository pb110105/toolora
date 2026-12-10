# Toolora — Development status
**Version:** 0.6.0-rc.2 | **Date:** 2026-12-10 | **Milestone:** Phase 09 / launch preparation

## Progress
- v0.1.0: web foundation and 2 JSON utilities; bilingual responsive Sapphire Glass Workspace.
- v0.2.0: 15 Sprint A utilities.
- v0.3.0: 12 Sprint B utilities.
- v0.4.0: 10 Sprint C utilities.
- v0.5.0: 3 Sprint D utilities; exactly 40/40 planned MVP IDs implemented, 15 of 17 categories contain tools (video and web games remain roadmap-only).
- v0.6.0-rc.1: release hardening; runtime spreadsheet dependency replacement, CSP, SEO configuration, privacy/terms drafts, accessibility remediation and tests.
- No AI, backend, accounts or paid APIs; no tool input/output persisted. No public deployment.

| Sprint | IDs | Implemented |
|---|---|---:|
| A | DEV-001–006, TXT-001–004, CAL-001–003, CON-001–002 | 15 |
| B | IMG-001–005, DSN-001–003, FIL-001–002, SEC-001, BUS-001 | 12 |
| C | PDF-001–003, DAT-001–004, OFF-001–002, AUD-001 | 10 |
| D | GAM-001–002, GDE-001 | 3 |
| Total | Exact P1 list verified against master catalog | 40 |

Sprint D adds monotonic timed CPS, randomized reaction testing with false-start rejection and session stats, and transparent sprite grid exports (PNG/JSON). No new runtime dependencies. Theme, branding and workspace retained.

## Verification
| Check | Result |
|---|---|
| Registry | PASS (40 exact P1 IDs, 17 categories) |
| TypeScript | PASS |
| Vitest | 52/52 PASS |
| Production static build | PASS (132 HTML files) |
| Chromium desktop + emulated Pixel 7 | 184/184 PASS (92 functional + 4 security/legal + 88 automated accessibility) |
| SEO preview + configured HTTPS test origin | PASS (119 sitemap URLs) |
| Runtime dependency audit | 0 reported vulnerabilities |
| Static HTTP smoke | 128 localized pages + 404 PASS |

Tests use synthetic files and verify actual PDF, Excel, ZIP and sprite image outputs, QR decoding, formula safety, reaction timing with virtual clocks, false starts, CPS deadlines, keyboard activation, hidden-tab cancellation, privacy and previous tool workflows. An alternate Chromium binary was used for verification and is not distributed.

## Release boundaries
- The release candidate is not a publicly deployed or certified release. Browser limits remain provisional. Automated accessibility scans cover the initial page state; actual screen-reader and keyboard review remains.
- Production dependencies reported no vulnerabilities at audit time. The remaining ExcelJS dev dependency was removed in RC.2; full audit reports zero vulnerabilities at the time of testing. Not a malware screening guarantee.
- Actual Firefox, Safari and mobile devices, stress benchmarks, production-host headers, owner/legal review and actual domain remain open. Bundled preview is explicitly noindex.
- Private Sites repository and owner-only staging deployed; no public deployment, no user accounts or monetization enabled.

## Next milestone — Phase 09: public launch preparation
Choose hosting/domain, perform deployment and cross-browser acceptance on a private staging site, review publisher/legal information and verify metadata; then publish only after acceptance. See Toolora_Release_Checklist.md.
