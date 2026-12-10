# Toolora — Phase 09 Public launch plan
Status: RC.2, private staging; not approved for general public access.

## Release scope
40 existing tools, Vietnamese/English, client-side processing. Keep the current brand and interface. Do not add accounts, subscriptions, ads, external analytics or upload processing at launch without a separate decision.

## Four launch gates
1. **Owner acceptance**: Sign in to owner-only staging; validate home, search, category, language switch, favorites, dark mode, JSON formatting, image download, CSV→Excel, Excel→CSV, PDF merge, QR and CPS. Test only synthetic content. Test Safari/Firefox and actual iOS/Android. Report loading, console errors, download issues and overflow. A deployment-success response alone is not functional verification.
2. **Legal/identity**: Confirm publisher name and a support contact, legal copy appropriate to the chosen audience, hosting privacy practices, support process, and actual domain. Privacy and terms remain drafts until accepted by the owner. No claims of malware protection or guaranteed results.
3. **Public configuration**: Choose actual HTTPS origin; set TOOLORA_SITE_URL to that origin before building; verify scripts/check-seo.mjs including 119 sitemap URLs, localized canonical/hreflang, robots and exclusions of draft/empty/internal pages. Verify CDN headers and noindex removed from public pages only. Publish access only after explicit authorization. Verify from signed-out browser, test deep links and 404s.
4. **Rollback**: Republish the last approved private deployment if access, routing, rendering, downloads or security controls fail. Restore owner-only access when necessary; reverify after rollback.

## Brand domain (candidates, not availability-checked)
- toolora.com (preferred if available and affordable)
- toolora.app
- toolora.tools
Choose after checking ownership/trademark risk, price including renewal, and ability to configure DNS. Do not buy automatically.

## SEO strategy
- Launch with existing 40 useful landing pages, each with clear task-specific title, description, real input/output UI and concise bilingual instructions.
- Prioritize JSON formatter, text counter, image resize/compress, PDF merge, CSV/Excel conversion and QR generator as hypotheses to validate, not proven demand rankings.
- Publish small original tutorials linked to tools; no generated doorway pages or unsupported keyword claims.
- Submit sitemap/search console only after the actual public origin is configured and verified.
- Track indexed pages, impressions, clicks, query CTR, clicks to tools, successful operations and complaints. Search Console can measure search without collecting tool input. Any analytics added later must be opt-in or reviewed for privacy requirements and must never include file contents, text inputs, passwords or processing outputs.
- Weekly review: 5 highest-impression pages and bottlenecks, fix tool reliability and content clarity; expand tools only when usage indicates a need.

## Monetization roadmap
- Launch free and ad-free. Focus on adoption and quality; baseline metrics before selecting monetization.
- After meaningful traffic, consider nonintrusive ads on catalog/instruction pages, sponsorships clearly identified, and optional premium workflows (batch operations or advanced exports). Keep basic existing 40 tools functional and free.
- Avoid ads or tracking in password, sensitive-data or file processing views. No hidden subscriptions, no selling personal inputs. Do not activate ad networks, payment processors or paid hosting without approval.
- Revenue depends on traffic, costs, region and conversion; there is no guaranteed revenue projection.
