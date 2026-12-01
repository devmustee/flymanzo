"use client";

import Link from "next/link";
import { AlertTriangle, Home, MessageCircle, RefreshCw } from "lucide-react";
import { MANZO_CONTACT } from "@/lib/manzo-data";
import { buildWhatsAppHref } from "@/lib/flight-utils";

/** Branded fallback for route and root errors: retry, go home, or reach the travel desk on WhatsApp. */
export function ErrorScreen({ retry, digest }: { retry: () => void; digest?: string }) {
  const whatsappHref = buildWhatsAppHref(
    MANZO_CONTACT.whatsappHref,
    `Hello Manzo, the website showed an error${digest ? ` (ref ${digest})` : ""}. Can you help me with my booking?`
  );

  return (
    <div className="flex min-h-[70dvh] items-center justify-center bg-surface-page px-4 py-16">
      <div role="alert" className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 text-center shadow-card sm:p-8">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-amber-50 text-amber-600">
          <AlertTriangle className="h-7 w-7" aria-hidden="true" />
        </span>
        <h1 className="mt-4 text-h1 font-extrabold text-slate-900">Something went wrong on this page</h1>
        <p className="mt-2 text-sm text-slate-600">
          It&apos;s usually temporary. Try again, or message our travel desk and we&apos;ll finish
          your booking with you. Nothing has been charged unless you saw a payment confirmation.
        </p>
        <div className="mt-6 flex flex-col gap-2.5">
          <button
            type="button"
            onClick={() => retry()}
            className="pressable inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl bg-manzo-blue px-5 text-sm font-semibold text-white hover:bg-manzo-blue-dark"
          >
            <RefreshCw className="h-4 w-4" aria-hidden="true" />
            Try again
          </button>
          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="pressable inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-slate-200 px-5 text-sm font-semibold text-slate-800 hover:bg-slate-50"
          >
            <MessageCircle className="h-4 w-4 text-emerald-600" aria-hidden="true" />
            WhatsApp the travel desk
          </a>
          <Link
            href="/"
            className="pressable inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl px-5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
          >
            <Home className="h-4 w-4" aria-hidden="true" />
            Back to home
          </Link>
        </div>
        {digest && <p className="mt-4 text-xs text-slate-400">Reference: {digest}</p>}
      </div>
    </div>
  );
}
