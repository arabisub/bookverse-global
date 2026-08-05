import React, { useState, useMemo, useRef, useEffect } from "react";
import {
  Search, Menu, X, Star, Users, Clock, Globe2, ChevronDown,
  ChevronRight, Lock, BookOpen, Play, Check, Quote, Mail, MapPin,
  Sparkles, TrendingUp, Award, ArrowRight,
} from "lucide-react";

/* ---------------------------------------------------------------
   BookVerse Global — landing page
   Palette:
     ink        #0B0C10  (page background)
     ink-2      #14161B  (card / raised surface)
     ink-3      #1D2027  (hairline borders)
     gold       #C9A24B  (primary accent)
     gold-hi    #E8C874  (hover / highlight)
     parchment  #F3EFE3  (primary text)
     muted      #93949E  (secondary text)
     wine       #7A2436  (locked / rare accent)
   Type:
     Display — Fraunces (literary serif, used with restraint)
     Body    — Inter
     Label   — JetBrains Mono (eyebrows, tags, prices)
   Signature element: "The Shelf" — a row of book spines that acts as
   both hero backdrop and section divider, with a gold ribbon
   bookmark used consistently to mark locked / premium content.
------------------------------------------------------------------*/

const FONT_IMPORT =
  "@import url('https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,400;9..144,500;9..144,600;9..144,700&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap');";

const CURRENCIES = {
  US: { code: "USD", symbol: "$", rate: 1 },
  GB: { code: "GBP", symbol: "£", rate: 0.79 },
  EU: { code: "EUR", symbol: "€", rate: 0.92 },
  NG: { code: "NGN", symbol: "₦", rate: 1550 },
  IN: { code: "INR", symbol: "₹", rate: 83 },
  CA: { code: "CAD", symbol: "CA$", rate: 1.37 },
  AU: { code: "AUD", symbol: "AU$", rate: 1.52 },
  JP: { code: "JPY", symbol: "¥", rate: 149 },
};

const COUNTRY_LABEL = {
  US: "United States", GB: "United Kingdom", EU: "Eurozone",
  NG: "Nigeria", IN: "India", CA: "Canada", AU: "Australia", JP: "Japan",
};

const CATEGORIES = [
  "All", "Fiction", "Business", "Sci-Fi", "Romance", "History",
  "Self-Growth", "Poetry", "Thriller",
];

const SPINE_PALETTE = [
  "#7A2436", "#C9A24B", "#2E5339", "#33475B", "#8A5A2E",
  "#5B3A63", "#9C4221", "#2F5D62", "#6E4B2A",
];

function makeBooks() {
  const titles = [
    ["The Last Cartographer", "Fiction", "Nadia Osei"],
    ["Compounding", "Business", "Registered by S. Kwan"],
    ["Ashfall Station", "Sci-Fi", "Devon Marchetti"],
    ["A Quieter Kind of Loud", "Poetry", "Ines Vargas"],
    ["The Ledger of Small Gods", "Fiction", "Tomas Reyes"],
    ["Signal & Noise", "Business", "Priya Nandan"],
    ["Where the Coast Forgets", "Romance", "Harriet Fenn"],
    ["Empire of Rust", "History", "Kwabena Adjei"],
    ["The Sleep Architect", "Self-Growth", "Dr. Lena Ahn"],
    ["Nine Doors to Midnight", "Thriller", "Marcus Oyelaran"],
    ["Salt Roads", "History", "Yara Haddad"],
    ["The Quiet Founder", "Business", "Ravi Desai"],
  ];
  return titles.map((t, i) => ({
    id: i + 1,
    title: t[0],
    category: t[1],
    author: t[2],
    rating: (4 + ((i * 7) % 10) / 10).toFixed(1),
    readers: Math.floor(3200 + ((i * 4231) % 41000)),
    length: `${5 + (i % 6)}h ${(i * 13) % 60}m`,
    language: "English",
    tags: ["Bestseller", "Editor's Pick", "New", "Award-winning"].filter(
      (_, k) => (i + k) % 3 === 0
    ),
    spine: SPINE_PALETTE[i % SPINE_PALETTE.length],
    desc:
      "A quiet, exacting story that unfolds in rooms most people never think to enter — the kind of book you finish and immediately start again from page one.",
    preview: [
      "The map had been wrong for eleven years before anyone noticed, and even then it was a fisherman who found the error, not a cartographer. He said the coastline moved at night, that the sea kept a different shape for different people.",
      "Nobody believed him until the second bridge collapsed, and by then the old maps were already being pulled from drawers across the province, unrolled on kitchen tables under the flat light of morning, everyone searching for the same missing line.",
    ],
  }));
}

