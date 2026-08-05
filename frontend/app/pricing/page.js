"use client";
import { useEffect, useState } from "react";
import { api } from "../../lib/api";

export default function PricingPage() {
  const [pricing, setPricing] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api("/api/pricing").then(setPricing).catch((e) => setError(e.message));
  }, []);

  async function subscribe() {
    setBusy(true);
    setError("");
    try {
      const data = await api("/api/payments/checkout", {
        method: "POST",
        auth: true,
        body: {
          gateway: pricing.recommendedGateway,
          amountLocal: pricing.amountLocal,
          currency: pricing.currency,
          countryCode: pricing.countryCode,
        },
      });
      window.location.href = data.redirectUrl;
    } catch (e) {
      setError(e.message.includes("Sign in") ? "Please sign in first." : e.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="section wrap" style={{ display: "flex", justifyContent: "center" }}>
      <div className="card" style={{ maxWidth: 420, width: "100%", textAlign: "center", border: "1px solid var(--gold)" }}>
        <div className="label" style={{ color: "var(--muted)", fontSize: 11 }}>Monthly subscription</div>
        {pricing ? (
          <>
            <div className="disp" style={{ fontSize: 52, fontWeight: 600, color: "var(--gold-hi)", margin: "16px 0 4px" }}>
              {pricing.symbol}{pricing.amountLocal}
            </div>
            <div style={{ color: "var(--muted)", fontSize: 13 }}>
              ≈ $1 USD · detected in {pricing.countryCode} · via {pricing.recommendedGateway}
            </div>
          </>
        ) : (
          <p style={{ color: "var(--muted)" }}>Detecting your local price…</p>
        )}

        {error && <div className="error-box" style={{ marginTop: 16, textAlign: "left" }}>{error}</div>}

        <button className="btn-gold" style={{ width: "100%", justifyContent: "center", marginTop: 22 }}
          onClick={subscribe} disabled={busy || !pricing}>
          {busy ? "Redirecting…" : "Continue to payment"}
        </button>
        <p style={{ color: "var(--muted)", fontSize: 11.5, marginTop: 12 }}>
          Unlimited reading for 30 days. Cancel anytime.
        </p>
      </div>
    </div>
  );
}
