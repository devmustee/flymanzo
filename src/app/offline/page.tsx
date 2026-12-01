"use client";

import Link from "next/link";
import { MessageCircle, Phone, RefreshCw, WifiOff } from "lucide-react";
import { MANZO_CONTACT } from "@/lib/manzo-data";

export default function OfflinePage() {
  return (
    <div className="flex min-h-[70vh] items-center justify-center bg-surface-page px-4 py-16">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 sm:p-8 text-center shadow-card">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-manzo-tint-blue text-manzo-blue-ink">
          <WifiOff className="h-8 w-8" />
        </div>

        <h1 className="mt-5 text-h1 font-extrabold text-slate-900">
          You&apos;re currently offline
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-slate-600">
          Live flight availability and fares require an active internet connection. Reconnect
          and try again, or reach our Abuja travel desk directly by phone.
        </p>

        <div className="mt-6 space-y-3">
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="pressable inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl bg-manzo-blue px-5 py-3 text-sm font-semibold text-white transition hover:bg-manzo-blue-dark"
          >
            <RefreshCw className="h-4 w-4" />
            Retry Connection
          </button>

          <Link
            href="/"
            className="inline-flex min-h-[46px] w-full items-center justify-center rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-800 transition hover:bg-slate-50"
          >
            Return to Home
          </Link>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-center gap-4 border-t border-slate-100 pt-5 text-xs font-semibold text-slate-600">
          <a href={MANZO_CONTACT.phoneHref} className="inline-flex min-h-[44px] items-center gap-1.5">
            <Phone className="h-3.5 w-3.5 text-manzo-blue-ink" />
            {MANZO_CONTACT.phoneDisplay}
          </a>
          <a
            href={MANZO_CONTACT.whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] items-center gap-1.5"
          >
            <MessageCircle className="h-3.5 w-3.5 text-emerald-600" />
            WhatsApp Support
          </a>
        </div>
      </div>
    </div>
  );
}
