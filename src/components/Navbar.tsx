'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, Phone, Search, X } from 'lucide-react';
import NavbarSearchDialog from './NavbarSearchDialog';
import { NAV_LINKS, SITE, buildWhatsAppUrl } from '@/data/site';

const TRANSPARENT_PREFIXES = ['/destinations/'];

export default function Navbar() {
  const pathname = usePathname() || '/';
  const cleanPath = pathname.replace(/\/+$/, '') || '/';
  const isTransparent =
    cleanPath === '/' ||
    TRANSPARENT_PREFIXES.some((prefix) => cleanPath.startsWith(prefix));

  const [scrolled, setScrolled] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const desktopSearchBtnRef = useRef<HTMLButtonElement>(null);
  const mobileSearchBtnRef = useRef<HTMLButtonElement>(null);

  const openSearch = () => {
    setDrawerOpen(false);
    setSearchOpen(true);
  };

  const closeSearch = useCallback(() => {
    setSearchOpen(false);
    window.setTimeout(() => {
      if (desktopSearchBtnRef.current?.offsetParent) {
        desktopSearchBtnRef.current.focus();
      } else {
        mobileSearchBtnRef.current?.focus();
      }
    }, 10);
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, [cleanPath]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDrawerOpen(false);
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setDrawerOpen(false);
        setSearchOpen((prev) => !prev);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, []);

  useEffect(() => {
    setDrawerOpen(false);
    setSearchOpen(false);
  }, [cleanPath]);

  const useSolid = !isTransparent || scrolled || drawerOpen;
  const quickWa = buildWhatsAppUrl(
    'Hi TESCA Tourism, I would like help planning a holiday package.'
  );

  return (
    <>
      <header
        className={`fixed inset-x-0 z-50 transition-all duration-300 ${
          useSolid
            ? 'top-2.5 sm:top-3.5 px-3 sm:px-6 text-ink'
            : 'top-0 px-0 text-white'
        }`}
      >
        <div
          className={`mx-auto flex items-center justify-between gap-4 transition-all duration-300 ${
            useSolid
              ? 'max-w-[1280px] h-[66px] rounded-full px-4 sm:px-6 glass-nav-scrolled'
              : 'container-ed h-20'
          }`}
        >
        {/* New logo ONLY — no extra text */}
        <Link
          href="/"
          aria-label="TESCA Tourism home"
          className="inline-flex items-center shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-500 rounded-xl"
        >
          <span
            className={`inline-flex items-center transition-all duration-300 ${
              useSolid
                ? 'px-0 py-0 bg-transparent'
                : 'rounded-2xl bg-white/86 px-2.5 py-1 backdrop-blur-xl ring-1 ring-white/70 shadow-[inset_0_1px_0_rgba(255,255,255,0.95),0_8px_24px_-12px_rgba(4,32,34,0.3)]'
            }`}
          >
            <img
              src="/images/tesca-tourism-logo.png"
              alt="TESCA Tourism"
              width={254}
              height={100}
              className={`w-auto object-contain transition-all duration-300 ${
                useSolid ? 'h-11' : 'h-9'
              }`}
            />
          </span>
        </Link>

        {/* Apple Liquid Glass pill navigation */}
        <nav
          aria-label="Primary Navigation"
          className={`hidden lg:flex items-center gap-1 rounded-full px-1.5 py-1.5 transition-all duration-300 ${
            useSolid ? 'glass-nav-pill-solid' : 'glass-nav-pill-clear'
          }`}
        >
          {NAV_LINKS.map((link) => {
            const active =
              link.href === '/'
                ? cleanPath === '/'
                : cleanPath.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={active ? 'page' : undefined}
                className={`rounded-full px-4 py-2 text-[13px] font-semibold transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500 ${
                  active ? 'bg-teal-600 text-white shadow-xs' : 'hover:bg-current/10'
                }`}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Earlier desktop actions: search modal + phone + amber button */}
        <div className="hidden md:flex items-center gap-2.5 shrink-0">
          <button
            ref={desktopSearchBtnRef}
            type="button"
            onClick={openSearch}
            aria-label="Search destinations"
            aria-haspopup="dialog"
            aria-expanded={searchOpen}
            title="Search destinations (Ctrl+K)"
            className={`inline-flex h-11 w-11 items-center justify-center rounded-full transition-all active:scale-[0.94] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500 ${
              useSolid
                ? 'glass-nav-pill-solid text-teal-950 hover:text-teal-700'
                : 'glass-nav-pill-clear text-white hover:border-amber-400/70 hover:text-amber-300'
            }`}
          >
            <Search className="h-4 w-4" aria-hidden="true" />
          </button>
          <a
            href={`tel:+91${SITE.phoneRaw}`}
            className="text-[13px] font-semibold tracking-tight hover:text-amber-500 transition-colors hidden xl:inline-flex items-center gap-1.5"
          >
            <Phone className="h-4 w-4 text-amber-500 shrink-0" aria-hidden="true" />
            {SITE.phoneDisplay}
          </a>
          <a
            href={quickWa}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-amber !px-5 !py-2.5 !text-[13px]"
          >
            Plan My Trip
            <span aria-hidden="true">→</span>
          </a>
        </div>

        {/* Mobile actions: search modal + menu button */}
        <div className="flex items-center gap-2 lg:hidden">
          <button
            ref={mobileSearchBtnRef}
            type="button"
            onClick={openSearch}
            aria-label="Search destinations"
            aria-haspopup="dialog"
            aria-expanded={searchOpen}
            className={`inline-flex md:hidden h-11 w-11 items-center justify-center rounded-full transition active:scale-[0.94] cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-500 ${
              useSolid ? 'glass-nav-pill-solid text-teal-950' : 'glass-nav-pill-clear text-white'
            }`}
          >
            <Search className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => setDrawerOpen((prev) => !prev)}
            aria-label={drawerOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={drawerOpen}
            aria-controls="mobile-drawer"
            className={`inline-flex h-11 w-11 items-center justify-center rounded-full transition active:scale-[0.94] cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-500 ${
              useSolid ? 'glass-nav-pill-solid text-teal-950' : 'glass-nav-pill-clear text-white'
            }`}
          >
            {drawerOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {drawerOpen && (
        <div
          id="mobile-drawer"
          className="lg:hidden mx-auto mt-2.5 max-w-[1280px] rounded-[2rem] glass-panel text-ink overflow-hidden glass-enter"
        >
          <nav aria-label="Mobile Navigation" className="flex flex-col gap-1 p-5">
            {NAV_LINKS.map((link) => {
              const active =
                link.href === '/'
                  ? cleanPath === '/'
                  : cleanPath.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={active ? 'page' : undefined}
                  className={`rounded-xl px-4 py-3 text-[15px] font-semibold transition-colors min-h-[44px] flex items-center justify-between ${
                    active ? 'bg-teal-600 text-white' : 'text-ink hover:bg-teal-50'
                  }`}
                >
                  <span>{link.label}</span>
                  <span aria-hidden="true" className={active ? 'text-white' : 'text-ink-muted'}>
                    →
                  </span>
                </Link>
              );
            })}
            <div className="mt-4 pt-4 border-t border-teal-950/10 flex flex-col gap-2.5">
              <a href={`tel:+91${SITE.phoneRaw}`} className="btn-outline-dark w-full justify-center">
                Call {SITE.phoneDisplay}
              </a>
              <a
                href={quickWa}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-whatsapp w-full justify-center"
              >
                WhatsApp Travel Desk
              </a>
            </div>
          </nav>
        </div>
      )}
      </header>
      <NavbarSearchDialog open={searchOpen} onClose={closeSearch} />
    </>
  );
}
