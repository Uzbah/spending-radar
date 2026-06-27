import { getTransactions } from "../../lib/data";
import { pkr, shortDate } from "../../lib/format";
import { icon } from "../../lib/categoryMeta";
import BottomNav from "../../components/BottomNav";

export const dynamic = "force-static";

export default function Transactions() {
  const txns = [...getTransactions()].sort((a, b) => b.occurredAt.localeCompare(a.occurredAt));

  const ruleCount = txns.filter((t) => t.parseMethod === "rule").length;
  const urduCount = txns.filter((t) => /jazakallah|mashallah|shukria/i.test(t.rawNotification)).length;
  const brandFixed = txns.filter((t) => t.merchantCanonical !== t.merchantRaw).length;

  return (
    <main className="shell">
      <div className="topbar">
        <div className="brand">
          <span className="dot" />
          YouthPay
        </div>
        <div className="greeting">Parser activity</div>
      </div>

      <div className="card">
        <div className="card-title">How we read your inbox</div>
        <p className="muted" style={{ fontSize: 13, lineHeight: 1.5, marginTop: -4 }}>
          Every alert is parsed by a deterministic rules engine first; only low-confidence ones fall back to AI.
          Here's the raw text → structured data for all {txns.length}.
        </p>
        <div className="stat-strip" style={{ marginTop: 14 }}>
          <div className="stat">
            <div className="v">{Math.round((ruleCount / txns.length) * 100)}%</div>
            <div className="k">solved by rules</div>
          </div>
          <div className="stat">
            <div className="v">{urduCount}</div>
            <div className="k">Roman-Urdu cleaned</div>
          </div>
          <div className="stat">
            <div className="v">{brandFixed}</div>
            <div className="k">merchants grouped</div>
          </div>
        </div>
      </div>

      <div className="card" style={{ marginTop: 14 }}>
        <div className="card-title">All transactions</div>
        {txns.map((t) => (
          <div className="ledger-item" key={t.id}>
            <div className="ledger-top">
              <div>
                <span className="ledger-merchant">
                  {icon(t.category)} {t.merchantRaw}
                </span>
                <div className="faint" style={{ fontSize: 12, marginTop: 2 }}>
                  {shortDate(t.occurredAt)} · {t.sourceBank} · {t.category}
                </div>
              </div>
              <span className={`ledger-amt ${t.direction === "credit" ? "credit" : ""}`}>
                {t.direction === "credit" ? "+" : "−"}
                {pkr(t.amountPkr)}
              </span>
            </div>
            <div className="raw">{t.rawNotification}</div>
            <div className="tags">
              <span className={`tag ${t.parseMethod}`}>
                {t.parseMethod === "rule" ? "✓ rules" : "🤖 AI fallback"} · {Math.round(t.parseConfidence * 100)}%
              </span>
              {t.merchantCanonical !== t.merchantRaw && <span className="tag fixed">→ {t.merchantCanonical}</span>}
              {/jazakallah|mashallah|shukria/i.test(t.rawNotification) && (
                <span className="tag fixed">Roman-Urdu stripped</span>
              )}
              {t.direction === "info" && <span className="tag flag">non-transaction</span>}
              {t.dupFlag && <span className="tag flag">duplicate?</span>}
              {t.reversalFlag && <span className="tag flag">reversal</span>}
            </div>
          </div>
        ))}
      </div>

      <BottomNav active="/transactions" />
    </main>
  );
}