const AUTHORS = [
  { name: "Nadia Osei", books: 4, readers: "128k" },
  { name: "Priya Nandan", books: 6, readers: "241k" },
  { name: "Marcus Oyelaran", books: 3, readers: "97k" },
  { name: "Dr. Lena Ahn", books: 5, readers: "184k" },
];

const TESTIMONIALS = [
  {
    name: "Chiamaka U.",
    place: "Lagos, Nigeria",
    quote:
      "I used to buy one book a month and ration it. Now I read four a week for less than a coffee costs.",
  },
  {
    name: "Priyanka S.",
    place: "Pune, India",
    quote:
      "The offline reading mode saved me on a 14-hour train ride. Genuinely didn't expect to finish two books.",
  },
  {
    name: "Daniel K.",
    place: "Toronto, Canada",
    quote:
      "Cancelled two other subscriptions to keep this one. The recommendations are eerily accurate.",
  },
];

const FAQS = [
  {
    q: "Is it really $1 a month?",
    a: "Yes. One flat subscription, shown in your local currency, unlocks every book on BookVerse for 30 days — no per-book charges, no hidden fees.",
  },
  {
    q: "What happens after 30 days?",
    a: "Your subscription simply expires unless you renew. There's no auto-lock-in trap — you'll get a reminder before it lapses.",
  },
  {
    q: "Can I read offline?",
    a: "Yes, subscribers can download books for offline reading within the app, subject to publisher permissions.",
  },
  {
    q: "Which payment methods do you support?",
    a: "Cards, Apple Pay, Google Pay, PayPal, and regional gateways like Flutterwave and Paystack — we route you to whichever works best in your country.",
  },
  {
    q: "Can I cancel anytime?",
    a: "Yes. There's no contract. Cancel with one tap and you'll keep access until the current period ends.",
  },
];

function Spine({ color, h, i }) {
  return (
    <div
      className="spine"
      style={{
        background: `linear-gradient(180deg, ${color}dd, ${color}99)`,
        height: h,
        animationDelay: `${i * 0.04}s`,
      }}
    />
  );
}

function Ribbon() {
  return (
    <div className="ribbon" aria-hidden="true">
      <Lock size={11} strokeWidth={2.5} />
    </div>
  );
}

function BookCover({ book, onOpen }) {
  return (
    <button className="cover-card" onClick={() => onOpen(book)}>
      <div
        className="cover-art"
        style={{
          background: `linear-gradient(155deg, ${book.spine}, #0B0C10 130%)`,
        }}
      >
        <Ribbon />
        <span className="cover-cat">{book.category}</span>
        <span className="cover-title">{book.title}</span>
        <span className="cover-author">{book.author}</span>
      </div>
      <div className="cover-meta">
        <span className="meta-row">
          <Star size={13} fill="#C9A24B" stroke="none" />
          {book.rating}
          <span className="dot">·</span>
          <Users size={13} />
          {(book.readers / 1000).toFixed(1)}k
        </span>
      </div>
    </button>
  );
}

