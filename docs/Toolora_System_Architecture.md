# TOOLORA — SYSTEM ARCHITECTURE

**Version:** 0.1 · **Date:** 08/12/2026 · **Status:** Proposed architecture, pending implementation and benchmark  
**Phase:** 03 · **Brand:** Toolora — One Place. Infinite Tools.  
**Baseline:** Toolora_Master_Tool_Catalog.md v0.1 — 340 backlog items, 17 categories, 40 MVP tools (P1), 110 P2, 190 P3. No tool is assumed published yet.

## 1. Objectives and decisions

- Build a maintainable online-tool platform for EN and VI audiences. No AI dependency in product functions.
- Support 40 MVP tools then 340 planned tools; design for 1,000+ without rewriting platform infrastructure. Expansion follows demand, quality and actual usage.
- Use browser-side processing by default, free basic use without sign-in, no required API credentials or database in P1.
- Preserve privacy: user files and inputs remain local for P1. Hosting serves assets; it does not execute the tools. Any future outbound processing requires express user choice, defined retention and a separate contract.
- Architectural style: modular monolith within one repository, build-time static pages and client-side interactive tool editors. No microservices, containers, message brokers or distributed queues until justified.

## 2. Technology decision record

| Layer | Decision | Rationale / limit |
|---|---|---|
| Framework | Next.js App Router, static export | HTML per tool/locale at build; future upgrade path. No runtime Next.js server in P1. |
| Language | TypeScript strict + React | Typed registry, contracts, reusable UI. |
| Styles | Tailwind CSS + CSS variables | Toolora Midnight Sapphire design tokens; responsive UI, light/dark. |
| Package manager | pnpm | Lockfile committed; exact versions established during foundation and verified in CI. |
| Validation | Zod or lightweight shared validator | Validate registry options and runtime inputs at boundaries; select one after spike. |
| State | React state/context; localStorage only for preferences/IDs | No global data store or persisted raw inputs in MVP. |
| Execution | Pure TS functions, Web APIs, Web Workers | One engine per capability; expensive jobs isolated from UI. |
| Heavy codecs | WASM only per measured need | Deferred video; do not preload WASM on homepage. |
| Test | Vitest + Playwright | Unit, fixtures, browser E2E and accessibility checks. |
| Source control | Git + GitHub | PR/review, CI checks, protected production branch when available. |
| Hosting | Cloudflare Pages, static output `out/` | Initial candidate; verify quota, applicable commercial terms and actual build/file sizes before going live. |
| Alternative hosting | AWS S3 + CloudFront (private origin via OAC) | Useful if scale or deployment needs shift; not required for P1. |
| Backend | None at launch | Future account, billing, remote jobs/feedback endpoints only if needed. |
| Database | None at launch | Future PostgreSQL if relational accounts or workflows justify it. |

**Alternative considered:** Astro/static islands could be efficient for content-heavy pages; Next.js maintains the previously proposed React stack and future application path. This is a design choice, not a comparative performance measurement. Versions are intentionally not pinned in this document; use a supported Node LTS and compatible stable dependencies when scaffolding and record versions in lockfile.

## 3. Logical system architecture

```mermaid
flowchart TD
    U[User browser] --> H[Static CDN hosting]
    H --> S[Localized static pages and assets]
    S --> T[Tool shell and client registry]
    T --> V[Input validation]
    V --> E{Execution mode}
    E -->|Light| J[Pure TS and browser APIs]
    E -->|Heavy| W[Dedicated worker and codec]
    J --> R[Local result]
    W --> R
    R --> X[Preview copy or download]
    T --> P[Local preferences only]
```

No arrows from user inputs to hosting or analytics in the MVP. The browser necessarily requests HTML/CSS/JS and lazy-loaded assets from hosting; the actual tool content is not transmitted in those requests.

### Build and deploy flow

```mermaid
flowchart TD
    G[Git commit or PR] --> C[CI lint types tests]
    C --> B[Static build and registry checks]
    B --> Q[Browser QA and bundle checks]
    Q --> P[Preview deployment]
    P --> M[Approved main release]
    M --> D[CDN production]
```

`next.config.ts` uses `output: 'export'` and `trailingSlash: true` to produce route directories suitable for static serving. Dynamic route segments use `generateStaticParams()` for published tools and locales. No runtime Server Actions, request-bound routes, middleware, cookies, ISR or default server image optimizer in P1. Define redirects/security headers at the host rather than assuming Next.js server config works after export. Validate direct deep links and 404 handling.

