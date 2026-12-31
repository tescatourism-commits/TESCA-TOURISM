# TESCA Tourism — Next.js + React + Vercel Migration Design

**Date:** 2026-12-30  
**Status:** Approved  

## Intent & Why
The existing repository was scaffolded with **Astro 6 + Cloudflare Workers**, and `node_modules` is currently broken/incomplete (`astro` binary missing). The user wants to migrate **TESCA Tourism** (`tescatourism.com`) to **Next.js (App Router) + React 19 + Tailwind CSS v4** so both frontend and backend deploy together on **Vercel**, with full lead-capture backend functionality using **Google SMTP via Nodemailer** (not Resend).

## Goals
1. Port all existing editorial pages, destination data, assets (`public/images/*`), and interactive components faithfully to Next.js App Router + React 19 + Tailwind CSS v4.
2. Add a production-ready Vercel backend in the same Next.js project:
   - `POST /api/inquiries` — strict Zod validation (`.strict()`), idempotency key deduplication, sliding-window IP rate limiting, persistent storage in Neon Postgres (via Drizzle ORM), email notification to `tescatourism@gmail.com` via **Nodemailer + Gmail SMTP**, and WhatsApp/`mailto:` handoff URLs in the response.
   - `POST /api/admin/login`, `POST /api/admin/logout` — timing-safe admin password verification (`crypto.timingSafeEqual`) issuing an HMAC-SHA256 signed `HttpOnly`, `Secure` (in production), `SameSite=Lax` session cookie.
   - `GET /api/admin/inquiries`, `PATCH /api/admin/inquiries/[id]` — authenticated admin lead listing (search + status filter) and updates (`status`, `adminNotes`).
   - `GET /api/health` — reports runtime readiness of DB, Gmail SMTP, and admin auth configuration without leaking secrets.
3. Build a clean, protected `/admin` leads dashboard matching TESCA's editorial design tokens (login gate, KPI summary, search & status filter tabs, status transitions `new → contacted → quoted → booked → archived`, internal notes, one-click WhatsApp reply).
4. Configure SEO & security cleanly for Vercel:
   - Dynamic `metadata` / Open Graph / Twitter cards + JSON-LD `TravelAgency` schema.
   - `src/app/sitemap.ts`, `src/app/robots.ts`, `src/app/not-found.tsx`, `src/app/error.tsx`.
   - Security headers (`CSP`, `X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`) in `next.config.ts`.
   - `.env.example`, updated `AGENTS.md`, and updated `README.md` with Gmail App Password + Vercel deployment instructions.
5. Make builds safe without live credentials (lazy `getDb()` initialization, no top-level crashes when `DATABASE_URL` or Gmail env vars are unset) and support an explicit non-production in-memory store fallback when `DATABASE_URL` is absent during local dev (clearly marked in `/api/health` and `/admin`).

## Non-Goals
- Multi-user staff accounts, RBAC, or traveler login portals.
- Online payment checkout or live flight/hotel GDS booking APIs.
- CMS/database-driven destination editing (destinations remain typed static data in `src/data/destinations.ts` for speed and zero DB reads on public pages).

## Anti-Goals (Failure Conditions)
- Sending unescaped user input in Nodemailer HTML email bodies.
- Crashing `next build` when env vars (`DATABASE_URL`, `GMAIL_USER`, `GMAIL_APP_PASSWORD`) are not yet configured.
- Leaving leftover Astro/Cloudflare config files (`astro.config.mjs`, `wrangler.jsonc`, `public/_headers`, `src/pages/*.astro`, `src/layouts/Layout.astro`).
- Exposing raw database errors, stack traces, or env var values in API responses.
- Storing session tokens in `localStorage` or comparing passwords with `===`.

## Constraints
- **Stack:** Next.js (App Router, latest stable), React 19, TypeScript (strict), Tailwind CSS v4 (`@tailwindcss/postcss`), Zod, Drizzle ORM + `@neondatabase/serverless`, `nodemailer`, `lucide-react`.
- **Node version:** `>=22.12.0` (current machine: `v24.18.0`).
- **Runtime:** Node.js runtime (`export const runtime = 'nodejs'`) for API routes using `nodemailer` and Node `crypto`.
- **Host:** Vercel (frontend + Route Handlers together).
- **Email provider:** Google Gmail SMTP (`smtp.gmail.com:465`, TLS) via `nodemailer` using `GMAIL_USER` and `GMAIL_APP_PASSWORD` (Google App Password).

