import { canonicalAlameinId } from './identity-crosswalk.mjs';
// Public identity metadata from Notion Master, 2026-12-05. No visitor authorization.
export const ALAMEIN_SEARCH = Object.freeze({
  "NC-459": {
    "name_en": "City Edge Developments — New Alamein Sales Centre",
    "aliases": []
  },
  "NC-458": {
    "name_en": "Technology Innovation Commercialization Office (TICO) — AIU",
    "aliases": []
  },
  "NC-456": {
    "name_en": "IETOS — New Alamein green industrial complex project",
    "aliases": []
  },
  "NC-457": {
    "name_en": "Fujairah Alamein Oil & Gas — private free zone project",
    "aliases": []
  },
  "NC-438": {
    "name_en": "National Bank of Egypt — Alamein International University office",
    "aliases": []
  },
  "NC-437": {
    "name_en": "Arab African International Bank — New Alamein branch",
    "aliases": []
  },
  "NC-436": {
    "name_en": "National Bank of Egypt — Al Masa New Alamein branch",
    "aliases": []
  },
  "NC-435": {
    "name_en": "Housing & Development Bank (HDB) — New Alamein branch",
    "aliases": []
  },
  "NC-434": {
    "name_en": "Lead New Material LLC — New Alamein industrial project",
    "aliases": []
  },
  "NC-433": {
    "name_en": "YADA Egypt — New Alamein furniture manufacturing complex",
    "aliases": []
  },
  "NC-425": {
    "name_en": "Orange — New Alamein branch",
    "aliases": []
  },
  "NC-428": {
    "name_en": "SD1 Planning Area — New Alamein",
    "aliases": []
  },
  "NC-426": {
    "name_en": "Banque Misr — O Mall ATM, New Alamein",
    "aliases": []
  },
  "NC-429": {
    "name_en": "CIB — New Alamein branch",
    "aliases": []
  },
  "NC-427": {
    "name_en": "RD2 Planning Area — New Alamein",
    "aliases": []
  },
  "NC-424": {
    "name_en": "Mazarine Hub — New Alamein",
    "aliases": []
  },
  "NC-420": {
    "name_en": "O Mall — Al Masa Complex, New Alamein",
    "aliases": []
  },
  "NC-422": {
    "name_en": "Downtown District — New Alamein",
    "aliases": []
  },
  "NC-421": {
    "name_en": "Latin Quarter — New Alamein",
    "aliases": []
  },
  "NC-419": {
    "name_en": "North Square Mall — New Alamein",
    "aliases": []
  },
  "NC-418": {
    "name_en": "Mazarine Compound — New Alamein",
    "aliases": []
  },
  "NC-423": {
    "name_en": "International Conference and Exhibition Centre — New Alamein",
    "aliases": []
  },
  "NC-403": {
    "name_en": "Acon-Crete — New Alamein factory",
    "aliases": []
  },
  "NC-397": {
    "name_en": "RO United — New Alamein regional headquarters",
    "aliases": []
  },
  "NC-396": {
    "name_en": "New Alamein Labour Office — replacement premises",
    "aliases": []
  },
  "NC-395": {
    "name_en": "New Alamein City Development Authority",
    "aliases": []
  },
  "NC-394": {
    "name_en": "New Alamein City Authority Technology Centre",
    "aliases": []
  },
  "NC-393": {
    "name_en": "AASTMT Innovation Center — El Alamein Campus",
    "aliases": []
  },
  "NC-392": {
    "name_en": "Alamein Center for Innovation and Entrepreneurship (ACIE)",
    "aliases": []
  },
  "NC-391": {
    "name_en": "Administrative Prosecution — New Alamein office",
    "aliases": []
  },
  "NC-388": {
    "name_en": "Alamein Silicon Products and Derivatives",
    "aliases": []
  },
  "NC-389": {
    "name_en": "Egyptian Soda Ash Company — Alamein project",
    "aliases": []
  },
  "NC-387": {
    "name_en": "Alamein Petrochemicals Complex",
    "aliases": []
  },
  "NC-382": {
    "name_en": "Khazen — e² Alamein self-storage facility",
    "aliases": []
  },
  "NC-381": {
    "name_en": "New Concrete — e² Alamein factory",
    "aliases": []
  },
  "NC-377": {
    "name_en": "Suez Canal Bank — New Alamein branch",
    "aliases": []
  },
  "NC-372": {
    "name_en": "RO Investment Zone — New Alamein",
    "aliases": []
  },
  "NC-365": {
    "name_en": "New Alamein Industrial Zone",
    "aliases": []
  },
  "NC-366": {
    "name_en": "Heritage City — New Alamein",
    "aliases": []
  },
  "NC-367": {
    "name_en": "AGI — Abou Ghaly Interiors New Alamein branch",
    "aliases": []
  },
  "NC-368": {
    "name_en": "Diarna Investment — New Alamein office",
    "aliases": []
  },
  "NC-364": {
    "name_en": "Banque Misr — Heritage City New Alamein branch",
    "aliases": []
  },
  "NC-362": {
    "name_en": "New Alamein Distinguished Notary Office",
    "aliases": []
  },
  "NC-357": {
    "name_en": "eTax Premium Taxation Services Centre — New Alamein",
    "aliases": []
  },
  "NC-363": {
    "name_en": "New Alamein New Urban Community Property Registration Mission",
    "aliases": []
  },
  "NC-361": {
    "name_en": "New Alamein Property Registration & Notarization Complex — 3AM",
    "aliases": []
  },
  "NC-359": {
    "name_en": "Alamein International University — AIU",
    "aliases": []
  },
  "NC-358": {
    "name_en": "NUCA Technology Service Centre — Boulevard, New Alamein",
    "aliases": [
      "New Alamein Technology Service Centre",
      "المركز التكنولوجي لخدمة المواطنين والمستثمرين"
    ]
  },
  "NC-360": {
    "name_en": "AASTMT — New Alamein campus",
    "aliases": []
  },
  "NC-354": {
    "name_en": "QNB Egypt — New Alamein branch",
    "aliases": []
  },
  "NC-355": {
    "name_en": "Industrial Development Group — e² Alamein",
    "aliases": []
  }
});

