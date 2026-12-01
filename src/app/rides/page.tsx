import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { AlertTriangle, Car, MessageCircle, Phone } from "lucide-react";
import { MANZO_CONTACT } from "@/lib/manzo-data";

export const metadata: Metadata = {
  title: "Airport Transfers & City Rides",
  description:
    "Airport pickups and city transfers arranged around your flight, your team, and your schedule.",
};

export default function RidesPage() {
  return (
    <div className="bg-[#F5F7FB] pb-20">
      <section className="hero-surface py-10 text-white sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#FFE404]">
                <Car className="h-3.5 w-3.5" />
                Rides &amp; Transfers
              </span>
              <h1 className="mt-4 text-h1 font-extrabold tracking-tight">
                Airport pickups and city transfers arranged around your flight.
              </h1>
              <p className="mt-3 text-body text-slate-300">
                Reliable ground transport coordinated for solo travelers, executives, and
                delegations.
              </p>
            </div>
            <div className="relative h-40 overflow-hidden rounded-2xl ring-1 ring-white/10 sm:h-56 lg:col-span-5">
              <Image
                src="/media/img4.jpg"
                alt="Airport transfers with Fly Manzo"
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

      <div className="mx-auto max-w-4xl px-4 pt-12 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-amber-200 bg-white p-7 shadow-card sm:p-10">
          <div className="flex items-start gap-3 rounded-2xl bg-amber-50 p-4 text-amber-900">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
            <div>
              <h2 className="text-sm font-extrabold">
                Online self-serve Ride booking is currently under maintenance
              </h2>
              <p className="mt-1 text-xs leading-relaxed">
                Ground transport can still be coordinated directly
                through our travel desk alongside your flight or group itinerary.
              </p>
            </div>
          </div>

          <div className="mt-8 space-y-3 text-sm text-slate-700">
            <h3 className="text-lg font-extrabold text-slate-900">
              Need an airport pickup or delegation transfer?
            </h3>
            <p>
              Provide your arrival flight details, pickup location, destination, and passenger
              count, and our team will coordinate your transfer.
            </p>
          </div>

          <div className="mt-7 flex flex-wrap gap-3">
            <a
              href={`${MANZO_CONTACT.whatsappHref}?text=${encodeURIComponent(
                "Hello Manzo, I would like to arrange an airport transfer or city ride."
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-bold text-white"
            >
              <MessageCircle className="h-4 w-4" />
              Arrange Ride on WhatsApp
            </a>
            <Link
              href="/contact"
              className="pressable rounded-xl bg-[#1A73E8] px-5 py-3 text-sm font-bold text-white"
            >
              Contact Travel Desk
            </Link>
            <a
              href={MANZO_CONTACT.phoneHref}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-5 py-3 text-sm font-bold text-slate-800"
            >
              <Phone className="h-4 w-4 text-manzo-blue-ink" />
              {MANZO_CONTACT.phoneDisplay}
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
