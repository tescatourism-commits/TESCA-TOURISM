'use client';

import { useEffect, useRef, type ReactNode, type RefObject } from 'react';
import Link from 'next/link';
import { gsap } from 'gsap';

export interface StaggeredMenuItem {
  label: string;
  href: string;
  ariaLabel?: string;
}

export interface StaggeredMenuSocialItem {
  label: string;
  href: string;
}

interface StaggeredBurgerIconProps {
  open: boolean;
}

export function StaggeredBurgerIcon({ open }: StaggeredBurgerIconProps) {
  const wrapRef = useRef<HTMLSpanElement>(null);
  const topRef = useRef<HTMLSpanElement>(null);
  const midRef = useRef<HTMLSpanElement>(null);
  const botRef = useRef<HTMLSpanElement>(null);
  const hasMountedRef = useRef(false);

  useEffect(() => {
    const wrap = wrapRef.current;
    const top = topRef.current;
    const mid = midRef.current;
    const bot = botRef.current;
    if (!wrap || !top || !mid || !bot) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const duration = !hasMountedRef.current || prefersReduced ? 0 : open ? 0.52 : 0.34;
    const ease = open ? 'power4.out' : 'power3.inOut';
    hasMountedRef.current = true;

    gsap.killTweensOf([wrap, top, mid, bot]);

    if (open) {
      gsap.to(wrap, { rotate: 180, duration, ease, overwrite: 'auto' });
      gsap.to(top, { y: 5.5, rotate: 45, duration, ease, overwrite: 'auto' });
      gsap.to(mid, { scaleX: 0, opacity: 0, duration: duration * 0.6, ease: 'power2.out', overwrite: 'auto' });
      gsap.to(bot, { y: -5.5, rotate: -45, duration, ease, overwrite: 'auto' });
    } else {
      gsap.to(wrap, { rotate: 0, duration, ease, overwrite: 'auto' });
      gsap.to(top, { y: 0, rotate: 0, duration, ease, overwrite: 'auto' });
      gsap.to(mid, { scaleX: 1, opacity: 1, duration: duration * 0.8, delay: duration * 0.15, ease: 'power2.out', overwrite: 'auto' });
      gsap.to(bot, { y: 0, rotate: 0, duration, ease, overwrite: 'auto' });
    }
  }, [open]);

  return (
    <span ref={wrapRef} className="sm-burger" aria-hidden="true">
      <span ref={topRef} className="sm-burger-line" />
      <span ref={midRef} className="sm-burger-line" />
      <span ref={botRef} className="sm-burger-line" />
    </span>
  );
}

interface StaggeredMenuProps {
  id?: string;
  open: boolean;
  onClose: () => void;
  items: readonly StaggeredMenuItem[];
  activePath: string;
  socialItems?: readonly StaggeredMenuSocialItem[];
  displaySocials?: boolean;
  displayItemNumbering?: boolean;
  colors?: readonly string[];
  accentColor?: string;
  closeOnClickAway?: boolean;
  triggerRef?: RefObject<HTMLButtonElement | null>;
  footerActions?: ReactNode;
}

