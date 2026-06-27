// Step 1 of the parser: turn a messy notification into a clean, predictable
// string we can run rules against — without losing the merchant's real name.

/**
 * Roman-Urdu / religious sign-offs that Pakistani users (and some bank
 * templates) append to alerts. They are noise for extraction and, if left in,
 * get swallowed into the merchant name ("Yango JazakAllah").
 */
const TRAILING_NOISE = [
  "jazakallah",
  "mashallah",
  "mashaallah",
  "inshallah",
  "inshaallah",
  "alhamdulillah",
  "shukria",
  "shukriya",
  "barkat",
  "ameen",
  "subhanallah",
];

/** Bank template prefixes that carry no information for us. */
const PREFIXES = [/^txn\s+alert\s*:?\s*/i, /^transaction\s+alert\s*:?\s*/i, /^alert\s*:?\s*/i];

export interface Normalized {
  /** Cleaned body with prefixes + trailing noise stripped, casing preserved. */
  cleaned: string;
  /** Lowercased version for keyword matching. */
  lower: string;
  /** True if a Roman-Urdu / religious tail was detected and removed. */
  hadRomanUrduTail: boolean;
}

export function normalize(raw: string): Normalized {
  let s = (raw ?? "").trim();

  // Strip known template prefixes.
  for (const p of PREFIXES) s = s.replace(p, "");

  // Strip trailing Roman-Urdu / religious sign-offs (one or more).
  let hadRomanUrduTail = false;
  let changed = true;
  while (changed) {
    changed = false;
    for (const w of TRAILING_NOISE) {
      const re = new RegExp(`[\\s.,!-]*${w}[\\s.,!-]*$`, "i");
      if (re.test(s)) {
        s = s.replace(re, "").trim();
        hadRomanUrduTail = true;
        changed = true;
      }
    }
  }

  s = s.trim();
  return { cleaned: s, lower: s.toLowerCase(), hadRomanUrduTail };
}
