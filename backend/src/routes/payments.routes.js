const router = require("express").Router();
const { PrismaClient } = require("@prisma/client");
const { requireAuth } = require("../middleware/auth.middleware");
const { sendReceiptEmail } = require("../utils/email");

const prisma = new PrismaClient();

// ---------------------------------------------------------------
// One entry point that fans out to the right gateway. Each gateway
// function below is a stub — fill in with the real SDK calls using
// your own API keys (never hardcode keys; use env vars).
// ---------------------------------------------------------------

async function chargeStripe({ amountLocal, currency, userEmail }) {
  // const stripe = require("stripe")(process.env.STRIPE_SECRET_KEY);
  // const session = await stripe.checkout.sessions.create({
  //   mode: "payment",
  //   customer_email: userEmail,
  //   line_items: [{ price_data: { currency, unit_amount: Math.round(amountLocal * 100),
  //     product_data: { name: "BookVerse Global — 30 day subscription" } }, quantity: 1 }],
  //   success_url: `${process.env.CLIENT_URL}/subscription/success`,
  //   cancel_url: `${process.env.CLIENT_URL}/pricing`,
  // });
  // return { redirectUrl: session.url, gatewayRef: session.id };
  throw { status: 501, publicMessage: "Stripe not configured — add STRIPE_SECRET_KEY." };
}

async function chargeFlutterwave({ amountLocal, currency, userEmail }) {
  const axios = require("axios");
  const tx_ref = `bv-${Date.now()}-${Math.floor(Math.random() * 10000)}`;

  const response = await axios.post(
    "https://api.flutterwave.com/v3/payments",
    {
      tx_ref,
      amount: amountLocal,
      currency,
      redirect_url: `${process.env.CLIENT_URL}/subscription/success`,
      customer: { email: userEmail },
      customizations: {
        title: "BookVerse Global",
        description: "30-day unlimited reading subscription",
      },
    },
    { headers: { Authorization: `Bearer ${process.env.FLW_SECRET_KEY}` } }
  );

  return { redirectUrl: response.data.data.link, gatewayRef: tx_ref };
}

// Verifies a Flutterwave transaction server-side by tx_ref — call this from
// the webhook handler (or the redirect_url page) before trusting a payment.
async function verifyFlutterwave(tx_ref) {
  const axios = require("axios");
  const res = await axios.get(
    `https://api.flutterwave.com/v3/transactions/verify_by_reference?tx_ref=${tx_ref}`,
    { headers: { Authorization: `Bearer ${process.env.FLW_SECRET_KEY}` } }
  );
  const data = res.data.data;
  return data && data.status === "successful";
}

async function chargePaystack({ amountLocal, currency, userEmail }) {
  // const axios = require("axios");
  // const res = await axios.post("https://api.paystack.co/transaction/initialize",
  //   { email: userEmail, amount: Math.round(amountLocal * 100), currency },
  //   { headers: { Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}` } });
  // return { redirectUrl: res.data.data.authorization_url, gatewayRef: res.data.data.reference };
  throw { status: 501, publicMessage: "Paystack not configured — add PAYSTACK_SECRET_KEY." };
}

async function chargePaypal({ amountLocal, currency }) {
  // Use @paypal/checkout-server-sdk to create an order, return approval link.
  throw { status: 501, publicMessage: "PayPal not configured — add PAYPAL_CLIENT_ID/SECRET." };
}

const GATEWAYS = { STRIPE: chargeStripe, FLUTTERWAVE: chargeFlutterwave, PAYSTACK: chargePaystack, PAYPAL: chargePaypal };

// Quick manual test route while you're wiring things up:
// GET /api/payments/test-flutterwave?email=you@example.com
router.get("/test-flutterwave", requireAuth, async (req, res, next) => {
  try {
    const { redirectUrl, gatewayRef } = await chargeFlutterwave({
      amountLocal: 1550, currency: "NGN", userEmail: req.user.email,
    });
    res.json({ redirectUrl, gatewayRef });
  } catch (err) { next(err); }
});

// POST /api/payments/checkout  { gateway, amountLocal, currency, countryCode }
router.post("/checkout", requireAuth, async (req, res, next) => {
  try {
    const { gateway, amountLocal, currency, countryCode } = req.body;
    const handler = GATEWAYS[gateway];
    if (!handler) return res.status(400).json({ error: "Unsupported payment method." });

    const user = await prisma.user.findUnique({ where: { id: req.user.id } });

    const payment = await prisma.payment.create({
      data: {
        userId: user.id, gateway, status: "PENDING",
        amountUsd: 1, amountLocal, currency, countryCode,
      },
    });

    const { redirectUrl, gatewayRef } = await handler({ amountLocal, currency, userEmail: user.email });
    await prisma.payment.update({ where: { id: payment.id }, data: { gatewayRef } });

    res.json({ redirectUrl, paymentId: payment.id });
  } catch (err) { next(err); }
});

// POST /api/payments/webhook/:gateway
// Each gateway posts here on success. Verify the signature (Stripe:
// stripe.webhooks.constructEvent, Paystack: x-paystack-signature HMAC,
// Flutterwave: verif-hash header) BEFORE trusting the payload.
router.post("/webhook/:gateway", async (req, res, next) => {
  try {
    const { gateway } = req.params;

    // Flutterwave: check the verif-hash header against your dashboard secret
    // hash, AND re-verify the transaction status server-side (never trust
    // the webhook body alone).
    if (gateway.toUpperCase() === "FLUTTERWAVE") {
      const secretHash = process.env.FLW_SECRET_HASH; // set this in Flutterwave dashboard webhook settings
      const signature = req.headers["verif-hash"];
      if (secretHash && signature !== secretHash) {
        return res.status(401).json({ error: "Invalid webhook signature." });
      }
      const tx_ref = req.body?.data?.tx_ref || req.body?.tx_ref;
      const verified = await verifyFlutterwave(tx_ref);
      if (!verified) return res.status(400).json({ error: "Transaction could not be verified." });
    }
    // TODO: add equivalent verification for Stripe (constructEvent) and Paystack (HMAC).

    const gatewayRef =
      req.body?.data?.tx_ref || req.body?.tx_ref || req.body?.gatewayRef || req.body?.reference;
    const payment = await prisma.payment.findUnique({ where: { gatewayRef } });
    if (!payment) return res.status(404).end();

    await prisma.payment.update({ where: { id: payment.id }, data: { status: "SUCCESS" } });

    const endDate = new Date();
    endDate.setDate(endDate.getDate() + 30);
    await prisma.subscription.create({
      data: { userId: payment.userId, status: "ACTIVE", endDate, paymentId: payment.id },
    });

    const user = await prisma.user.findUnique({ where: { id: payment.userId } });
    await sendReceiptEmail(user.email, payment);

    res.status(200).end();
  } catch (err) { next(err); }
});

module.exports = router;
