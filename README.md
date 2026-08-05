# BookVerse Global — Full App Package

This is the complete codebase: Next.js frontend + Express/Prisma backend.

## Folders
- `/backend`  — API, database schema, auth, payments, admin routes
- `/frontend` — Next.js site (home, login/signup, book pages, pricing, admin)
- `DEPLOY-GUIDE.md` — step-by-step guide to put this live (Railway + Vercel)

## Quick start (local)
```bash
# 1. Backend
cd backend
npm install
cp .env.example .env        # fill in DATABASE_URL, JWT_SECRET, gateway keys
npx prisma migrate dev --name init
npm run dev                 # http://localhost:4000

# 2. Frontend (new terminal)
cd frontend
npm install
cp .env.local.example .env.local   # NEXT_PUBLIC_API_URL=http://localhost:4000
npm run dev                 # http://localhost:3000
```

## What's real vs. stubbed
Real: auth (JWT + bcrypt), database schema, book browsing/preview/locking,
subscription gating, admin CRUD + analytics, rate limiting, role-based access.

Stubbed (marked `TODO` in code — needs your own API keys):
Stripe/PayPal/Flutterwave/Paystack charge calls, Google/Apple login token
verification, email sending, file upload to Cloudinary/S3.

See `DEPLOY-GUIDE.md` for exactly what accounts to create and where each
key goes.
