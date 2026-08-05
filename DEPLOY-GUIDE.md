# BookVerse Global — Jagorar Dora App ɗin Live (Mataki-mataki)

Bi wannan tsari daga sama zuwa ƙasa. Kowane mataki yana ɗaukar mintuna 5-15.

---

## MATAKI 1 — Database (PostgreSQL kyauta)
1. Je zuwa **supabase.com** ko **railway.app** → ka yi sign up (kyauta)
2. Ƙirƙiri sabon Project → za ka samu wani `DATABASE_URL` (misali:
   `postgresql://user:pass@host:5432/dbname`)
3. Ajiye wannan URL — za ka buƙace shi a Mataki 3

## MATAKI 2 — Kayan Ajiya (Cloudinary don hotuna da littattafai)
1. Je zuwa **cloudinary.com** → sign up kyauta
2. Daga Dashboard, kwafi: `Cloud Name`, `API Key`, `API Secret`

## MATAKI 3 — Turawa Backend (Railway)
1. Je zuwa **railway.app** → "New Project" → "Deploy from GitHub repo"
   (dole ka ɗora fayilolin `bookverse-backend.zip` da na baiwa zuwa GitHub
   repo naka tukuna — buɗe GitHub.com, ƙirƙiri repo, ɗora fayilolin)
2. A Railway, je zuwa "Variables" ka ƙara duk abin da ke cikin `.env.example`:
   - `DATABASE_URL` (daga Mataki 1)
   - `JWT_SECRET` (rubuta kalmomi na random, misali: `bv-super-secret-2026-xyz`)
   - `CLOUDINARY_URL`
3. Railway zai gudanar da `npm install` da `npm start` kai tsaye
4. Bayan ya gama, za ka samu URL kamar: `https://bookverse-backend.up.railway.app`
5. Buɗe wannan URL a browser + `/health` — idan ka ga `{"status":"ok"}`, ya yi nasara

## MATAKI 4 — Gudanar da Database Migration
A cikin Railway "Shell" ko a komfutarka (idan ka shigar da Node.js):
```bash
npx prisma migrate deploy
```

## MATAKI 5 — Asusun Biyan Kuɗi (zaɓi wanda ya dace da yankinka)
- **Stripe** (stripe.com) — don ƙasashen yamma, katin bashi/credit
- **Flutterwave** (flutterwave.com) — don Najeriya da Afirka
- **Paystack** (paystack.com) — don Najeriya/Ghana
- **PayPal** (developer.paypal.com)

Kowanne zai baka `SECRET_KEY` — ka ƙara su cikin Railway Variables kamar
Mataki 3.

## MATAKI 6 — Turawa Frontend (Vercel)
1. Je zuwa **vercel.com** → sign up kyauta
2. Ɗauko landing page (`bookverse-landing.jsx`) — amma dole a fara mayar da
   shi zuwa cikakken Next.js project (fayil ɗaya kaɗai bai isa ba don
   deploy — ina iya gina maka wannan Next.js project idan ka tabbatar)
3. "New Project" → haɗa GitHub repo ɗin frontend
4. A "Environment Variables" ƙara: `NEXT_PUBLIC_API_URL=https://bookverse-backend.up.railway.app`
5. Deploy → za ka samu URL kamar `https://bookverse-global.vercel.app`

## MATAKI 7 — Domain na Kanka (na zaɓi)
Saya domain (misali `bookverseglobal.com`) daga Namecheap/GoDaddy, sannan
haɗa shi zuwa Vercel a "Domains" settings.

## MATAKI 8 — Gwada Duk Tsari
1. Buɗe app ɗin, yi sign up
2. Admin ya loga (dole a fara canza rawar admin ta hannu a database:
   `role = "ADMIN"`), ya ɗora littafi na farko
3. Wani mai amfani ya biya $1 (a test mode tukuna)
4. Ka tabbatar an buɗe littafin gaba ɗaya bayan biya

---

**Muhimmin abu:** Mataki 6 yana buƙatar cikakken Next.js frontend (ba
fayil ɗaya na React ba). Ina iya gina maka wannan yanzu — zai ɗauki
fayiloli da yawa (pages, API calls zuwa backend, login/signup forms,
admin dashboard, reading page). Ka tabbatar in fara?