## 4. Repository structure (proposed)

```text
toolora/
├── .github/workflows/ci.yml
├── docs/
│   ├── product/Toolora_Master_Tool_Catalog.md
│   ├── architecture/Toolora_System_Architecture.md
│   └── adr/
├── public/
│   ├── brand/
│   ├── icons/
│   └── _headers
├── scripts/
│   ├── validate-registry.ts
│   ├── generate-tool-loaders.ts
│   └── generate-search-index.ts
├── src/
│   ├── app/[locale]/
│   │   ├── layout.tsx
│   │   ├── page.tsx
│   │   ├── categories/[category]/page.tsx
│   │   ├── tools/[slug]/page.tsx
│   │   ├── favorites/page.tsx
│   │   ├── recent/page.tsx
│   │   └── privacy/page.tsx
│   ├── components/{layout,ui,tool-shell}/
│   ├── catalog/{categories,metadata,generated}/
│   ├── i18n/{en,vi}/
│   ├── core/{contracts,validation,execution,storage,download}/
│   ├── engines/{text,json,csv,spreadsheet,pdf,image,conversion,crypto,media,graphics}/
│   ├── features/
│   │   ├── developer/json-formatter/{metadata.ts,logic.ts,Tool.tsx,logic.test.ts}
│   │   ├── image/image-resize/
│   │   └── ...
│   ├── workers/
│   └── styles/tokens.css
├── tests/{fixtures,e2e}/
├── next.config.ts
├── package.json
├── pnpm-lock.yaml
├── tsconfig.json
└── README.md
```

**Dependency rules:** app depends on catalog and feature shells; feature UI calls typed feature logic; logic calls engines/core; core/engines never import feature UI or app routes. Shared engines cannot depend on another feature. Browser-only APIs run after hydration or within a worker, not during static rendering. Do not create 340 placeholder pages; keep backlog metadata in product docs/registry marked unpublished.

## 5. Tool Registry and stable routes

Separate serializable metadata from executable browser modules. The server/build side may import metadata, never executable worker code. A generated client loader map uses explicit `import()` paths so bundlers can split chunks. Avoid arbitrary computed imports and importing all tools in a barrel. Search index includes published metadata only; no heavy engine code and no user data.

```ts
// src/core/contracts/tool.ts — proposed interface (not implemented)
export type Locale = 'en' | 'vi';
export type Port = 'text' | 'file' | 'files' | 'table' | 'image' | 'number' | 'interactive';
export type ToolStatus = 'backlog' | 'ready' | 'in_progress' | 'qa' | 'published' | 'maintenance' | 'retired';
export type ExecutionMode = 'main' | 'worker' | 'interactive';
export interface ToolMetadata {
  id: string;              // stable catalog ID, e.g. DEV-001
  slug: string;            // stable English slug
  category: string;        // registered catalog group ID
  phase: 'P1' | 'P2' | 'P3';
  status: ToolStatus;
  version: string;
  engineId: string;
  execution: ExecutionMode;
  inputs: readonly Port[];
  outputs: readonly Port[];
  workflowEnabled: boolean;
  relatedIds: readonly string[];
  copy: Record<Locale, {
    title: string; description: string; keywords: string[];
    usage: string[]; limitations: string[];
  }>;
}
```

Example: DEV-001 `json-formatter`, Developer Tools, engine `json`, text → text, main, workflow-ready. GAM-001 `cps-test` is interactive and is not a generic pipeline step. Define schemas and exact MIME/semantic constraints per feature; Port alone does not establish compatibility. Registry verification rejects duplicate IDs/slugs, invalid category or related IDs, missing translations, undocumented limitations, a published entry without a loader and tests, and routes for unpublished tools. Category counts reflect published tools, not planned catalog totals.

### URL design

| URL | Page |
|---|---|
| `/` | Static root language chooser/home landing; no runtime geo redirect |
| `/en/`, `/vi/` | Localized landing pages |
| `/en/categories/developer/` | Developer category |
| `/vi/tools/json-formatter/` | Tool localized in Vietnamese |
| `/en/tools/json-formatter/` | Same tool, English localization |
| `/en/favorites/`, `/en/recent/` | Client-side preferences; noindex |

