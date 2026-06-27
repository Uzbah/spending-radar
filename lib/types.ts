// Core domain types shared across the parser, insights engine, and UI.

export type Direction = "debit" | "credit" | "info";
export type ParseMethod = "rule" | "llm";

/** A simulated inbox item: what an email/SMS bank alert looks like before parsing. */
export interface RawEmail {
  /** ISO timestamp from the "email header" (when the alert arrived). */
  receivedAt: string;
  /** The sending bank / EMI (email sender). */
  from: string;
  /** The raw notification body — the messy text we must parse. */
  body: string;
}

/** A fully parsed, structured transaction. */
export interface Transaction {
  id: string;
  occurredAt: string;
  sourceBank: string;
  rawNotification: string;
  /** Cleaned merchant exactly as named in the alert (e.g. "MINISO PK"). */
  merchantRaw: string;
  /** Brand-level grouping key for insights (e.g. "MINISO"). */
  merchantCanonical: string;
  amountPkr: number;
  direction: Direction;
  paymentMethod: string;
  category: string;
  parseConfidence: number;
  parseMethod: ParseMethod;
  dupFlag: boolean;
  reversalFlag: boolean;
}
