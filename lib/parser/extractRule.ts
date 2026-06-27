// Step 2: deterministic extraction of amount, direction, and the raw merchant
// string from a normalized notification. Returns a confidence so the
// orchestrator knows when to escalate to the LLM fallback.

import type { Direction } from "../types";
import { normalize } from "./normalize";

const CREDIT_WORDS = ["credited", "received", "refund", "refunded", "reversed", "cashback", "deposit", "added"];
const DEBIT_WORDS = ["spent", "debited", "paid", "withdrawn", "purchase", "charged"];
const INFO_PATTERNS = [/low balance/i, /balance alert/i, /avl bal/i, /available balance/i, /\botp\b/i];

/** Relation words that mean the real "merchant" is the parenthetical detail. */
const GENERIC_SENDERS = ["parents", "parent", "mom", "dad", "mother", "father", "abu", "ammi", "guardian", "family"];

export interface RuleExtraction {
  amount: number | null;
  direction: Direction;
  merchantRaw: string | null;
  confidence: number;
  hadRomanUrduTail: boolean;
}

function parseAmount(text: string): number | null {
  // Match the amount that follows Rs / PKR (avoids grabbing a stray balance).
  const m = text.match(/(?:rs|pkr)\.?\s*([\d,]+(?:\.\d+)?)/i);
  if (!m) return null;
  const n = Number(m[1].replace(/,/g, ""));
  return Number.isFinite(n) ? n : null;
}

function extractCreditMerchant(cleaned: string): string | null {
  // "credited from Parents (Pocket Money)" / "received from Ayesha (Lunch Share)"
  const m = cleaned.match(/from\s+([^()]+?)(?:\s*\(([^)]+)\))?\s*$/i);
  if (!m) return null;
  const name = m[1].trim();
  const detail = m[2]?.trim();
  if (detail && GENERIC_SENDERS.includes(name.toLowerCase())) return detail;
  return name;
}

function extractDebitMerchant(cleaned: string): string | null {
  // "spent at MINISO PK" or "@ MINISO PK"
  const at = cleaned.match(/(?:\bspent\s+at\b|\bat\b|@)\s+(.+?)\s*$/i);
  if (at) return at[1].trim();
  return null;
}

export function extractRule(raw: string): RuleExtraction {
  const { cleaned, lower, hadRomanUrduTail } = normalize(raw);

  // Non-transaction notifications (balance alerts, OTPs) -> info.
  if (INFO_PATTERNS.some((re) => re.test(lower))) {
    return { amount: 0, direction: "info", merchantRaw: "Low Balance", confidence: 0.95, hadRomanUrduTail };
  }

  const amount = parseAmount(cleaned);

  let direction: Direction = "debit";
  if (CREDIT_WORDS.some((w) => lower.includes(w))) direction = "credit";
  else if (DEBIT_WORDS.some((w) => lower.includes(w)) || /@|\bat\b/.test(lower)) direction = "debit";

  const merchantRaw = direction === "credit" ? extractCreditMerchant(cleaned) : extractDebitMerchant(cleaned);

  // Confidence: full marks when we cleanly got an amount and a merchant.
  let confidence = 0.6;
  if (amount !== null) confidence += 0.2;
  if (merchantRaw) confidence += 0.2;
  if (!merchantRaw || amount === null) confidence = Math.min(confidence, 0.5);

  return { amount, direction, merchantRaw, confidence, hadRomanUrduTail };
}
