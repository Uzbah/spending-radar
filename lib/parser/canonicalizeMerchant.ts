// The "merchant database": maps the noisy merchant string extracted from an
// alert to a canonical display name, a brand-level grouping key, and a category.
// A real product maintains this table and grows it over time; we seed it from
// the merchants present in the YouthPay dataset.

export interface MerchantInfo {
  /** Display name, normalized casing (matches the dataset's merchant_name). */
  name: string;
  /** Brand-level key for grouping in insights (MINISO PK + Lucky One -> MINISO). */
  brand: string;
  category: string;
}

/** Keyed by an uppercased, whitespace-collapsed merchant string. */
const LEXICON: Record<string, MerchantInfo> = {
  "ATRIUM CINEMA": { name: "Atrium Cinema", brand: "Atrium Cinema", category: "Entertainment" },
  AYESHA: { name: "Ayesha", brand: "Ayesha", category: "Transfer" },
  BAGALLERY: { name: "Bagallery", brand: "Bagallery", category: "Beauty" },
  "CHAI SPOT": { name: "Chai Spot", brand: "Chai Spot", category: "Coffee" },
  "COFFEE WAGERA": { name: "Coffee Wagera", brand: "Coffee Wagera", category: "Coffee" },
  EASYLOAD: { name: "Easyload", brand: "Easyload", category: "Utilities" },
  KFC: { name: "KFC", brand: "KFC", category: "Food" },
  "LIBERTY BOOKS": { name: "Liberty Books", brand: "Liberty Books", category: "Education" },
  "MINISO PK": { name: "MINISO PK", brand: "MINISO", category: "Lifestyle" },
  "MINISO LUCKY ONE": { name: "MINISO Lucky One", brand: "MINISO", category: "Lifestyle" },
  OPTP: { name: "OPTP", brand: "OPTP", category: "Food" },
  "SCHOOL CAFETERIA": { name: "School Cafeteria", brand: "School Cafeteria", category: "Food" },
  "WB BY HEMANI": { name: "WB by Hemani", brand: "WB by Hemani", category: "Beauty" },
  YANGO: { name: "Yango", brand: "Yango", category: "Transport" },
  INDRIVE: { name: "inDrive", brand: "inDrive", category: "Transport" },
  "POCKET MONEY": { name: "Pocket Money", brand: "Pocket Money", category: "Allowance" },
  "LOW BALANCE": { name: "Low Balance", brand: "Low Balance", category: "System" },
};

/** Brand aliases — known sub-strings that map to a brand entry. */
const BRAND_HINTS: Array<[RegExp, string]> = [
  [/\bminiso\b/i, "MINISO PK"],
  [/\bhemani\b/i, "WB BY HEMANI"],
  [/\bindrive\b/i, "INDRIVE"],
];

function key(s: string): string {
  return s.replace(/\s+/g, " ").trim().toUpperCase();
}

/** Title-case fallback for merchants we've never seen. */
function titleCase(s: string): string {
  return s
    .toLowerCase()
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .trim();
}

export interface CanonicalResult {
  info: MerchantInfo;
  /** True when matched against the known lexicon (high confidence). */
  known: boolean;
}

export function canonicalizeMerchant(rawName: string): CanonicalResult {
  const k = key(rawName);
  if (LEXICON[k]) return { info: LEXICON[k], known: true };

  // Exact miss — try brand-hint substring matches (handles branch variants /
  // partial names like "MINISO Saddar" we haven't catalogued yet).
  for (const [re, lexKey] of BRAND_HINTS) {
    if (re.test(rawName)) {
      const base = LEXICON[lexKey];
      return { info: { name: titleCase(rawName), brand: base.brand, category: base.category }, known: false };
    }
  }

  // Unknown merchant: keep a clean name, no category yet (LLM fallback territory).
  const name = titleCase(rawName);
  return { info: { name, brand: name, category: "Other" }, known: false };
}
