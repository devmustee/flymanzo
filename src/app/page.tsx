import type React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  Car,
  CheckCircle2,
  Compass,
  FileCheck2,
  Globe2,
  Headphones,
  MessageCircle,
  Phone,
  Plane,
  ShieldCheck,
  Sparkles,
  Star,
  Users,
} from "lucide-react";
import { FlightSearchWidget } from "@/components/FlightSearchWidget";
import { IataLogo } from "@/components/BrandLogos";
import {
  FARE_NEGOTIATION_STEPS,
  HERO_COPY,
  MANZO_CONTACT,
  MANZO_SERVICES,
  POPULAR_ROUTES,
  WHY_CHOOSE_MANZO,
} from "@/lib/manzo-data";
import { getFutureDateString } from "@/lib/flight-utils";

const SERVICE_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  flights: Plane,
  hotels: Building2,
  rides: Car,
  visa: FileCheck2,
  tours: Compass,
  "group-travel": Users,
};

export default function HomePage() {
  const defaultSearchDate = getFutureDateString(7);

  return (
    <div className="bg-white">
      {/* HERO SECTION + FLIGHT SEARCH WIDGET */}
      <section className="relative overflow-hidden bg-manzo-navy pb-10 pt-5 text-white sm:pb-16 sm:pt-12">
        <div className="absolute inset-0">
          <Image
            src="/media/img4.jpg"
            alt="International travel destination"
            fill
            loading="eager"
            fetchPriority="high"
            sizes="100vw"
            className="object-cover opacity-55"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-manzo-navy/85 via-manzo-navy/60 to-manzo-navy" />
          <div className="absolute inset-x-0 top-0 h-[60%] bg-[radial-gradient(ellipse_at_top,rgba(26,115,232,0.28),transparent_65%)]" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <div className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3 py-1 text-[11px] font-bold tracking-wide text-manzo-gold backdrop-blur-sm sm:gap-2 sm:px-3.5 sm:py-1.5 sm:text-xs">
              <Sparkles className="h-3.5 w-3.5" />
              <span>{HERO_COPY.badge}</span>
            </div>

            <h1 className="mt-2.5 text-display font-extrabold tracking-tight text-white sm:mt-4">
              {HERO_COPY.headline}
            </h1>

            <p className="mx-auto mt-2 max-w-xl text-sm text-slate-200 sm:mt-3.5 sm:text-lg">
              {HERO_COPY.subtitle}
            </p>

            {/* Concise 1-line mobile proof strip keeps the Search Flights CTA visible in the first viewport */}
            <div className="mt-3 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs font-semibold text-slate-200 sm:hidden">
              <span className="inline-flex items-center gap-1">
                <Star className="h-3.5 w-3.5 fill-manzo-gold text-manzo-gold" />
                {HERO_COPY.socialProof.rating} ({HERO_COPY.socialProof.reviews})
              </span>
              <span aria-hidden="true" className="text-white/35">
                ·
              </span>
              <span className="inline-flex items-center gap-1">
                <ShieldCheck className="h-3.5 w-3.5 text-manzo-amber" />
                500+ Airlines · IATA Certified
              </span>
            </div>

            {/* Desktop Verified Trust Badges */}
            <div className="mt-6 hidden flex-wrap items-center justify-center gap-2.5 sm:flex lg:-mx-24 lg:flex-nowrap">
              <div className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-white/10 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-sm">
                <Star className="h-3.5 w-3.5 fill-manzo-gold text-manzo-gold" />
                <span>
                  {HERO_COPY.socialProof.rating} · {HERO_COPY.socialProof.reviews}
                </span>
              </div>
              {HERO_COPY.trustBadges.map((b) => (
                <div
                  key={b.title}
                  className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-white/10 bg-white/10 px-3 py-1.5 text-xs font-semibold text-slate-100 backdrop-blur-sm"
                >
                  <ShieldCheck className="h-3.5 w-3.5 text-manzo-amber" />
                  <span>
                    {b.title} — {b.subtitle}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Integrated Mobile-First Flight Booking Widget */}
          <div className="mt-4 sm:mt-8">
            <FlightSearchWidget />
          </div>

          {/* Mobile trust badges tucked neatly under the search widget */}
          <div className="no-scrollbar -mx-4 mt-4 flex items-center gap-2 overflow-x-auto px-4 sm:hidden">
            {HERO_COPY.trustBadges.map((b) => (
              <div
                key={b.title}
                className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-white/10 bg-white/10 px-3 py-1.5 text-xs font-semibold text-slate-100 backdrop-blur-sm"
              >
                <ShieldCheck className="h-3.5 w-3.5 text-manzo-amber" />
                <span>
                  {b.title} — {b.subtitle}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* POPULAR ROUTES (AVIATION CORRIDOR CARDS — SNAP RAIL ON MOBILE) */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-16 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-3 sm:flex-row sm:items-end sm:gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-manzo-blue-ink">
              Flight Offer Deals
            </span>
            <h2 className="mt-1 text-h2 font-extrabold tracking-tight text-slate-900">
              Competitive fares for your route-specific searches.
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Tap a route below to query live airline availability and current GDS fares.
            </p>
          </div>
          <Link
            href="/flights"
            className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2 text-xs font-bold text-slate-800 transition hover:border-manzo-blue hover:text-manzo-blue-ink sm:text-sm"
          >
            View All Flight Options
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="no-scrollbar -mx-4 mt-5 flex snap-x snap-mandatory gap-3.5 overflow-x-auto px-4 pb-2 sm:mx-0 sm:mt-7 sm:grid sm:grid-cols-2 sm:gap-5 sm:overflow-visible sm:px-0 sm:pb-0 lg:grid-cols-3">
          {POPULAR_ROUTES.map((route) => {
            const href = `/results?tripType=one-way&from=${route.fromCode}&to=${route.toCode}&date=${defaultSearchDate}&adults=1&children=0&infants=0&class=ECONOMY&flexible=false&currency=NGN`;
            const isIntl = route.category === "International";
            return (
              <Link
                key={`${route.fromCode}-${route.toCode}`}
                href={href}
                className="group flex w-[78vw] max-w-[300px] shrink-0 snap-start flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card transition pressable hover:-translate-y-0.5 hover:border-manzo-blue/40 hover:shadow-raised sm:w-auto sm:max-w-none"
              >
                <div className="hero-surface px-4 py-4 text-white sm:px-5 sm:py-5">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider ${
                        isIntl
                          ? "bg-manzo-amber/20 text-manzo-gold ring-1 ring-manzo-amber/30"
                          : "bg-white/10 text-slate-200 ring-1 ring-white/15"
                      }`}
                    >
                      {route.category}
                    </span>
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-300">
                      Live GDS
                    </span>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-3">
                    <div>
                      <p className="font-mono text-2xl font-extrabold tracking-wider text-white sm:text-[1.75rem]">
                        {route.fromCode}
                      </p>
                      <p className="mt-0.5 text-xs font-semibold text-slate-300">
                        {route.fromCity}
                      </p>
                    </div>

                    <div className="flex flex-1 items-center px-1" aria-hidden="true">
                      <span className="h-1.5 w-1.5 rounded-full bg-white/50" />
                      <div className="relative h-px flex-1 border-t border-dashed border-white/35">
                        <Plane className="absolute left-1/2 top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 text-manzo-gold transition-transform duration-300 group-hover:translate-x-[-35%]" />
                      </div>
                      <span className="h-1.5 w-1.5 rounded-full bg-manzo-gold" />
                    </div>

                    <div className="text-right">
                      <p className="font-mono text-2xl font-extrabold tracking-wider text-white sm:text-[1.75rem]">
                        {route.toCode}
                      </p>
                      <p className="mt-0.5 text-xs font-semibold text-slate-300">
                        {route.toCity}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex flex-1 items-center justify-between gap-3 p-4">
                  <p className="text-xs leading-relaxed text-slate-600">{route.description}</p>
                  <span className="shrink-0 rounded-lg bg-manzo-tint-blue px-2.5 py-1.5 text-xs font-bold text-manzo-blue-ink transition group-hover:bg-manzo-blue group-hover:text-white">
                    Search →
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* SERVICES SHOWCASE ("One place for the whole journey.") */}
      <section className="bg-manzo-tint-slate py-12 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-bold uppercase tracking-widest text-manzo-blue-ink">
              What We Do
            </span>
            <h2 className="mt-2 text-h2 font-extrabold tracking-tight text-slate-900">
              One place for the whole journey.
            </h2>
            <p className="mt-2.5 text-body text-slate-600">
              Book the pieces you need or hand us the full plan. We keep the moving parts moving.
            </p>
          </div>

          <div className="mt-7 grid grid-cols-2 gap-3 sm:mt-9 sm:gap-5 lg:grid-cols-3">
            {MANZO_SERVICES.map((service) => (
              <div
                key={service.id}
                className="group flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-4 shadow-card transition hover:-translate-y-0.5 hover:border-manzo-blue/30 hover:shadow-raised sm:p-6"
              >
                <div>
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-manzo-tint-blue text-manzo-blue-ink transition group-hover:bg-manzo-blue group-hover:text-white sm:h-11 sm:w-11">
                      {(() => {
                        const Icon = SERVICE_ICONS[service.id] ?? Plane;
                        return <Icon className="h-5 w-5" />;
                      })()}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold sm:gap-1.5 sm:px-2.5 sm:py-1 sm:text-xs ${
                        service.status === "Live"
                          ? "bg-emerald-50 text-emerald-700"
                          : service.status === "Maintenance"
                          ? "bg-amber-50 text-amber-800"
                          : "bg-manzo-tint-blue text-manzo-blue-ink"
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`h-1.5 w-1.5 rounded-full ${
                          service.status === "Live"
                            ? "bg-emerald-500"
                            : service.status === "Maintenance"
                            ? "bg-amber-500"
                            : "bg-manzo-blue"
                        }`}
                      />
                      {service.status === "Maintenance" ? "Concierge" : service.status}
                    </span>
                  </div>
                  <h3 className="mt-3 text-base font-bold text-slate-900 sm:mt-4 sm:text-lg">
                    {service.title}
                  </h3>
                  <p className="mt-1 text-xs leading-relaxed text-slate-600 sm:mt-1.5 sm:text-sm">
                    {service.description}
                  </p>
                </div>

                <div className="mt-4 border-t border-slate-100 pt-3 sm:mt-6 sm:pt-4">
                  <Link
                    href={service.href}
                    className="inline-flex min-h-[40px] items-center gap-1 text-xs font-bold text-manzo-blue-ink transition hover:gap-2 sm:min-h-[44px] sm:gap-1.5 sm:text-sm sm:hover:gap-2.5"
                  >
                    {service.cta}
                    <ArrowRight className="h-3.5 w-3.5 sm:h-4 sm:w-4" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* WHY CHOOSE MANZO */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-20 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center lg:gap-10">
          <div className="lg:col-span-5">
            <span className="inline-flex items-center rounded-full bg-manzo-tint-amber px-3.5 py-1 text-xs font-bold text-amber-800">
              Why Choose Us
            </span>
            <h2 className="mt-3 text-h2 font-extrabold tracking-tight text-slate-900 sm:mt-4">
              Dare to live the life you&apos;ve always wanted
            </h2>
            <p className="mt-3 text-body leading-relaxed text-slate-600 sm:mt-4">
              Discover how you can offset your adventure&apos;s carbon emissions and support the
              sustainable initiatives practiced by our operators worldwide.
            </p>

            <div className="mt-6 flex items-center gap-4 rounded-2xl border border-slate-200 bg-manzo-tint-blue p-4 sm:mt-7">
              <div className="shrink-0 rounded-xl bg-white p-2 shadow-card">
                <IataLogo className="h-10 w-auto" />
              </div>
              <div>
                <p className="text-sm font-bold text-slate-900">
                  {MANZO_CONTACT.certification}
                </p>
                <p className="text-xs text-slate-600">
                  One team. Every journey. Rooted in Abuja, serving travelers worldwide.
                </p>
              </div>
            </div>
          </div>

          <div className="no-scrollbar -mx-4 flex snap-x snap-mandatory gap-3.5 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-2 sm:gap-4 sm:overflow-visible sm:px-0 sm:pb-0 lg:col-span-7">
            {WHY_CHOOSE_MANZO.map((card) => (
              <div
                key={card.id}
                className={`group w-[76vw] max-w-[290px] shrink-0 snap-start overflow-hidden rounded-2xl border p-4 shadow-card transition hover:shadow-raised sm:w-auto sm:max-w-none sm:p-5 ${
                  card.highlight
                    ? "border-manzo-amber/40 bg-gradient-to-br from-manzo-tint-amber/70 via-white to-white"
                    : "border-slate-200 bg-white"
                }`}
              >
                <div className="relative mb-3.5 aspect-[16/10] w-full overflow-hidden rounded-xl bg-slate-100 sm:mb-4">
                  <Image
                    src={card.image}
                    alt={card.title}
                    fill
                    sizes="(max-width: 640px) 76vw, 350px"
                    className="object-cover transition duration-500 group-hover:scale-105"
                  />
                </div>
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-base font-extrabold text-slate-900">{card.title}</h3>
                  {card.highlight && (
                    <span className="shrink-0 rounded-full bg-manzo-tint-amber px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-800">
                      Featured
                    </span>
                  )}
                </div>
                <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                  {card.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS ("Book your way. We will meet you there.") */}
      <section className="bg-[#0A192F] py-14 text-white sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-bold uppercase tracking-widest text-[#ED9B0E]">
              How It Works
            </span>
            <h2 className="mt-2 text-h2 font-extrabold tracking-tight">
              Book your way. We will meet you there.
            </h2>
            <p className="mt-3 text-body text-slate-300">
              Some people love a search box. Some people want a human. We built Manzo for both.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-2">
            {/* Online */}
            <div className="flex flex-col justify-between rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm sm:p-7">
              <div>
                <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#1A73E8] text-white">
                  <Globe2 className="h-5 w-5" />
                </div>
                <h3 className="mt-5 text-xl font-bold">Online, on your time</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
                  Search, compare and book in minutes. Secure payment, instant confirmation and
                  your itinerary in one place, whenever it suits you.
                </p>
                <p className="mt-3 text-xs font-semibold text-[#FFE404]">
                  Flights, hotels and more
                </p>
              </div>
              <div className="mt-6">
                <Link
                  href="/#flight-search"
                  className="pressable inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#1A73E8] px-5 py-3 text-sm font-bold text-white transition hover:bg-[#1256B8]"
                >
                  Start searching
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>

            {/* Call or WhatsApp */}
            <div className="flex flex-col justify-between rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur-sm sm:p-7">
              <div>
                <div className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-[#ED9B0E] text-slate-950">
                  <Headphones className="h-5 w-5" />
                </div>
                <h3 className="mt-5 text-xl font-bold">Call or WhatsApp</h3>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
                  Tell us where you are going and what matters most. We will do the searching,
                  compare the options and talk you through the best fit. Booking a flight should
                  not feel like a second job.
                </p>
                <p className="mt-3 text-xs font-semibold text-[#FFE404]">
                  Manual booking is easy, and sometimes it is the better deal.
                </p>
              </div>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  href="/contact"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-white px-5 py-3 text-sm font-bold text-slate-950 transition hover:bg-slate-100"
                >
                  Talk to a travel expert
                </Link>
                <a
                  href={MANZO_CONTACT.whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-emerald-400/40 bg-emerald-500/20 px-5 py-3 text-sm font-bold text-emerald-200 transition hover:bg-emerald-500/30"
                >
                  <MessageCircle className="h-4 w-4" />
                  WhatsApp
                </a>
              </div>
            </div>
          </div>

          {/* Fare Negotiation Banner */}
          <div className="mt-8 rounded-2xl border border-white/10 bg-gradient-to-r from-[#1A73E8]/20 via-white/5 to-[#ED9B0E]/15 p-6 sm:mt-10 sm:p-9">
            <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
              <div className="lg:col-span-5">
                <span className="text-xs font-bold uppercase tracking-widest text-[#FFE404]">
                  Let&apos;s Talk Numbers
                </span>
                <h3 className="mt-2 text-2xl font-extrabold">
                  The price you see is a starting point.
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
                  Not every trip fits a fixed fare. If the price on the website does not work for
                  you, call us. We will look at flexible dates, alternate routes, carriers and
                  group rates with you, then tell you honestly what is possible.
                </p>
                <div className="mt-5 flex flex-wrap gap-3">
                  <a
                    href={MANZO_CONTACT.phoneHref}
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#ED9B0E] px-4 py-2.5 text-xs font-bold text-slate-950 transition hover:bg-amber-400"
                  >
                    <Phone className="h-3.5 w-3.5" />
                    Call {MANZO_CONTACT.phoneDisplay}
                  </a>
                  <a
                    href={MANZO_CONTACT.whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-white/20 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-white/10"
                  >
                    Chat instead
                  </a>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 lg:col-span-7">
                {FARE_NEGOTIATION_STEPS.map((s) => (
                  <div
                    key={s.step}
                    className="rounded-2xl border border-white/10 bg-[#0A192F]/70 p-4"
                  >
                    <span className="text-xs font-extrabold text-[#FFE404]">
                      STEP {s.step}
                    </span>
                    <h4 className="mt-1.5 text-sm font-bold text-white">{s.title}</h4>
                    <p className="mt-1 text-xs leading-relaxed text-slate-300">
                      {s.description}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* GROUP & CHARTER CTA STRIP */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 rounded-2xl border border-slate-200 bg-[#F3F7FF] p-6 sm:flex-row sm:items-center sm:p-10">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-manzo-blue-ink">
              <CheckCircle2 className="h-4 w-4" />
              <span>Group &amp; Charter Travel</span>
            </div>
            <h2 className="mt-2 text-h2 font-extrabold text-slate-900">
              Planning something big? Good. We like big.
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Chartering a plane for a delegation? Moving 500 people? Booking hotels for a whole
              team or an event? Tell us the vision and we will build the logistics around it.
            </p>
          </div>
          <div className="flex w-full shrink-0 flex-col gap-3 sm:w-auto sm:flex-row">
            <Link
              href="/contact?topic=Corporate+travel"
              className="pressable inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[#1A73E8] px-5 py-3 text-sm font-bold text-white shadow-card transition hover:bg-[#1256B8]"
            >
              Tell us about your group
            </Link>
            <Link
              href="/about"
              className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-slate-300 bg-white px-5 py-3 text-sm font-bold text-slate-800 transition hover:bg-slate-50"
            >
              About Manzo
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
