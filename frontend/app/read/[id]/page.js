"use client";
import { useEffect, useState } from "react";
import { api } from "../../../lib/api";

export default function ReadPage({ params }) {
  const [content, setContent] = useState(null);
  const [error, setError] = useState("");
  const [needsSub, setNeedsSub] = useState(false);

  useEffect(() => {
    api(`/api/books/${params.id}/read`, { auth: true })
      .then(setContent)
      .catch((e) => {
        if (e.message.includes("subscription")) setNeedsSub(true);
        else setError(e.message);
      });
  }, [params.id]);

  if (needsSub) {
    return (
      <div className="section wrap" style={{ maxWidth: 480, textAlign: "center" }}>
        <h1 className="disp" style={{ fontSize: 26, marginBottom: 12 }}>Subscribe to keep reading</h1>
        <p style={{ color: "var(--muted)", marginBottom: 20 }}>
          This book is part of BookVerse's premium library.
        </p>
        <a className="btn-gold" href="/pricing">See pricing</a>
      </div>
    );
  }

  if (error) return <div className="section wrap"><div className="error-box">{error}</div></div>;
  if (!content) return <div className="section wrap"><p style={{ color: "var(--muted)" }}>Loading your book…</p></div>;

  return (
    <div className="section wrap" style={{ maxWidth: 680 }}>
      <h1 className="disp" style={{ fontSize: 26, marginBottom: 20 }}>Reading</h1>
      <div className="card">
        <p style={{ color: "var(--muted)", fontSize: 14, marginBottom: 12 }}>
          In production this embeds a protected PDF/EPUB viewer (copy/paste and
          right-click disabled) pointed at the signed file URL below.
        </p>
        <p style={{ fontSize: 13, wordBreak: "break-all" }}>
          fileUrlPdf: {content.fileUrlPdf || "— not uploaded yet —"}
        </p>
      </div>
    </div>
  );
}