Stable slug per tool; locale switch preserves tool ID and slug. Each locale has self-canonical, hreflang alternates and unique human-written title/description. Generate sitemap from published routes only, provide related-tool links and accessible guidance. Static route validation must pass for both languages. A renamed slug requires host redirect and updated mapping. Favorites and recent state are noindex and not included in sitemap. No SEO pages with nonfunctional tools or misleading counts.

## 6. Execution and workflow contracts

```ts
// src/core/contracts/execution.ts — illustrative pseudocode with types
export interface RunContext {
  signal: AbortSignal;
  progress: (value: number | null) => void; // 0..1, null if unknown
}
export type RunResult<T> =
  | { ok: true; value: T; warnings: string[] }
  | { ok: false; code: 'INVALID_INPUT' | 'LIMIT' | 'UNSUPPORTED' |
      'CANCELLED' | 'PROCESSING_ERROR'; messageKey: string };
export interface ToolEngine<I, O> {
  run(input: I, context: RunContext): Promise<RunResult<O>>;
}
```

Validate input, normalize options, run engine, then render typed result. Real feature schemas validate file signatures, counts, dimensions, size, format and limits as applicable. Error messages are localizable and never contain raw secrets in telemetry. UI tracks idle → validating → processing → success/error/cancelled; suppress stale responses using a run ID. Option changes cancel or invalidate stale work. Lightweight pure functions are testable without DOM; for expensive input, use bounded workers with progress and cancellation. Worker protocol includes messages `{runId,type,payload}` for start/progress/success/error/cancel; transfer ArrayBuffer where safe instead of repeated copies, account for detached buffers. Cancellation is cooperative at checkpoints or terminates a dedicated worker when necessary. Revoke object URLs and drop references after reset/unmount, stop all worker jobs on teardown. Do not persist raw input/output.

**Workflow future design:** P1 registers ports and schemas. P2 implements a sequential in-memory pipeline, e.g. image resize → format conversion → watermark → ZIP, checking both semantic MIME and option schemas between steps. P3 visual editor may store configurations and references; raw files remain session-local by default. Interactive tools excluded. Use max step and input limits, cancellation, explicit consent for any remote step, and stop on failure with clear retry/reset. No local server or workflow queue required in P1.

## 7. MVP engine allocation (all 40 tool IDs)

| Engine / feature module | Catalog IDs | Implementation candidate | Acceptance focus |
|---|---|---|---|
| JSON | DEV-001–003 | JSON.parse/stringify with accurate error handling | Output parses, invalid JSON rejected, warn about number precision / duplicate keys |
| Encoding / URL | DEV-004–005 | TextEncoder/TextDecoder, Base64, URL encoding | Unicode round trip, invalid bytes/base64/percent escape handling |
| UUID | DEV-006 | crypto.randomUUID | Format and secure context, no Math.random |
| Text | TXT-001–004 | Pure TS, Intl.Segmenter fallback | EN/VI word counting, CRLF, duplicates and locale sorting |
| Math/date | CAL-001–003 | Pure TS, calendar-date calculations | Zero division, decimal rounding, leap dates, timezone boundary |
| Unit conversion | CON-001–002 | Central conversion factors and schema | Round trips, precision, negative input policy |
| Image | IMG-001–005 | Canvas, createImageBitmap where supported, fallback image decode | Orientation, dimensions, alpha, format support, output size and cleanup |
| Design | DSN-001–003 | Color conversion, CSS strings, preview | Numeric ranges, valid output CSS, alpha/transparent variants |
| File | FIL-001–002 | Sanitized names, ZIP candidate fflate, crypto.subtle.digest | Collisions, path safety, SHA-256 known vectors; checksum non-streaming size cap |
| Security | SEC-001 | crypto.getRandomValues + unbiased random selection | Selected character policy, no logging or persistence of passwords |
| QR | BUS-001 | qrcode candidate | Decode output round trip, capacity and safe margins |
| PDF | PDF-001–003 | pdf-lib candidate; pdf.js only if preview needed | Page count, page order, rotation, malformed/password-protected rejection |
| Data | DAT-001–004 | Papa Parse candidate + table model | Quoted newlines, BOM, duplicate headers, schema, CSV export injection handling |
| Office | OFF-001–002 | SheetJS CE candidate (license and official distribution check) | Multi-sheet selection, date handling, quoting and explicit formula/format loss warning |
| Audio | AUD-001 | HTMLMediaElement metadata, optional approved parser | Duration, format support, no full file decode by default |
| Gaming | GAM-001–002 | Pointer/keyboard events and performance.now | Timer accuracy; explicit start/stop; mobile; no gameplay automation |
| Game Dev | GDE-001 | Canvas or OffscreenCanvas where supported | Grid dimensions, transparent PNG, order, memory caps |
| **Total** | **40 tools** | No required API/backend | Each tool meets Definition of Done |

