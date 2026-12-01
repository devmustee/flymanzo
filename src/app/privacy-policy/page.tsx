import type { Metadata } from "next";
import Link from "next/link";
import { MANZO_CONTACT } from "@/lib/manzo-data";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How Manzo Travels & Tours Limited collects, handles, and protects passenger and booking information.",
};

export default function PrivacyPolicyPage() {
  return (
    <div className="bg-surface-page py-14 sm:py-16">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card sm:p-8">
          <span className="text-xs font-semibold uppercase tracking-widest text-manzo-blue-ink">
            Privacy &amp; Data Protection
          </span>
          <h1 className="mt-2 text-h1 font-extrabold tracking-tight text-slate-900">
            Privacy Policy
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-slate-600">
            {MANZO_CONTACT.legalName} (&ldquo;Manzo&rdquo;) is committed to protecting the
            privacy of travelers, clients, and website visitors.
          </p>

          <div className="mt-8 space-y-6 text-sm leading-relaxed text-slate-700">
            <section>
              <h2 className="text-lg font-bold text-slate-900">1. Information We Collect</h2>
              <p className="mt-2">
                When you search for flights, submit a booking, or contact our support desk, we
                collect only the personal information necessary to process travel reservations and
                respond to your inquiries — including passenger names, passport details, contact
                email, phone number, and itinerary preferences.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-bold text-slate-900">
                2. How We Use &amp; Share Data
              </h2>
              <p className="mt-2">
                Personal information is collected solely for travel and booking purposes. Data is
                handled securely and shared only with airlines, GDS reservation partners, payment
                processors (such as Paystack), or as required by law to issue tickets and deliver
                your travel services.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-bold text-slate-900">
                3. Communication &amp; Notifications
              </h2>
              <p className="mt-2">
                Official travel communications (tickets, itinerary updates, and notices) are
                sent via email, SMS, or WhatsApp.
              </p>
            </section>

            <section>
              <h2 className="text-lg font-bold text-slate-900">4. Contact Us</h2>
              <p className="mt-2">
                For any privacy or data protection questions, please contact{" "}
                <a href={MANZO_CONTACT.emailHref} className="font-semibold text-manzo-blue-ink">
                  {MANZO_CONTACT.email}
                </a>{" "}
                or visit our{" "}
                <Link href="/contact" className="font-semibold text-manzo-blue-ink underline">
                  Contact page
                </Link>
                .
              </p>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
