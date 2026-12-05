# CG-UX-00H — Implementation readiness and premium transformation roadmap
Date: 2026-12-05. Main only. Baseline 4db005ff2bde75b93f8d243f8c877de06a504ef9. Decision: GO for incremental implementation; NO-GO for blanket premium release or new data/visitor authorization. Performance remediation deferred to final QA, not disabled.
## Audit
Reopened 00A–00G specifications on main and original 100-item backlog at e81ce24fb026fb9a019f1d1ffd57e817e2f60e10. Reviewed ui-components, experience-adapters, responsive-experiences, components.css, build, app, static-detail-routes, index and directory. 00A–D specifications; 00E–G opt-in code and build tests, no actual page imports. Current static detail renderer remains shared. Latest baseline data workflow passed; browser workflow in progress at observation. No final visual acceptance claim.
## Release prerequisites
Before first live integration: audit 3 internal and 13 scope-held detail records against current dist/public JSON, search and routes; remove restricted material from public artifacts with controlled legacy handling, not merely hide UI. Existing public repository history remains a separate exposure issue; do not promise retroactive deletion. Check publication approval manifest and mode isolation. Verify all route targets against generated registry, not just regex. Fix adapter classification using own-property allowlist, preserve published vs exploratory separation, avoid production synthetic profiles with misleading approval, explicit status scopes; review evidence scope as public field rather than raw free text. Preserve legacy route behavior where allowed; no new indexing without approval. No raw Notion export. Full original brand asset package not verified: preserve existing mark. Verify actual component rendering with real eligible data, mobile/RTL keyboard and empty states before rollout.
## Execution order
13.0 integration safety and route registry (hard gate); 14.1 shared shell/tokens/primitives wired to real pages; 13.1 premium homepage and two-city discovery; 15/16 unified typed search and directory, retain query and modes; 17 corporate/government/finance profiles with reviewed contact and role attribution; 18 building inventory and contextual relationships; 19 city and district pages using scoped canonical counts; 20 task discovery and official channels, no procedural release without Human approved; 17/15 sector experience after evidence-reviewed taxonomy and capability mapping; 21 responsive/browser QA throughout, performance remediation at final QA; 22 trust, correction channels, privacy-safe metrics, gated SEO and release. Original pack IDs retained; order changes to honor dependencies. Each increment directly on main, small commits, verify data build and Cloudflare commit parity, functional/governance regression blocks release; do not claim automatic deployment waits for CI. Revert unsafe changes immediately. No new branches.
## Experience release criteria
Corporate: verified identity, source and office attribution; capability/sector fields only from reviewed projection. Government: distinguish authority/HQ/counter, source-backed mandate. Finance: HQ/branch/ATM distinction, no inferred services. Building: source-scoped tenants and historical vs current evidence. Cities/districts: eligible counts and known geography, no false census. Services: distinguish curated pathway/place from separately approved service; 55 research-only, zero approved at 00F audit. Sectors: currently empty adapter output; requires reviewed taxonomy. Relationships: both eligible endpoints and scoped evidence, no inferred affiliation. Education/legacy identities retained only where eligible; no silent unsupported-type disappearance. All types: accessible semantic layout, safe links, no new directions.
## 100-item reconciled register
Statuses are initial audit classifications, not completed acceptance: Existing partial = relevant functionality present or previously documented, verify exact behavior; Foundation = design/code contract exists but integration pending; Gated = evidence, scope, privacy or policy prerequisite; Pending = implementation required. No item declared fully accepted here. Original IDs and descriptions preserved.
| ID | Original improvement | Status | Pack |
|---|---|---|---|
| 001 | Clarify institutional positioning | Pending | CG-UX-13 |
| 002 | Reorder hero | Pending | CG-UX-13 |
| 003 | Prominent search | Pending | CG-UX-13 |
| 004 | Two-city coverage copy | Pending | CG-UX-13 |
| 005 | Task-based journeys | Pending | CG-UX-13 |
| 006 | Investor entry | Pending | CG-UX-13 |
| 007 | Government service entry | Pending | CG-UX-13 |
| 008 | Company entry | Pending | CG-UX-13 |
| 009 | Dynamic coverage counts | Pending | CG-UX-13 |
| 010 | Independent evidence policy | Pending | CG-UX-13 |
| 011 | Canonical tokens | Foundation / integrate | CG-UX-14 |
| 012 | Brand palette | Foundation / integrate | CG-UX-14 |
| 013 | Visual hierarchy | Foundation / integrate | CG-UX-14 |
| 014 | Arabic and English typography | Foundation / integrate | CG-UX-14 |
| 015 | Spacing scale | Foundation / integrate | CG-UX-14 |
| 016 | Card consistency | Foundation / integrate | CG-UX-14 |
| 017 | Button states | Foundation / integrate | CG-UX-14 |
| 018 | Icon system | Pending | CG-UX-14 |
| 019 | Trust badges | Foundation / integrate | CG-UX-14 |
| 020 | CSS deduplication | Pending | CG-UX-14 |
| 021 | Bilingual search | Existing partial / verify | CG-UX-15 |
| 022 | Official abbreviations | Existing partial / verify | CG-UX-15 |
| 023 | Aliases | Existing partial / verify | CG-UX-15 |
| 024 | Arabic normalization | Existing partial / verify | CG-UX-15 |
| 025 | Suggestions | Existing partial / verify | CG-UX-15 |
| 026 | Sector search | Gated / prerequisite | CG-UX-15 |
| 027 | Service search | Existing partial / verify | CG-UX-15 |
| 028 | Building search | Existing partial / verify | CG-UX-15 |
| 029 | Relevance ranking | Existing partial / verify | CG-UX-15 |
| 030 | Return context | Existing partial / verify | CG-UX-15 |
| 031 | City facet | Existing partial / verify | CG-UX-16 |
| 032 | Dynamic district facet | Existing partial / verify | CG-UX-16 |
| 033 | Sector facet | Gated / prerequisite | CG-UX-16 |
| 034 | Institution type | Existing partial / verify | CG-UX-16 |
| 035 | Office role | Existing partial / verify | CG-UX-16 |
| 036 | Address precision | Foundation / integrate | CG-UX-16 |
| 037 | Verification facet | Foundation / integrate | CG-UX-16 |
| 038 | Mobile filters | Foundation / integrate | CG-UX-16 |
| 039 | List and grid | Existing partial / verify | CG-UX-16 |
| 040 | Empty state recovery | Existing partial / verify | CG-UX-16 |
| 041 | Official and trading name | Pending | CG-UX-17 |
| 042 | Institution summary | Gated / prerequisite | CG-UX-17 |
| 043 | Sector | Gated / prerequisite | CG-UX-17 |
| 044 | Capabilities | Gated / prerequisite | CG-UX-17 |
| 045 | Official website | Existing partial / verify | CG-UX-17 |
| 046 | Attributed phone | Gated / prerequisite | CG-UX-17 |
| 047 | Attributed email | Gated / prerequisite | CG-UX-17 |
| 048 | Verified social channels | Gated / prerequisite | CG-UX-17 |
| 049 | Building floor suite | Existing partial / verify | CG-UX-17 |
| 050 | Sources and freshness | Existing partial / verify | CG-UX-17 |
| 051 | Building pages | Foundation / integrate | CG-UX-18 |
| 052 | Tenant list | Existing partial / verify | CG-UX-18 |
| 053 | Historical vs confirmed tenants | Foundation / integrate | CG-UX-18 |
| 054 | Building codes | Existing partial / verify | CG-UX-18 |
| 055 | Building address | Existing partial / verify | CG-UX-18 |
| 056 | Asset classification | Gated / prerequisite | CG-UX-18 |
| 057 | Company-building link | Existing partial / verify | CG-UX-18 |
| 058 | Building-district link | Gated / prerequisite | CG-UX-18 |
| 059 | Related entities | Foundation / integrate | CG-UX-18 |
| 060 | Breadcrumbs | Foundation / integrate | CG-UX-18 |
| 061 | City pages | Foundation / integrate | CG-UX-19 |
| 062 | District pages | Foundation / integrate | CG-UX-19 |
| 063 | Institution distribution | Foundation / integrate | CG-UX-19 |
| 064 | District counts | Foundation / integrate | CG-UX-19 |
| 065 | Government district | Pending | CG-UX-19 |
| 066 | Financial district | Pending | CG-UX-19 |
| 067 | CBD and Downtown | Pending | CG-UX-19 |
| 068 | Knowledge City | Pending | CG-UX-19 |
| 069 | Diplomatic and investment zones | Pending | CG-UX-19 |
| 070 | Alamein industrial services | Pending | CG-UX-19 |
| 071 | Task catalogue | Existing partial / verify | CG-UX-20 |
| 072 | Service-provider link | Gated / prerequisite | CG-UX-20 |
| 073 | Online services | Gated / prerequisite | CG-UX-20 |
| 074 | Eligibility | Gated / prerequisite | CG-UX-20 |
| 075 | Documents with sources | Gated / prerequisite | CG-UX-20 |
| 076 | HQ vs public counter | Existing partial / verify | CG-UX-20 |
| 077 | Visitor restrictions | Existing partial / verify | CG-UX-20 |
| 078 | Address vs entrance | Existing partial / verify | CG-UX-20 |
| 079 | Approved directions only | Existing partial / verify | CG-UX-20 |
| 080 | Visit checklist | Gated / prerequisite | CG-UX-20 |
| 081 | Small screens | Foundation / integrate | CG-UX-21 |
| 082 | Navigation | Foundation / integrate | CG-UX-21 |
| 083 | Readability | Foundation / integrate | CG-UX-21 |
| 084 | Touch targets | Foundation / integrate | CG-UX-21 |
| 085 | RTL/LTR | Foundation / integrate | CG-UX-21 |
| 086 | Keyboard | Foundation / integrate | CG-UX-21 |
| 087 | Contrast | Foundation / integrate | CG-UX-21 |
| 088 | Images and fonts | Pending | CG-UX-21 |
| 089 | Layout shift | Pending | CG-UX-21 |
| 090 | Slow network | Pending | CG-UX-21 |
| 091 | Correction form | Gated / prerequisite | CG-UX-22 |
| 092 | Suggest institution | Gated / prerequisite | CG-UX-22 |
| 093 | Company update request | Gated / prerequisite | CG-UX-22 |
| 094 | Freshness | Existing partial / verify | CG-UX-22 |
| 095 | Unknown data | Existing partial / verify | CG-UX-22 |
| 096 | Share links | Pending | CG-UX-22 |
| 097 | Local favorites | Gated / prerequisite | CG-UX-22 |
| 098 | Privacy-safe search metrics | Existing partial / verify | CG-UX-22 |
| 099 | Gated SEO | Existing partial / verify | CG-UX-22 |
| 100 | Regression and release QA | Pending | CG-UX-22 |
## Final QA
Preserve thresholds LCP <=2.5s, TBT <=200ms, CLS <=0.1; prior TBT 216ms failure, remeasure final. Browser matrix 320–1440px, RTL/LTR, keyboard, contrast, screen reader, deep links, back/forward, mode isolation, no broken routes, source freshness, no unauthorized public fields/directions. Target WCAG 2.2 AA; not certified. Search task success >=85% proposed, measure with task set. Production parity and checks 3/3 at final acceptance. Performance remediation deferred only; functional/security/data issues not deferred.
## Next
CG-UX-13.0 — Governed Integration Safety & Canonical Route Registry. Actual code and build tests, audit hold exposure, validate public projections and route registry before wiring shared shell and homepage. No new data approvals, no new branches.
