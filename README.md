# YouthPay — Pakistani Financial Intelligence Engine

> Connect your email → YouthPay reads your bank & wallet alerts → one clear **Money Health Score**.

YouthPay's challenge (Challenge 1): instead of asking teens to upload statements, ingest the
transaction notifications they *already* receive, turn the mess into structured data, and surface
behavioural insights a 15-year-old (and their parent) actually understands.

This repo is the **happy-path MVP**: a polished, mobile-first flow built around one anchor metric
rather than a wall of charts.

## The flow

1. **`/` Landing** — the pitch, one CTA.
2. **`/connect` Simulated inbox** — "Use demo inbox (Haniya)" streams in a real month of 160
   Pakistani bank/wallet alerts and parses them live. (This is the email-ingestion experience the
   brief rewards over CSV-only — built as a convincing simulation, no Gmail OAuth risk.)
3. **`/dashboard` Money Health** — a 0–100 score with **transparent drivers**, behavioural
   highlights (allowance burn, coffee habit, impulse share), a monthly trend, and a category
   breakdown.
4. **`/transactions` Parser activity** — raw alert text → structured record for all 160, with
   confidence, rule-vs-AI tag, merchant grouping, and Roman-Urdu cleaning shown inline.

## Why it's built this way (the engineering decisions)

- **Deterministic parser, AI at the edges.** A rules engine (`lib/parser/`) resolves the dataset
  end-to-end; the LLM fallback is a *gated seam* used only when rule confidence drops below
  threshold. Cheaper, faster, testable, auditable — the opposite of "throw every row at an LLM."
- **The dataset grades itself.** It ships both `Raw_Notifications` (messy) and
  `Structured_Transactions` (clean) for the same rows, so we score the parser against ground truth.

  ```
  npm run score
  # → Amount 100% · Direction 100% · Merchant 100% · Category 100% (160/160 rows)
  ```

- **One number that matters.** The Money Health Score (`lib/insights/healthScore.ts`) absorbs the
  coffee / impulse / allowance signals as *drivers* instead of scattering ten dashboards. Every
  figure traces back to real transactions.
- **Real Pakistani mess handled:** case noise (`TXN ALERT`), `@` vs `spent at`, Roman-Urdu/religious
  tails (`…JazakAllah`), branch drift (`MINISO PK` + `MINISO Lucky One` → `MINISO`), P2P credits,
  balance-alert "non-transactions", and comma'd amounts (`PKR 10,000`).

## Stack

Next.js 15 (App Router) · React 19 · Recharts · **vanilla CSS** (no framework) · TypeScript.
Matches YouthPay's stated stack. Supabase (Postgres + RLS + Edge Function) is the documented next
step — `lib/data.ts` is the seam where the in-process parser swaps for a Postgres query.

## Run locally

```bash
npm install
npm run dev      # http://localhost:3000
npm run score    # parser accuracy vs dataset gold labels
npm run build    # production build (all pages prerender static)
```

## Project structure

```
app/                 # routes: /, /connect, /dashboard, /transactions
components/           # HealthScoreRing, SimulatedInbox, SpendingTrend, BottomNav
lib/parser/          # normalize · extractRule · canonicalizeMerchant · classifyCategory · dedupe
lib/insights/        # healthScore (the product anchor)
lib/data.ts          # data layer (Supabase swap-in seam)
data/                # haniya.json (dataset) + emails.json (simulated inbox)
scripts/score-parser.ts
```

## What's next (with another week)

- Swap the in-process parser for Supabase (transactions table + RLS) and a real Edge Function.
- Real Gmail OAuth with label filtering, behind the same `/connect` UI.
- **Parent view** — read-only weekly digest + alerts ("visibility, not micromanagement").
- Goals & nudges driven off the Health Score drivers.
