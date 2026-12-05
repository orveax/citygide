# CG-UX-00B — Nine Premium Experience Blueprints
Date: 2026-12-05 | Architecture specification; no production UI changes
Parent: docs/CG-UX-00A-premium-multi-entity-architecture.md
Branch policy: main only; no new branches. Prior PR #57 remains outside the new baseline.

## Design continuity and layout contract
Current main styles.css uses Alexandria Arabic, Manrope English, navy #1E293B, coral #ED6A4D, action #C24A32, canvas #F8F9FC, ink #242736. Reuse current tokens and brand assets; no logo or palette change in 00B. 00D must reconcile against approved brand assets before changes. Premium means intentional hierarchy, low decoration, accurate data and clear actions.
Proposed desktop 12-column grid, max width 1200px aligned with current container; tablet 8 columns; mobile 4 columns, single-column reading flow. Provisional widths: mobile <768, tablet 768–1023, desktop >=1024; 00G validates against actual content. Arabic RTL first, English LTR ready, logical CSS properties, bidi isolation for phone/code/URL. Primary actions >=44px target, keyboard and visible focus, accessible headings/landmarks, reduced motion, no color-only status. Filter sheets require focus trapping and restoration; all tabs keyboard usable; no forced horizontal scroll. Preserve URL context with allowlisted filters, canonical IDs, and safe return URL. No account required.
Global shell: skip link, navigation, city context, search, breadcrumb where meaningful, H1, evidence status, primary action, correction route, footer. Different compositions, one shared library. Photos only when licensed and accurate; no placeholder logos or data. Distinguish source confirmation, operational status, editorial publication, visitor authorization and SEO. Missing optional data omitted; safety-critical unknowns explicit. No new directions or index approvals. All public fields allowlisted; no personal notes or secrets.
## Eighteen blueprint contracts
### 01 — Corporate Experience
Visual character: Executive company intelligence; compact, editorial, logo/typographic identity, capability taxonomy.
#### 01A — Discovery / Business discovery
- Layout: 12-col desktop: title and search across full width; 3-col filter rail and 9-col compact company results; optional grid/list; mobile search, filter sheet and single-column list.
- Reading hierarchy: Search by company/capability > city and sector facets > result count > identity, capability chips, office presence, evidence summary > pagination.
- Interactions: Search aliases; select capability/sector/city; sort by relevance or name; open canonical company; retain filters in URL.
#### 01B — Detail / Company intelligence
- Layout: Identity masthead with verified logo or initials; 8-col editorial profile and 4-col official contact/office rail; mobile identity, contact CTA, capabilities, offices, source disclosure.
- Reading hierarchy: Official/trading name > sector and evidence > overview > sourced capabilities > office locations grouped by city > public contacts > sources > related companies.
- Primary action: Visit official website or explicitly attributed business contact.
- Target data requirements (logical fields, not verified Notion properties): Organization ID, localized names, aliases, sector IDs, capability IDs, sourced summary, place IDs, public website/phone/email/social links, contact attribution, evidence IDs/dates.
- Sparse/error/evidence behavior: No invented company overview, logo, capabilities or current occupancy; hide absent optional fields; if no confirmed organization grouping, retain place-level profile without claiming group identity.
- Measurement: Company discovery to official-contact click; do not count as completed contact.
- Acceptance: index and detail remain distinct in hierarchy and primary action; mobile reading order follows the hierarchy; keyboard navigation works; only eligible evidence-backed fields render; canonical links preserve context.

### 02 — Government Experience
Visual character: Official reference dossier; restrained typographic header, structured mandate and service lists.
#### 02A — Discovery / Authority finder
- Layout: Search and mandate shortcuts followed by grouped ministry/authority lists; filters by jurisdiction, function, city; mobile accordion groups with semantic headings.
- Reading hierarchy: Task or institution search > authority type and city > mandate groups > official name and scoped role > result count.
- Interactions: Filter by authority and service role; expand groups; open official profile; distinguish office from service point.
#### 02B — Detail / Institutional profile
- Layout: Official identity banner; mandate narrative and hierarchical unit list in main column; official portal and contact rail; mobile mandate then services and contacts.
- Reading hierarchy: Name and official remit > scope > departments/affiliations > documented services > HQ and public service locations > official channels > source scope and visit restrictions.
- Primary action: Find competent authority or official portal.
- Target data requirements (logical fields, not verified Notion properties): Organization ID, authority type, mandate, parent/child relationships, service IDs, place roles, official contacts, eligibility and sources.
- Sparse/error/evidence behavior: No inferred hierarchy or competence; unknown public access explicit; no fabricated official seals.
- Measurement: Authority search to relevant official portal/service click.
- Acceptance: index and detail remain distinct in hierarchy and primary action; mobile reading order follows the hierarchy; keyboard navigation works; only eligible evidence-backed fields render; canonical links preserve context.

