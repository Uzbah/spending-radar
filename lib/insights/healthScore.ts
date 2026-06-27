// The product anchor: turn parsed transactions into one transparent Money
// Health Score (0-100) plus the behavioral insights that drive it. Every number
// here traces back to real transactions so the UI can always "show its work".

import type { Transaction } from "../types";
import type { Profile } from "../data";

const IMPULSE_CATEGORIES = ["Beauty", "Lifestyle", "Entertainment", "Coffee"];
const ESSENTIAL_CATEGORIES = ["Food", "Transport", "Education", "Utilities"];

export interface ScoreDriver {
  label: string;
  detail: string;
  impact: "positive" | "negative";
  /** Points contributed out of this driver's weight. */
  points: number;
  weight: number;
}

export interface CategorySlice {
  category: string;
  amount: number;
  pct: number;
  count: number;
}

export interface DayPoint {
  date: string;
  amount: number;
}

export interface MerchantSlice {
  merchant: string;
  amount: number;
  count: number;
  category: string;
}

export interface Insights {
  totals: {
    spent: number;
    received: number;
    net: number;
    txCount: number;
    activeDays: number;
    avgPerDay: number;
  };
  score: {
    value: number;
    band: "Needs work" | "Getting there" | "Healthy";
    drivers: ScoreDriver[];
  };
  byCategory: CategorySlice[];
  byDay: DayPoint[];
  topMerchants: MerchantSlice[];
  highlights: {
    coffeeVisits: number;
    coffeeSpend: number;
    impulseShare: number;
    impulseSpend: number;
    allowanceMultiple: number;
    weekendSpend: number;
    weekdaySpend: number;
  };
}

const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const round = (x: number) => Math.round(x);

export function computeInsights(txns: Transaction[], profile: Profile): Insights {
  const debits = txns.filter((t) => t.direction === "debit");
  const credits = txns.filter((t) => t.direction === "credit");

  const spent = debits.reduce((s, t) => s + t.amountPkr, 0);
  const received = credits.reduce((s, t) => s + t.amountPkr, 0);

  // --- Category rollup ---
  const catMap = new Map<string, { amount: number; count: number }>();
  for (const t of debits) {
    const c = catMap.get(t.category) ?? { amount: 0, count: 0 };
    c.amount += t.amountPkr;
    c.count += 1;
    catMap.set(t.category, c);
  }
  const byCategory: CategorySlice[] = [...catMap.entries()]
    .map(([category, v]) => ({ category, amount: v.amount, count: v.count, pct: spent ? v.amount / spent : 0 }))
    .sort((a, b) => b.amount - a.amount);

  // --- Daily trend ---
  const dayMap = new Map<string, number>();
  for (const t of debits) {
    const d = t.occurredAt.slice(0, 10);
    dayMap.set(d, (dayMap.get(d) ?? 0) + t.amountPkr);
  }
  const byDay: DayPoint[] = [...dayMap.entries()]
    .map(([date, amount]) => ({ date, amount }))
    .sort((a, b) => a.date.localeCompare(b.date));

  // --- Top merchants (brand-level) ---
  const merMap = new Map<string, { amount: number; count: number; category: string }>();
  for (const t of debits) {
    const m = merMap.get(t.merchantCanonical) ?? { amount: 0, count: 0, category: t.category };
    m.amount += t.amountPkr;
    m.count += 1;
    merMap.set(t.merchantCanonical, m);
  }
  const topMerchants: MerchantSlice[] = [...merMap.entries()]
    .map(([merchant, v]) => ({ merchant, amount: v.amount, count: v.count, category: v.category }))
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 6);

  // --- Behavioral highlights ---
  const coffee = byCategory.find((c) => c.category === "Coffee");
  const impulseSpend = byCategory
    .filter((c) => IMPULSE_CATEGORIES.includes(c.category))
    .reduce((s, c) => s + c.amount, 0);
  const essentialSpend = byCategory
    .filter((c) => ESSENTIAL_CATEGORIES.includes(c.category))
    .reduce((s, c) => s + c.amount, 0);
  const impulseShare = spent ? impulseSpend / spent : 0;
  const allowanceMultiple = profile.monthlyAllowance ? spent / profile.monthlyAllowance : 0;

  let weekendSpend = 0;
  let weekdaySpend = 0;
  for (const t of debits) {
    const day = new Date(t.occurredAt).getDay(); // 0 Sun .. 6 Sat
    if (day === 0 || day === 6) weekendSpend += t.amountPkr;
    else weekdaySpend += t.amountPkr;
  }

  // --- Score: four transparent, weighted drivers ---
  const incomeCoverage = spent ? clamp01(received / spent) : 1; // can income keep up with spend?
  const essentialShare = spent ? essentialSpend / spent : 0;

  // Consistency: reward low day-to-day volatility (coefficient of variation).
  const dayAmounts = byDay.map((d) => d.amount);
  const mean = dayAmounts.length ? dayAmounts.reduce((a, b) => a + b, 0) / dayAmounts.length : 0;
  const variance = dayAmounts.length
    ? dayAmounts.reduce((a, b) => a + (b - mean) ** 2, 0) / dayAmounts.length
    : 0;
  const cv = mean ? Math.sqrt(variance) / mean : 0;
  const consistency = clamp01(1 - cv / 1.5);

  const drivers: ScoreDriver[] = [
    {
      label: "Living within your means",
      weight: 35,
      points: round(35 * incomeCoverage),
      impact: incomeCoverage >= 0.5 ? "positive" : "negative",
      detail:
        incomeCoverage >= 0.5
          ? "Your spending roughly tracks the money coming in."
          : `You're spending far more than comes in (PKR ${spent.toLocaleString()} out vs ${received.toLocaleString()} in).`,
    },
    {
      label: "Impulse control",
      weight: 30,
      points: round(30 * (1 - impulseShare)),
      impact: impulseShare <= 0.4 ? "positive" : "negative",
      detail: `${Math.round(impulseShare * 100)}% of spending is on wants (beauty, coffee, lifestyle, fun).`,
    },
    {
      label: "Covering the essentials",
      weight: 20,
      points: round(20 * clamp01(essentialShare / 0.5)),
      impact: essentialShare >= 0.35 ? "positive" : "negative",
      detail: `${Math.round(essentialShare * 100)}% goes to food, transport, school and bills.`,
    },
    {
      label: "Steady, not spiky",
      weight: 15,
      points: round(15 * consistency),
      impact: consistency >= 0.5 ? "positive" : "negative",
      detail:
        consistency >= 0.5
          ? "Your daily spending is fairly steady."
          : "Some days spike far above your average — watch the big one-offs.",
    },
  ];

  const value = drivers.reduce((s, d) => s + d.points, 0);
  const band: Insights["score"]["band"] = value >= 70 ? "Healthy" : value >= 45 ? "Getting there" : "Needs work";

  const activeDays = byDay.length;
  return {
    totals: {
      spent,
      received,
      net: received - spent,
      txCount: debits.length,
      activeDays,
      avgPerDay: activeDays ? round(spent / activeDays) : 0,
    },
    score: { value, band, drivers },
    byCategory,
    byDay,
    topMerchants,
    highlights: {
      coffeeVisits: coffee?.count ?? 0,
      coffeeSpend: coffee?.amount ?? 0,
      impulseShare,
      impulseSpend,
      allowanceMultiple,
      weekendSpend,
      weekdaySpend,
    },
  };
}
