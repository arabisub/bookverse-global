"use client";
import { useEffect, useState } from "react";
import { api } from "../../../lib/api";

export default function BookPage({ params }) {
  const [book, setBook] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    api(`/api/books/${params.id}`).then(setBook).catch((e) => setError(e.message));
  }, [params.id]);

  if (error) return <div className="section wrap"><div className="error-box">{error}</div></div>;
  if (!book) return <div className="section wrap"><p style={{ color: "var(--muted)" }}>Loading…</p></div>;

  return (
    <div className="section wrap" style={{ maxWidth: 680 }}>
      <div className="eyebrow label">{book.category?.name}</div>
      <h1 className="disp" style={{ fontSize: 32, marginBottom: 6 }}>{book.title}</h1>
      <p style={{ color: "var(--muted)", marginBottom: 20 }}>by {book.author?.name}</p>
      <p style={{ color: "#D9D5C7", lineHeight: 1.7, marginBottom: 24 }}>{book.description}</p>

      <div className="locked-block">
        <p style={{ color: "var(--gold-hi)", fontWeight: 600, marginBottom: 8 }}>🔒 Full book locked</p>
        <p style={{ color: "var(--muted)", fontSize: 14, marginBottom: 16 }}>
          Subscribe once to read every chapter of every book on BookVerse.
        </p>
        <a className="btn-gold" href={`/read/${book.id}`}>Read full book</a>
      </div>
    </div>
  );
}
