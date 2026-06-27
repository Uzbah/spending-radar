// Pure-SVG score ring. Server-renderable (no client JS needed).

export default function HealthScoreRing({ value, band }: { value: number; band: string }) {
  const size = 116;
  const stroke = 11;
  const r = (size - stroke) / 2;
  const circ = 2 * Math.PI * r;
  const pct = Math.max(0, Math.min(100, value)) / 100;
  const dash = circ * pct;

  const color = value >= 70 ? "var(--good)" : value >= 45 ? "var(--amber)" : "var(--violet-bright)";
  const bandClass = value >= 70 ? "high" : value >= 45 ? "mid" : "low";

  return (
    <div className="score-wrap">
      <svg width={size} height={size} style={{ transform: "rotate(-90deg)", flexShrink: 0 }}>
        <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--bg-soft)" strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={`${dash} ${circ - dash}`}
        />
      </svg>
      <div>
        <div className="score-num">{value}</div>
        <div className="muted" style={{ fontSize: 13 }}>
          / 100 Money Health
        </div>
        <span className={`band ${bandClass}`}>{band}</span>
      </div>
    </div>
  );
}
