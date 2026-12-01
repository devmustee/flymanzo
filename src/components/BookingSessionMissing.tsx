import Link from "next/link";
import { MessageCircle, Plane } from "lucide-react";
import { MANZO_CONTACT } from "@/lib/manzo-data";
import { buildWhatsAppHref } from "@/lib/flight-utils";
import { buttonClass } from "@/components/ui";
import { StateCard } from "@/components/StateCard";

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
      <StateCard
        icon={Plane}
        headingLevel="h1"
        title={title}
        body={body}
        className="mx-auto max-w-md"
        primary={
          <Link href={actionHref} className={buttonClass({ size: "lg" })}>
            {actionLabel}
          </Link>
        }
        secondary={
          <a
            href={buildWhatsAppHref(MANZO_CONTACT.whatsappHref, whatsappMessage)}
            target="_blank"
            rel="noopener noreferrer"
            className={buttonClass({ variant: "secondary", size: "lg" })}
          >
            <MessageCircle className="h-4 w-4 text-emerald-700" aria-hidden="true" />
            {whatsappLabel}
          </a>
        }
      />
    </div>
  );
}