const kinds=Object.freeze({'Government Service':'Government','Commercial Facility':'Building','Property Asset':'Building','Healthcare Facility':'Service','Bank Branch':'Bank','Bank ATM':'Bank','ATM':'Bank','Education':'University','District / Area':'District','City Authority':'Authority','Sales Office':'Company','Telecom Branch':'Company','Hotel / Hospitality':'Building'});
const known=new Set(['Government','Authority','Bank','Company','Building','District','Service','Business Centre','School','University']);
export function adaptAlameinPlaces(rows){
 return rows.filter(p=>/^ALM-\d{3}$/.test(p.id)&&/^https:\/\//.test(p.source_url)).map(p=>{
  const canonical_id=canonicalAlameinId(p.id),meta=ALAMEIN_SEARCH[canonical_id]||{};
  return {id:p.id,slug:p.id.toLowerCase(),city:'new-alamein',canonical_id,name_ar:p.name,name_en:meta.name_en||'',aliases:meta.aliases||[],kind:kinds[p.category]||(known.has(p.category)?p.category:'Service'),role:'Unknown',zone:p.area?.startsWith('ALM — ')?p.area:'ALM — '+(p.area||'Other'),address:p.address||'غير مؤكد',address_precision:'District Only',service_type:'',service_availability:'Unknown',public_access:'Unknown',visitor_hours:'',office_hours:'',phone:'',email:'',source_url:p.source_url,evidence_limitations:p.limitations||'',evidence_summary:p.evidence||'',source_owner:p.source_owner||'',last_checked:p.checked||'',verification:'Research',directions_url:'',verified_entrance:false};
 });
}
