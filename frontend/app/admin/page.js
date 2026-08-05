"use client";
import { useEffect, useState } from "react";
import { api } from "../../lib/api";

export default function AdminPage() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");
  const [form, setForm] = useState({
    title: "", description: "", authorId: "", categoryId: "",
    coverUrl: "", fileUrlPdf: "", status: "PUBLISHED",
  });
  const [msg, setMsg] = useState("");

  useEffect(() => {
    api("/api/admin/analytics", { auth: true }).then(setStats).catch((e) => setError(e.message));
  }, []);

  function update(k, v) { setForm((f) => ({ ...f, [k]: v })); }

  async function createBook(e) {
    e.preventDefault();
    setMsg("");
    try {
      await api("/api/admin/books", { method: "POST", auth: true, body: form });
      setMsg("Book added.");
      setForm({ title: "", description: "", authorId: "", categoryId: "", coverUrl: "", fileUrlPdf: "", status: "PUBLISHED" });
    } catch (e) {
      setMsg(e.message);
    }
  }

  return (
    <div className="section wrap">
      <h1 className="disp" style={{ fontSize: 30, marginBottom: 8 }}>Admin dashboard</h1>
      <p style={{ color: "var(--muted)", fontSize: 13.5, marginBottom: 30 }}>
        Requires an ADMIN or SUPERADMIN account (set the role directly in the database for your first admin).
      </p>

      {error && <div className="error-box">{error}</div>}

      {stats && (
        <div className="stat-grid" style={{ marginBottom: 40 }}>
          <div className="stat-card"><div className="stat-num">{stats.activeSubscribers}</div><div className="stat-label">Active subscribers</div></div>
          <div className="stat-card"><div className="stat-num">${stats.revenueLast30dUsd}</div><div className="stat-label">Revenue (30d)</div></div>
          <div className="stat-card"><div className="stat-num">{stats.newUsersLast30d}</div><div className="stat-label">New users (30d)</div></div>
          <div className="stat-card"><div className="stat-num">{stats.conversionRatePercent}%</div><div className="stat-label">Conversion rate</div></div>
        </div>
      )}

      <h2 className="disp" style={{ fontSize: 22, marginBottom: 16 }}>Add a book</h2>
      {msg && <div className={msg === "Book added." ? "success-box" : "error-box"}>{msg}</div>}
      <form onSubmit={createBook} className="card" style={{ maxWidth: 560 }}>
        <input className="field" placeholder="Title" value={form.title} onChange={(e) => update("title", e.target.value)} required />
        <textarea className="field" placeholder="Description" rows={3} value={form.description} onChange={(e) => update("description", e.target.value)} required />
        <input className="field" placeholder="Author ID (create an Author first via Prisma Studio)" value={form.authorId} onChange={(e) => update("authorId", e.target.value)} required />
        <input className="field" placeholder="Category ID" value={form.categoryId} onChange={(e) => update("categoryId", e.target.value)} required />
        <input className="field" placeholder="Cover image URL (Cloudinary)" value={form.coverUrl} onChange={(e) => update("coverUrl", e.target.value)} />
        <input className="field" placeholder="PDF file URL (S3/Cloudinary)" value={form.fileUrlPdf} onChange={(e) => update("fileUrlPdf", e.target.value)} />
        <button className="btn-gold" style={{ width: "100%", justifyContent: "center" }}>Publish book</button>
      </form>
    </div>
  );
}
