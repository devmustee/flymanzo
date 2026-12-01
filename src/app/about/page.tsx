import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  MapPin,
  MessageCircle,
  Phone,
  Users,
} from "lucide-react";
import {
  ABOUT_PILLARS,
  FARE_NEGOTIATION_STEPS,
  GROUP_CHARTER_LIST,
  MANZO_CONTACT,
  MANZO_SERVICES,
} from "@/lib/manzo-data";

export const metadata: Metadata = {
  title: "About Us",
  description:
    "One team. Every journey. Learn about Manzo Travels & Tours Limited in Abuja, Nigeria — flights, hotels, rides, visa guidance, tours, and group charter travel.",
};

export default function AboutPage() {
  return (
    <div className="bg-white">
      {/* Hero */}
      <section className="hero-surface py-10 text-white sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-8">
              <span className="inline-flex items-center rounded-full bg-white/10 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#FFE404]">
                About Manzo
              </span>
              <h1 className="mt-4 text-h1 font-extrabold tracking-tight">
                One team. Every journey.
              </h1>
              <p className="mt-4 max-w-2xl text-body leading-relaxed text-slate-300 sm:text-lg">
                {MANZO_CONTACT.legalName} brings flights, stays, ground transport, visa
                guidance, and dedicated human support together — so whether you book online in
                minutes or call our travel experts, your journey moves smoothly from start to
                finish.
              </p>
            </div>

            <div className="lg:col-span-4">
              <div className="rounded-2xl border border-white/15 bg-white/10 p-6 backdrop-blur-sm">
                <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#ED9B0E]">
                  <MapPin className="h-4 w-4" />
                  <span>Rooted in Abuja</span>
                </div>
                <p className="mt-2 text-sm font-semibold text-white">
                  {MANZO_CONTACT.addressShort}
                </p>
                <blockquote className="mt-5 border-t border-white/15 pt-5 text-lg font-extrabold text-[#FFE404]">
                  &ldquo;One team. Every journey.&rdquo;
                </blockquote>
                <p className="mt-1 text-xs text-slate-300">The Manzo promise</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3 Pillars */}
      <section id="pillars" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          {ABOUT_PILLARS.map((pillar) => (
            <div
              key={pillar.title}
              className="rounded-2xl border border-slate-200 bg-[#F3F7FF] p-6"
            >
              <h2 className="text-lg font-extrabold text-slate-900">{pillar.title}</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                {pillar.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* What We Do */}
      <section className="bg-[#F5F7FB] py-16 sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-widest text-manzo-blue-ink">
              What We Do
            </span>
            <h2 className="mt-2 text-h2 font-extrabold text-slate-900">
              One place for the whole journey.
            </h2>
            <p className="mt-2.5 text-body text-slate-600">
              Book the pieces you need or hand us the full plan. We keep the moving parts
              moving.
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {MANZO_SERVICES.map((service) => (
              <Link
                key={service.id}
                href={service.href}
                className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 transition hover:-translate-y-0.5 hover:border-[#1A73E8]/40 hover:shadow-raised"
              >
                <div>
                  <h3 className="text-lg font-bold text-slate-900 group-hover:text-manzo-blue-ink">
                    {service.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">
                    {service.description}
                  </p>
                </div>
                <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-bold text-manzo-blue-ink">
                  {service.cta}
                  <ArrowRight className="h-3.5 w-3.5" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <span className="text-xs font-bold uppercase tracking-widest text-manzo-blue-ink">
            How It Works
          </span>
          <h2 className="mt-2 text-h2 font-extrabold text-slate-900">
            Book your way. We will meet you there.
          </h2>
          <p className="mt-2.5 text-body text-slate-600">
            Some people love a search box. Some people want a human. We built Manzo for both.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-card">
            <h3 className="text-xl font-bold text-slate-900">Online, on your time</h3>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
              Search, compare and book in minutes. Secure payment, instant confirmation and your
              itinerary in one place, whenever it suits you.
            </p>
            <p className="mt-3 text-xs font-semibold text-manzo-blue-ink">
              Flights, hotels and more
            </p>
            <Link
              href="/#flight-search"
              className="pressable min-h-[44px] mt-5 inline-flex items-center gap-2 rounded-xl bg-[#1A73E8] px-5 py-2.5 text-sm font-bold text-white"
            >
              Start searching
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-[#FFF4E1]/50 p-7 shadow-card">
            <h3 className="text-xl font-bold text-slate-900">Call or WhatsApp</h3>
            <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
              Tell us where you are going and what matters most. We will do the searching,
              compare the options and talk you through the best fit. Booking a flight should not
              feel like a second job.
            </p>
            <p className="mt-3 text-xs font-semibold text-[#ED9B0E]">
              Manual booking is easy, and sometimes it is the better deal.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <Link
                href="/contact"
                className="min-h-[44px] rounded-xl bg-[#0A192F] px-5 py-2.5 text-sm font-bold text-white"
              >
                Talk to a travel expert
              </Link>
              <a
                href={MANZO_CONTACT.whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-bold text-white"
              >
                <MessageCircle className="h-4 w-4" />
                WhatsApp
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Group & Charter Travel */}
      <section className="bg-[#0A192F] py-16 text-white sm:py-20">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-6">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-[#FFE404]">
                <Users className="h-4 w-4" />
                Group &amp; Charter Travel
              </span>
              <h2 className="mt-3 text-h2 font-extrabold">
                Planning something big? Good. We like big.
              </h2>
              <p className="mt-3 text-body leading-relaxed text-slate-300">
                Chartering a plane for a delegation? Moving 500 people? Booking hotels for a
                whole team or an event? That is the kind of brief we love. Tell us the vision
                and we will build the logistics around it.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  href="/contact?topic=Corporate+travel"
                  className="pressable rounded-xl bg-[#1A73E8] px-5 py-3 text-sm font-bold text-white"
                >
                  Tell us about your group
                </Link>
                <a
                  href={MANZO_CONTACT.phoneHref}
                  className="inline-flex items-center gap-2 rounded-xl border border-white/20 px-5 py-3 text-sm font-bold text-white"
                >
                  <Phone className="h-4 w-4 text-[#ED9B0E]" />
                  {MANZO_CONTACT.phoneDisplay}
                </a>
              </div>
            </div>

            <div className="rounded-2xl border border-white/10 bg-white/5 p-6 sm:p-8 lg:col-span-6">
              <h3 className="text-xs font-bold uppercase tracking-widest text-[#ED9B0E]">
                What We Can Coordinate
              </h3>
              <ul className="mt-4 space-y-3">
                {GROUP_CHARTER_LIST.map((item) => (
                  <li key={item} className="flex items-start gap-3 text-sm text-slate-200">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#FFE404]" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Let's Talk Numbers */}
          <div className="mt-14 rounded-2xl border border-white/10 bg-white/5 p-7 sm:p-9">
            <div className="max-w-2xl">
              <span className="text-xs font-bold uppercase tracking-widest text-[#FFE404]">
                Let&apos;s Talk Numbers
              </span>
              <h2 className="mt-2 text-h2 font-extrabold">
                The price you see is a starting point.
              </h2>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-300">
                Not every trip fits a fixed fare. If the price on the website does not work for
                you, call us. We will look at flexible dates, alternate routes, carriers and
                group rates with you, then tell you honestly what is possible. No pressure. No
                guesswork.
              </p>
            </div>

            <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
              {FARE_NEGOTIATION_STEPS.map((s) => (
                <div
                  key={s.step}
                  className="rounded-2xl border border-white/10 bg-[#0A192F]/80 p-5"
                >
                  <span className="text-xs font-extrabold text-[#ED9B0E]">
                    STEP {s.step}
                  </span>
                  <h3 className="mt-1.5 text-base font-bold text-white">{s.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-300">
                    {s.description}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
