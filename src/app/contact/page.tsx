import type { Metadata } from "next";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import {
  ContactFaqAccordion,
  ContactFormClient,
} from "@/components/ContactFormClient";
import { MANZO_CONTACT } from "@/lib/manzo-data";

export const metadata: Metadata = {
  title: "Contact Us",
  description:
    "Reach Manzo Travels & Tours for flight bookings, existing reservations, refunds, visa guidance, and corporate travel support.",
};

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ topic?: string; ref?: string }>;
}) {
  const { topic = "", ref = "" } = await searchParams;

  return (
    <div className="bg-surface-page pb-20">
      {/* Header */}
      <section className="hero-surface py-10 text-white sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <span className="inline-flex rounded-full bg-white/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-wider text-manzo-gold">
            Support &amp; Inquiries
          </span>
          <h1 className="mt-3 text-h1 font-extrabold tracking-tight">
            Contact Us
          </h1>
          <p className="mt-3 max-w-2xl text-body text-slate-300">
            Real people, ready to help before, during and after your trip. Reach our Abuja
            team by form, phone, email, or WhatsApp.
          </p>
        </div>
      </section>

      <div className="mx-auto -mt-6 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Contact Form */}
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card sm:p-8 lg:col-span-7">
            <h2 className="text-h2 font-bold text-slate-900">Send us a message</h2>
            <p className="mt-1 text-sm text-slate-600">
              Our team typically responds within 24 hours.
            </p>
            <div className="mt-6">
              <ContactFormClient initialTopic={topic} initialRef={ref} />
            </div>
          </div>

          {/* Priority Support & Office */}
          <div className="space-y-5 lg:col-span-5">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
              <h2 className="text-lg font-bold text-slate-900">Priority Support</h2>
              <p className="mt-1 text-xs text-slate-500">
                If your request is urgent, WhatsApp is the fastest way to reach us.
              </p>

              <div className="mt-5 space-y-3">
                <a
                  href={MANZO_CONTACT.whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-3.5 rounded-2xl border border-emerald-200 bg-emerald-50/70 p-4 transition hover:bg-emerald-50"
                >
                  <MessageCircle className="h-5 w-5 shrink-0 text-emerald-600" />
                  <div>
                    <p className="text-sm font-semibold text-slate-900">WhatsApp Support</p>
                    <p className="text-xs text-slate-600">{MANZO_CONTACT.phoneDisplay}</p>
                  </div>
                </a>

                <a
                  href={MANZO_CONTACT.phoneHref}
                  className="flex items-center gap-3.5 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 transition hover:bg-slate-100"
                >
                  <Phone className="h-5 w-5 shrink-0 text-manzo-blue-ink" />
                  <div>
                    <p className="text-sm font-semibold text-slate-900">Call Travel Desk</p>
                    <p className="text-xs text-slate-600">{MANZO_CONTACT.phoneDisplay}</p>
                  </div>
                </a>

                <a
                  href={MANZO_CONTACT.emailHref}
                  className="flex items-center gap-3.5 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 transition hover:bg-slate-100"
                >
                  <Mail className="h-5 w-5 shrink-0 text-manzo-blue-ink" />
                  <div>
                    <p className="text-sm font-semibold text-slate-900">Email</p>
                    <p className="text-xs text-slate-600">{MANZO_CONTACT.email}</p>
                  </div>
                </a>

                <div className="flex items-start gap-3.5 rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
                  <MapPin className="mt-0.5 h-5 w-5 shrink-0 text-manzo-amber" />
                  <div>
                    <p className="text-sm font-semibold text-slate-900">Abuja Office</p>
                    <p className="text-xs text-slate-600">{MANZO_CONTACT.address}</p>
                    <p className="mt-1 text-xs font-semibold text-slate-500">
                      {MANZO_CONTACT.addressNote}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* FAQs */}
            <div>
              <h2 className="mb-3 text-lg font-bold text-slate-900">
                Frequently Asked Questions
              </h2>
              <ContactFaqAccordion />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
