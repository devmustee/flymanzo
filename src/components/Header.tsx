"use client";

import React, { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Menu,
  X,
  Plane,
  Building2,
  Car,
  FileCheck2,
  Compass,
  Phone,
  ExternalLink,
  Globe,
  Coins,
  Info,
  Headphones,
  MessageCircle,
} from "lucide-react";
import { ManzoNavLogo } from "@/components/BrandLogos";
import { useCurrency } from "@/components/CurrencyProvider";
import { CURRENCIES, LANGUAGES, MANZO_CONTACT } from "@/lib/manzo-data";

const NAV_ITEMS = [
  { label: "Flights", href: "/flights", icon: Plane },
  { label: "Hotels", href: "/hotels", icon: Building2 },
  { label: "Rides", href: "/rides", icon: Car },
  { label: "Visa", href: "/visa", icon: FileCheck2 },
  { label: "Tours", href: "/tours", icon: Compass },
  { label: "About", href: "/about", icon: Info },
  { label: "Support", href: "/contact", icon: Headphones },
];

/** Pages where the header never collapses (booking flow). */
const CHECKOUT_PATHS = ["/passenger-details", "/overviewAndpayment", "/booking-confirmation"];
/** Scroll distance before the status banner tucks away. */
const COLLAPSE_AFTER = 48;