### 03 — Buildings Experience
Visual character: Architectural catalogue with licensed imagery, asset data and tenant directory; image-free fallback.
#### 03A — Discovery / Architectural catalogue
- Layout: Asset cards with aspect-ratio-stable photos only when verified/licensed; filters for city/district/asset type; optional compact inventory list; mobile single-column cards.
- Reading hierarchy: City/district context > building search/code > asset filters > building identity, address precision, related organization count with evidence scope.
- Interactions: Search building name/code; filter by district/type; open building or associated organizations; toggle inventory/list.
#### 03B — Detail / Building intelligence
- Layout: Wide architectural hero or typographic asset header; facts strip; tenant inventory as primary content; side rail location/access and evidence; mobile hero, facts, searchable tenant list.
- Reading hierarchy: Building identity > verified asset facts > address/code > documented tenant/occupancy relationships grouped by known floor/unit > related services > access > sources.
- Primary action: Explore associated institutions or copy sourced address.
- Target data requirements (logical fields, not verified Notion properties): Building ID, aliases, city/district IDs, address, asset type, developer only if verified, media rights, relationship IDs, floor/unit, evidence class, date, visit gate.
- Sparse/error/evidence behavior: Unknown floor in unassigned group; no guessed floors, fabricated plans or full occupancy counts; historical registration distinct from current occupancy.
- Measurement: Building profile to associated organization click.
- Acceptance: index and detail remain distinct in hierarchy and primary action; mobile reading order follows the hierarchy; keyboard navigation works; only eligible evidence-backed fields render; canonical links preserve context.

### 04 — Services Experience
Visual character: Task-first guided reference; procedure/checklist only when sourced, not transaction execution.
#### 04A — Discovery / Task finder
- Layout: Intent search and task categories at top; task cards grouped by business lifecycle and service domain; channel and city filters; mobile search and grouped list.
- Reading hierarchy: What do you need to do? > task categories > service purpose > documented channels > competent providers.
- Interactions: Search natural-language task; filter channel/city; select service; use official portal links.
#### 04B — Detail / Service journey
- Layout: Task title and eligibility summary; sequential requirements only if official sequence exists, otherwise unordered requirements; provider/location rail; mobile official action near top, then requirements and limitations.
- Reading hierarchy: Purpose > eligible audience > channel > prerequisites/documents > procedure/fees only if sourced > competent provider > eligible locations > official source and date.
- Primary action: Open official service channel.
- Target data requirements (logical fields, not verified Notion properties): Service ID, purpose, eligibility, channel, documents, procedure, fee/date/currency if sourced, provider IDs, location IDs, release scope, sources.
- Sparse/error/evidence behavior: Curated discovery pathway clearly distinct from released service; online-only no physical pin; missing procedure directs to official source, no invented checklist.
- Measurement: Task discovery to official channel click, not transaction completion.
- Acceptance: index and detail remain distinct in hierarchy and primary action; mobile reading order follows the hierarchy; keyboard navigation works; only eligible evidence-backed fields render; canonical links preserve context.

### 05 — Cities Experience
Visual character: Editorial city collection; large verified photography, city narrative and coverage dashboard.
#### 05A — Discovery / City collection
- Layout: Editorial city feature panels with concise city context and clear coverage status; no artificial equal coverage; mobile stacked city panels.
- Reading hierarchy: Choose city > sourced overview > coverage snapshot > explore city.
- Interactions: Select city; enter district, institution or business explorer with city context retained.
#### 05B — Detail / City intelligence
- Layout: Full-width editorial hero; sourced summary; coverage counters; district modules and institutional/sector distribution; mobile image, summary, counts and district list.
- Reading hierarchy: City identity > economic/institutional context > catalogue coverage > districts > institutional mix > sectors > services > sources.
- Primary action: Explore a district or city-scoped category.
- Target data requirements (logical fields, not verified Notion properties): City ID, localized names, sourced overview, licensed media, canonical eligible place/organization IDs, district IDs, category totals, snapshot date and coverage definition.
- Sparse/error/evidence behavior: No total-population/real-world business census extrapolation; no false zero for unreviewed sector; no unlicensed image; no fabricated growth trends.
- Measurement: City to district/category discovery click.
- Acceptance: index and detail remain distinct in hierarchy and primary action; mobile reading order follows the hierarchy; keyboard navigation works; only eligible evidence-backed fields render; canonical links preserve context.

