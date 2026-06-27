// Step 4: flag duplicate and reversed transactions across the parsed set.
// We don't delete anything — we annotate, so the UI can show our reasoning.

import type { Transaction } from "../types";

const DUP_WINDOW_MIN = 60; // same merchant + amount within an hour = likely duplicate
const REVERSAL_WINDOW_HRS = 48; // a credit reversing a recent debit

function minutesBetween(a: string, b: string): number {
  return Math.abs(new Date(a).getTime() - new Date(b).getTime()) / 60000;
}

export function flagDuplicatesAndReversals(txns: Transaction[]): Transaction[] {
  const sorted = [...txns].sort((a, b) => a.occurredAt.localeCompare(b.occurredAt));

  for (let i = 0; i < sorted.length; i++) {
    const t = sorted[i];

    // Duplicate: an earlier same-direction txn, same merchant + amount, close in time.
    for (let j = 0; j < i; j++) {
      const p = sorted[j];
      if (
        p.direction === t.direction &&
        p.merchantCanonical === t.merchantCanonical &&
        p.amountPkr === t.amountPkr &&
        minutesBetween(p.occurredAt, t.occurredAt) <= DUP_WINDOW_MIN
      ) {
        t.dupFlag = true;
        break;
      }
    }

    // Reversal: a credit that cancels an earlier debit of equal amount & merchant.
    if (t.direction === "credit") {
      for (let j = 0; j < i; j++) {
        const p = sorted[j];
        if (
          p.direction === "debit" &&
          p.merchantCanonical === t.merchantCanonical &&
          p.amountPkr === t.amountPkr &&
          minutesBetween(p.occurredAt, t.occurredAt) <= REVERSAL_WINDOW_HRS * 60
        ) {
          t.reversalFlag = true;
          p.reversalFlag = true;
          break;
        }
      }
    }
  }

  return sorted;
}
