// Headline metric: parse the messy Raw_Notifications and diff each field
// against the Structured_Transactions gold labels shipped in the dataset.
// Run: npm run score

import haniya from "../data/haniya.json";
import emails from "../data/emails.json";
import { parseEmails } from "../lib/parser";
import type { RawEmail } from "../lib/types";

interface GoldRow {
  merchant_name: string;
  amount_pkr: number;
  direction: string;
  category: string;
}

const gold = haniya.structured as unknown as GoldRow[];
const txns = parseEmails(emails as RawEmail[]);

let amountOk = 0;
let dirOk = 0;
let merchantOk = 0;
let categoryOk = 0;
const misses: string[] = [];

for (let i = 0; i < gold.length; i++) {
  const g = gold[i];
  const t = txns[i];
  const a = t.amountPkr === g.amount_pkr;
  const d = t.direction === g.direction;
  const m = t.merchantRaw.toLowerCase() === g.merchant_name.toLowerCase();
  const c = t.category === g.category;
  if (a) amountOk++;
  if (d) dirOk++;
  if (m) merchantOk++;
  if (c) categoryOk++;
  if (!(a && d && m && c)) {
    misses.push(
      `#${i} "${t.rawNotification}"\n     amount ${t.amountPkr}/${g.amount_pkr}${a ? "" : " X"}` +
        ` | dir ${t.direction}/${g.direction}${d ? "" : " X"}` +
        ` | merch "${t.merchantRaw}"/"${g.merchant_name}"${m ? "" : " X"}` +
        ` | cat ${t.category}/${g.category}${c ? "" : " X"}`,
    );
  }
}

const n = gold.length;
const pct = (x: number) => ((100 * x) / n).toFixed(1) + "%";
const fieldAcc = (amountOk + dirOk + merchantOk + categoryOk) / (4 * n);
const rowAcc = (n - misses.length) / n;

console.log("\n=== YouthPay Parser Accuracy (vs dataset gold labels) ===");
console.log(`Rows:            ${n}`);
console.log(`Amount:          ${pct(amountOk)}  (${amountOk}/${n})`);
console.log(`Direction:       ${pct(dirOk)}  (${dirOk}/${n})`);
console.log(`Merchant:        ${pct(merchantOk)}  (${merchantOk}/${n})`);
console.log(`Category:        ${pct(categoryOk)}  (${categoryOk}/${n})`);
console.log(`Field-level avg: ${(100 * fieldAcc).toFixed(1)}%`);
console.log(`Exact-row match: ${(100 * rowAcc).toFixed(1)}%  (${n - misses.length}/${n})`);

const dups = txns.filter((t) => t.dupFlag).length;
const rev = txns.filter((t) => t.reversalFlag).length;
const llm = txns.filter((t) => t.parseMethod === "llm").length;
console.log(`Flagged dup/reversal: ${dups}/${rev} | rows routed to LLM fallback: ${llm}`);

if (misses.length) {
  console.log(`\n--- ${misses.length} imperfect rows ---`);
  for (const m of misses.slice(0, 20)) console.log(m);
}
console.log("");
