# BookVerse Global — Backend

Express + Prisma (PostgreSQL) API for BookVerse Global.

## Setup

```bash
npm install
cp .env.example .env      # fill in DATABASE_URL, JWT_SECRET, gateway keys
npx prisma migrate dev --name init
npm run dev                # starts on http://localhost:4000
```

## What's wired up

- **Auth**: register / login / email verify / password reset (JWT). Google
  and Apple login routes are stubbed — plug in `google-auth-library` /
  `apple-signin-auth` where marked `TODO`.
- **Books**: browse, search, public preview (title/author/first 2 paragraphs
  only), protected `/read` endpoint gated by `requireActiveSubscription`.
- **Pricing**: `/api/pricing` returns the $1 USD subscription converted to the
  visitor's local currency based on their detected country, plus which
  payment gateway to show them.
- **Payments**: one `/api/payments/checkout` endpoint fans out to
  Stripe / PayPal / Flutterwave / Paystack. Each gateway function is a
  clearly marked stub — uncomment and add your own API keys.
- **Webhooks**: `/api/payments/webhook/:gateway` activates a 30-day
  subscription on a verified successful payment.
- **Admin**: create/edit/delete books, manage users, analytics summary,
  announcements — all behind `requireRole("ADMIN","SUPERADMIN")`.
- **Security**: helmet, CORS, global + auth-specific rate limiting,
  bcrypt password hashing, JWT auth, role-based access control.

## What you still need to do before going live

1. Create real accounts with Stripe, PayPal, Flutterwave, and Paystack, and
   drop the keys into `.env`.
2. Verify webhook signatures per gateway (marked `TODO` in
   `payments.routes.js`) — do not trust unsigned webhook payloads.
3. Move file storage (book covers, PDFs, EPUBs) to Cloudinary/S3 and store
   only the resulting URLs, as the schema already expects.
4. Swap the email stub in `utils/email.js` for a real provider (Resend,
   SendGrid, SES).
5. Put a queue (BullMQ/SQS) in front of bulk emails and announcements.
6. Deploy: `railway up` or connect this repo to Railway/Render for the API,
   and Vercel for the Next.js frontend.
