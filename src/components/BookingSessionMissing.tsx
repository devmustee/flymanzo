import Link from "next/link";
import { MessageCircle, Plane } from "lucide-react";
import { MANZO_CONTACT } from "@/lib/manzo-data";
import { buildWhatsAppHref } from "@/lib/flight-utils";
import { buttonClass } from "@/components/ui";

/**
 * Shown on checkout steps when the booking can't continue online here: no usable booking in this tab
 * (expired session, new tab, skipped step) or no approved service charge for the chosen currency.
 * Never renders prices or a pay button.
 */
export function BookingSessionMissing({
  title,
  body,
  actionHref = "/#flight-search",
  actionLabel = "Search flights",
  whatsappLabel = "Finish with our team on WhatsApp",
  whatsappMessage = "Hello Manzo, my online booking session ended before I could pay. Can you help me complete it?",
}: {
  title: string;
  body: string;
  actionHref?: string;
  actionLabel?: string;
  whatsappLabel?: string;
  whatsappMessage?: string;
}) {
  return (
    <div className="bg-surface-page px-4 py-16 sm:py-24">
      <div className="mx-auto max-w-md rounded-2xl border border-slate-200 bg-white p-5 text-center shadow-card sm:p-8">
        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-manzo-tint-blue">
          <Plane className="h-7 w-7 text-manzo-blue-ink" aria-hidden="true" />
        </div>
        <h1 className="mt-4 text-h2 font-bold text-slate-900">{title}</h1>
        <p className="mt-2 text-sm text-slate-600">{body}</p>
        <div className="mt-6 grid gap-2.5">
          <Link
            href={actionHref}
            className={buttonClass({ size: "lg" })}
          >
            {actionLabel}
          </Link>
          <a
            href={buildWhatsAppHref(MANZO_CONTACT.whatsappHref, whatsappMessage)}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonClass({ variant: "secondary", size: "lg" })}
          >
            <MessageCircle className="h-4 w-4 text-emerald-700" aria-hidden="true" />
            {whatsappLabel}
          </a>
        </div>
      </div>
    </div>
  );
}
