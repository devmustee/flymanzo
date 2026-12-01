import type { Metadata } from "next";
import { FileCheck2, MessageCircle } from "lucide-react";
import { MANZO_CONTACT } from "@/lib/manzo-data";
import { ButtonAnchor, ButtonLink } from "@/components/ui";
import { ServiceHero } from "@/components/ServiceHero";

export const metadata: Metadata = {
  title: "Visa & Travel Documents",
  description:
    "Clear guidance on the travel documents and visa requirements you need before you fly with Manzo Travels & Tours.",
};

const RULES = [
  "Passports must be valid for at least six (6) months beyond your return date.",
  "Travelers must ensure possession of valid passports, visas, and entry permits.",
  "Manzo may provide visa guidance and connect you with trusted visa partners, while approval remains solely at embassy discretion.",
  "Visa fees are non-refundable even if an application is denied.",
];

export default function VisaPage() {
  return (
    <div className="bg-surface-page pb-16 sm:pb-20">
      <ServiceHero
        variant="facts"
        icon={FileCheck2}
        eyebrow="Visa & Documents"
        title="Clear guidance before you fly."
        lead="We guide you on the documents required for your destination and connect you with trusted visa partners."
        listHeading="Know before you apply"
        items={RULES}
      />

      <div className="mx-auto max-w-4xl px-4 pt-8 sm:px-6 sm:pt-12 lg:px-8">
        <div className="rounded-2xl border border-border-subtle bg-white p-5 shadow-card sm:p-8">
          <h2 className="text-h2 font-bold text-slate-900">How our Visa &amp; Document Assistance works</h2>
          <p className="mt-2 text-sm text-slate-600">
            Share your destination and travel dates, and our team will point you in the right direction.
          </p>
          <div className="mt-6 grid gap-2.5 sm:flex sm:flex-wrap sm:gap-3">
            <ButtonLink href="/contact?topic=Visa+and+travel+documents">Request Visa Guidance</ButtonLink>
            <ButtonAnchor
              href={`${MANZO_CONTACT.whatsappHref}?text=${encodeURIComponent(
                "Hello Manzo, I need guidance on visa and travel documents for my upcoming trip."
              )}`}
              variant="whatsapp"
            >
              <MessageCircle className="h-4 w-4" />
              Chat on WhatsApp
            </ButtonAnchor>
          </div>
        </div>
      </div>
    </div>
  );
}
