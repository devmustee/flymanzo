import Link from "next/link";
import { CheckCircle2, Mail, MessageCircle, Phone, Plane } from "lucide-react";
import { MANZO_CONTACT } from "@/lib/manzo-data";
import { BoardingPass } from "./BoardingPass";

function Actions({ className = "" }: { className?: string }) {
  return (
    <>
      <div className={`flex flex-wrap items-center justify-center gap-3 ${className}`}>
        <Link
          href="/"
          className="pressable inline-flex min-h-[48px] items-center gap-2 rounded-xl bg-[#1A73E8] px-6 text-sm font-bold text-white transition hover:bg-[#1256B8]"
        >
          <Plane className="h-4 w-4" />
          Return Home
        </Link>
        <a
          href={MANZO_CONTACT.whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          className="pressable inline-flex min-h-[48px] items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 text-sm font-bold text-slate-800 transition hover:bg-slate-50"
        >
          <MessageCircle className="h-4 w-4 text-emerald-600" />
          WhatsApp Support
        </a>
      </div>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-5 border-t border-slate-200/70 pt-5 text-xs text-slate-500">
        <a href={MANZO_CONTACT.phoneHref} className="inline-flex min-h-[44px] items-center gap-1.5">
          <Phone className="h-3.5 w-3.5 text-manzo-blue-ink" />
          {MANZO_CONTACT.phoneDisplay}
        </a>
        <a href={MANZO_CONTACT.emailHref} className="inline-flex min-h-[44px] items-center gap-1.5">
          <Mail className="h-3.5 w-3.5 text-manzo-blue-ink" />
          {MANZO_CONTACT.email}
        </a>
      </div>
    </>
  );
}

export default async function BookingConfirmationPage({
  params,
  searchParams,
}: {
  params: Promise<{ issueId: string }>;
  searchParams: Promise<{ reference?: string }>;
}) {
  const { issueId } = await params;
  const { reference } = await searchParams;

  // Shown when this tab has no saved itinerary (e.g. the link was opened elsewhere).
  const fallback = (
    <div className="mx-auto max-w-2xl rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-card sm:p-10">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
        <CheckCircle2 className="h-9 w-9" />
      </div>

      <h1 className="mt-5 text-h1 font-extrabold text-slate-900">Booking Confirmed</h1>
      <p className="mt-2 text-sm text-slate-600">
        Thank you for booking with {MANZO_CONTACT.tradingAs}. Your ticket issuance has been completed and
        confirmation details will be sent to your registered email, SMS, or WhatsApp.
      </p>

      <div className="mt-6 rounded-2xl bg-[#F3F7FF] p-5 text-left text-sm">
        <div className="flex items-center justify-between border-b border-slate-200/70 pb-3">
          <span className="font-semibold text-slate-600">Ticket Issue ID</span>
          <span className="font-extrabold text-slate-900">{issueId}</span>
        </div>
        {reference && (
          <div className="flex items-center justify-between pt-3">
            <span className="font-semibold text-slate-600">Payment Reference</span>
            <span className="font-bold text-slate-900">{reference}</span>
          </div>
        )}
      </div>

      <Actions className="mt-8" />
    </div>
  );

  return (
    <div className="min-h-[70vh] bg-[#F5F7FB] px-4 py-10 sm:px-6 sm:py-16 lg:px-8">
      <BoardingPass
        issueId={issueId}
        reference={reference}
        fallback={fallback}
        footer={<Actions className="mt-6" />}
      />
    </div>
  );
}
