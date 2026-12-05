# CG-UX-00G — Premium Desktop, Tablet & Mobile Experience
Status: implemented opt-in responsive foundations; page integration and visual/browser verification pending. Main only. No performance-budget changes.
## Responsive grid
Mobile 320–767px: 4 columns, 16px gaps/insets, one-column reading order, full-width primary actions. Tablet 768–1023px: 8 columns, 20px gaps, 24px insets. Desktop >=1024px: 12 columns, 24px gaps, 28px insets, max 1200px. CSS logical properties, Arabic RTL; wrappers default RTL, LTR style supported when future localized content is provided. Heading 28–44px, body 14–16px; preserve existing font tokens. No fixed card heights. Long text wraps; evidence/status remain visible. DOM order remains reading order, no CSS order reordering.
## Nine experience compositions (discovery / detail)
Corporate: compact list / capability and office 8:4 desktop, 4:4 tablet, stacked mobile.
Government: grouped list (2 desktop) / units and services 8:4, mandate first.
Building: gallery 3 desktop, 2 tablet, 1 mobile / asset facts then tenant inventory full width; verified imagery later.
Service: task grid 3/2/1 / purpose, eligibility, requirements and channel in document order; no invented sequence.
City: editorial 2/2/1 / district list full width, institutions/sectors 6:6 desktop; no fictitious figures.
District: gallery 3/2/1 / buildings and institutions 6:6 desktop, geographic context first.
Finance: compact list / network and services 8:4 desktop, 4:4 tablet; location role retained.
Sector: taxonomy grid 3/2/1 / capabilities and organizations 6:6 desktop; no unsupported sector data.
Relationship: grouped list 2 desktop, 1 otherwise / typed relation and evidence full width; graph optional later.
## Navigation/filter contract
Future shared header: desktop five groups + search + city selector; tablet collapse groups into disclosure; mobile logo/search/city/menu. Modal drawer must trap focus, Escape/back close, restore trigger, inert background. Implemented native inline filter disclosure primitive (not modal); safe ID and escaped label, no fake filter controls or query logic. Future integration uses existing validated URL state, reset incompatible facets, show active count and clear/apply, preserve mode. Desktop filter rail 3:9 only where integrated; mobile disclosure before results. Breadcrumb wrap, no hidden critical steps. No fixed bottom nav by default.
## Accessibility
44px primary actions and filter controls, focus-visible, status text, semantic sections, reduced motion, no visual reordering, no horizontal page scroll intended. Wide data tables require separately implemented scroll region or semantic list alternative; not implemented here. Validate 320,375,390,768,1024,1280,1440 widths; RTL mixed strings, 200% zoom, keyboard, screen reader, contrast and long/empty data. WCAG 2.2 AA target, not certification. Real browser screenshots and overflow assertions pending at integration. Performance remediation deferred to final QA.
## Implementation
scripts/responsive-experiences.mjs exports discovery wrapper, detail wrapper and native filter disclosure; styles/components.css adds scoped grids; tests cover all nine wrappers, data gating, safe disclosure and CSS token presence. Build includes tests and module copy. Existing pages are not yet wired to these wrappers, no new route, data release or visitor directions. No claim of final premium compositions or working navigation/filter integration. Next 00H readiness, then actual page rollout and QA.
