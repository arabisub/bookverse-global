import "./globals.css";

export const metadata = {
  title: "BookVerse Global — Every great book, one quiet subscription.",
  description: "Preview any book free. Unlock the full library for $1/month.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <div className="nav">
          <div className="wrap nav-inner">
            <a className="brand" href="/">
              BookVerse <span style={{ color: "var(--gold)" }}>Global</span>
            </a>
            <div className="nav-links">
              <a href="/">Browse</a>
              <a href="/pricing">Pricing</a>
              <a href="/admin">Admin</a>
            </div>
            <div style={{ display: "flex", gap: 12 }}>
              <a className="btn-ghost" href="/login">Sign in</a>
              <a className="btn-gold" href="/pricing">Subscribe</a>
            </div>
          </div>
        </div>
        {children}
        <div style={{ borderTop: "1px solid var(--ink3)", padding: "30px 0", marginTop: 60 }}>
          <div className="wrap" style={{ color: "var(--muted)", fontSize: 13, textAlign: "center" }}>
            © 2026 BookVerse Global.
          </div>
        </div>
      </body>
    </html>
  );
}