## Approaches Considered
1. **Option A (Chosen): Single Next.js App Router + Neon Postgres (Drizzle) + Nodemailer Gmail SMTP + Signed HttpOnly Cookie Admin Auth**
   - Minimal dependencies, single Vercel deployment, free-tier friendly, exact match for Google Nodemailer preference, zero vendor lock-in for admin auth.
2. **Option B: Next.js App Router + Supabase (Postgres + Auth)**
   - Rejected for now: heavier SSR auth setup than needed for a single agency desk.
3. **Option C: Next.js App Router + Prisma Postgres + Clerk Auth**
   - Rejected for now: excessive boilerplate and external auth dependency without a traveler login requirement.

## Architecture Decisions
- **Database Schema (`src/db/schema.ts`):**
  - `inquiries` table: `id` (uuid PK), `idempotencyKey` (text unique, nullable), `fullName`, `phone`, `email` (nullable), `destination`, `travelType`, `travelMonth`, `travelers`, `budget`, `notes` (nullable), `status` (`new` | `contacted` | `quoted` | `booked` | `archived`, default `new`), `adminNotes` (nullable), `createdAt`, `updatedAt`.
  - Indexes on `status` and `createdAt`.
- **Repository Layer (`src/lib/inquiries-store.ts`):**
  - Clean interface used by API routes: uses Neon Postgres via lazy `getDb()` when `DATABASE_URL` is configured; falls back to an in-memory array **only** in non-production (`process.env.NODE_ENV !== 'production'`) with a clear flag (`storageMode: 'postgres' | 'memory' | 'unconfigured'`). In production without `DATABASE_URL`, write/read returns a clean `503 Service Unavailable` error rather than silently losing leads!
- **Email Notification (`src/lib/mailer.ts`):**
  - Uses `nodemailer.createTransport({ host: 'smtp.gmail.com', port: 465, secure: true, auth: { user, pass } })` with lazy creation.
  - Sends a formatted HTML + plain-text alert to `CONTACT_TO_EMAIL` (default `tescatourism@gmail.com`) with `replyTo` set to the traveler's email when provided, and all fields strictly HTML-escaped.
  - Email delivery failure does **not** discard a saved inquiry: `POST /api/inquiries` returns `emailSent: false` and logs a structured error server-side (never exposing credentials/SMTP traces).
- **Security (`src/lib/auth.ts`, `src/lib/rate-limit.ts`, `src/lib/validation.ts`):**
  - Strict Zod `.strict()` schemas for inquiry creation, login, and admin PATCH updates.
  - Per-IP sliding window rate limiting (`10 req / 15 min` on `POST /api/inquiries`, `5 req / 15 min` on `POST /api/admin/login`).
  - CSRF origin check on mutating admin endpoints (`Origin` / `Host` match when present) + `SameSite=Lax` cookie.
  - `crypto.timingSafeEqual` for password and HMAC signature verification.
  - Safe `escHtml()` helper for Nodemailer HTML bodies.
- **Typography & Assets:**
  - `next/font/google` for `Fraunces` and `Plus Jakarta Sans` + Fontshare stylesheet for `General Sans`.
  - All existing assets in `public/images/*` preserved with explicit width/height/aspect ratios.

## Environment Variables (`.env.example`)
- `DATABASE_URL` — Neon Postgres connection string (provision via `vercel install neon`).
- `GMAIL_USER` — Gmail address sending alerts (e.g. `tescatourism@gmail.com`).
- `GMAIL_APP_PASSWORD` — 16-character Google App Password (requires 2-Step Verification).
- `CONTACT_TO_EMAIL` — Recipient email for inquiry alerts (defaults to `tescatourism@gmail.com`).
- `ADMIN_PASSWORD` — Password for `/admin` leads dashboard.
- `SESSION_SECRET` — Random 32+ byte secret for HMAC-signing admin session cookies.
- `NEXT_PUBLIC_SITE_URL` — Canonical site URL (defaults to `https://tescatourism.com`).

## What's Left to the User After Build
- Provision Neon Postgres on Vercel (`vercel install neon`) and push schema (`npm run db:push`).
- Create a Google App Password for Gmail SMTP and set `GMAIL_USER`, `GMAIL_APP_PASSWORD`, `ADMIN_PASSWORD`, and `SESSION_SECRET` in `.env.local` and Vercel Project Settings.
- Initialize Git (optional) and deploy to Vercel (`vercel --prod` or Git integration).
