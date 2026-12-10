# TOOLORA — UI/UX DESIGN SYSTEM
**Version:** 0.1 · **Date:** 09/12/2026 · **Phase:** 04  
**Status:** Design specification; implementation and usability validation pending.  
**Direction:** Sapphire Glass Workspace — combination of concepts 04, 05 and 10.
**Baseline:** Toolora_System_Architecture.md v0.1; Toolora_Master_Tool_Catalog.md v0.1.

## 1. Design principles
- Bright, premium enterprise workspace. Light theme by default; dark theme optional.
- Midnight Sapphire official logo, variant 02; do not substitute mockup logo in release.
- Slogan: One Place. Infinite Tools.
- First use requires no registration. Search and tool execution are the primary actions.
- Decorative glass is subtle and confined mainly to the hero; no blur or transparency that compromises readability.
- Use actual published tool counts from the registry; do not present backlog, fictional metrics or unimplemented tools as available.

## 2. Design tokens
Proposed implementation tokens (CSS variables, with contrast testing before release).

| Token | Light | Dark |
| --- | --- | --- |
| page | #F5F7FB | #101827 |
| surface | #FFFFFF | #192334 |
| ink | #10143C | #F1F5FC |
| muted | #52617A | #A9B7CC |
| brand | #3654A4 | #8CACFF |
| on-brand | #FFFFFF | #101827 |
| border | #DCE3EE | #34445C |
| selected | #E4ECFA | #253C63 |
| focus | #3654A4 | #8CACFF |
| hero | #EAF1FC | #182944 |

Font: Inter with system sans-serif fallback; ensure Vietnamese glyphs. Text base 16px; secondary 14px; label 13–14px; desktop hero 42–48px, mobile 28–32px. Spacing scale 4/8/12/16/24/32/48; card radius 12px, hero 20px; subtle shadow 0 4px 16px rgba(16,20,60,.06).
Touch controls at least 44px where feasible; visible keyboard focus. Test WCAG AA contrast including hover and disabled/selected states.

## 3. Responsive app shell
Desktop >= 1200px: sidebar approximately 220px, top bar 64px; main content fluid with 24–32px padding; tool/category cards 3–4 columns based on available width. 
Tablet 768–1199px: compact/collapsible sidebar; 2–3 card columns.
Mobile < 768px: sidebar becomes menu/drawer, header includes compact search; 1–2 columns depending on card minimum width; editor panes stack. No horizontal overflow at 320px.
Navigation: Home, All Tools, Categories, Favorites, Recent; settings/preferences accessible from header. Active page highlighted; keyboard and touch navigation.
Header: official logo, global search, language toggle EN/VI, theme toggle. No login/pricing controls in MVP.

## 4. Screen contracts
| Screen | Route proposal | Content/behavior |
| --- | --- | --- |
| Home | /en/, /vi/ | Branded hero, primary search, recent and favorites, category grid, published tool recommendations. New visitors see useful suggested tools, not fabricated history. |
| All Tools | /[locale]/tools/ | Live registry search, category chips, result count, accessible clear/reset, tool cards, no-match state. |
| Category | /[locale]/categories/[category]/ | Category title, description, tool grid, local search, related categories. |
| Tool Detail | /[locale]/tools/[slug]/ | Breadcrumb, title, favorite action, instructions, input/options/output, limitations, related published tools. |
| Favorites | /[locale]/favorites/ | Saved IDs, remove and open tool, helpful empty state. |
| Recent | /[locale]/recent/ | Bounded recent IDs, open and clear history; no saved input/output. |
| Preferences | Header panel | Theme, language, clear local preferences with confirmation. |
| Privacy | /[locale]/privacy/ | Accurate explanation of browser processing, data persistence and network requests. |

All Tools proposed route is an addition to the architecture route list, retaining stable localized slugs. Favorites/Recent are noindex. Search results operate on published metadata only, matching translated title, description and keywords. Search handles case, Vietnamese diacritics where appropriate, and keyboard selection.

## 5. Reusable components
AppShell / Sidebar / MobileNav / Header / GlobalSearch / ThemeToggle / LocaleToggle / Hero / CategoryCard / ToolCard / FavoriteButton / ToolGrid / ToolShell / InputPanel / OptionPanel / ResultPanel / FileDropzone / Progress / ErrorMessage / EmptyState / RelatedTools / Footer.
Cards use a consistent icon family with category colors, dark readable text and generous tap targets. Action labels articulate their purpose; avoid icon-only controls without accessible names. Don't nest interactive buttons inside links; favorite buttons and open-tool links have separate focus targets.

## 6. Tool workflow and states
ToolShell supports text, files, numeric calculators, and interactive utilities. For text tools, side-by-side input/output on wide screens, stacked on mobile; for file tools use file picker and optional dropzone, clear metadata, explicit processing, result download.
States: idle, valid input, invalid input, processing (progress/cancel when available), success, error, cancelled. Reset clears session content; inputs/options changes invalidate stale output. Copy/download actions only enable for valid results. Errors include useful recovery instructions, not raw sensitive inputs.
First vertical slice: DEV-001 JSON Formatter; input and output editor, indent choice (2/4 spaces), format, copy, reset; invalid JSON shows actionable error; warn about precision/duplicate-key limitations.

## 7. Privacy and accessibility
Preferences, favorites and recent tool IDs only may persist locally. Raw inputs/results/files are session-local and never sent to a server in the proposed MVP. Verify the actual network behavior before advertising privacy claims. Avoid fake account, pricing, user numbers or performance metrics.
Keyboard traversal, semantic forms, labels, screen-reader announcements for results/errors, visible focus, non-color status cues, reduced motion, responsive layouts for both locales.

## 8. Design references
- Selected master concept: Toolora Workspace with Sapphire Hexagon.png (09/12/2026).
- This specification standardizes the combined Modern Workspace, Soft Glass, Future Corporate direction.
- Mockups illustrate proposed layouts; displayed tools, icons, usage history and logos must be verified against the catalog and approved logo at implementation.

## 9. Phase gates and next step
- [x] Visual direction selected for continued refinement.
- [x] Homepage concept and internal-screen layouts specified.
- [x] Shared tokens, navigation, tool states, responsive and localization contract drafted.
- [ ] Interactive HTML or React prototype and actual keyboard/mobile usability testing.
- [ ] Light/dark contrast and official logo asset integration verified.
- [ ] Phase 05: scaffold Next.js/TypeScript/Tailwind/pnpm, static export, i18n, registry, app shell, tests and DEV-001 vertical slice.
No production site, deployed code, completed 40 tools or measured performance is claimed.
