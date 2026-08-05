const router = require("express").Router();

// Static fallback rates — replace with a live FX API (e.g. exchangerate.host,
// Open Exchange Rates) refreshed on a cron job, cached in Redis for 24h.
const RATES = {
  US: { code: "USD", symbol: "$", rate: 1 },
  GB: { code: "GBP", symbol: "£", rate: 0.79 },
  EU: { code: "EUR", symbol: "€", rate: 0.92 },
  NG: { code: "NGN", symbol: "₦", rate: 1550 },
  IN: { code: "INR", symbol: "₹", rate: 83 },
  CA: { code: "CAD", symbol: "CA$", rate: 1.37 },
  AU: { code: "AUD", symbol: "AU$", rate: 1.52 },
  JP: { code: "JPY", symbol: "¥", rate: 149 },
  DEFAULT: { code: "USD", symbol: "$", rate: 1 },
};

// Best gateway per region — used by the frontend to decide which checkout to show.
function gatewayFor(countryCode) {
  if (["NG", "GH", "KE", "UG", "TZ", "ZA"].includes(countryCode)) return "FLUTTERWAVE";
  if (["NG", "GH"].includes(countryCode)) return "PAYSTACK";
  return "STRIPE"; // Stripe covers cards/Apple Pay/Google Pay in most countries
}

// GET /api/pricing  — reads country from CDN geo header (e.g. Vercel's
// `x-vercel-ip-country`, or Cloudflare's `cf-ipcountry`) with a query
// override for testing: /api/pricing?country=NG
router.get("/", (req, res) => {
  const countryCode =
    (req.query.country || req.headers["x-vercel-ip-country"] || req.headers["cf-ipcountry"] || "US")
      .toString()
      .toUpperCase();

  const fx = RATES[countryCode] || RATES.DEFAULT;
  const localAmount = countryCode === "JP" || countryCode === "NGN"
    ? Math.round(1 * fx.rate)
    : Math.round(1 * fx.rate * 100) / 100;

  res.json({
    countryCode,
    currency: fx.code,
    symbol: fx.symbol,
    amountUsd: 1,
    amountLocal: localAmount,
    recommendedGateway: gatewayFor(countryCode),
  });
});

module.exports = router;
