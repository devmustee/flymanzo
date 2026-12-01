import Link from "next/link";
import { ArrowUpRight, ChevronDown, Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { IataLogo, ManzoNavLogo } from "@/components/BrandLogos";
import { MANZO_CONTACT } from "@/lib/manzo-data";

type FooterLink = { label: string; href: string; external?: boolean };

const COLUMNS: { title: string; links: FooterLink[] }[] = [
  {
    title: "Manzo Airline",
    links: [
      { label: "About Manzo", href: "/about" },
      { label: "Flight Bookings", href: "/flights" },
      { label: "Our Promise", href: "/about#pillars" },
      { label: "Career & Inquiries", href: "/contact" },
    ],
  },
  {
    title: "Manzo Group",
    links: [
      { label: "Hotels & Stays", href: "/hotels" },
      { label: "Airport Transfers & Rides", href: "/rides" },
      { label: "Visa & Documents", href: "/visa" },
      { label: "Tours & Experiences", href: "/tours" },
    ],
  },
  {
    title: "Business Solutions",
    links: [
      { label: "Corporate & Group Travel", href: "/tours#group-charter" },
      { label: "Fare Negotiation", href: "/flights#fare-negotiation" },
      { label: "Meetings & Delegations", href: "/contact?topic=Corporate+travel" },
      { label: "Advertise & Partner", href: "/contact?topic=Partnership" },
    ],
  },
  {
    title: "Business Partners",
    links: [
      { label: "Affiliate Portal", href: MANZO_CONTACT.affiliatePortalUrl, external: true },
      { label: "Contact Us", href: "/contact" },
      { label: "Terms & Conditions", href: "/terms-and-conditions" },
      { label: "Privacy Policy", href: "/privacy-policy" },
    ],
  },
];

function FooterAnchor({ link, className }: { link: FooterLink; className: string }) {
  if (link.external) {
    return (
      <a href={link.href} target="_blank" rel="noopener noreferrer" className={className}>
        {link.label}
        <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
      </a>
    );
  }
  return (
    <Link href={link.href} className={className}>
      {link.label}
    </Link>
  );
}

const iconButton =
  "inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/15 text-slate-200 transition hover:border-white/40 hover:text-white";

export function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer className="bg-manzo-navy pb-16 text-white md:pb-0">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-14 lg:px-8">
        {/* ---------- Phones: brand row + accordion ---------- */}
        <div className="sm:hidden">
          <div className="flex items-center justify-between gap-3">
            <Link
              href="/"
              aria-label="Fly Manzo home"
              className="inline-flex min-h-[44px] items-center rounded-xl bg-white/95 px-3 py-1.5 ring-1 ring-white/15"
            >
              <ManzoNavLogo className="h-7 w-auto" />
            </Link>
            <div className="flex gap-2">
              <a href={MANZO_CONTACT.phoneHref} aria-label={`Call ${MANZO_CONTACT.phoneDisplay}`} className={iconButton}>
                <Phone className="h-4 w-4 text-manzo-amber" />
              </a>
              <a
                href={MANZO_CONTACT.whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Chat on WhatsApp"
                className={iconButton}
              >
                <MessageCircle className="h-4 w-4 text-emerald-400" />
              </a>
              <a href={MANZO_CONTACT.emailHref} aria-label={`Email ${MANZO_CONTACT.email}`} className={iconButton}>
                <Mail className="h-4 w-4 text-manzo-amber" />
              </a>
            </div>
          </div>
          <p className="mt-3 flex items-start gap-2 text-xs leading-relaxed text-slate-300">
            <MapPin className="mt-0.5 h-3.5 w-3.5 shrink-0 text-manzo-amber" aria-hidden="true" />
            {MANZO_CONTACT.address}
          </p>

          <div className="mt-5 divide-y divide-white/10 border-y border-white/10">
            {COLUMNS.map((col) => (
              <details key={col.title} className="group">
                <summary className="flex min-h-[48px] cursor-pointer list-none items-center justify-between text-sm font-semibold text-white [&::-webkit-details-marker]:hidden">
                  {col.title}
                  <ChevronDown className="h-4 w-4 text-slate-400 transition group-open:rotate-180" aria-hidden="true" />
                </summary>
                <ul className="pb-2">
                  {col.links.map((link) => (
                    <li key={link.label}>
                      <FooterAnchor
                        link={link}
                        className="flex min-h-[44px] items-center gap-1 pl-3 text-sm text-slate-300 hover:text-white"
                      />
                    </li>
                  ))}
                </ul>
              </details>
            ))}
          </div>

          <div className="mt-5 flex items-center gap-3">
            <div className="shrink-0 rounded-lg bg-white/95 px-2 py-1">
              <IataLogo className="h-6 w-auto" />
            </div>
            <p className="text-xs text-slate-400">
              &copy; {year} {MANZO_CONTACT.legalName}
            </p>
          </div>
        </div>

        {/* ---------- From sm: brand column + link columns ---------- */}
        <div className="hidden sm:block">
          <div className="grid grid-cols-2 gap-10 border-b border-white/10 pb-12 lg:grid-cols-6">
            <div className="col-span-2">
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
              <div className="mt-6 space-y-1 text-sm text-slate-300">
                <a href={MANZO_CONTACT.phoneHref} className="flex min-h-[44px] lg:min-h-[36px] items-center gap-2.5 transition hover:text-white">
                  <Phone className="h-4 w-4 shrink-0 text-manzo-amber" />
                  {MANZO_CONTACT.phoneDisplay}
                </a>
                <a href={MANZO_CONTACT.emailHref} className="flex min-h-[44px] lg:min-h-[36px] items-center gap-2.5 transition hover:text-white">
                  <Mail className="h-4 w-4 shrink-0 text-manzo-amber" />
                  {MANZO_CONTACT.email}
                </a>
                <div className="flex items-start gap-2.5 pt-1.5">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-manzo-amber" />
                  <span>
                    {MANZO_CONTACT.address}
                    <br />
                    <span className="text-xs text-slate-400">{MANZO_CONTACT.addressNote}</span>
                  </span>
                </div>
              </div>
            </div>

            {COLUMNS.map((col) => (
              <div key={col.title}>
                <h2 className="text-sm font-semibold text-white">{col.title}</h2>
                <ul className="mt-4 space-y-1 text-sm text-slate-300">
                  {col.links.map((link) => (
                    <li key={link.label}>
                      <FooterAnchor
                        link={link}
                        className="inline-flex min-h-[44px] items-center lg:min-h-[32px] gap-1 transition hover:text-white"
                      />
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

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
              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-300">
                <span>Let&apos;s stay connected:</span>
                <a
                  href={MANZO_CONTACT.whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] lg:min-h-[36px] items-center rounded-full border border-white/15 px-3 transition hover:border-white/40 hover:text-white"
                >
                  WhatsApp
                </a>
                <a
                  href={MANZO_CONTACT.emailHref}
                  className="inline-flex min-h-[44px] lg:min-h-[36px] items-center rounded-full border border-white/15 px-3 transition hover:border-white/40 hover:text-white"
                >
                  Email
                </a>
                <Link
                  href="/contact"
                  className="inline-flex min-h-[44px] lg:min-h-[36px] items-center rounded-full border border-white/15 px-3 transition hover:border-white/40 hover:text-white"
                >
                  Support Desk
                </Link>
              </div>
              <p className="text-xs text-slate-400">
                &copy; {year} {MANZO_CONTACT.legalName}. All rights reserved.
              </p>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
