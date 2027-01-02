# TESCA Tourism Project Standards

## Stack
- Framework: **Next.js 16 (App Router)** + **React 19**
- Styling: **Tailwind CSS v4** (`@tailwindcss/postcss`, `@theme` tokens)
- Validation: **Zod** (`.strict()`) for all client & server API boundaries
- Database: **Neon Postgres** (`@neondatabase/serverless` + **Drizzle ORM**, lazy `getDb()`)
- Email: **Google Gmail SMTP via Nodemailer** (`smtp.gmail.com:465`, TLS, App Password)
- Auth: Timing-safe password check + HMAC-SHA256 signed `HttpOnly`, `Secure`, `SameSite=Lax` cookie for `/admin`
- Hosting: **Vercel** (frontend + Node.js API Route Handlers deployed together)
- Language: Strict TypeScript

## Brand Identity
- Name: **TESCA Tourism** (Sister department of TESCA Visa Consultancy & Spoken English, Since 2005)
- Domain: `https://tescatourism.com`
- Email: `tescatourism@gmail.com`
- Contact / WhatsApp: `+91 99249 60609` (`9924960609`)
- Palette: TESCA Deep Teal (`#067779` / `#042628`), Warm Amber/Saffron (`#E8760C` / `#F08A00`), Heritage Crimson dot (`#F0181D`), Bone White (`#FAF9F6`), Glacier Teal (`#F2F8F8`)
- Typography: `Fraunces` (editorial display serif), `General Sans` (geometric headings), `Plus Jakarta Sans` (body & UI)

## Quality Standards
- Follow Next.js App Router, React 19, Tailwind v4, and WCAG 2.1 AA web design guidelines
- Explicit image dimensions / aspect ratios for CLS < 0.1
- Validate all form & API inputs strictly with Zod `.strict()`
- Always escape HTML in Nodemailer templates (`escHtml`)
- Never commit `.env.local` or secrets; never expose raw DB/SMTP errors to clients
- Verify `npm run validate` (`tsc --noEmit && next build`) passes before completion

## Desktop & Browser Automation
- Use `agent-desktop` to see and operate desktop apps headless via OS accessibility trees (JSON + element refs). Before the first use, run `agent-desktop skills get desktop` and `agent-desktop skills get platform`, and follow them. On PowerShell, always single-quote refs (`'@s8f3k2p9:e8'`).
- Use `agent-browser` for headless web-app DOM/ref testing (`agent-browser skills get core`). Use screenshots/visual checks only when verifying layout, styling, or animation rendering.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
