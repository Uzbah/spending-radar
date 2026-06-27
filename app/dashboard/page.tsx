import Link from "next/link";
import { getTransactions, getProfile } from "../../lib/data";
import { computeInsights } from "../../lib/insights/healthScore";
import { pkr, pkrShort } from "../../lib/format";
import { icon } from "../../lib/categoryMeta";
import HealthScoreRing from "../../components/HealthScoreRing";
import SpendingTrend from "../../components/SpendingTrend";
import BottomNav from "../../components/BottomNav";

export const dynamic = "force-static";

export default function Dashboard() {
  const profile = getProfile();
  const txns = getTransactions();
  const ins = computeInsights(txns, profile);
  const firstName = profile.name.split(" ")[0];

  return (
    <main className="shell">
      <div className="topbar">
        <div className="brand">
          <span className="dot" />
          YouthPay
        </div>
        <div className="greeting">Hi, {firstName} 👋</div>
      </div>

      {/* Hero: the one number that matters */}
      <div className="card">
        <div className="card-title">Your Money Health · June</div>
        <HealthScoreRing value={ins.score.value} band={ins.score.band} />
        <p className="muted" style={{ fontSize: 13, marginTop: 14, lineHeight: 1.5 }}>
          {ins.score.band === "Needs work"
            ? "You're spending much faster than money comes in. Two small changes below would move this the most."
            : "Keep it up — here's what's shaping your score."}
        </p>
      </div>

      {/* Behavioral highlights */}
      <div className="insight-grid" style={{ marginTop: 14 }}>
        <div className="insight alert">
          <div className="emoji">🚨</div>
          <div className="big">{ins.highlights.allowanceMultiple.toFixed(1)}×</div>
          <div className="lbl">your monthly allowance spent ({pkrShort(ins.totals.spent)} vs {pkrShort(profile.monthlyAllowance)})</div>
        </div>
        <div className="insight">
          <div className="emoji">☕</div>
          <div className="big">{ins.highlights.coffeeVisits} visits</div>
          <div className="lbl">on coffee &amp; chai — {pkrShort(ins.highlights.coffeeSpend)} this month</div>
        </div>
        <div className="insight">
          <div className="emoji">🛍️</div>
          <div className="big">{Math.round(ins.highlights.impulseShare * 100)}%</div>
          <div className="lbl">went to wants, not needs</div>
        </div>
        <div className="insight">
          <div className="emoji">📅</div>
          <div className="big">{pkrShort(ins.totals.avgPerDay)}</div>
          <div className="lbl">average spend per day</div>
        </div>
      </div>

      {/* Score drivers — transparent */}
      <div className="card" style={{ marginTop: 14 }}>
        <div className="card-title">What's shaping your score</div>
        {ins.score.drivers.map((d) => (
          <div className="driver" key={d.label}>
            <div className="driver-head">
              <span className="driver-name">{d.label}</span>
              <span className="driver-pts">
                {d.points}/{d.weight}
              </span>
            </div>
            <div className="driver-detail">{d.detail}</div>
            <div className="bar">
              <span className={d.impact === "positive" ? "pos" : "neg"} style={{ width: `${(d.points / d.weight) * 100}%` }} />
            </div>
          </div>
        ))}
      </div>

      {/* Trend */}
      <div className="card" style={{ marginTop: 14 }}>
        <div className="card-title">Daily spending · this month</div>
        <SpendingTrend data={ins.byDay} />
      </div>

      {/* Category breakdown */}
      <div className="card" style={{ marginTop: 14 }}>
        <div className="card-title">Where your money went</div>
        {ins.byCategory.map((c) => (
          <div key={c.category}>
            <div className="catrow">
              <span className="ico">{icon(c.category)}</span>
              <span className="name">{c.category}</span>
              <span className="amt">{pkr(c.amount)}</span>
              <span className="pct">{Math.round(c.pct * 100)}%</span>
            </div>
            <div className="catbar">
              <span style={{ width: `${c.pct * 100}%` }} />
            </div>
          </div>
        ))}
        <Link href="/transactions" className="section-link">
          See how we read all {ins.totals.txCount} alerts →
        </Link>
      </div>

      <BottomNav active="/dashboard" />
    </main>
  );
}