Libraries are candidates, not installed/tested commitments. Record license, distribution source, dependency versions, bundle cost and vulnerabilities before approval; check official distribution especially spreadsheet and codec dependencies. No vendor SDK may silently upload content. Prefer native APIs for simple operations. Video and web games remain P3, consistent with product plan.

## 8. Local data and privacy/security model

| Data | Storage | Lifetime / rule |
|---|---|---|
| Theme and language | localStorage | Until user resets preferences |
| Favorites and recent tool IDs | localStorage | Bounded list, clear action; no raw content |
| Working files/text/results | React/session memory, worker memory | Clear on reset, navigation/teardown, release blobs |
| Workflow configs (P2+) | IndexedDB candidate | Explicit save/delete of nonsecret config; never auto-store files |
| Analytics (optional after review) | Minimal first-party events | Tool ID, outcome category, duration bucket, coarse non-identifying device class; no URLs with inputs or raw errors |
| Feedback | Initially link/email or explicit opt-in form | No automatic attachment; endpoint/form service only when reviewed |

HTTPS required. Web Crypto uses secure context. Treat uploaded files as hostile: validate byte signatures when possible; cap file sizes/pixel counts/pages/rows; mitigate decompression bombs, ZIP traversal, oversized JSON, regex denial-of-service when added, formula injection on spreadsheet exports, and SVG/HTML script execution. Never use eval on user data; sandbox active previews (future). Do not render untrusted HTML via dangerouslySetInnerHTML. Set CSP, Referrer-Policy, Permissions-Policy and MIME protection in deployed response headers; verify with browser tests, not just config. Account for Next.js hydration and workers; start CSP in report-only staging then enforce compatible policy. If WASM multi-threaded capabilities later require cross-origin isolation, test COOP/COEP separately before enabling across whole site; plan for single-thread fallback. Ads must not be introduced into sensitive tool pages without privacy evaluation; never claim guaranteed privacy without checking network behavior.

## 9. Performance, limits and benchmark gates

Use per-tool load chunks, one small search index, responsive virtualized/paginated large tables, and workers for expensive work. Establish provisional conservative input limits per feature in registry/config **only after measuring representative Windows laptop (Dell Latitude 5420 i5/16 GB), low-memory mobile and Safari behavior**; no arbitrary claim of unlimited file sizes. Test smallest, typical and maximum file sets and failure paths. Track peak memory, CPU duration, UI responsiveness, rendered output correctness, worker cancellation and upload absence. For P1, test 20/100 MB PDF and CSV only if devices can handle them safely; use progressively larger synthetic fixtures, stop before instability. Test image dimension/pixel limits separately from compressed byte size. Non-streaming checksum must respect size cap. Plan smaller mobile caps if needed.

| Spike | Proof required before release | Status |
|---|---|---|
| S1 Static export | Two locales + two tool routes, direct link/reload, 404, generated sitemap, per-tool chunk inspection | Pending |
| S2 PDF | Merge/split/rotate synthetic PDFs, malformed/password-protected input, page order and memory | Pending |
| S3 Image | JPG/PNG/WebP supported-codec matrix, alpha/orientation and output pixel checks | Pending |
| S4 CSV/Excel | Quoted rows, BOM, Unicode, dates, duplicate header and safe export; measure size/RAM | Pending |
| S5 Worker/WASM | Cancel/reset, transfer ownership, lazy asset behavior, browser compatibility, license; WASM only when required | Pending |
| S6 Privacy | Inspect request log while loading/processing synthetic sensitive data; verify no raw content or files leave device | Pending |

Targets: LCP ≤2.5 s, INP ≤200 ms, CLS ≤0.1 at p75 once real user measurements exist; lab tests approximate, not substitute for field results. Aim initial non-tool JS to stay below a provisional 200 KiB compressed budget, revisited after measurements. Check chunk growth and asset quotas on each release. Cloudflare Pages quotas and any commercial plan constraints need rechecking at deploy, especially as 1,000 tools × two locales and static artifacts grow.

## 10. Development and quality workflow