### 06 — Districts Experience
Visual character: Local ecosystem explorer; place grouping, compact geographic context, building and institution inventory.
#### 06A — Discovery / District explorer
- Layout: City selector then district cards/list with character and coverage; optional map only after verified geometry and release; mobile city tabs and vertical list.
- Reading hierarchy: City context > district search > functional district type > district identity and scoped record count.
- Interactions: Select city, district or function; open district profile; clear district filter.
#### 06B — Detail / Local ecosystem
- Layout: District identity and overview; inventory tabs or anchored sections for buildings, institutions, companies and services; side context and evidence; mobile compact context and filterable sections.
- Reading hierarchy: District name > sourced function > coverage counts > buildings > organizations > services > sector mix > evidence.
- Primary action: Explore local institution/building.
- Target data requirements (logical fields, not verified Notion properties): District ID scoped by city, aliases, sourced description, district type, geometry only if approved, eligible entity IDs, source dates, coverage.
- Sparse/error/evidence behavior: Unknown district stays unknown; no inferred district boundaries or proximity; no map pins without approval; no duplicated district names across cities.
- Measurement: District to eligible entity click.
- Acceptance: index and detail remain distinct in hierarchy and primary action; mobile reading order follows the hierarchy; keyboard navigation works; only eligible evidence-backed fields render; canonical links preserve context.

### 07 — Finance Experience
Visual character: Structured banking network with strong role distinction and branch-specific evidence.
#### 07A — Discovery / Financial locator
- Layout: Search bank or financial task; purpose selector HQ/branch/ATM/other; city and district facets; list results with role and visitor caveat; mobile purpose tabs and filter sheet.
- Reading hierarchy: Financial need > bank name > location purpose > city/district > location results.
- Interactions: Filter exact role; switch bank or place results; open official locator; preserve city/purpose context.
#### 07B — Detail / Banking network
- Layout: Institution identity; network grouped by purpose and city; branch cards or separate place subview; official locator/contact rail; mobile network first then selected location facts.
- Reading hierarchy: Institution identity > location network > branch/HQ/ATM distinction > selected location facts > verified branch services > official contacts > access and evidence.
- Primary action: Find suitable location or official bank locator.
- Target data requirements (logical fields, not verified Notion properties): Financial organization ID, place IDs, role, branch code/name, address precision, service capability at place, contacts, official locator, operating and access status, source.
- Sparse/error/evidence behavior: No inferred cash services, account opening or opening hours; HQ and ATM never displayed as retail branch; general hotline explicitly labeled.
- Measurement: Financial search to branch/official locator click.
- Acceptance: index and detail remain distinct in hierarchy and primary action; mobile reading order follows the hierarchy; keyboard navigation works; only eligible evidence-backed fields render; canonical links preserve context.

### 08 — Sectors Experience
Visual character: Analytical sector taxonomy; data-led lists and simple coverage bars only when meaningful.
#### 08A — Discovery / Industry explorer
- Layout: Sector directory grouped by parent industry; search capability/sector; city context and counts; mobile hierarchical accordion.
- Reading hierarchy: Industry search > parent sectors > capabilities > coverage counts > select sector.
- Interactions: Search synonym; expand taxonomy; filter by city; open sector; select capability.
#### 08B — Detail / Sector intelligence
- Layout: Sector definition and capability facets; eligible company list and geographic coverage; side definitions/sources; mobile filter chips and list.
- Reading hierarchy: Sector scope > sub-sectors > capabilities > catalogue coverage by city/district > matching companies > sources.
- Primary action: Discover matching organizations.
- Target data requirements (logical fields, not verified Notion properties): Sector ID, parent ID, localized labels, synonyms, sourced definition, capability IDs, verified organization-sector relationships, coverage count date.
- Sparse/error/evidence behavior: No fabricated sector assignment or market share, ranking, trend or coverage where taxonomy incomplete; explicit unclassified group.
- Measurement: Sector/capability to corporate profile click.
- Acceptance: index and detail remain distinct in hierarchy and primary action; mobile reading order follows the hierarchy; keyboard navigation works; only eligible evidence-backed fields render; canonical links preserve context.