export default function BookVerseLanding() {
  const books = useMemo(makeBooks, []);
  const [menuOpen, setMenuOpen] = useState(false);
  const [country, setCountry] = useState("US");
  const [query, setQuery] = useState("");
  const [activeCat, setActiveCat] = useState("All");
  const [openFaq, setOpenFaq] = useState(0);
  const [modalBook, setModalBook] = useState(null);
  const [showPricing, setShowPricing] = useState(false);
  const shelfRef = useRef(null);

  const cur = CURRENCIES[country];
  const localPrice = (1 * cur.rate).toLocaleString(undefined, {
    maximumFractionDigits: cur.code === "JPY" || cur.code === "NGN" ? 0 : 2,
  });

  const filtered = books.filter((b) => {
    const matchesCat = activeCat === "All" || b.category === activeCat;
    const matchesQuery =
      query.trim() === "" ||
      b.title.toLowerCase().includes(query.toLowerCase()) ||
      b.author.toLowerCase().includes(query.toLowerCase()) ||
      b.category.toLowerCase().includes(query.toLowerCase());
    return matchesCat && matchesQuery;
  });

  useEffect(() => {
    if (modalBook || showPricing) document.body.style.overflow = "hidden";
    else document.body.style.overflow = "";
  }, [modalBook, showPricing]);

  return (
    <div className="bv-root">
      <style>{`
        ${FONT_IMPORT}
        .bv-root {
          --ink:#0B0C10; --ink2:#14161B; --ink3:#1D2027;
          --gold:#C9A24B; --gold-hi:#E8C874;
          --parchment:#F3EFE3; --muted:#93949E; --wine:#7A2436;
          background:var(--ink); color:var(--parchment);
          font-family:'Inter',sans-serif;
          min-height:100vh; position:relative; overflow-x:hidden;
        }
        .bv-root * { box-sizing:border-box; }
        .disp { font-family:'Fraunces',serif; }
        .label { font-family:'JetBrains Mono',monospace; letter-spacing:.08em; text-transform:uppercase; }
        .wrap { max-width:1180px; margin:0 auto; padding:0 24px; }
        a, button { font-family:inherit; }

        /* ---------- NAV ---------- */
        .nav { position:sticky; top:0; z-index:40; backdrop-filter:blur(14px);
          background:rgba(11,12,16,.82); border-bottom:1px solid var(--ink3); }
        .nav-inner { display:flex; align-items:center; justify-content:space-between; height:72px; }
        .brand { display:flex; align-items:center; gap:9px; font-size:20px; font-weight:600; }
        .brand-mark { width:30px;height:30px;border-radius:7px;
          background:linear-gradient(155deg,var(--gold),#8a6a24);
          display:flex;align-items:center;justify-content:center;color:var(--ink); }
        .nav-links { display:flex; gap:32px; font-size:14.5px; color:var(--muted); }
        .nav-links a { color:inherit; text-decoration:none; transition:color .15s; }
        .nav-links a:hover { color:var(--parchment); }
        .nav-cta { display:flex; align-items:center; gap:14px; }
        .btn-gold { background:var(--gold); color:#171208; border:none; padding:11px 20px;
          border-radius:999px; font-weight:600; font-size:14px; cursor:pointer; transition:.18s;
          display:inline-flex; align-items:center; gap:6px; }
        .btn-gold:hover { background:var(--gold-hi); transform:translateY(-1px); }
        .btn-ghost { background:transparent; border:1px solid var(--ink3); color:var(--parchment);
          padding:10px 18px; border-radius:999px; font-size:14px; cursor:pointer; transition:.18s; }
        .btn-ghost:hover { border-color:var(--gold); color:var(--gold-hi); }
        .burger { display:none; background:none; border:none; color:var(--parchment); cursor:pointer; }
        .mobile-menu { display:none; flex-direction:column; gap:18px; padding:20px 24px 26px;
          border-bottom:1px solid var(--ink3); background:var(--ink); font-size:15px; }
        .mobile-menu a { color:var(--parchment); text-decoration:none; }

        /* ---------- HERO ---------- */
        .hero { position:relative; padding:96px 0 40px; }
        .hero-eyebrow { color:var(--gold); font-size:12px; margin-bottom:20px; display:flex; align-items:center; gap:8px; }
        .hero h1 { font-size:clamp(38px,6vw,72px); line-height:1.03; font-weight:600; max-width:820px; margin:0 0 24px; }
        .hero h1 em { font-style:italic; color:var(--gold-hi); }
        .hero p.sub { color:var(--muted); font-size:18px; max-width:540px; line-height:1.6; margin-bottom:36px; }
        .hero-actions { display:flex; gap:14px; align-items:center; flex-wrap:wrap; margin-bottom:56px; }
        .price-note { color:var(--muted); font-size:13.5px; display:flex; align-items:center; gap:6px; }

        /* Signature element: the shelf */
        .shelf-wrap { overflow:hidden; border-top:1px solid var(--ink3); border-bottom:1px solid var(--ink3);
          background:linear-gradient(180deg,#101217,#0B0C10); padding:0; }
        .shelf { display:flex; align-items:flex-end; gap:3px; padding:0 24px; height:150px; overflow-x:auto;
          scrollbar-width:none; }
        .shelf::-webkit-scrollbar { display:none; }
        .spine { width:26px; min-width:26px; border-radius:3px 3px 0 0; opacity:0; animation:rise .5s ease forwards;
          box-shadow:inset -6px 0 10px rgba(0,0,0,.35); cursor:default; transition:transform .2s; }
        .spine:hover { transform:translateY(-6px); }
        @keyframes rise { from { opacity:0; transform:translateY(14px);} to {opacity:1; transform:translateY(0);} }

        /* ---------- SECTION SHELL ---------- */
        .section { padding:72px 0; }
        .section-head { display:flex; align-items:flex-end; justify-content:space-between; margin-bottom:32px; gap:20px; flex-wrap:wrap; }
        .eyebrow { color:var(--gold); font-size:11.5px; margin-bottom:10px; display:flex; align-items:center; gap:7px; }
        .section h2 { font-size:clamp(26px,3.4vw,38px); font-weight:600; margin:0; }
        .see-all { color:var(--muted); font-size:14px; display:flex; align-items:center; gap:4px; text-decoration:none; cursor:pointer; background:none; border:none; }
        .see-all:hover { color:var(--gold-hi); }

        /* ---------- BOOK GRID / COVER CARDS ---------- */
        .book-grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(160px,1fr)); gap:22px; }
        .rail { display:flex; gap:20px; overflow-x:auto; padding-bottom:12px; scrollbar-width:thin; }
        .rail .cover-card { min-width:160px; }
        .cover-card { background:none; border:none; padding:0; text-align:left; cursor:pointer; color:inherit; }
        .cover-art { position:relative; aspect-ratio:2/3; border-radius:10px; padding:16px;
          display:flex; flex-direction:column; justify-content:flex-end; overflow:hidden;
          border:1px solid rgba(255,255,255,.06); transition:transform .22s, box-shadow .22s; }
        .cover-card:hover .cover-art { transform:translateY(-5px); box-shadow:0 18px 34px -14px rgba(0,0,0,.6); }
        .cover-cat { position:absolute; top:12px; left:14px; font-family:'JetBrains Mono',monospace; font-size:9.5px;
          letter-spacing:.08em; text-transform:uppercase; color:rgba(243,239,227,.65); }
        .cover-title { font-family:'Fraunces',serif; font-weight:600; font-size:16.5px; line-height:1.18;
          color:#F8F5EC; margin-bottom:4px; }
        .cover-author { font-size:11.5px; color:rgba(243,239,227,.6); }
        .ribbon { position:absolute; top:0; right:14px; width:22px; height:34px;
          background:linear-gradient(180deg,var(--gold),#8a6a24); clip-path:polygon(0 0,100% 0,100% 100%,50% 78%,0 100%);
          display:flex; align-items:center; justify-content:center; color:#171208; }
        .cover-meta { margin-top:10px; }
        .meta-row { display:flex; align-items:center; gap:5px; font-size:12.5px; color:var(--muted); }
        .meta-row .dot { margin:0 2px; }

        /* ---------- CATEGORIES ---------- */
        .cat-pills { display:flex; gap:10px; flex-wrap:wrap; }
        .pill { border:1px solid var(--ink3); background:var(--ink2); color:var(--muted); padding:9px 17px;
          border-radius:999px; font-size:13.5px; cursor:pointer; transition:.15s; }
        .pill.active { background:var(--gold); border-color:var(--gold); color:#171208; font-weight:600; }
        .pill:hover:not(.active) { border-color:var(--gold); color:var(--parchment); }

        /* ---------- SEARCH ---------- */
        .search-bar { display:flex; align-items:center; gap:10px; background:var(--ink2); border:1px solid var(--ink3);
          border-radius:12px; padding:14px 18px; max-width:520px; }
        .search-bar input { background:none; border:none; outline:none; color:var(--parchment); font-size:15px; width:100%; }
        .search-bar input::placeholder { color:var(--muted); }

        /* ---------- AUTHORS ---------- */
        .author-grid { display:grid; grid-template-columns:repeat(auto-fit,minmax(220px,1fr)); gap:18px; }
        .author-card { background:var(--ink2); border:1px solid var(--ink3); border-radius:14px; padding:22px;
          display:flex; align-items:center; gap:16px; transition:.18s; }
        .author-card:hover { border-color:var(--gold); }
        .author-avatar { width:52px; height:52px; border-radius:50%; flex-shrink:0;
          background:linear-gradient(155deg,var(--gold),#5c4419); display:flex; align-items:center; justify-content:center;
          font-family:'Fraunces',serif; font-weight:600; color:#171208; font-size:18px; }
        .author-name { font-weight:600; font-size:15px; margin-bottom:2px; }
        .author-stat { font-size:12.5px; color:var(--muted); }

        /* ---------- TESTIMONIALS ---------- */
        .test-grid { display:grid; grid-template-columns:repeat(auto-fit,minmax(280px,1fr)); gap:20px; }
        .test-card { background:var(--ink2); border:1px solid var(--ink3); border-radius:16px; padding:28px; }
        .test-card p { font-family:'Fraunces',serif; font-size:17px; line-height:1.5; color:#F1EDE0; margin:14px 0 18px; font-weight:500; }
        .test-name { font-weight:600; font-size:14px; }
        .test-place { font-size:12.5px; color:var(--muted); display:flex; align-items:center; gap:4px; }

        /* ---------- FAQ ---------- */
        .faq-item { border-bottom:1px solid var(--ink3); }
        .faq-q { width:100%; display:flex; align-items:center; justify-content:space-between; background:none;
          border:none; color:var(--parchment); padding:22px 0; font-size:16px; font-weight:500; cursor:pointer; text-align:left; }
        .faq-a { max-height:0; overflow:hidden; transition:max-height .25s ease; }
        .faq-a.open { max-height:200px; }
        .faq-a p { color:var(--muted); padding-bottom:22px; font-size:14.5px; line-height:1.65; max-width:640px; }
        .faq-icon { transition:transform .2s; color:var(--gold); flex-shrink:0; }
        .faq-icon.open { transform:rotate(180deg); }

        /* ---------- CONTACT ---------- */
        .contact-card { background:linear-gradient(155deg,var(--ink2),#191b21); border:1px solid var(--ink3);
          border-radius:20px; padding:48px; display:grid; grid-template-columns:1.1fr .9fr; gap:40px; }
        .contact-row { display:flex; align-items:center; gap:12px; color:var(--muted); font-size:14.5px; margin-bottom:14px; }
        .contact-row svg { color:var(--gold); flex-shrink:0; }
        .field { width:100%; background:var(--ink); border:1px solid var(--ink3); border-radius:10px; padding:13px 15px;
          color:var(--parchment); font-size:14px; margin-bottom:12px; outline:none; }
        .field:focus { border-color:var(--gold); }

        /* ---------- FOOTER ---------- */
        .footer { border-top:1px solid var(--ink3); padding:56px 0 32px; }
        .footer-grid { display:grid; grid-template-columns:1.4fr repeat(3,1fr); gap:40px; margin-bottom:44px; }
        .footer h4 { font-size:13px; color:var(--muted); margin-bottom:16px; letter-spacing:.04em; }
        .footer a { display:block; color:var(--parchment); text-decoration:none; font-size:14px; margin-bottom:10px; opacity:.85; }
        .footer a:hover { color:var(--gold-hi); }
        .footer-bottom { display:flex; justify-content:space-between; align-items:center; padding-top:28px;
          border-top:1px solid var(--ink3); color:var(--muted); font-size:12.5px; flex-wrap:wrap; gap:12px; }

        /* ---------- MODAL ---------- */
        .modal-overlay { position:fixed; inset:0; background:rgba(6,7,9,.78); backdrop-filter:blur(4px);
          z-index:100; display:flex; align-items:center; justify-content:center; padding:20px; }
        .modal { background:var(--ink2); border:1px solid var(--ink3); border-radius:20px; max-width:640px; width:100%;
          max-height:88vh; overflow-y:auto; padding:36px; position:relative; }
        .modal-close { position:absolute; top:20px; right:20px; background:var(--ink3); border:none; border-radius:50%;
          width:34px; height:34px; display:flex; align-items:center; justify-content:center; color:var(--parchment); cursor:pointer; }
        .locked-block { position:relative; margin-top:20px; padding:22px; border-radius:14px;
          background:repeating-linear-gradient(135deg,rgba(255,255,255,.02) 0 10px,rgba(255,255,255,.045) 10px 20px);
          border:1px dashed var(--ink3); }
        .locked-block::before { content:''; position:absolute; inset:0; border-radius:14px;
          background:linear-gradient(180deg,transparent,var(--ink2) 92%); }
        .locked-cta { position:relative; z-index:2; display:flex; flex-direction:column; align-items:center; gap:10px; text-align:center; padding-top:16px; }

        /* ---------- PRICING MODAL ---------- */
        .price-card { background:linear-gradient(155deg,#191b21,var(--ink2)); border:1px solid var(--gold);
          border-radius:20px; padding:38px; max-width:420px; width:100%; text-align:center; position:relative; }
        .price-amount { font-family:'Fraunces',serif; font-size:56px; font-weight:600; color:var(--gold-hi); margin:18px 0 4px; }
        .price-feat { display:flex; align-items:center; gap:9px; font-size:14px; color:var(--parchment); margin:12px 0; text-align:left; }
        .price-feat svg { color:var(--gold); flex-shrink:0; }
        select.country-select { background:var(--ink); border:1px solid var(--ink3); color:var(--parchment);
          padding:9px 12px; border-radius:9px; font-size:13px; margin-top:6px; }

        @media (max-width:860px){
          .nav-links, .nav-cta .btn-ghost { display:none; }
          .burger { display:block; }
          .mobile-menu.show { display:flex; }
          .contact-card { grid-template-columns:1fr; }
          .footer-grid { grid-template-columns:1fr 1fr; }
        }
      `}</style>

      {/* NAV */}
      <div className="nav">
        <div className="wrap nav-inner">
          <div className="brand">
            <span className="brand-mark"><BookOpen size={16} /></span>
            <span>BookVerse <span style={{ color: "var(--gold)" }}>Global</span></span>
          </div>
          <div className="nav-links">
            <a href="#browse">Browse</a>
            <a href="#authors">Authors</a>
            <a href="#pricing">Pricing</a>
            <a href="#faq">FAQ</a>
            <a href="#contact">Contact</a>
          </div>
          <div className="nav-cta">
            <button className="btn-ghost">Sign in</button>
            <button className="btn-gold" onClick={() => setShowPricing(true)}>
              Start reading <ArrowRight size={14} />
            </button>
            <button className="burger" onClick={() => setMenuOpen((v) => !v)}>
              {menuOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
        <div className={`mobile-menu ${menuOpen ? "show" : ""}`}>
          <a href="#browse" onClick={() => setMenuOpen(false)}>Browse</a>
          <a href="#authors" onClick={() => setMenuOpen(false)}>Authors</a>
          <a href="#pricing" onClick={() => setMenuOpen(false)}>Pricing</a>
          <a href="#faq" onClick={() => setMenuOpen(false)}>FAQ</a>
          <a href="#contact" onClick={() => setMenuOpen(false)}>Contact</a>
          <button className="btn-gold" onClick={() => setShowPricing(true)}>Start reading</button>
        </div>
      </div>

      {/* HERO */}
      <div className="hero">
        <div className="wrap">
          <div className="hero-eyebrow label">
            <Sparkles size={13} /> Now in 190+ countries
          </div>
          <h1 className="disp">
            Every great book,<br /><em>one</em> quiet subscription.
          </h1>
          <p className="sub">
            Preview any title for free. Unlock the full library — every book,
            every author, no per-title charges — for the price of a bus fare.
          </p>
          <div className="hero-actions">
            <button className="btn-gold" style={{ padding: "14px 26px", fontSize: 15 }} onClick={() => setShowPricing(true)}>
              Unlock the library <ArrowRight size={15} />
            </button>
            <span className="price-note">
              <Globe2 size={14} /> Priced automatically in your local currency
            </span>
          </div>
        </div>
        <div className="shelf-wrap">
          <div className="shelf" ref={shelfRef}>
            {[...books, ...books].map((b, i) => (
              <Spine key={i} color={b.spine} h={`${58 + ((i * 17) % 70)}%`} i={i % 14} />
            ))}
          </div>
        </div>
      </div>

      {/* FEATURED */}
      <div className="section wrap" id="browse">
        <div className="section-head">
          <div>
            <div className="eyebrow label"><Award size={12} /> Curated this week</div>
            <h2 className="disp">Featured books</h2>
          </div>
        </div>
        <div className="rail">
          {books.slice(0, 6).map((b) => (
            <BookCover key={b.id} book={b} onOpen={setModalBook} />
          ))}
        </div>
      </div>

      {/* TRENDING */}
      <div className="section wrap">
        <div className="section-head">
          <div>
            <div className="eyebrow label"><TrendingUp size={12} /> Right now</div>
            <h2 className="disp">Trending</h2>
          </div>
        </div>
        <div className="rail">
          {[...books].reverse().slice(0, 6).map((b) => (
            <BookCover key={b.id} book={b} onOpen={setModalBook} />
          ))}
        </div>
      </div>

      {/* CATEGORIES + SEARCH + GRID */}
      <div className="section wrap">
        <div className="section-head">
          <div>
            <div className="eyebrow label">Explore</div>
            <h2 className="disp">Search the shelves</h2>
          </div>
          <div className="search-bar">
            <Search size={17} color="#93949E" />
            <input
              placeholder="Search title, author, or genre…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
        </div>
        <div className="cat-pills" style={{ marginBottom: 30 }}>
          {CATEGORIES.map((c) => (
            <button
              key={c}
              className={`pill ${activeCat === c ? "active" : ""}`}
              onClick={() => setActiveCat(c)}
            >
              {c}
            </button>
          ))}
        </div>
        <div className="book-grid">
          {filtered.map((b) => (
            <BookCover key={b.id} book={b} onOpen={setModalBook} />
          ))}
          {filtered.length === 0 && (
            <p style={{ color: "var(--muted)" }}>No books match that search yet.</p>
          )}
        </div>
      </div>

      {/* NEW RELEASES / MOST POPULAR */}
      <div className="section wrap">
        <div className="section-head">
          <div>
            <div className="eyebrow label">Fresh on the shelf</div>
            <h2 className="disp">New releases</h2>
          </div>
        </div>
        <div className="rail">
          {books.slice(3, 9).map((b) => (
            <BookCover key={b.id} book={b} onOpen={setModalBook} />
          ))}
        </div>
      </div>

      <div className="section wrap">
        <div className="section-head">
          <div>
            <div className="eyebrow label">Reader favorites</div>
            <h2 className="disp">Most popular</h2>
          </div>
        </div>
        <div className="rail">
          {[...books].sort((a, b) => b.readers - a.readers).slice(0, 6).map((b) => (
            <BookCover key={b.id} book={b} onOpen={setModalBook} />
          ))}
        </div>
      </div>

      {/* AUTHORS */}
      <div className="section wrap" id="authors">
        <div className="section-head">
          <div>
            <div className="eyebrow label">Behind the books</div>
            <h2 className="disp">Top authors</h2>
          </div>
        </div>
        <div className="author-grid">
          {AUTHORS.map((a) => (
            <div className="author-card" key={a.name}>
              <div className="author-avatar">{a.name[0]}</div>
              <div>
                <div className="author-name">{a.name}</div>
                <div className="author-stat">{a.books} books · {a.readers} readers</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* TESTIMONIALS */}
      <div className="section wrap">
        <div className="section-head">
          <div>
            <div className="eyebrow label">From the community</div>
            <h2 className="disp">What readers say</h2>
          </div>
        </div>
        <div className="test-grid">
          {TESTIMONIALS.map((t) => (
            <div className="test-card" key={t.name}>
              <Quote size={20} color="#C9A24B" />
              <p>"{t.quote}"</p>
              <div className="test-name">{t.name}</div>
              <div className="test-place"><MapPin size={11} /> {t.place}</div>
            </div>
          ))}
        </div>
      </div>

      {/* PRICING STRIP */}
      <div className="section wrap" id="pricing">
        <div className="section-head">
          <div>
            <div className="eyebrow label">Simple pricing</div>
            <h2 className="disp">One plan. Every book.</h2>
          </div>
        </div>
        <div style={{ display: "flex", justifyContent: "center" }}>
          <div className="price-card">
            <div className="label" style={{ color: "var(--muted)", fontSize: 11 }}>Monthly subscription</div>
            <div className="price-amount">{cur.symbol}{localPrice}</div>
            <div style={{ color: "var(--muted)", fontSize: 13 }}>
              ≈ $1 USD · billed in {COUNTRY_LABEL[country]}
            </div>
            <select
              className="country-select"
              value={country}
              onChange={(e) => setCountry(e.target.value)}
            >
              {Object.keys(COUNTRY_LABEL).map((k) => (
                <option key={k} value={k}>{COUNTRY_LABEL[k]}</option>
              ))}
            </select>
            <div style={{ marginTop: 22, textAlign: "left" }}>
              {["Unlimited access to every book", "Offline & sync across devices",
                "Cancel anytime, no contracts", "New titles added weekly"].map((f) => (
                <div className="price-feat" key={f}><Check size={16} /> {f}</div>
              ))}
            </div>
            <button className="btn-gold" style={{ width: "100%", marginTop: 22, justifyContent: "center" }}
              onClick={() => setShowPricing(true)}>
              Subscribe for {cur.symbol}{localPrice}/mo
            </button>
          </div>
        </div>
      </div>

      {/* FAQ */}
      <div className="section wrap" id="faq" style={{ maxWidth: 760, marginInline: "auto" }}>
        <div className="section-head">
          <div>
            <div className="eyebrow label">Good to know</div>
            <h2 className="disp">Frequently asked</h2>
          </div>
        </div>
        {FAQS.map((f, i) => (
          <div className="faq-item" key={f.q}>
            <button className="faq-q" onClick={() => setOpenFaq(openFaq === i ? -1 : i)}>
              {f.q}
              <ChevronDown size={18} className={`faq-icon ${openFaq === i ? "open" : ""}`} />
            </button>
            <div className={`faq-a ${openFaq === i ? "open" : ""}`}>
              <p>{f.a}</p>
            </div>
          </div>
        ))}
      </div>

      {/* CONTACT */}
      <div className="section wrap" id="contact">
        <div className="contact-card">
          <div>
            <div className="eyebrow label">Talk to us</div>
            <h2 className="disp" style={{ fontSize: 30, marginBottom: 18 }}>We read our email too.</h2>
            <div className="contact-row"><Mail size={16} /> support@bookverseglobal.com</div>
            <div className="contact-row"><Globe2 size={16} /> Support in 12 languages, around the clock</div>
            <div className="contact-row"><MapPin size={16} /> Serving readers in 190+ countries</div>
          </div>
          <div>
            <input className="field" placeholder="Your name" />
            <input className="field" placeholder="Your email" />
            <textarea className="field" placeholder="How can we help?" rows={4} />
            <button className="btn-gold" style={{ width: "100%", justifyContent: "center" }}>Send message</button>
          </div>
        </div>
      </div>

      {/* FOOTER */}
      <div className="footer">
        <div className="wrap">
          <div className="footer-grid">
            <div>
              <div className="brand" style={{ marginBottom: 14 }}>
                <span className="brand-mark"><BookOpen size={16} /></span>
                <span>BookVerse Global</span>
              </div>
              <p style={{ color: "var(--muted)", fontSize: 13.5, lineHeight: 1.6, maxWidth: 260 }}>
                A quiet library for the whole world — one subscription,
                every book, priced fairly wherever you read from.
              </p>
            </div>
            <div>
              <h4 className="label">Library</h4>
              <a href="#browse">Browse books</a>
              <a href="#authors">Top authors</a>
              <a href="#pricing">Pricing</a>
            </div>
            <div>
              <h4 className="label">Company</h4>
              <a href="#">About</a>
              <a href="#">Careers</a>
              <a href="#contact">Contact</a>
            </div>
            <div>
              <h4 className="label">Legal</h4>
              <a href="#">Terms</a>
              <a href="#">Privacy</a>
              <a href="#">Publishers</a>
            </div>
          </div>
          <div className="footer-bottom">
            <span>© 2026 BookVerse Global. All rights reserved.</span>
            <span>Made for readers everywhere.</span>
          </div>
        </div>
      </div>

      {/* BOOK MODAL */}
      {modalBook && (
        <div className="modal-overlay" onClick={() => setModalBook(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setModalBook(null)}><X size={17} /></button>
            <div className="eyebrow label">{modalBook.category}</div>
            <h2 className="disp" style={{ fontSize: 28, marginBottom: 6 }}>{modalBook.title}</h2>
            <div style={{ color: "var(--muted)", fontSize: 14, marginBottom: 16 }}>by {modalBook.author}</div>
            <div style={{ display: "flex", gap: 18, flexWrap: "wrap", fontSize: 13, color: "var(--muted)", marginBottom: 18 }}>
              <span style={{ display: "flex", alignItems: "center", gap: 5 }}><Star size={14} fill="#C9A24B" stroke="none" />{modalBook.rating}</span>
              <span style={{ display: "flex", alignItems: "center", gap: 5 }}><Users size={14} />{modalBook.readers.toLocaleString()} readers</span>
              <span style={{ display: "flex", alignItems: "center", gap: 5 }}><Clock size={14} />{modalBook.length}</span>
              <span style={{ display: "flex", alignItems: "center", gap: 5 }}><Globe2 size={14} />{modalBook.language}</span>
            </div>
            <p style={{ color: "#D9D5C7", fontSize: 14.5, lineHeight: 1.65, marginBottom: 20 }}>{modalBook.desc}</p>
            {modalBook.preview.map((p, i) => (
              <p key={i} style={{ color: "#D9D5C7", fontSize: 14.5, lineHeight: 1.7, marginBottom: 14, fontFamily: "'Fraunces',serif" }}>{p}</p>
            ))}
            <div className="locked-block">
              <div className="locked-cta">
                <Lock size={20} color="#C9A24B" />
                <div className="disp" style={{ fontSize: 17, fontWeight: 600 }}>The rest of this book is locked</div>
                <div style={{ color: "var(--muted)", fontSize: 13, maxWidth: 340 }}>
                  Subscribe once to read every chapter of every book on BookVerse.
                </div>
                <button className="btn-gold" style={{ marginTop: 8 }}
                  onClick={() => { setModalBook(null); setShowPricing(true); }}>
                  Read full book <Play size={13} />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* PRICING MODAL */}
      {showPricing && (
        <div className="modal-overlay" onClick={() => setShowPricing(false)}>
          <div className="price-card" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 440 }}>
            <button className="modal-close" style={{ position: "absolute", top: 18, right: 18 }} onClick={() => setShowPricing(false)}><X size={17} /></button>
            <div className="label" style={{ color: "var(--gold)", fontSize: 11 }}>BookVerse Premium</div>
            <div className="price-amount">{cur.symbol}{localPrice}<span style={{ fontSize: 18, color: "var(--muted)" }}>/mo</span></div>
            <div style={{ color: "var(--muted)", fontSize: 13, marginBottom: 4 }}>≈ $1 USD, detected for {COUNTRY_LABEL[country]}</div>
            <select className="country-select" value={country} onChange={(e) => setCountry(e.target.value)}>
              {Object.keys(COUNTRY_LABEL).map((k) => <option key={k} value={k}>{COUNTRY_LABEL[k]}</option>)}
            </select>
            <div style={{ marginTop: 22, textAlign: "left" }}>
              {["Unlimited reading, every title", "Cancel anytime", "Cards, Apple Pay, Google Pay, PayPal & more"].map((f) => (
                <div className="price-feat" key={f}><Check size={16} /> {f}</div>
              ))}
            </div>
            <button className="btn-gold" style={{ width: "100%", marginTop: 22, justifyContent: "center" }}>
              Continue to payment
            </button>
            <div style={{ color: "var(--muted)", fontSize: 11.5, marginTop: 12 }}>
              Demo checkout — connect Stripe/PayPal/Flutterwave/Paystack in production.
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
