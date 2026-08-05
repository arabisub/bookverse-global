# BookVerse Global — Frontend

Next.js 14 (App Router) frontend, wired to the `/backend` API.

## Setup

```bash
npm install
cp .env.local.example .env.local   # set NEXT_PUBLIC_API_URL to your backend URL
npm run dev                         # http://localhost:3000
```

## Pages

- `/` — home, lists books from `GET /api/books`, search
- `/signup`, `/login` — auth, stores JWT in localStorage
- `/books/[id]` — public preview (title, author, description) + locked banner
- `/read/[id]` — protected reading view, calls `GET /api/books/:id/read`
  (redirects to pricing if no active subscription)
- `/pricing` — fetches local-currency price from `GET /api/pricing`, starts
  checkout via `POST /api/payments/checkout`
- `/admin` — analytics + "add a book" form (requires ADMIN role)

## Before deploying

1. Deploy `/backend` first (Railway/Render) and copy its URL into
   `NEXT_PUBLIC_API_URL`.
2. This starter keeps things intentionally simple — for production, add:
   proper form validation, a real PDF/EPUB reader component with
   copy-paste/right-click disabled, loading skeletons, and a design pass
   on the marketing sections (see the standalone `bookverse-landing.jsx`
   for the fuller marketing-page treatment — merge its sections into `/`
   once you're happy with the content).
3. Deploy to Vercel: `vercel --prod`, or connect the GitHub repo in the
   Vercel dashboard and set `NEXT_PUBLIC_API_URL` as an environment variable.
