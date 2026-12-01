import type { Metadata } from "next";
import Link from "next/link";
import { MessageCircle, Phone, Plane } from "lucide-react";
import { FlightSearchWidget } from "@/components/FlightSearchWidget";
import { FARE_NEGOTIATION_STEPS, MANZO_CONTACT, POPULAR_ROUTES } from "@/lib/manzo-data";
import { getFutureDateString } from "@/lib/flight-utils";

export const metadata: Metadata = {
  title: "Flight Bookings & Fare Negotiation",
  description:
    "Search and book local and international flights, multi-city itineraries, and negotiated group fares with Fly Manzo.",
};

export default function FlightsPage() {
  const defaultSearchDate = getFutureDateString(7);

  return (
    <div className="bg-[#F5F7FB] pb-20">
      <section className="hero-surface pb-12 pt-10 text-white sm:pb-16 sm:pt-12">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#FFE404]">
              <Plane className="h-3.5 w-3.5" />
              Flights
            </span>
            <h1 className="mt-4 text-h1 font-extrabold tracking-tight">
              Local and international flights, booked your way.
            </h1>
            <p className="mt-3 text-body text-slate-300">
              From a quick domestic hop to a multi-city adventure, search live GDS fares
              across 500+ airlines or speak directly with our Abuja travel desk.
            </p>
          </div>

          <div className="mt-8">
            <FlightSearchWidget />
          </div>
        </div>
      </section>

      {/* Quick Route Searches */}
      <section className="mx-auto max-w-7xl px-4 pt-14 sm:px-6 lg:px-8">
        <h2 className="text-h2 font-extrabold text-slate-900">
          Popular Route Searches
        </h2>
        <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {POPULAR_ROUTES.map((r) => (
            <Link
              key={`${r.fromCode}-${r.toCode}`}
              href={`/results?tripType=one-way&from=${r.fromCode}&to=${r.toCode}&date=${defaultSearchDate}&adults=1&children=0&infants=0&class=ECONOMY&flexible=false&currency=NGN`}
              className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-4 transition hover:border-[#1A73E8] hover:shadow-raised"
            >
              <div>
                <p className="text-sm font-extrabold text-slate-900">
                  {r.fromCity} ({r.fromCode}) → {r.toCity} ({r.toCode})
                </p>
                <p className="mt-0.5 text-xs text-slate-500">{r.category}</p>
              </div>
              <span className="rounded-xl bg-[#F3F7FF] px-3 py-1.5 text-xs font-bold text-manzo-blue-ink">
                Search
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Fare Negotiation */}
      <section id="fare-negotiation" className="mx-auto max-w-7xl px-4 pt-14 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-card sm:p-10">
          <span className="text-xs font-bold uppercase tracking-widest text-manzo-blue-ink">
            Let&apos;s Talk Numbers
          </span>
          <h2 className="mt-2 text-h2 font-extrabold text-slate-900">
            The price you see is a starting point.
          </h2>
          <p className="mt-2 max-w-2xl text-sm text-slate-600">
            Not every trip fits a fixed fare. If the price on the website does not work for
            you, call us. We will look at flexible dates, alternate routes, carriers and group
            rates with you, then tell you honestly what is possible.
          </p>

          <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
            {FARE_NEGOTIATION_STEPS.map((s) => (
              <div key={s.step} className="rounded-2xl bg-[#F3F7FF] p-5">
                <span className="text-xs font-extrabold text-manzo-blue-ink">
                  STEP {s.step}
                </span>
                <h3 className="mt-1 text-base font-bold text-slate-900">{s.title}</h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  {s.description}
                </p>
              </div>
            ))}
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <a
              href={MANZO_CONTACT.phoneHref}
              className="pressable inline-flex items-center gap-2 rounded-xl bg-[#1A73E8] px-5 py-3 text-sm font-bold text-white"
            >
              <Phone className="h-4 w-4" />
              Call {MANZO_CONTACT.phoneDisplay}
            </a>
            <a
              href={MANZO_CONTACT.whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-bold text-white"
            >
              <MessageCircle className="h-4 w-4" />
              Chat on WhatsApp
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}
