require("dotenv").config();
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");

const authRoutes = require("./routes/auth.routes");
const bookRoutes = require("./routes/books.routes");
const subscriptionRoutes = require("./routes/subscriptions.routes");
const paymentRoutes = require("./routes/payments.routes");
const adminRoutes = require("./routes/admin.routes");
const pricingRoutes = require("./routes/pricing.routes");

const app = express();

// ---------- Security & performance middleware ----------
app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_URL || "*", credentials: true }));
app.use(express.json({ limit: "2mb" }));

const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 min
  max: 300,
  standardHeaders: true,
  legacyHeaders: false,
});
app.use(globalLimiter);

// Stricter limiter for auth endpoints (anti-bot / brute force protection)
const authLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 20 });
app.use("/api/auth", authLimiter);

// ---------- Routes ----------
app.get("/health", (req, res) => res.json({ status: "ok" }));

app.use("/api/auth", authRoutes);
app.use("/api/books", bookRoutes);
app.use("/api/subscriptions", subscriptionRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/pricing", pricingRoutes);
app.use("/api/admin", adminRoutes);

// ---------- Error handler ----------
app.use((err, req, res, next) => {
  console.error(err);
  res.status(err.status || 500).json({
    error: err.publicMessage || "Something went wrong. Please try again.",
  });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`BookVerse API running on port ${PORT}`));