### 09 — Relationships Experience
Visual character: Contextual evidence explorer, typed link lists first; optional accessible graph as enhancement.
#### 09A — Discovery / Entity explorer
- Layout: Seed entity search then relationship-type and city filters; grouped relationship results; optional graph only if tested, always list equivalent; mobile list first.
- Reading hierarchy: Choose entity > relation type > related entity identity > claim scope/date/status.
- Interactions: Select seed; expand one hop; filter relationship types; follow canonical link; back restores context.
#### 09B — Detail / Relationship context
- Layout: Source entity and typed relation statement connected to target; evidence timeline or list; both entity actions; mobile vertical relationship statement.
- Reading hierarchy: From entity > relation type > to entity > claim scope > evidence/date > status > related links.
- Primary action: Open related entity or supporting source.
- Target data requirements (logical fields, not verified Notion properties): Relationship ID, from/to canonical IDs, type, source ID, claim scope, evidence status, checked date, validity interval if known.
- Sparse/error/evidence behavior: No inferred affiliation, tenancy, distance or service; suppress orphan links; show historical/conflicting scope explicitly; graph not geographic map.
- Measurement: Relationship exploration to canonical entity click.
- Acceptance: index and detail remain distinct in hierarchy and primary action; mobile reading order follows the hierarchy; keyboard navigation works; only eligible evidence-backed fields render; canonical links preserve context.
## Shared state matrix
Loading: stable skeleton with accessible status; no fake count. Empty: distinguish zero eligible matches from unavailable/unknown data, offer reset or official source. Error: plain retry with preserved filters. Partial: show known fields and safety-relevant unknowns. Conflict: explicit evidence scope and date, withhold disputed operational claims. Restricted: retain permitted informational fields, hide directions and visit CTAs. Archived/out-of-scope: do not introduce into active discovery. Missing photo: typographic fallback. Missing relationship: omit link; never infer via string matching alone. Missing contact: use verified official source only, not a fabricated CTA. Duplicate: canonicalize before counting, preserve legacy route behavior.
## Field provenance and dependency map
Existing exploration records: place ID, slug, localized names/aliases, kind/role, zone, address/building code, precision, service/access flags, contacts, source URL/date and verification. Evidence detail snapshot adds scoped operational and visit gates, floor/suite, contact attribution, relation evidence. Alamein requires current adapter/crosswalk. Building and service modules have curated evidence relationships, not complete graph. Organization IDs, sectors, capabilities, media rights, service procedure and typed relationship metadata are target dependencies; coverage and exact mapping deferred to 00F, never assumed complete. City/district/sector totals must use canonical eligible records and state denominator, snapshot and coverage scope.
## Route and implementation constraints
Existing /directory.html, /places/<slug>.html, /alamein/ALM-XXX.html, /services.html, /buildings.html, /districts.html, approved and legacy routes remain. 00C specifies canonical route ownership; typed templates can reuse existing detail URLs. Relationships initially embedded; dedicated exploration optional after UX validation. No new indexable routes or runtime dependencies in 00B. Keep static build and existing validation.
## QA scenarios for 00H and implementation
Company with only source/address; multiple branches across cities; government HQ without public service; building with historical registered tenant and unknown floor; online-only service and unapproved imported service; city with partial coverage; same district label across cities; bank HQ vs ATM vs branch; unknown sector; conflicting or orphan relationship; keyboard-only filtering; RTL/LTR mixed strings; 320px viewport; slow network; no photo; back navigation; approved route regression. Each scenario must pass before relevant production change. No testing or deployment claim in documentation-only phase.
## Next
00C Navigation & Information Architecture: route inventory, global navigation, typed search results, taxonomy and breadcrumbs, mobile shell, URL state, canonical/legacy redirects and evidence-safe transitions. Then 00D–00H as planned.
