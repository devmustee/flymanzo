import type React from "react";
import Image from "next/image";
import Link from "next/link";
import { ButtonAnchor, ButtonLink, SectionHeader } from "@/components/ui";
import {
  ArrowRight,
  ChevronDown,
  ChevronRight,
  Building2,
  Car,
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
import { ScrollRail } from "@/components/ScrollRail";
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


function StatusDot({ status }: { status: string }) {
  const tone =
    status === "Live"
      ? { pill: "bg-emerald-50 text-emerald-700", dot: "bg-emerald-500", text: "Live" }
      : status === "Maintenance"
      ? { pill: "bg-amber-50 text-amber-800", dot: "bg-amber-500", text: "Concierge" }
      : { pill: "bg-manzo-tint-blue text-manzo-blue-ink", dot: "bg-manzo-blue", text: status };
  return (
    <span className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-xs font-semibold ${tone.pill}`}>
      <span aria-hidden="true" className={`h-1.5 w-1.5 rounded-full ${tone.dot}`} />
      {tone.text}
    </span>
  );
}

export default function HomePage() {
  const defaultSearchDate = getFutureDateString(7);

  return (
    <div className="bg-surface-page">
      {/* HERO SECTION + FLIGHT SEARCH WIDGET */}
      <section className="relative overflow-hidden bg-manzo-navy pb-8 pt-4 text-white sm:pb-16 sm:pt-12">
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
          <div className="mx-auto max-w-3xl sm:text-center">
            <div className="hidden items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-semibold tracking-wide text-manzo-gold backdrop-blur-sm sm:inline-flex">
              <Sparkles className="h-3.5 w-3.5" />
              <span>{HERO_COPY.badge}</span>
            </div>

            <h1 className="text-[1.75rem] font-extrabold leading-[1.15] tracking-tight text-white sm:mt-4 sm:text-display">
              {HERO_COPY.headline}
            </h1>

            <p className="mx-auto mt-3.5 hidden max-w-xl text-lg text-slate-200 sm:block">
              {HERO_COPY.subtitle}
            </p>
          </div>

          <div className="mt-4 sm:mt-8">
            <FlightSearchWidget />
          </div>

          {/* Trust chips sit under the search, where they reassure at the point of action */}
          <ul className="mt-4 flex flex-wrap gap-2 sm:mt-6 sm:justify-center" aria-label="Why book with Fly Manzo">
            <li className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-sm">
              <Star className="h-3.5 w-3.5 fill-manzo-gold text-manzo-gold" aria-hidden="true" />
              {HERO_COPY.socialProof.rating} · {HERO_COPY.socialProof.reviews}
            </li>
            {HERO_COPY.trustBadges.map((b) => (
              <li
                key={b.title}
                className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold text-slate-100 backdrop-blur-sm"
              >
                <ShieldCheck className="h-3.5 w-3.5 text-manzo-amber" aria-hidden="true" />
                {b.title}
                <span className="hidden text-slate-300 sm:inline">· {b.subtitle}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* POPULAR ROUTES (photo-ready cards; snap rail with a peek on phones) */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-20 lg:px-8">
        <div className="flex items-end justify-between gap-4">
          <SectionHeader
            eyebrow="Flight Offer Deals"
            title="Competitive fares for your route-specific searches."
            lead="Tap a route below to query live airline availability and current GDS fares."
          />
          <Link
            href="/flights"
            className="hidden min-h-[44px] shrink-0 items-center gap-1 text-sm font-semibold text-manzo-blue-ink hover:underline sm:inline-flex"
          >
            All flight options
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </div>

        <ScrollRail label="Popular routes" className="mt-5 sm:mt-7">
          {POPULAR_ROUTES.map((route) => {
            const href = `/results?tripType=one-way&from=${route.fromCode}&to=${route.toCode}&date=${defaultSearchDate}&adults=1&children=0&infants=0&class=ECONOMY&flexible=false&currency=NGN`;
            const isIntl = route.category === "International";
            return (
              <Link
                key={`${route.fromCode}-${route.toCode}`}
                href={href}
                className="group pressable flex w-full flex-col overflow-hidden rounded-2xl border border-border-subtle bg-white shadow-card transition hover:-translate-y-0.5 hover:shadow-raised"
              >
                <div className="hero-surface px-4 py-4 text-white sm:px-5 sm:py-5">
                  <div className="flex items-center justify-between gap-2">
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                        isIntl
                          ? "bg-manzo-amber/20 text-manzo-gold ring-1 ring-manzo-amber/30"
                          : "bg-white/10 text-slate-200 ring-1 ring-white/15"
                      }`}
                    >
                      {route.category}
                    </span>
                  </div>
                  <div className="mt-4 flex items-center justify-between gap-3">
                    <div>
                      <p className="font-mono text-2xl font-extrabold tracking-wider text-white sm:text-[1.75rem]">
                        {route.fromCode}
                      </p>
                      <p className="mt-0.5 text-xs font-semibold text-slate-300">{route.fromCity}</p>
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
                      <p className="mt-0.5 text-xs font-semibold text-slate-300">{route.toCity}</p>
                    </div>
                  </div>
                </div>
                <div className="flex flex-1 flex-col justify-between gap-3 p-4">
                  <div>
                    <h3 className="text-title font-bold text-slate-900">
                      {route.fromCity} → {route.toCity}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-sm text-slate-600">{route.description}</p>
                  </div>
                  <span className="inline-flex items-center gap-1 text-sm font-semibold text-manzo-blue-ink">
                    Search fares
                    <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" aria-hidden="true" />
                  </span>
                </div>
              </Link>
            );
          })}
        </ScrollRail>

        <Link
          href="/flights"
          className="mt-1 flex min-h-[44px] items-center justify-center gap-1 text-sm font-semibold text-manzo-blue-ink sm:hidden"
        >
          All flight options
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      </section>

      {/* WHAT WE DO: compact rows on phones, a grid from sm */}
      <section className="mx-auto max-w-7xl px-4 pb-10 sm:px-6 sm:pb-20 lg:px-8">
        <div className="rounded-3xl bg-white p-5 shadow-card sm:p-8 lg:p-10">
          <SectionHeader
            title="One place for the whole journey."
            lead="Book the pieces you need or hand us the full plan. We keep the moving parts moving."
          />

          <ul className="mt-4 divide-y divide-border-subtle sm:hidden">
            {MANZO_SERVICES.map((service) => {
              const Icon = SERVICE_ICONS[service.id] ?? Plane;
              return (
                <li key={service.id}>
                  <Link href={service.href} className="flex min-h-[64px] items-center gap-3 py-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-manzo-tint-blue text-manzo-blue-ink">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-slate-900">{service.title}</span>
                        <StatusDot status={service.status} />
                      </span>
                      <span className="block truncate text-xs text-slate-500">{service.description}</span>
                    </span>
                    <ChevronRight className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="mt-8 hidden gap-5 sm:grid sm:grid-cols-2 lg:grid-cols-3">
            {MANZO_SERVICES.map((service) => {
              const Icon = SERVICE_ICONS[service.id] ?? Plane;
              return (
                <Link
                  key={service.id}
                  href={service.href}
                  className="group flex flex-col justify-between rounded-2xl border border-border-subtle p-6 transition hover:-translate-y-0.5 hover:border-manzo-blue/30 hover:shadow-raised"
                >
                  <div>
                    <div className="flex items-start justify-between gap-2">
                      <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-manzo-tint-blue text-manzo-blue-ink transition group-hover:bg-manzo-blue group-hover:text-white">
                        <Icon className="h-5 w-5" />
                      </span>
                      <StatusDot status={service.status} />
                    </div>
                    <h3 className="mt-4 text-lg font-bold text-slate-900">{service.title}</h3>
                    <p className="mt-1.5 text-sm text-slate-600">{service.description}</p>
                  </div>
                  <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-manzo-blue-ink">
                    {service.cta}
                    <ArrowRight className="h-4 w-4 transition group-hover:translate-x-0.5" />
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* WHY CHOOSE MANZO */}
      <section className="mx-auto max-w-7xl px-4 pb-10 sm:px-6 sm:pb-20 lg:px-8">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:items-center lg:gap-10">
          <div className="lg:col-span-5">
            <SectionHeader
              title={<>Dare to live the life you&apos;ve always wanted</>}
              lead={
                <>
                  Discover how you can offset your adventure&apos;s carbon emissions and support the
                  sustainable initiatives practiced by our operators worldwide.
                </>
              }
            />
            <div className="mt-5 flex items-center gap-4 rounded-2xl bg-white p-4 shadow-card sm:mt-7">
              <div className="shrink-0 rounded-xl border border-border-subtle bg-white p-2">
                <IataLogo className="h-10 w-auto" />
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-900">{MANZO_CONTACT.certification}</p>
                <p className="text-xs text-slate-600">
                  One team. Every journey. Rooted in Abuja, serving travelers worldwide.
                </p>
              </div>
            </div>
          </div>

          <ScrollRail label="Why choose Manzo" className="lg:col-span-7" gridClassName="sm:grid sm:grid-cols-2 sm:gap-4">
            {WHY_CHOOSE_MANZO.map((card) => (
              <div
                key={card.id}
                className={`group w-full overflow-hidden rounded-2xl p-4 shadow-card transition hover:shadow-raised sm:p-5 ${
                  card.highlight ? "bg-gradient-to-br from-manzo-tint-amber via-white to-white" : "bg-white"
                }`}
              >
                <div className="relative mb-3.5 aspect-[16/10] w-full overflow-hidden rounded-xl bg-slate-100 sm:mb-4">
                  <Image
                    src={card.image}
                    alt={card.title}
                    fill
                    sizes="(max-width: 640px) 85vw, 350px"
                    className="object-cover transition duration-500 group-hover:scale-105"
                  />
                </div>
                <h3 className="text-base font-bold text-slate-900">{card.title}</h3>
                <p className="mt-1.5 text-sm text-slate-600">{card.description}</p>
              </div>
            ))}
          </ScrollRail>
        </div>
      </section>

      {/* TWO WAYS TO BOOK: the single navy band (was "How it works" + "Fare negotiation") */}
      <section className="bg-manzo-navy py-10 text-white sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeader
            align="center"
            tone="dark"
            eyebrow="Two ways to book"
            title="Book your way. We will meet you there."
            lead="Some people love a search box. Some people want a human. We built Manzo for both."
            leadClassName="hidden sm:block"
          />

          <div className="mt-6 grid grid-cols-1 gap-4 sm:mt-10 lg:grid-cols-2 lg:gap-6">
            <div className="flex flex-col rounded-2xl border border-white/10 bg-white/5 p-5 sm:p-8">
              <div className="flex items-center gap-3">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-manzo-blue text-white">
                  <Globe2 className="h-5 w-5" />
                </span>
                <h3 className="text-xl font-bold">Online, on your time</h3>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-slate-300">
                Search, compare and book in minutes. Secure payment, instant confirmation and your
                itinerary in one place, whenever it suits you.
              </p>
              <div className="mt-auto pt-6">
                <ButtonLink href="/#flight-search" size="lg" fullWidth>
                  Start searching
                  <ArrowRight className="h-4 w-4" />
                </ButtonLink>
              </div>
            </div>

            <div className="flex flex-col rounded-2xl border border-white/10 bg-white/5 p-5 sm:p-8">
              <div className="flex items-center gap-3">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-manzo-amber text-slate-950">
                  <Headphones className="h-5 w-5" />
                </span>
                <h3 className="text-xl font-bold">Call or WhatsApp</h3>
              </div>
              <p className="mt-3 text-sm leading-relaxed text-slate-300">
                The price you see is a starting point. If it does not work for you, call us. We will
                look at flexible dates, alternate routes, carriers and group rates with you, then tell
                you honestly what is possible.
              </p>
              <details className="group mt-3 sm:hidden">
                <summary className="flex min-h-[44px] cursor-pointer list-none items-center gap-1.5 text-sm font-semibold text-manzo-gold [&::-webkit-details-marker]:hidden">
                  How it works
                  <ChevronDown className="h-4 w-4 transition group-open:rotate-180" aria-hidden="true" />
                </summary>
                <ol className="mt-1 space-y-2.5 pb-1">
                  {FARE_NEGOTIATION_STEPS.map((s, i) => (
                    <li key={s.step} className="flex gap-3 text-sm">
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/10 text-xs font-semibold text-manzo-gold tabular-nums">
                        {i + 1}
                      </span>
                      <span>
                        <span className="font-semibold text-white">{s.title}.</span>{" "}
                        <span className="text-slate-300">{s.description}</span>
                      </span>
                    </li>
                  ))}
                </ol>
              </details>
              <div className="hidden sm:block">
              <ol className="mt-4 space-y-2.5">
                {FARE_NEGOTIATION_STEPS.map((s, i) => (
                  <li key={s.step} className="flex gap-3 text-sm">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-white/10 text-xs font-semibold text-manzo-gold tabular-nums">
                      {i + 1}
                    </span>
                    <span>
                      <span className="font-semibold text-white">{s.title}.</span>{" "}
                      <span className="text-slate-300">{s.description}</span>
                    </span>
                  </li>
                ))}
              </ol>
              </div>
              <div className="mt-auto pt-6">
                <ButtonAnchor href={MANZO_CONTACT.phoneHref} variant="inverse" size="lg" fullWidth>
                  <Phone className="h-4 w-4" />
                  Call {MANZO_CONTACT.phoneDisplay}
                </ButtonAnchor>
                <a
                  href={MANZO_CONTACT.whatsappHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-2 flex min-h-[44px] items-center justify-center gap-1.5 text-sm font-semibold text-slate-200 hover:text-white"
                >
                  <MessageCircle className="h-4 w-4 text-emerald-400" />
                  or chat on WhatsApp
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* GROUP & CHARTER */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-20 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-white p-5 shadow-card sm:flex-row sm:items-center sm:p-8 lg:p-10">
          <div className="max-w-2xl">
            <SectionHeader
              title="Planning something big? Good. We like big."
              lead="Chartering a plane for a delegation? Moving 500 people? Booking hotels for a whole team or an event? Tell us the vision and we will build the logistics around it."
            />
          </div>
          <div className="flex w-full shrink-0 flex-col gap-2.5 sm:w-auto">
            <ButtonLink href="/contact?topic=Corporate+travel" size="lg">
              <Users className="h-4 w-4" />
              Tell us about your group
            </ButtonLink>
            <ButtonLink href="/about" variant="ghost">
              About Manzo
            </ButtonLink>
          </div>
        </div>
      </section>
    </div>
  );
}
