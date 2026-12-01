import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { CheckCircle2, FileCheck2, MessageCircle } from "lucide-react";
import { MANZO_CONTACT } from "@/lib/manzo-data";

export const metadata: Metadata = {
  title: "Visa & Travel Documents",
  description:
    "Clear guidance on the travel documents and visa requirements you need before you fly with Manzo Travels & Tours.",
};

export default function VisaPage() {
  return (
    <div className="bg-[#F5F7FB] pb-20">
      <section className="hero-surface py-10 text-white sm:py-16">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#FFE404]">
                <FileCheck2 className="h-3.5 w-3.5" />
                Visa &amp; Documents
              </span>
              <h1 className="mt-4 text-h1 font-extrabold tracking-tight">
                Clear guidance before you fly.
              </h1>
              <p className="mt-3 text-body text-slate-300">
                We guide you on the documents required for your destination and connect you with
                trusted visa partners.
              </p>
            </div>
            <div className="relative h-40 overflow-hidden rounded-2xl ring-1 ring-white/10 sm:h-56 lg:col-span-5">
              <Image
                src="/media/img2.jpg"
                alt="Visa guidance with Fly Manzo"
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

      <div className="mx-auto max-w-5xl px-4 pt-12 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-slate-200 bg-white p-7 shadow-card sm:p-10">
          <h2 className="text-h2 font-extrabold text-slate-900">
            How our Visa &amp; Document Assistance works
          </h2>
          <p className="mt-2 text-sm text-slate-600">
            Share your destination and travel dates, and our team will point you in the right
            direction.
          </p>

          <ul className="mt-6 space-y-3 text-sm text-slate-700">
            {[
              "Passports must be valid for at least six (6) months beyond your return date.",
              "Travelers must ensure possession of valid passports, visas, and entry permits.",
              "Manzo may provide visa guidance and connect you with trusted visa partners, while approval remains solely at embassy discretion.",
              "Visa fees are non-refundable even if an application is denied.",
            ].map((item) => (
              <li key={item} className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-manzo-blue-ink" />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              href="/contact?topic=Visa+and+travel+documents"
              className="pressable rounded-xl bg-[#1A73E8] px-5 py-3 text-sm font-bold text-white"
            >
              Request Visa Guidance
            </Link>
            <a
              href={`${MANZO_CONTACT.whatsappHref}?text=${encodeURIComponent(
                "Hello Manzo, I need guidance on visa and travel documents for my upcoming trip."
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-bold text-white"
            >
              <MessageCircle className="h-4 w-4" />
              Chat on WhatsApp
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
