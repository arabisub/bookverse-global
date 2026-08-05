"use client";
import { useEffect, useState } from "react";
import { api } from "../lib/api";

export default function Home() {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [q, setQ] = useState("");

  async function load(query = "") {
    setLoading(true);
    setError("");
    try {
      const data = await api(`/api/books${query ? `?q=${encodeURIComponent(query)}` : ""}`);
      setBooks(data);
    } catch (e) {
      setError("Couldn't reach the backend. Is NEXT_PUBLIC_API_URL set and the server running?");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  return (
    <>
      <div className="section wrap">
        <div className="eyebrow label">Now in 190+ countries</div>
        <h1 className="disp" style={{ fontSize: "clamp(34px,5vw,58px)", fontWeight: 600, maxWidth: 680, lineHeight: 1.05 }}>
          Every great book, <em style={{ color: "var(--gold-hi)", fontStyle: "italic" }}>one</em> quiet subscription.
        </h1>
        <p style={{ color: "var(--muted)", fontSize: 16, maxWidth: 480, margin: "18px 0 28px" }}>
          Preview any title for free. Unlock the full library for $1/month, priced in your local currency.
        </p>
        <div style={{ display: "flex", gap: 12 }}>
          <a className="btn-gold" href="/pricing">Unlock the library</a>
          <div className="field" style={{ maxWidth: 320, marginBottom: 0, display: "flex", alignItems: "center" }}>
            <input
              placeholder="Search title or author…"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && load(q)}
              style={{ background: "none", border: "none", outline: "none", color: "inherit", width: "100%" }}
            />
          </div>
        </div>
      </div>

      <div className="section wrap">
        <h2 className="disp" style={{ fontSize: 26, marginBottom: 24 }}>Browse books</h2>

        {loading && <p style={{ color: "var(--muted)" }}>Loading books…</p>}
        {error && <div className="error-box">{error}</div>}
        {!loading && !error && books.length === 0 && (
          <p style={{ color: "var(--muted)" }}>
            No books yet — sign in as an admin and add your first one from <a href="/admin" style={{ color: "var(--gold)" }}>the admin dashboard</a>.
          </p>
        )}

        <div className="book-grid">
          {books.map((b) => (
            <a key={b.id} className="cover-art" href={`/books/${b.id}`}
              style={{ background: "linear-gradient(155deg,#7A2436,#0B0C10 130%)" }}>
              <span className="cover-title">{b.title}</span>
              <span className="cover-author">{b.author?.name}</span>
            </a>
          ))}
        </div>
      </div>
    </>
  );
}
