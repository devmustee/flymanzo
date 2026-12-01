import type { Metadata } from "next";
import { Car, MessageCircle, Phone } from "lucide-react";
import { MANZO_CONTACT } from "@/lib/manzo-data";
import { ButtonAnchor, ButtonLink } from "@/components/ui";
import { ServiceHero, ServiceNotice } from "@/components/ServiceHero";

const whatsappRide = `${MANZO_CONTACT.whatsappHref}?text=${encodeURIComponent(
  "Hello Manzo, I would like to arrange an airport transfer or city ride."
)}`;

export const metadata: Metadata = {
  title: "Airport Transfers & City Rides",
  description:
    "Airport pickups and city transfers arranged around your flight, your team, and your schedule.",
};

export default function RidesPage() {
  return (
    <div className="bg-surface-page pb-16 sm:pb-20">
      <ServiceHero
        variant="action"
        icon={Car}
        eyebrow="Rides & Transfers"
        title="Airport pickups and city transfers arranged around your flight."
        lead="Reliable ground transport coordinated for solo travelers, executives, and delegations."
        image={{ src: "/media/img2.jpg", alt: "City road at night" }}
        actions={
          <>
            <ButtonAnchor href={whatsappRide} variant="whatsapp">
              <MessageCircle className="h-4 w-4" />
              Arrange Ride on WhatsApp
            </ButtonAnchor>
            <ButtonAnchor href={MANZO_CONTACT.phoneHref} variant="inverse-outline">
              <Phone className="h-4 w-4 text-manzo-amber" />
              {MANZO_CONTACT.phoneDisplay}
            </ButtonAnchor>
          </>
        }
      />

      <div className="mx-auto max-w-4xl space-y-5 px-4 pt-8 sm:px-6 sm:pt-12 lg:px-8">
        <ServiceNotice title="Online self-serve Ride booking is currently under maintenance">
          Ground transport can still be coordinated directly through our travel desk alongside your flight or group
          itinerary.
        </ServiceNotice>

        <div className="rounded-2xl border border-border-subtle bg-white p-5 shadow-card sm:p-8">
          <h2 className="text-title font-bold text-slate-900">Need an airport pickup or delegation transfer?</h2>
          <p className="mt-3 text-sm text-slate-700">
            Provide your arrival flight details, pickup location, destination, and passenger count, and our team will
            coordinate your transfer.
          </p>
          <div className="mt-6 grid gap-2.5 sm:flex sm:flex-wrap sm:gap-3">
            <ButtonAnchor href={whatsappRide} variant="whatsapp">
              <MessageCircle className="h-4 w-4" />
              Arrange Ride on WhatsApp
            </ButtonAnchor>
            <ButtonLink href="/contact" variant="secondary">
              Contact Travel Desk
            </ButtonLink>
          </div>
        </div>
      </div>
    </div>
  );
}
