# TESCA Tourism (`tescatourism.com`)

The full-stack domestic & international tourism platform for the **TESCA Group** (Surat, Gujarat — est. 2005), built with **Next.js App Router + React 19** for unified frontend & backend hosting on **Vercel**.

- **Contact / WhatsApp:** `+91 99249 60609`
- **Email:** `tescatourism@gmail.com`
- **Domain:** `https://tescatourism.com`

## Tech Stack
- **Next.js 16 (App Router)** + **React 19** + **Strict TypeScript**
- **Tailwind CSS v4** (`@tailwindcss/postcss`)
- **Neon Postgres** (`@neondatabase/serverless` + **Drizzle ORM**) for lead persistence
- **Nodemailer (Google Gmail SMTP)** for instant email notifications
- **Zod** strict client & server request validation
- **Signed HttpOnly Cookie Auth** protecting the `/admin` leads dashboard
- **Vercel** — single deployment for both frontend pages and Node.js API Route Handlers

## Local Development
1. Copy `.env.example` to `.env.local` and fill in values:
   ```bash
   cp .env.example .env.local
   ```
   > Even without `DATABASE_URL` or Gmail SMTP set locally, the site runs in dev mode using an explicit in-memory store (labeled on `/admin` and `/api/health`).
2. Install & start:
   ```bash
   npm install
   npm run dev
   ```

## Google Gmail SMTP Setup (Nodemailer)
1. Enable **2-Step Verification** on the sending Google account (`tescatourism@gmail.com`).
2. Create an App Password at [Google App Passwords](https://myaccount.google.com/apppasswords).
3. Set in `.env.local` and **Vercel Project Settings → Environment Variables**:
   - `GMAIL_USER=tescatourism@gmail.com`
   - `GMAIL_APP_PASSWORD=<16-char-app-password>`
   - `CONTACT_TO_EMAIL=tescatourism@gmail.com`

## Database Setup (Neon Postgres on Vercel)
1. Link & provision Neon Postgres via Vercel Marketplace:
   ```bash
   vercel install neon
   vercel env pull .env.local --yes
   ```
2. Push schema:
   ```bash
   npm run db:push
   ```

## Admin Dashboard (`/admin`)
Set these environment variables locally and on Vercel:
- `ADMIN_PASSWORD=<strong-password>`
- `SESSION_SECRET=<random-hex>` — generate via:
  ```bash
  node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
  ```

## Typecheck & Build
```bash
npm run validate
```

## API Routes
- `POST /api/inquiries` — validates inquiry (Zod `.strict()`), deduplicates by idempotency UUID, rate-limits per IP, persists to Neon Postgres, sends Gmail alert via Nodemailer, returns WhatsApp & `mailto:` handoff URLs
- `POST /api/admin/login` — timing-safe password verification issuing HMAC-signed `HttpOnly` cookie
- `POST /api/admin/logout` — clears session cookie
- `GET /api/admin/inquiries` — lists inquiries with `?status=` & `?q=` filtering (authenticated)
- `PATCH /api/admin/inquiries/[id]` — updates inquiry `status` and `adminNotes` (authenticated)
- `GET /api/health` — readiness report (storage mode, mailer status, admin auth status)