export default function StaggeredMenu({
  id = 'mobile-drawer',
  open,
  onClose,
  items,
  activePath,
  socialItems = [],
  displaySocials = true,
  displayItemNumbering = true,
  colors = ['#042022', '#067779'],
  accentColor = '#F08A00',
  closeOnClickAway = true,
  triggerRef,
  footerActions,
}: StaggeredMenuProps) {
  const rootRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const preLayersRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLElement>(null);
  const timelineRef = useRef<gsap.core.Timeline | null>(null);
  const wasOpenRef = useRef(false);

  const layerColors = colors.length ? colors.slice(0, 4) : ['#042022', '#067779'];

  // Initialize hidden offscreen state cleanly once
  useEffect(() => {
    const root = rootRef.current;
    const panel = panelRef.current;
    const backdrop = backdropRef.current;
    const preContainer = preLayersRef.current;
    if (!root || !panel || !backdrop) return;

    const layers = preContainer
      ? Array.from(preContainer.querySelectorAll<HTMLElement>('.sm-prelayer'))
      : [];

    const ctx = gsap.context(() => {
      gsap.set(root, { visibility: 'hidden' });
      gsap.set(backdrop, { opacity: 0 });
      gsap.set([...layers, panel], { x: 0, xPercent: 100 });
    }, root);

    return () => {
      timelineRef.current?.kill();
      ctx.revert();
    };
  }, []);

  // Animate open / close
  useEffect(() => {
    const root = rootRef.current;
    const panel = panelRef.current;
    const backdrop = backdropRef.current;
    const preContainer = preLayersRef.current;
    if (!root || !panel || !backdrop) return;

    const layers = preContainer
      ? Array.from(preContainer.querySelectorAll<HTMLElement>('.sm-prelayer'))
      : [];
    const itemEls = Array.from(panel.querySelectorAll<HTMLElement>('.sm-panel-itemLabel'));
    const numberEls = Array.from(panel.querySelectorAll<HTMLElement>('.sm-panel-itemNumber'));
    const actionsEl = panel.querySelector<HTMLElement>('.sm-footer-actions');
    const socialTitle = panel.querySelector<HTMLElement>('.sm-socials-title');
    const socialLinks = Array.from(panel.querySelectorAll<HTMLElement>('.sm-socials-link'));

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    timelineRef.current?.kill();

    if (open) {
      wasOpenRef.current = true;

      if (prefersReduced) {
        gsap.set(root, { visibility: 'visible' });
        gsap.set(backdrop, { opacity: 1 });
        gsap.set([...layers, panel], { x: 0, xPercent: 0 });
        if (itemEls.length) gsap.set(itemEls, { yPercent: 0, rotate: 0 });
        if (numberEls.length) gsap.set(numberEls, { opacity: 1, x: 0 });
        if (actionsEl) gsap.set(actionsEl, { opacity: 1, y: 0 });
        if (socialTitle) gsap.set(socialTitle, { opacity: 1 });
        if (socialLinks.length) gsap.set(socialLinks, { opacity: 1, y: 0 });
        return;
      }

      gsap.set(root, { visibility: 'visible' });
      if (itemEls.length) gsap.set(itemEls, { yPercent: 120, rotate: 6 });
      if (numberEls.length) gsap.set(numberEls, { opacity: 0, x: 8 });
      if (actionsEl) gsap.set(actionsEl, { opacity: 0, y: 18 });
      if (socialTitle) gsap.set(socialTitle, { opacity: 0 });
      if (socialLinks.length) gsap.set(socialLinks, { opacity: 0, y: 16 });

      const tl = gsap.timeline();

      tl.to(backdrop, { opacity: 1, duration: 0.35, ease: 'power2.out' }, 0);

      layers.forEach((layer, i) => {
        tl.to(
          layer,
          { x: 0, xPercent: 0, duration: 0.5, ease: 'power4.out' },
          i * 0.065
        );
      });

      const lastLayerTime = layers.length ? (layers.length - 1) * 0.065 : 0;
      const panelStart = lastLayerTime + (layers.length ? 0.075 : 0);
      const panelDuration = 0.62;

      tl.to(
        panel,
        { x: 0, xPercent: 0, duration: panelDuration, ease: 'power4.out' },
        panelStart
      );

      if (itemEls.length) {
        const itemsStart = panelStart + panelDuration * 0.16;
        tl.to(
          itemEls,
          {
            yPercent: 0,
            rotate: 0,
            duration: 0.78,
            ease: 'power4.out',
            stagger: { each: 0.06, from: 'start' },
          },
          itemsStart
        );

        if (numberEls.length) {
          tl.to(
            numberEls,
            {
              opacity: 1,
              x: 0,
              duration: 0.5,
              ease: 'power2.out',
              stagger: { each: 0.055, from: 'start' },
            },
            itemsStart + 0.08
          );
        }
      }

      const footerStart = panelStart + panelDuration * 0.42;
      if (actionsEl) {
        tl.to(
          actionsEl,
          { opacity: 1, y: 0, duration: 0.5, ease: 'power3.out' },
          footerStart
        );
      }

      if (socialTitle) {
        tl.to(
          socialTitle,
          { opacity: 1, duration: 0.4, ease: 'power2.out' },
          footerStart + 0.08
        );
      }

      if (socialLinks.length) {
        tl.to(
          socialLinks,
          {
            opacity: 1,
            y: 0,
            duration: 0.45,
            ease: 'power3.out',
            stagger: { each: 0.06, from: 'start' },
            onComplete: () => {
              gsap.set(socialLinks, { clearProps: 'opacity' });
            },
          },
          footerStart + 0.12
        );
      }

      timelineRef.current = tl;
    } else if (wasOpenRef.current) {
      if (prefersReduced) {
        gsap.set(backdrop, { opacity: 0 });
        gsap.set([...layers, panel], { x: 0, xPercent: 100 });
        gsap.set(root, { visibility: 'hidden' });
        return;
      }

      const tl = gsap.timeline({
        onComplete: () => {
          gsap.set(root, { visibility: 'hidden' });
          if (itemEls.length) gsap.set(itemEls, { yPercent: 120, rotate: 6 });
          if (numberEls.length) gsap.set(numberEls, { opacity: 0, x: 8 });
          if (actionsEl) gsap.set(actionsEl, { opacity: 0, y: 18 });
          if (socialTitle) gsap.set(socialTitle, { opacity: 0 });
          if (socialLinks.length) gsap.set(socialLinks, { opacity: 0, y: 16 });
        },
      });

      tl.to(
        [panel, ...layers.slice().reverse()],
        {
          x: 0,
          xPercent: 100,
          duration: 0.3,
          ease: 'power3.in',
          stagger: { each: 0.03, from: 'start' },
        },
        0
      );
      tl.to(backdrop, { opacity: 0, duration: 0.25, ease: 'power2.in' }, 0.05);

      timelineRef.current = tl;
    }
  }, [open]);

  // Body scroll lock while open
  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [open]);

  // Close automatically if resized to desktop (lg >= 1024px)
  useEffect(() => {
    if (!open) return;
    const mq = window.matchMedia('(min-width: 1024px)');
    const onChange = (e: MediaQueryListEvent) => {
      if (e.matches) onClose();
    };
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [open, onClose]);

  // Close on Escape and return focus to toggle trigger
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
        window.setTimeout(() => {
          triggerRef?.current?.focus();
        }, 20);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open, onClose, triggerRef]);

  return (
    <div
      ref={rootRef}
      className="sm-root lg:hidden"
      data-open={open || undefined}
      style={{ '--sm-accent': accentColor } as React.CSSProperties}
      aria-hidden={!open}
      inert={!open ? true : undefined}
    >
      <div
        ref={backdropRef}
        className="sm-backdrop"
        aria-hidden="true"
        onClick={closeOnClickAway ? onClose : undefined}
      />

      <div ref={preLayersRef} className="sm-prelayers" aria-hidden="true">
        {layerColors.map((color, idx) => (
          <div
            key={`${color}-${idx}`}
            className="sm-prelayer"
            style={{ backgroundColor: color }}
          />
        ))}
      </div>

      <aside
        id={id}
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Mobile navigation menu"
        className="sm-panel"
      >
        <div className="sm-panel-inner">
          <nav aria-label="Mobile Navigation" className="sm-nav">
            <ul className="sm-panel-list" role="list">
              {items.map((item, idx) => {
                const isActive =
                  item.href === '/'
                    ? activePath === '/'
                    : activePath.startsWith(item.href);

                return (
                  <li className="sm-panel-itemWrap" key={item.href}>
                    <Link
                      href={item.href}
                      aria-label={item.ariaLabel}
                      aria-current={isActive ? 'page' : undefined}
                      onClick={onClose}
                      className={`sm-panel-item${isActive ? ' is-active' : ''}`}
                    >
                      <span className="sm-item-clip">
                        <span className="sm-panel-itemLabel">
                          {item.label}
                          {isActive && <span className="sm-active-dot" aria-hidden="true" />}
                        </span>
                      </span>
                      {displayItemNumbering && (
                        <span className="sm-panel-itemNumber" aria-hidden="true">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                      )}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </nav>

          <div className="sm-footer">
            {footerActions && <div className="sm-footer-actions">{footerActions}</div>}

            {displaySocials && socialItems.length > 0 && (
              <div className="sm-socials" aria-label="Social links">
                <h3 className="sm-socials-title">Follow TESCA</h3>
                <ul className="sm-socials-list" role="list">
                  {socialItems.map((s) => (
                    <li key={s.label}>
                      <a
                        href={s.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="sm-socials-link"
                      >
                        {s.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </aside>
    </div>
  );
}
