import Link from "next/link";
import { Mail, MapPin, Phone, ArrowUpRight } from "lucide-react";
import { IataLogo, ManzoNavLogo } from "@/components/BrandLogos";
import { MANZO_CONTACT } from "@/lib/manzo-data";

export function Footer() {
  return (
    <footer className="bg-manzo-navy text-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-14 lg:px-8">
        <div className="grid grid-cols-2 gap-x-6 gap-y-8 border-b border-white/10 pb-10 sm:gap-10 sm:pb-12 lg:grid-cols-6">
          {/* Brand & Contact Column */}
          <div className="col-span-2 lg:col-span-2">
            <Link
              href="/"
              className="inline-flex items-center rounded-xl bg-white/95 px-3 py-2 ring-1 ring-white/15 transition hover:bg-white"
            >
              <ManzoNavLogo className="h-8 w-auto" />
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-slate-300">
              {MANZO_CONTACT.legalName} — One team. Every journey. Domestic and international
              flight bookings, travel support, group charters, and concierge travel services.
            </p>

            <div className="mt-6 space-y-2.5 text-sm text-slate-300">
              <a
                href={MANZO_CONTACT.phoneHref}
                className="flex items-center gap-2.5 transition hover:text-white"
              >
                <Phone className="h-4 w-4 shrink-0 text-manzo-amber" />
                <span>{MANZO_CONTACT.phoneDisplay}</span>
              </a>
              <a
                href={MANZO_CONTACT.emailHref}
                className="flex items-center gap-2.5 transition hover:text-white"
              >
                <Mail className="h-4 w-4 shrink-0 text-manzo-amber" />
                <span>{MANZO_CONTACT.email}</span>
              </a>
              <div className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-manzo-amber" />
                <span>
                  {MANZO_CONTACT.address}
                  <br />
                  <span className="text-xs text-slate-400">{MANZO_CONTACT.addressNote}</span>
                </span>
              </div>
            </div>
          </div>

          {/* Column 1: Manzo Airline */}
          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-white">
              Manzo Airline
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-300">
              <li>
                <Link href="/about" className="transition hover:text-white">
                  About Manzo
                </Link>
              </li>
              <li>
                <Link href="/flights" className="transition hover:text-white">
                  Flight Bookings
                </Link>
              </li>
              <li>
                <Link href="/about#pillars" className="transition hover:text-white">
                  Our Promise
                </Link>
              </li>
              <li>
                <Link href="/contact" className="transition hover:text-white">
                  Career &amp; Inquiries
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 2: Services & Group */}
          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-white">
              Manzo Group
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-300">
              <li>
                <Link href="/hotels" className="transition hover:text-white">
                  Hotels &amp; Stays
                </Link>
              </li>
              <li>
                <Link href="/rides" className="transition hover:text-white">
                  Airport Transfers &amp; Rides
                </Link>
              </li>
              <li>
                <Link href="/visa" className="transition hover:text-white">
                  Visa &amp; Documents
                </Link>
              </li>
              <li>
                <Link href="/tours" className="transition hover:text-white">
                  Tours &amp; Experiences
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 3: Business Solutions */}
          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-white">
              Business Solutions
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-300">
              <li>
                <Link href="/tours#group-charter" className="transition hover:text-white">
                  Corporate &amp; Group Travel
                </Link>
              </li>
              <li>
                <Link href="/flights#fare-negotiation" className="transition hover:text-white">
                  Fare Negotiation
                </Link>
              </li>
              <li>
                <Link
                  href="/contact?topic=Corporate+travel"
                  className="transition hover:text-white"
                >
                  Meetings &amp; Delegations
                </Link>
              </li>
              <li>
                <Link
                  href="/contact?topic=Partnership"
                  className="transition hover:text-white"
                >
                  Advertise &amp; Partner
                </Link>
              </li>
            </ul>
          </div>

          {/* Column 4: Business Partners & Legal */}
          <div>
            <h2 className="text-sm font-semibold uppercase tracking-wider text-white">
              Business Partners
            </h2>
            <ul className="mt-4 space-y-2.5 text-sm text-slate-300">
              <li>
                <a
                  href={MANZO_CONTACT.affiliatePortalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 transition hover:text-white"
                >
                  Affiliate Portal
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </li>
              <li>
                <Link href="/contact" className="transition hover:text-white">
                  Contact Us
                </Link>
              </li>
              <li>
                <Link href="/terms-and-conditions" className="transition hover:text-white">
                  Terms &amp; Conditions
                </Link>
              </li>
              <li>
                <Link href="/privacy-policy" className="transition hover:text-white">
                  Privacy Policy
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Certification & Social Row */}
        <div className="flex flex-col items-start justify-between gap-6 pt-8 md:flex-row md:items-center">
          <div className="flex items-center gap-4">
            <div className="shrink-0 rounded-xl bg-white/95 px-3 py-2 ring-1 ring-white/15">
              <IataLogo className="h-10 w-auto" />
            </div>
            <div>
              <p className="text-sm font-semibold text-white">{MANZO_CONTACT.certification}</p>
              <p className="text-xs text-slate-300">
                Accredited travel agency — Ticket issuance &amp; global GDS access
              </p>
            </div>
          </div>

          <div className="flex flex-col items-start gap-2 md:items-end">
            <div className="flex flex-wrap items-center gap-3 text-xs text-slate-300">
              <span>Let&apos;s stay connected:</span>
              <a
                href={MANZO_CONTACT.whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full border border-white/15 px-3 py-1 transition hover:border-white/40 hover:text-white"
              >
                WhatsApp
              </a>
              <a
                href={MANZO_CONTACT.emailHref}
                className="rounded-full border border-white/15 px-3 py-1 transition hover:border-white/40 hover:text-white"
              >
                Email
              </a>
              <Link
                href="/contact"
                className="rounded-full border border-white/15 px-3 py-1 transition hover:border-white/40 hover:text-white"
              >
                Support Desk
              </Link>
            </div>
            <p className="text-xs text-slate-400">
              &copy; {new Date().getFullYear()} {MANZO_CONTACT.legalName}. All rights reserved.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
