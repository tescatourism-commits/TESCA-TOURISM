# StaggeredMenu Mobile & Tablet Integration

**Status:** Approved by user (`2027-01-01`)  
**Scope:** Small UI change — `< 1024px` (`lg:hidden`) navigation drawer only. Desktop (`lg+`) pill navbar stays unchanged.

## Intent
Replace the plain `#mobile-drawer` dropdown in `src/components/Navbar.tsx` with the React Bits `<StaggeredMenu />` GSAP animation tailored to TESCA Tourism's brand and mobile ergonomics.

## Decisions
- **Animation engine:** `gsap` (matches the requested React Bits component).
- **Layout:**
  - Mobile (`< 640px`): full-screen `100dvh` panel with `env(safe-area-inset-*)` padding.
  - Tablet (`640px–1023px`): right-anchored drawer (`clamp(360px, 58vw, 460px)`) with click-away dimmed scrim.
  - Desktop (`>= 1024px`): hidden; existing horizontal pill nav stays intact.
- **Layering:** StaggeredMenu overlay at `z-[45]` (above `WhatsAppFloat` at `z-40`), existing `<header>` stays at `z-50` (un-inverted colored TESCA logo, Search + animated hamburger→`×` button stay in place), below `NavbarSearchDialog` (`z-[70]`).
- **Brand styling:**
  - Staggered underlay layers: `#042022` (deep teal) and `#067779` (TESCA teal)
  - Panel surface: `#FAF9F6` (bone white)
  - Accent: `#F08A00` (warm amber)
- **Content & numbering:**
  - `NAV_LINKS` rendered via `next/link` with active state (teal text + amber dot).
  - Item numbering (`01–06`) positioned on the **right** inside a flex row (fluid `clamp` font size so narrow phones never overflow or overlap).
  - Bottom CTA actions: **WhatsApp Travel Desk** (`btn-whatsapp`) and **Call +91 99249 60609** (`btn-outline-dark`).
  - Social links (`SITE.social`): Instagram, Facebook, YouTube.
- **Accessibility & polish:**
  - `48px` minimum tap targets.
  - `Escape` key closes menu and returns focus to toggle button.
  - Body scroll lock while open.
  - Auto-close on route change.
  - `prefers-reduced-motion` skips GSAP sweeps/spins and toggles cleanly.
  - Focus trap while open via `Tab` / `Shift+Tab` inside header + panel (or `inert`/aria-hidden when closed).

## Files
- `src/components/StaggeredMenu.tsx` (new)
- `src/styles/staggered-menu.css` (new, imported in `src/app/layout.tsx`)
- `src/components/Navbar.tsx` (updated to render `StaggeredMenu` + `StaggeredBurgerIcon`)
- `src/app/layout.tsx` (import `@/styles/staggered-menu.css`)
