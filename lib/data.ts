// Data access layer. Today it reads the seeded demo inbox and runs the parser
// in-process. This is the seam where Supabase (transactions table + RLS) drops
// in later: swap getTransactions() to query Postgres instead of parsing JSON.

import emailsJson from "../data/emails.json";
import haniya from "../data/haniya.json";
import type { RawEmail, Transaction } from "./types";
import { parseEmails } from "./parser";

export interface Profile {
  name: string;
  age: number;
  city: string;
  monthlyAllowance: number;
  persona: string;
  goal: string;
}

export function getEmails(): RawEmail[] {
  return emailsJson as RawEmail[];
}

export function getProfile(): Profile {
  const p = haniya.profile as Record<string, string>;
  const allowance = Number((p["Monthly Allowance"] || "0").replace(/[^\d]/g, ""));
  return {
    name: p["Name"],
    age: Number(p["Age"]),
    city: p["City"],
    monthlyAllowance: allowance,
    persona: p["Persona"] ?? "",
    goal: p["Goal"] ?? "",
  };
}

let _cache: Transaction[] | null = null;

/** Parse the demo inbox once and memoize for the request lifecycle. */
export function getTransactions(): Transaction[] {
  if (!_cache) _cache = parseEmails(getEmails());
  return _cache;
}
