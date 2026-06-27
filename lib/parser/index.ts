// Orchestrator: raw email -> structured Transaction. Deterministic core does
// the heavy lifting; the LLM fallback is a gated seam used only when rule
// confidence is low (kept cheap, testable, and auditable).

import type { RawEmail, Transaction } from "../types";
import { extractRule } from "./extractRule";
import { canonicalizeMerchant } from "./canonicalizeMerchant";
import { classifyCategory } from "./classifyCategory";
import { flagDuplicatesAndReversals } from "./dedupe";

/** Below this rule-confidence we'd escalate to the LLM (see llmFallback seam). */
export const LLM_THRESHOLD = 0.5;

function inferPaymentMethod(bank: string, direction: string): string {
  // Without a richer alert body we infer the rail from the sender / direction.
  if (direction === "credit") return "IBFT";
  const wallets = ["jazzcash", "easypaisa", "nayapay"];
  if (wallets.includes(bank.toLowerCase())) return "Wallet";
  return "Card";
}

let _seq = 0;
function makeId(receivedAt: string): string {
  return `txn_${new Date(receivedAt).getTime()}_${_seq++}`;
}

export function parseEmail(email: RawEmail): Transaction {
  const rule = extractRule(email.body);
  const canon = canonicalizeMerchant(rule.merchantRaw ?? "Unknown");

  const category =
    canon.info.category !== "Other" ? canon.info.category : classifyCategory(canon.info.name);

  // parseMethod marks where the LLM *would* take over on a real low-confidence
  // row. The deterministic core resolves the dataset, so this stays "rule".
  const parseMethod = rule.confidence < LLM_THRESHOLD ? "llm" : "rule";

  return {
    id: makeId(email.receivedAt),
    occurredAt: email.receivedAt,
    sourceBank: email.from,
    rawNotification: email.body,
    merchantRaw: canon.info.name,
    merchantCanonical: canon.info.brand,
    amountPkr: rule.amount ?? 0,
    direction: rule.direction,
    paymentMethod: inferPaymentMethod(email.from, rule.direction),
    category,
    parseConfidence: Number(rule.confidence.toFixed(2)),
    parseMethod,
    dupFlag: false,
    reversalFlag: false,
  };
}

export function parseEmails(emails: RawEmail[]): Transaction[] {
  _seq = 0;
  const txns = emails.map(parseEmail);
  return flagDuplicatesAndReversals(txns);
}
