"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Building2,
  Car,
  Compass,
  FileCheck2,
  Headphones,
  Home,
  LayoutGrid,
  Plane,
  ArrowRight,
  ChevronUp,
} from "lucide-react";
import { MobileSheet } from "@/components/MobileSheet";
import { useKeyboardOpen } from "@/hooks/useKeyboardOpen";

const CHECKOUT_PATHS = ["/passenger-details", "/overviewAndpayment"];

const SERVICE_SHORTCUTS = [
  { label: "Flight Bookings", sub: "Live domestic & international fares", href: "/flights", icon: Plane },
  { label: "Hotels & Stays", sub: "Concierge & group hotel blocks", href: "/hotels", icon: Building2 },
  { label: "Airport Rides", sub: "Pickups & city transfers", href: "/rides", icon: Car },
  { label: "Visa & Documents", sub: "Entry guidance before you fly", href: "/visa", icon: FileCheck2 },
  { label: "Tours & Charters", sub: "Custom itineraries & delegations", href: "/tours", icon: Compass },
];

/** True when a flight is mid-booking in this tab (the booking flow keeps it in sessionStorage). */
function readBookingInProgress() {
  try {
    const raw = sessionStorage.getItem("manzo_booking_state");
    return !!raw && !!JSON.parse(raw)?.selectedOffer;
  } catch {
    return false;
  }
}

const SERVICE_PATHS = ["/hotels", "/rides", "/visa", "/tours"];

export function MobileBottomNav() {
  const pathname = usePathname();
  const [servicesOpen, setServicesOpen] = useState(false);
  const [bookingInProgress, setBookingInProgress] = useState(false);
  const keyboardOpen = useKeyboardOpen();

  // Re-check on every route change (the booking flow writes the state as you go).
  useEffect(() => {
    queueMicrotask(() => setBookingInProgress(readBookingInProgress()));
  }, [pathname]);

  if (CHECKOUT_PATHS.some((p) => pathname.startsWith(p))) {
    return null;
  }

  const items = [
    { key: "home", label: "Home", href: "/", icon: Home, active: pathname === "/" },
    {
      key: "flights",
      label: "Flights",
      href: "/flights",
      icon: Plane,
      active: pathname.startsWith("/flights") || pathname.startsWith("/results"),
    },
    {
      key: "services",
      label: "Services",
      icon: LayoutGrid,
      active: servicesOpen || SERVICE_PATHS.some((p) => pathname.startsWith(p)),
    },
    {
      key: "support",
      label: "Support",
      href: "/contact",
      icon: Headphones,
      active: pathname.startsWith("/contact"),
    },
  ];
  const activeIndex = items.findIndex((i) => i.active);

  const tabClass = (active: boolean) =>
    `pressable relative z-[1] flex min-h-[56px] flex-col items-center justify-center gap-1 text-xs font-bold transition-colors ${
      active ? "text-manzo-blue-ink" : "text-slate-500 active:text-slate-900"
    }`;

  return (
    <>
      <nav
        data-mobile-nav
        aria-label="Mobile quick navigation"
        aria-hidden={keyboardOpen}
        className={`fixed inset-x-0 bottom-0 z-40 border-t border-slate-200/90 bg-white/95 backdrop-blur-md pb-safe transition duration-150 md:hidden ${
          keyboardOpen ? "pointer-events-none translate-y-full opacity-0" : ""
        }`}
      >
        <div className="relative grid grid-cols-4">
          {/* Sliding active indicator: a pill behind the active icon */}
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute left-0 top-1.5 flex w-1/4 justify-center transition-[transform,opacity] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none ${
              activeIndex < 0 ? "opacity-0" : "opacity-100"
            }`}
            style={{ transform: `translateX(${Math.max(0, activeIndex) * 100}%)` }}
          >
            <span className="h-7 w-14 rounded-full bg-manzo-blue/12" />
          </span>

          {items.map((item) => {
            const Icon = item.icon;
            if (item.key === "services") {
              return (
                <button
                  key={item.key}
                  type="button"
                  onClick={() => setServicesOpen(true)}
                  aria-haspopup="dialog"
                  aria-expanded={servicesOpen}
                  className={tabClass(item.active)}
                >
                  <Icon className="h-5 w-5" aria-hidden="true" />
                  <span className="inline-flex items-center gap-0.5">
                    {item.label}
                    <ChevronUp className="h-3 w-3 opacity-70" aria-hidden="true" />
                  </span>
                </button>
              );
            }
            const showDot = item.key === "support" && bookingInProgress && !item.active;
            return (
              <Link
                key={item.key}
                href={item.href!}
                aria-current={item.active ? "page" : undefined}
                aria-label={showDot ? `${item.label}, booking in progress` : undefined}
                className={tabClass(item.active)}
              >
                <span className="relative">
                  <Icon className="h-5 w-5" aria-hidden="true" />
                  {showDot && (
                    <span
                      aria-hidden="true"
                      className="absolute -right-1 -top-0.5 h-2.5 w-2.5 rounded-full bg-manzo-amber ring-2 ring-white"
                    />
                  )}
                </span>
                <span>{item.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>

      <MobileSheet
        open={servicesOpen}
        onClose={() => setServicesOpen(false)}
        title="Fly Manzo Services"
      >
        <div className="space-y-2.5 pb-4">
          {SERVICE_SHORTCUTS.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setServicesOpen(false)}
                className="flex items-center justify-between rounded-2xl border border-slate-200 bg-slate-50/70 p-3.5 transition pressable hover:border-manzo-blue/40 hover:bg-manzo-tint-blue"
              >
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-manzo-blue-ink shadow-card">
                    <Icon className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-slate-900">{item.label}</p>
                    <p className="text-xs text-slate-500">{item.sub}</p>
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 text-slate-400" />
              </Link>
            );
          })}
        </div>
      </MobileSheet>
    </>
  );
}
