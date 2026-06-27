import Link from "next/link";

export default function Landing() {
  return (
    <main className="shell">
      <div className="topbar">
        <div className="brand">
          <span className="dot" />
          YouthPay
        </div>
      </div>

      <div style={{ marginTop: 48 }}>
        <h1 className="hero-title">
          Your money,
          <br />
          finally making sense.
        </h1>
        <p className="hero-sub">
          Connect your email and YouthPay reads the bank alerts you already get — then turns the mess into one
          clear <strong>Money Health Score</strong>. No spreadsheets. No statements.
        </p>

        <Link href="/connect" className="btn btn-primary">
          Connect your email →
        </Link>

        <div className="stat-strip" style={{ marginTop: 28 }}>
          <div className="stat">
            <div className="v">7</div>
            <div className="k">banks &amp; wallets read</div>
          </div>
          <div className="stat">
            <div className="v">100%</div>
            <div className="k">alerts parsed automatically</div>
          </div>
          <div className="stat">
            <div className="v">1</div>
            <div className="k">number that matters</div>
          </div>
        </div>

        <p className="faint" style={{ fontSize: 13, marginTop: 22, lineHeight: 1.5 }}>
          Built for Pakistani teens (13–17). Parents stay in the loop — without micromanaging.
        </p>
      </div>
    </main>
  );
}
