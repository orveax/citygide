// CG-UX-08.3: identity is distinct from route and visitor authorization.
// Explicit legacy matches are based on the Notion Master identity and repository names/sources.
// NC-358 is the NUCA Boulevard facility, distinct from NC-394 (city authority centre).
export const ALAMEIN_LEGACY = Object.freeze({
  "NC-358": "ALM-001",
  "NC-359": "ALM-005",
  "NC-360": "ALM-006",
  "NC-365": "ALM-030",
  "NC-366": "ALM-017",
  "NC-395": "ALM-011",
  "NC-418": "ALM-012",
  "NC-419": "ALM-007",
  "NC-420": "ALM-013",
  "NC-421": "ALM-014",
  "NC-422": "ALM-015",
  "NC-423": "ALM-029",
  "NC-424": "ALM-026",
  "NC-425": "ALM-004",
  "NC-426": "ALM-009",
  "NC-427": "ALM-024",
  "NC-428": "ALM-025",
  "NC-429": "ALM-003",
  "NC-459": "ALM-010"
});
export const ALAMEIN_DIRECT = Object.freeze(["NC-458","NC-456","NC-457","NC-438","NC-437","NC-436","NC-435","NC-434","NC-433","NC-403","NC-397","NC-396","NC-394","NC-393","NC-392","NC-391","NC-388","NC-389","NC-387","NC-382","NC-381","NC-377","NC-372","NC-367","NC-368","NC-364","NC-362","NC-357","NC-363","NC-361","NC-354","NC-355"]);
export function publicIdForCanonical(id,city){
  if(city==='New Administrative Capital')return /^NC-\d+$/.test(id)?id:null;
  if(city!=='New Alamein')return null;
  return ALAMEIN_LEGACY[id] ?? (ALAMEIN_DIRECT.includes(id)?id.replace('NC-','ALM-'):null);
}
export function canonicalAlameinId(publicId){
  return Object.keys(ALAMEIN_LEGACY).find(id=>ALAMEIN_LEGACY[id]===publicId) ?? ALAMEIN_DIRECT.find(id=>id.replace('NC-','ALM-')===publicId) ?? null;
}

// Legacy-only entries: preserve URLs; no Master identity or new approval inferred.
export const ALAMEIN_LEGACY_ONLY = Object.freeze({
  "ALM-002": "bank-branch-unmatched",
  "ALM-008": "commercial-area-unmatched",
  "ALM-016": "district-asset",
  "ALM-018": "public-realm",
  "ALM-019": "district-asset",
  "ALM-020": "building-asset",
  "ALM-021": "building-asset",
  "ALM-022": "building-asset",
  "ALM-023": "out-of-scope-healthcare",
  "ALM-027": "residential-asset",
  "ALM-028": "residential-asset",
  "ALM-031": "building-asset",
  "ALM-032": "commercial-area-unmatched",
  "ALM-033": "announced-hospitality"
});
