"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import emails from "../data/emails.json";
import { shortDate } from "../lib/format";

type Phase = "idle" | "connecting" | "parsing" | "done";

const PREVIEW = 7;

export default function SimulatedInbox() {
  const router = useRouter();
  const [phase, setPhase] = useState<Phase>("idle");
  const [revealed, setRevealed] = useState(0);
  const [parsed, setParsed] = useState(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

  const total = emails.length;

  useEffect(() => () => timers.current.forEach(clearTimeout), []);

  function start() {
    setPhase("connecting");
    // Reveal a few sample emails as if syncing the inbox.
    for (let i = 1; i <= PREVIEW; i++) {
      timers.current.push(setTimeout(() => setRevealed(i), i * 180));
    }
    timers.current.push(
      setTimeout(() => {
        setPhase("parsing");
        // Animate the parse counter up to the full count.
        const step = Math.max(1, Math.round(total / 40));
        const tick = () => {
          setParsed((p) => {
            const next = Math.min(total, p + step);
            if (next < total) timers.current.push(setTimeout(tick, 45));
            else {
              setPhase("done");
              timers.current.push(setTimeout(() => router.push("/dashboard"), 900));
            }
            return next;
          });
        };
        tick();
      }, PREVIEW * 180 + 350),
    );
  }

  const sample = emails.slice(0, PREVIEW);
  const initials = (s: string) => s.slice(0, 2).toUpperCase();

  return (
    <div>
      {phase === "idle" && (
        <>
          <h1 className="hero-title" style={{ fontSize: 26 }}>
            Connect your email
          </h1>
          <p className="hero-sub">
            YouthPay scans only your bank &amp; wallet alerts — Meezan, UBL, HBL, JazzCash, Easypaisa, NayaPay
            and more. We never read personal mail.
          </p>
          <button className="btn btn-primary" onClick={start}>
            Use demo inbox (Haniya) →
          </button>
          <button className="btn btn-ghost" style={{ marginTop: 10 }} onClick={start}>
            Connect Gmail
          </button>
          <p className="faint" style={{ fontSize: 12, marginTop: 14, textAlign: "center" }}>
            Demo loads a real month of {total} Pakistani bank alerts.
          </p>
        </>
      )}

      {phase !== "idle" && (
        <>
          <h1 className="hero-title" style={{ fontSize: 22 }}>
            {phase === "connecting" && "Syncing inbox…"}
            {phase === "parsing" && "Reading your alerts…"}
            {phase === "done" && "All set ✨"}
          </h1>

          {phase !== "connecting" && (
            <>
              <div className="progress">
                <span style={{ width: `${(parsed / total) * 100}%` }} />
              </div>
              <p className="muted" style={{ fontSize: 13 }}>
                Parsed <strong>{parsed}</strong> / {total} notifications into structured transactions
              </p>
            </>
          )}

          <div className="inbox">
            {sample.slice(0, Math.max(revealed, phase === "parsing" || phase === "done" ? PREVIEW : revealed)).map(
              (m, i) => (
                <div className="mail" key={i} style={{ animationDelay: `${i * 0.03}s` }}>
                  <div className="avatar">{initials(m.from)}</div>
                  <div style={{ minWidth: 0 }}>
                    <div className="from">{m.from}</div>
                    <div className="body">{m.body}</div>
                  </div>
                  <div className="time">{shortDate(m.receivedAt)}</div>
                </div>
              ),
            )}
          </div>
        </>
      )}
    </div>
  );
}
