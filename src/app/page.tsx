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
      <section className="relative overflow-hidden bg-[#0A192F] pb-12 pt-8 text-white sm:pb-20 sm:pt-14">
        <div className="absolute inset-0">
          <Image
            src="/media/img4.jpg"
            alt="International travel destination"
            fill
            loading="eager"
            fetchPriority="high"
            sizes="100vw"
            className="object-cover opacity-60"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#0A192F]/80 via-[#0A192F]/55 to-[#0A192F]" />
          <div className="absolute inset-x-0 top-0 h-[60%] bg-[radial-gradient(ellipse_at_top,rgba(26,115,232,0.28),transparent_65%)]" />
        </div>

        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-3xl text-center">
            <div className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-bold tracking-wide text-[#FFE404] backdrop-blur-sm">
              <Sparkles className="h-3.5 w-3.5" />
              <span>{HERO_COPY.badge}</span>
            </div>

            <h1 className="mt-4 text-display font-extrabold tracking-tight text-white">
              {HERO_COPY.headline}
            </h1>

            <p className="mx-auto mt-3 max-w-xl text-body text-slate-200 sm:mt-4 sm:text-lg">
              {HERO_COPY.subtitle}
            </p>

            {/* Verified Trust Badges */}
            <div className="no-scrollbar -mx-4 mt-5 flex items-center gap-2 overflow-x-auto px-4 sm:mx-auto sm:mt-6 sm:flex-wrap sm:justify-center sm:gap-2.5 sm:overflow-visible sm:px-0 lg:-mx-24 lg:flex-nowrap">
              <div className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-white/10 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-sm">
                <Star className="h-3.5 w-3.5 fill-[#FFE404] text-[#FFE404]" />
                <span>
                  {HERO_COPY.socialProof.rating} · {HERO_COPY.socialProof.reviews}
                </span>
              </div>
              {HERO_COPY.trustBadges.map((b) => (
                <div
                  key={b.title}
                  className="inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border border-white/10 bg-white/10 px-3 py-1.5 text-xs font-semibold text-slate-100 backdrop-blur-sm"
                >
                  <ShieldCheck className="h-3.5 w-3.5 text-[#ED9B0E]" />
                  <span>
                    {b.title} — {b.subtitle}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Integrated Mobile-First Flight Booking Widget */}
          <div className="mt-7 sm:mt-10">
            <FlightSearchWidget />
          </div>
        </div>
      </section>

      {/* POPULAR ROUTES (LIVE SEARCH LAUNCHERS - NO FABRICATED PRICES) */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <span className="text-xs font-bold uppercase tracking-widest text-manzo-blue-ink">
              Flight Offer Deals
            </span>
            <h2 className="mt-1.5 text-h2 font-extrabold tracking-tight text-slate-900">
              Competitive fares for your route-specific searches.
            </h2>
            <p className="mt-1.5 text-sm text-slate-600">
              Tap a route below to query live airline availability and current GDS fares.
            </p>
          </div>
          <Link
            href="/flights"
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-bold text-slate-800 transition hover:border-[#1A73E8] hover:text-manzo-blue-ink"
          >
            View All Flight Options
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-7 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {POPULAR_ROUTES.map((route) => {
            const href = `/results?tripType=one-way&from=${route.fromCode}&to=${route.toCode}&date=${defaultSearchDate}&adults=1&children=0&infants=0&class=ECONOMY&flexible=false&currency=NGN`;
            return (
              <Link
                key={`${route.fromCode}-${route.toCode}`}
                href={href}
                className="group overflow-hidden rounded-2xl border border-slate-200 bg-white transition pressable hover:-translate-y-0.5 hover:border-[#1A73E8]/40 hover:shadow-raised"
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-slate-100">
                  <Image
                    src={route.image}
                    alt={`${route.fromCity} to ${route.toCity} flights`}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover transition duration-500 group-hover:scale-105"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent" />
                  <span className="absolute left-3.5 top-3.5 rounded-full bg-white/95 px-2.5 py-1 text-xs font-bold text-slate-900 shadow-card">
                    {route.category}
                  </span>
                  <div className="absolute bottom-3.5 left-3.5 right-3.5 flex items-center justify-between text-white">
                    <div className="flex items-center gap-2 text-base font-extrabold sm:text-lg">
                      <span>{route.fromCity}</span>
                      <Plane className="h-4 w-4 text-[#FFE404]" />
                      <span>{route.toCity}</span>
                    </div>
                    <span className="rounded-lg bg-white/20 px-2.5 py-1 text-xs font-bold backdrop-blur-sm tabular-nums">
                      {route.fromCode} → {route.toCode}
                    </span>
                  </div>
                </div>
                <div className="flex items-center justify-between gap-3 p-4">
                  <p className="text-xs leading-relaxed text-slate-600">{route.description}</p>
                  <span className="shrink-0 text-xs font-bold text-manzo-blue-ink group-hover:underline">
                    Search →
                  </span>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* SERVICES SHOWCASE ("One place for the whole journey.") */}
      <section className="bg-[#F1F4F9] py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="text-xs font-bold uppercase tracking-widest text-manzo-blue-ink">
              What We Do
            </span>
            <h2 className="mt-2 text-h2 font-extrabold tracking-tight text-slate-900">
              One place for the whole journey.
            </h2>
            <p className="mt-3 text-body text-slate-600">
              Book the pieces you need or hand us the full plan. We keep the moving parts moving.
            </p>
          </div>

          <div className="mt-9 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {MANZO_SERVICES.map((service) => (
              <div
                key={service.id}
                className="group flex flex-col justify-between rounded-2xl border border-slate-200/80 bg-white p-6 shadow-card transition hover:-translate-y-0.5 hover:border-[#1A73E8]/30 hover:shadow-raised"
              >
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#F3F7FF] text-manzo-blue-ink transition group-hover:bg-[#1A73E8] group-hover:text-white">
                      {(() => {
                        const Icon = SERVICE_ICONS[service.id] ?? Plane;
                        return <Icon className="h-5 w-5" />;
                      })()}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold ${
                        service.status === "Live"
                          ? "bg-emerald-50 text-emerald-700"
                          : service.status === "Maintenance"
                          ? "bg-amber-50 text-amber-800"
                          : "bg-[#F3F7FF] text-manzo-blue-ink"
                      }`}
                    >
                      <span
                        aria-hidden="true"
                        className={`h-1.5 w-1.5 rounded-full ${
                          service.status === "Live"
                            ? "bg-emerald-500"
                            : service.status === "Maintenance"
                            ? "bg-amber-500"
                            : "bg-[#1A73E8]"
                        }`}
                      />
                      {service.status === "Maintenance"
                        ? "Concierge / Maintenance"
                        : service.status}
                    </span>
                  </div>
                  <h3 className="mt-4 text-lg font-bold text-slate-900">{service.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                    {service.description}
                  </p>
                </div>

                <div className="mt-6 border-t border-slate-100 pt-4">
                  <Link
                    href={service.href}
                    className="inline-flex min-h-[44px] items-center gap-1.5 text-sm font-bold text-manzo-blue-ink transition hover:gap-2.5"
                  >
                    {service.cta}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* WHY CHOOSE MANZO */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-5">
            <span className="inline-flex items-center rounded-full bg-[#FFF4E1] px-3.5 py-1 text-xs font-bold text-[#B45309]">
              Why Choose Us
            </span>
            <h2 className="mt-4 text-h2 font-extrabold tracking-tight text-slate-900">
              Dare to live the life you&apos;ve always wanted
            </h2>
            <p className="mt-4 text-body leading-relaxed text-slate-600">
              Discover how you can offset your adventure&apos;s carbon emissions and support the
              sustainable initiatives practiced by our operators worldwide.
            </p>

            <div className="mt-7 flex items-center gap-4 rounded-2xl border border-slate-200 bg-[#F3F7FF] p-4">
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

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:col-span-7">
            {WHY_CHOOSE_MANZO.map((card) => (
              <div
                key={card.id}
                className={`group overflow-hidden rounded-2xl border p-4 transition hover:shadow-raised sm:p-5 ${
                  card.highlight
                    ? "border-[#FFE404] bg-[#FFE404]/15"
                    : "border-slate-200 bg-white"
                }`}
              >
                <div className="relative mb-4 aspect-[16/10] w-full overflow-hidden rounded-xl bg-slate-100">
                  <Image
                    src={card.image}
                    alt={card.title}
                    fill
                    sizes="(max-width: 640px) 100vw, 350px"
                    className="object-cover transition duration-500 group-hover:scale-105"
                  />
                </div>
                <h3 className="text-base font-extrabold text-slate-900">{card.title}</h3>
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