- Branch naming: `feat/DEV-001-json-formatter`, `fix/...`, `docs/...`; base branch `main`.
- Foundation commands to define in package.json: `pnpm dev`, `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm build`, `pnpm test:e2e`, `pnpm validate:catalog`.
- CI sequence: install frozen lockfile → registry validation → lint → TS → unit tests → static build → Playwright served against `out/` (not `next start`) → preview → review/main. Fail if unpublished routes exist, missing locales, or duplicate IDs.
- Unit tests: deterministic pure functions and golden fixtures; negative input, overflow, Unicode, malformed files, reset, cancellation/limit wherever relevant. Integration checks validate file outputs with an independent parser when feasible. E2E tests Chromium, Firefox, WebKit; mobile viewport, keyboard/accessibility, route reload, locale, offline processing after assets cached where explicitly supported.
- Security test: synthetic marker input; collect outbound requests and assert marker/file data absent; verify external assets only approved. Do not log test secrets or real customer data.
- Deployment candidate: Cloudflare Pages (build command `pnpm build`; output `out`). Preview branches before production. Build artifact version tied to Git commit. Revert to previous known-good static release if failures. No login, payment or external deployment performed in this architecture phase.

## 11. Implementation sequence (after UI/UX and foundation)

| Sprint | Planned new tools | Deliverables |
|---|---:|---|
| Foundation | 0 | Pin stack, build/static route proof, registry, i18n, design tokens, app shell, execution API, test harness. |
| A | 15 | DEV-001–006, TXT-001–004, CAL-001–003, CON-001–002. First vertical slice: DEV-001. |
| B | 12 | IMG-001–005, DSN-001–003, FIL-001–002, SEC-001, BUS-001. |
| C | 10 | PDF-001–003, DAT-001–004, OFF-001–002, AUD-001. Require spikes S2–S4. |
| D | 3 | GAM-001–002, GDE-001. |
| Release | 0 | Cross-browser QA, privacy, SEO, performance, rollback rehearsal. |
| **Total** | **40** | **MVP P1.** |

### How to add a tool after foundation

1. Select a catalog ID; mark ready after acceptance criteria. Define schema and stable slug.
2. Add serializable localized metadata, feature UI, logic and tests; reuse an engine where appropriate.
3. Register loader via generator and validate registry; validate inputs and document limitations. Add synthetic fixtures.
4. Preview locale routes and responsive UI. Measure file/memory limits and privacy behavior.
5. Complete QA and only then mark published. Build regenerates page routes, categories, search index and sitemap.
6. Deploy via PR; monitor allowed metrics and handle issues; update catalog and changelog.

## 12. Future backend decision boundary

Add server only when there is a concrete required use case. Keep static tool routes portable; separate account/billing/API modules from local engines. For P2/P3, candidate managed backend plus PostgreSQL, authenticated endpoints with least privilege, payment provider with verified webhooks and server-side entitlement, object storage with strict TTL if user explicitly opts into remote jobs. Do not build auth, subscription, API gateway, upload storage or compute queue until demand and operating costs are known. No private API key in browser code. Privacy promises must distinguish local and remote paths.

## 13. Architecture acceptance and next phase

- [x] Baseline product scope and 40-tool engine mapping documented.
- [x] Framework, modular boundaries, route design, privacy, registry and execution contracts designed.
- [x] Hosting/CI strategy and benchmark acceptance gates specified.
- [ ] Actual dependency and browser capability spikes S1–S6 completed (not yet tested).
- [ ] Phase 04 UI/UX: design original homepage, categories, tool detail, mobile, search, theme, favorites/recent. Use chosen brand logo and Midnight Sapphire palette.
- [ ] Phase 05 Web Foundation: create repo, pin dependency versions, implement first working vertical slice and execute spikes.

**Status:** architecture document completed as v0.1; technical validation remains open until implementation. No code repository, deployed site, actual costs or speed results are claimed.

## 14. References — official documentation consulted

- Next.js static exports: https://nextjs.org/docs/app/guides/static-exports
- Next.js generateStaticParams: https://nextjs.org/docs/app/api-reference/functions/generate-static-params
- Cloudflare Pages static Next.js export: https://developers.cloudflare.com/pages/framework-guides/nextjs/deploy-a-static-nextjs-site/
- MDN transferable objects: https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API/Transferable_objects
- MDN SubtleCrypto.digest: https://developer.mozilla.org/en-US/docs/Web/API/SubtleCrypto/digest
- Product baseline: Toolora_Master_Tool_Catalog.md v0.1 (08/12/2026).
