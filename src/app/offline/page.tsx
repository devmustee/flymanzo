"use client";

import Link from "next/link";
import { MessageCircle, Phone, RefreshCw, WifiOff } from "lucide-react";
import { MANZO_CONTACT } from "@/lib/manzo-data";
import { buttonClass } from "@/components/ui";
import { StateCard } from "@/components/StateCard";

export default function OfflinePage() {
  return (
    <div className="flex min-h-[70vh] items-center justify-center bg-surface-page px-4 py-16">
      <div className="w-full max-w-md">
        <StateCard
          icon={WifiOff}
          tone="warning"
          headingLevel="h1"
          title="You're currently offline"
          body="Live flight availability and fares require an active internet connection. Reconnect and try again, or reach our Abuja travel desk directly by phone."
          primary={
            <button
              type="button"
              onClick={() => window.location.reload()}
              className={buttonClass({ size: "lg" })}
            >
              <RefreshCw className="h-4 w-4" />
              Retry Connection
            </button>
          }
          secondary={
            <Link
              href="/"
              className={buttonClass({ variant: "secondary", size: "lg" })}
            >
              Return to Home
            </Link>
          }
          footer={
            <div className="mt-4 flex flex-wrap items-center justify-center gap-4 text-xs font-semibold text-slate-600">
              <a
                href={MANZO_CONTACT.phoneHref}
                className="inline-flex min-h-[44px] items-center gap-1.5"
              >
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
          }
        />
      </div>
    </div>
  );
}
