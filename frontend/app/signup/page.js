"use client";
import { useState } from "react";
import { api } from "../../lib/api";

export default function SignupPage() {
  const [form, setForm] = useState({ name: "", email: "", password: "", country: "US" });
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);

  function update(k, v) { setForm((f) => ({ ...f, [k]: v })); }

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await api("/api/auth/register", { method: "POST", body: form });
      setDone(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  if (done) {
    return (
      <div className="section wrap" style={{ maxWidth: 420, marginInline: "auto" }}>
        <div className="success-box">
          Account created! Check {form.email} for a verification link, then <a href="/login" style={{ color: "var(--gold-hi)" }}>sign in</a>.
        </div>
      </div>
    );
  }

  return (
    <div className="section wrap" style={{ maxWidth: 420, marginInline: "auto" }}>
      <h1 className="disp" style={{ fontSize: 30, marginBottom: 24 }}>Create your account</h1>
      {error && <div className="error-box">{error}</div>}
      <form onSubmit={handleSubmit}>
        <input className="field" placeholder="Full name" value={form.name}
          onChange={(e) => update("name", e.target.value)} required />
        <input className="field" type="email" placeholder="Email" value={form.email}
          onChange={(e) => update("email", e.target.value)} required />
        <input className="field" type="password" placeholder="Password (min 8 characters)" value={form.password}
          onChange={(e) => update("password", e.target.value)} minLength={8} required />
        <select className="field" value={form.country} onChange={(e) => update("country", e.target.value)}>
          {["US", "GB", "EU", "NG", "IN", "CA", "AU", "JP"].map((c) => <option key={c} value={c}>{c}</option>)}
        </select>
        <button className="btn-gold" style={{ width: "100%", justifyContent: "center" }} disabled={loading}>
          {loading ? "Creating…" : "Create account"}
        </button>
      </form>
      <p style={{ color: "var(--muted)", fontSize: 13.5, marginTop: 18 }}>
        Already have an account? <a href="/login" style={{ color: "var(--gold)" }}>Sign in</a>
      </p>
    </div>
  );
}
