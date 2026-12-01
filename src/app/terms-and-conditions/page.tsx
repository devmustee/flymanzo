import type { Metadata } from "next";
import Link from "next/link";
import { MANZO_CONTACT, TERMS_SECTIONS } from "@/lib/manzo-data";

export const metadata: Metadata = {
  title: "Terms and Conditions for Ticket Issuance",
  description:
    "Manzo Travels & Tours Terms and Conditions governing flight bookings, payments, refunds, baggage, visas, and ticket issuances.",
};

export default function TermsAndConditionsPage() {
  return (
    <div className="bg-surface-page py-14 sm:py-16">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card sm:p-8">
          <span className="text-xs font-semibold uppercase tracking-widest text-manzo-blue-ink">
            Legal &amp; Booking Policy
          </span>
          <h1 className="mt-2 text-h1 font-extrabold tracking-tight text-slate-900">
            Manzo – Terms and Conditions for Ticket Issuance
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-slate-600">
            These Terms and Conditions (&ldquo;Terms&rdquo;) govern all flight bookings,
            payments, and ticket issuances made through {MANZO_CONTACT.tradingAs} (&ldquo;the
            Agency,&rdquo; &ldquo;we,&rdquo; &ldquo;our,&rdquo; or &ldquo;us&rdquo;). By
            confirming a booking and making payment, you (&ldquo;the Customer,&rdquo;
            &ldquo;Passenger,&rdquo; or &ldquo;Client&rdquo;) agree to comply fully with these
            Terms. These Terms apply to all bookings made online, in person, or through our
            authorized agents.
          </p>

          <div className="mt-8 space-y-7 divide-y divide-slate-100">
            {TERMS_SECTIONS.map((sec) => (
              <section key={sec.heading} className="pt-6 first:pt-0">
                <h2 className="text-lg font-bold text-slate-900">{sec.heading}</h2>
                <ul className="mt-3 list-disc space-y-1.5 pl-5 text-sm leading-relaxed text-slate-700">
                  {sec.clauses.map((clause) => (
                    <li key={clause}>{clause}</li>
                  ))}
                </ul>
              </section>
            ))}
          </div>

          <div className="mt-10 rounded-2xl bg-manzo-tint-blue p-5 text-sm text-slate-700">
            <p className="font-semibold text-slate-900">
              By making payment or confirming a booking, you acknowledge that you have read,
              understood, and accepted these Terms and Conditions in full. These Terms form a
              binding agreement between you and Manzo.
            </p>
            <div className="mt-4 flex flex-wrap gap-3">
              <Link
                href="/contact"
                className="pressable min-h-[44px] rounded-xl bg-manzo-blue px-4 py-2 text-xs font-semibold text-white"
              >
                Contact Support
              </Link>
              <Link
                href="/privacy-policy"
                className="min-h-[44px] rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-800"
              >
                Privacy Policy
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
