import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { CheckCircle2, Compass, MessageCircle, Phone, Users } from "lucide-react";
import { GROUP_CHARTER_LIST, MANZO_CONTACT } from "@/lib/manzo-data";

export const metadata: Metadata = {
  title: "Tours, Experiences & Group Charter Travel",
  description:
    "Curated tours, itineraries, private charters, and group travel logistics coordinated end to end by Manzo Travels & Tours.",
};

export default function ToursPage() {
  return (
    <div className="bg-[#F5F7FB] pb-20">
      <section className="hero-surface py-10 text-white sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#FFE404]">
                <Compass className="h-3.5 w-3.5" />
                Tours &amp; Group Travel
              </span>
              <h1 className="mt-4 text-h1 font-extrabold tracking-tight">
                Curated experiences &amp; end‑to‑end group logistics.
              </h1>
              <p className="mt-3 text-body text-slate-300">
                From short escapes and custom itineraries to private charters and 500-person
                delegations — handled by one dedicated team.
              </p>
            </div>
            <div className="relative h-40 overflow-hidden rounded-2xl ring-1 ring-white/10 sm:h-56 lg:col-span-5">
              <Image
                src="/media/img3.jpg"
                alt="Tours and charters with Fly Manzo"
                fill
                loading="eager"
                fetchPriority="high"
                sizes="(max-width: 1024px) 100vw, 40vw"
                className="object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      <div id="group-charter" className="mx-auto max-w-6xl px-4 pt-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-card sm:p-9 lg:col-span-7">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-manzo-blue-ink">
              <Users className="h-4 w-4" />
              Group &amp; Charter Travel
            </span>
            <h2 className="mt-2 text-h2 font-extrabold text-slate-900">
              Planning something big? Good. We like big.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-600">
              Chartering a plane for a delegation? Moving 500 people? Booking hotels for a whole
              team or an event? That is the kind of brief we love. Tell us the vision and we
              will build the logistics around it.
            </p>

            <h3 className="mt-6 text-xs font-bold uppercase tracking-widest text-slate-500">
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

          <div className="hero-surface flex flex-col self-start rounded-2xl p-7 text-white sm:p-9 lg:col-span-5">
            <div>
              <h3 className="text-xl font-extrabold">Start Your Brief</h3>
              <p className="mt-2 text-sm text-slate-300">
                Tell us your group size, destination, dates, and itinerary goals. You&apos;ll
                work with one dedicated contact from the first call to final boarding.
              </p>
            </div>
            <div className="mt-8 space-y-3">
              <Link
                href="/contact?topic=Corporate+travel"
                className="pressable flex w-full items-center justify-center rounded-xl bg-[#1A73E8] px-5 py-3 text-sm font-bold text-white"
              >
                Tell us about your group
              </Link>
              <a
                href={MANZO_CONTACT.whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-bold text-white"
              >
                <MessageCircle className="h-4 w-4" />
                WhatsApp {MANZO_CONTACT.phoneDisplay}
              </a>
              <a
                href={MANZO_CONTACT.phoneHref}
                className="flex w-full items-center justify-center gap-2 rounded-xl border border-white/20 px-5 py-3 text-sm font-bold text-white"
              >
                <Phone className="h-4 w-4 text-[#ED9B0E]" />
                Call Directly
              </a>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
