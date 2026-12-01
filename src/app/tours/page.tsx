import type { Metadata } from "next";
import { CheckCircle2, Compass, MessageCircle, Phone, Users } from "lucide-react";
import { GROUP_CHARTER_LIST, MANZO_CONTACT } from "@/lib/manzo-data";
import { ButtonAnchor, ButtonLink } from "@/components/ui";
import { ServiceHero } from "@/components/ServiceHero";

export const metadata: Metadata = {
  title: "Tours, Experiences & Group Charter Travel",
  description:
    "Curated tours, itineraries, private charters, and group travel logistics coordinated end to end by Manzo Travels & Tours.",
};

export default function ToursPage() {
  return (
    <div className="bg-surface-page pb-16 sm:pb-20">
      <ServiceHero
        variant="panel"
        icon={Compass}
        eyebrow="Tours & Group Travel"
        title={<>Curated experiences &amp; end‑to‑end group logistics.</>}
        lead="From short escapes and custom itineraries to private charters and 500-person delegations — handled by one dedicated team."
        listHeading="One team, from brief to boarding"
        items={["Short escapes and custom itineraries", "Private charters and delegations", "One dedicated contact from the first call to final boarding"]}
      />

      <div id="group-charter" className="mx-auto max-w-6xl px-4 pt-8 sm:px-6 sm:pt-12 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card sm:p-8 lg:col-span-7">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-manzo-blue-ink">
              <Users className="h-4 w-4" />
              Group &amp; Charter Travel
            </span>
            <h2 className="mt-2 text-h2 font-bold text-slate-900">
              Planning something big? Good. We like big.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              Chartering a plane for a delegation? Moving 500 people? Booking hotels for a whole
              team or an event? That is the kind of brief we love. Tell us the vision and we
              will build the logistics around it.
            </p>

            <h3 className="mt-6 text-xs font-semibold uppercase tracking-widest text-slate-500">
              What We Can Coordinate
            </h3>
            <ul className="mt-3 space-y-2.5 text-sm text-slate-700">
              {GROUP_CHARTER_LIST.map((item) => (
                <li key={item} className="flex items-start gap-2.5">
                  <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-manzo-blue-ink" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="hero-surface flex flex-col self-start rounded-2xl p-5 text-white sm:p-8 lg:col-span-5">
            <div>
              <h3 className="text-xl font-bold">Start Your Brief</h3>
              <p className="mt-2 text-sm text-slate-300">
                Tell us your group size, destination, dates, and itinerary goals. You&apos;ll
                work with one dedicated contact from the first call to final boarding.
              </p>
            </div>
            <div className="mt-8 space-y-3">
              <ButtonLink
                href="/contact?topic=Corporate+travel"
                fullWidth
              >
                Tell us about your group
              </ButtonLink>
              <ButtonAnchor
                href={MANZO_CONTACT.whatsappHref}
                variant="whatsapp"
                fullWidth
              >
                <MessageCircle className="h-4 w-4" />
                WhatsApp {MANZO_CONTACT.phoneDisplay}
              </ButtonAnchor>
              <ButtonAnchor
                href={MANZO_CONTACT.phoneHref}
                variant="inverse-outline"
                fullWidth
              >
                <Phone className="h-4 w-4 text-manzo-amber" />
                Call Directly
              </ButtonAnchor>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