export function Header() {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  const bannerRef = useRef<HTMLDivElement>(null);

  // Publish the sticky header's height so other sticky bars can sit directly below it
  useEffect(() => {
    const el = headerRef.current;
    if (!el) return;
    const root = document.documentElement;
    const update = () => root.style.setProperty("--header-h", `${el.offsetHeight}px`);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  const { currency, setCurrency, language, setLanguage } = useCurrency();

  // Phones (< md): collapse the status banner after 48 px of scroll, hide the nav while scrolling
  // down and bring it back on scroll-up. Transform only, so nothing below shifts. The current
  // offset is published as --header-offset so fixed bars under the header can follow it.
  // Off on checkout pages, where the booking stepper and sticky pay bars stay anchored.
  const collapseEnabled = !CHECKOUT_PATHS.some((p) => pathname.startsWith(p));
  useEffect(() => {
    const header = headerRef.current;
    const banner = bannerRef.current;
    const root = document.documentElement;
    if (!header || !banner) return;

    let offset = 0;
    let lastY = window.scrollY;
    let frame = 0;
    const mq = window.matchMedia("(max-width: 767px)");

    const apply = (next: number) => {
      if (next === offset) return;
      offset = next;
      header.style.transform = next ? `translateY(-${next}px)` : "";
      root.style.setProperty("--header-offset", `${next}px`);
    };

    const update = () => {
      frame = 0;
      const y = Math.max(0, window.scrollY);
      const delta = y - lastY;
      lastY = y;
      if (!collapseEnabled || !mq.matches || header.contains(document.activeElement)) {
        apply(0);
        return;
      }
      const bannerH = banner.offsetHeight;
      const fullH = header.offsetHeight;
      if (y <= COLLAPSE_AFTER) {
        apply(0);
      } else if (delta > 2 && y > fullH + COLLAPSE_AFTER) {
        apply(fullH); // scrolling down: hide the whole header
      } else if (delta < -2 || offset === 0) {
        apply(bannerH); // scrolling up (or just passed 48 px): nav back, banner stays tucked away
      }
    };

    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    mq.addEventListener("change", update);
    header.addEventListener("focusin", update);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      mq.removeEventListener("change", update);
      header.removeEventListener("focusin", update);
      header.style.transform = "";
      root.style.setProperty("--header-offset", "0px");
    };
  }, [collapseEnabled]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileOpen(false);
    };
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [mobileOpen]);

  return (
    <header
      ref={headerRef}
      className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/95 backdrop-blur-md pt-safe transition-transform duration-200 ease-out motion-reduce:transition-none"
    >
      {/* Operational status & priority support bar */}
      <div ref={bannerRef} className="bg-manzo-navy text-white">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-1.5 text-xs sm:px-6 lg:px-8">
          <p className="flex min-w-0 items-center gap-2 font-medium text-slate-200">
            <span className="inline-block h-2 w-2 shrink-0 rounded-full bg-emerald-400" />
            <span className="truncate">
              {/* The Hotels and Rides pages explain their own status, so the bar only says what's open there. */}
              {pathname === "/hotels" || pathname === "/rides"
                ? MANZO_CONTACT.statusNotice.split("!")[0] + "!"
                : MANZO_CONTACT.statusNotice}
            </span>
          </p>
          <div className="hidden shrink-0 items-center gap-4 text-slate-300 md:flex">
            <a
              href={MANZO_CONTACT.phoneHref}
              className="flex items-center gap-1.5 transition hover:text-white"
            >
              <Phone className="h-3.5 w-3.5 text-manzo-amber" />
              <span>{MANZO_CONTACT.phoneDisplay}</span>
            </a>
            <a
              href={MANZO_CONTACT.affiliatePortalUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 transition hover:text-white"
            >
              <span>Affiliate Portal</span>
              <ExternalLink className="h-3 w-3" />
            </a>
          </div>
        </div>
      </div>

      {/* Main navigation bar */}
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-2 px-4 sm:gap-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="flex min-h-[44px] shrink-0 items-center rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-manzo-blue"
          aria-label="Fly Manzo Home"
        >
          <ManzoNavLogo className="h-8 w-auto sm:h-10" priority />
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1 lg:flex" aria-label="Main navigation">
          {NAV_ITEMS.map((item) => {
            const active =
              item.href === "/"
                ? pathname === "/"
                : item.href === "/flights"
                  ? pathname.startsWith("/flights") || pathname.startsWith("/results")
                  : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`rounded-xl px-3 py-2 text-sm font-semibold transition ${
                  active
                    ? "bg-manzo-tint-blue text-manzo-blue-ink"
                    : "text-slate-700 hover:bg-slate-100 hover:text-slate-950"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
          <a
            href={MANZO_CONTACT.affiliatePortalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 rounded-xl px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 hover:text-slate-950"
          >
            Affiliate
            <ExternalLink className="h-3.5 w-3.5 text-slate-400" />
          </a>
        </nav>

        {/* Right utility controls */}
        <div className="flex items-center gap-1.5 sm:gap-2.5">
          {/* Language switcher (moves into the menu below 400px) */}
          <div className="relative hidden min-h-[44px] min-[400px]:flex items-center rounded-xl border border-slate-200 bg-slate-50 px-2 text-xs font-semibold text-slate-700">
            <Globe className="mr-1 hidden h-3.5 w-3.5 text-slate-500 sm:inline" />
            <label htmlFor="header-lang" className="sr-only">
              Language
            </label>
            <select
              id="header-lang"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="-my-px cursor-pointer self-stretch bg-transparent pr-0.5 text-base outline-none md:text-xs"
            >
              {LANGUAGES.map((l) => (
                <option key={l.code} value={l.code}>
                  {l.code}
                </option>
              ))}
            </select>
          </div>

          {/* Currency switcher */}
          <div className="relative flex min-h-[44px] items-center rounded-xl border border-slate-200 bg-slate-50 px-2 text-xs font-semibold text-slate-700">
            <Coins className="mr-1 hidden h-3.5 w-3.5 text-manzo-blue-ink sm:inline" />
            <label htmlFor="header-currency" className="sr-only">
              Currency
            </label>
            <select
              id="header-currency"
              value={currency}
              onChange={(e) => setCurrency(e.target.value)}
              className="-my-px cursor-pointer self-stretch bg-transparent pr-0.5 text-base outline-none md:text-xs"
            >
              {CURRENCIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          {/* Book Flight CTA */}
          <Link
            href="/#flight-search"
            className="pressable hidden min-h-[44px] items-center rounded-xl bg-manzo-blue px-4 py-2 text-sm font-semibold text-white shadow-card transition hover:bg-manzo-blue-dark sm:inline-flex"
          >
            Book Flight
          </Link>

          {/* Mobile menu toggle */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200 text-slate-700 transition hover:bg-slate-100 lg:hidden"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer: full-height slide-over. Portaled to <body> because the header's
          backdrop-filter would otherwise become the containing block for position:fixed. */}
      {mobileOpen && createPortal(
        <div className="fixed inset-0 z-[60] lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
          <button
            type="button"
            aria-label="Close menu"
            onClick={() => setMobileOpen(false)}
            className="absolute inset-0 h-full w-full bg-manzo-navy/40"
          />
          <div className="animate-drawer-in absolute inset-y-0 right-0 flex w-[86%] max-w-sm flex-col bg-white shadow-overlay pt-safe">
            <div className="flex h-16 shrink-0 items-center justify-between border-b border-slate-100 px-4">
              <ManzoNavLogo className="h-8 w-auto" />
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close menu"
                className="inline-flex h-11 w-11 items-center justify-center rounded-xl text-slate-600 transition hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-3 py-3">
              <nav className="flex flex-col gap-1" aria-label="Mobile navigation">
                {NAV_ITEMS.map((item) => {
                  const Icon = item.icon;
                  const active =
                    item.href === "/flights"
                      ? pathname.startsWith("/flights") || pathname.startsWith("/results")
                      : pathname.startsWith(item.href);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      aria-current={active ? "page" : undefined}
                      className={`relative flex min-h-[48px] items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-semibold transition ${
                        active
                          ? "bg-manzo-tint-blue text-manzo-blue-ink before:absolute before:inset-y-2.5 before:left-0 before:w-1 before:rounded-full before:bg-manzo-blue"
                          : "text-slate-700 active:bg-slate-100"
                      }`}
                    >
                      <Icon className="h-4 w-4 text-manzo-blue-ink" />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
                <a
                  href={MANZO_CONTACT.affiliatePortalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setMobileOpen(false)}
                  className="flex min-h-[48px] items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold text-slate-700 active:bg-slate-100"
                >
                  <span>Affiliate Portal</span>
                  <ExternalLink className="h-4 w-4 text-slate-400" />
                </a>
              </nav>

              {/* Language picker for the narrowest phones, where it is hidden from the top bar */}
              <div className="mt-3 flex min-h-[48px] items-center justify-between rounded-xl border border-slate-200 px-3.5 min-[400px]:hidden">
                <label htmlFor="drawer-lang" className="flex items-center gap-2 text-sm font-semibold text-slate-700">
                  <Globe className="h-4 w-4 text-slate-500" />
                  Language
                </label>
                <select
                  id="drawer-lang"
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="bg-transparent py-2 text-base md:text-sm font-semibold text-slate-800 outline-none"
                >
                  {LANGUAGES.map((l) => (
                    <option key={l.code} value={l.code}>
                      {l.code}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="shrink-0 space-y-2.5 border-t border-slate-100 p-4 pb-safe">
              <Link
                href="/#flight-search"
                onClick={() => setMobileOpen(false)}
                className="pressable flex min-h-[48px] w-full items-center justify-center rounded-xl bg-manzo-blue px-4 py-3 text-sm font-semibold text-white"
              >
                Search Flights
              </Link>
              <div className="grid grid-cols-2 gap-2.5">
                <a
                  href={MANZO_CONTACT.whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-slate-200 px-3 text-sm font-semibold text-slate-800"
                >
                  <MessageCircle className="h-4 w-4 text-emerald-600" />
                  WhatsApp
                </a>
                <a
                  href={MANZO_CONTACT.phoneHref}
                  className="flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-slate-200 px-3 text-sm font-semibold text-slate-800"
                >
                  <Phone className="h-4 w-4 text-manzo-blue-ink" />
                  Call
                </a>
              </div>
            </div>
          </div>
        </div>,
        document.body
      )}
    </header>
  );
}
