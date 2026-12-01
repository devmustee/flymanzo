import type { Metadata } from "next";
import { Building2, MessageCircle, Phone } from "lucide-react";
import { MANZO_CONTACT } from "@/lib/manzo-data";
import { ButtonAnchor, ButtonLink } from "@/components/ui";
import { ServiceHero, ServiceNotice } from "@/components/ServiceHero";

export const metadata: Metadata = {
  title: "Hotel Reservations",
  description:
    "Business stays, family rooms, and group hotel blocks arranged by Manzo Travels & Tours.",
};

export default function HotelsPage() {
  return (
    <div className="bg-surface-page pb-16 sm:pb-20">
      <ServiceHero
        variant="panel"
        icon={Building2}
        eyebrow="Hotels & Stays"
        title="Business stays, family rooms, and getaways."
        lead="Chosen to fit the way you actually travel — including coordinated hotel blocks for teams, events, and delegations."
        listHeading="What our team arranges"
        items={[
          "Business stays and family rooms",
          "Hotel blocks for teams, events, and delegations",
          "Verified options, with the reservation handled end to end",
        ]}
      />

      <div className="mx-auto max-w-4xl space-y-5 px-4 pt-8 sm:px-6 sm:pt-12 lg:px-8">
        <ServiceNotice title="Online self-serve hotel booking is currently under maintenance">
          While our online hotel search is being upgraded, our travel team arranges individual stays and group
          hotel blocks directly.
        </ServiceNotice>

        <div className="rounded-2xl border border-border-subtle bg-white p-5 shadow-card sm:p-8">
          <h2 className="text-title font-bold text-slate-900">How to book hotels with Manzo right now</h2>
          <p className="mt-3 text-sm text-slate-700">
            Share your destination, check-in/check-out dates, number of rooms, and preferred location or budget. Our
            team will source verified options and handle the reservation end to end.
          </p>

          <div className="mt-6 grid gap-2.5 sm:flex sm:flex-wrap sm:gap-3">
            <ButtonAnchor
              href={`${MANZO_CONTACT.whatsappHref}?text=${encodeURIComponent(
                "Hello Manzo, I would like assistance booking a hotel stay."
              )}`}
              variant="whatsapp"
            >
              <MessageCircle className="h-4 w-4" />
              Request Hotel on WhatsApp
            </ButtonAnchor>
            <ButtonLink href="/contact?topic=Corporate+travel">Submit Hotel Inquiry</ButtonLink>
            <ButtonAnchor href={MANZO_CONTACT.phoneHref} variant="secondary">
              <Phone className="h-4 w-4 text-manzo-blue-ink" />
              {MANZO_CONTACT.phoneDisplay}
            </ButtonAnchor>
          </div>
        </div>
      </div>
    </div>
  );
}
