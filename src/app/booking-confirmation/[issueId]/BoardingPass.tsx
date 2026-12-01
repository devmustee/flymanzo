"use client";

import React, { useEffect, useState } from "react";
import { CalendarPlus, Check, CheckCircle2, Copy, Plane, Printer, Share2 } from "lucide-react";
import { formatShortDate as formatDayLabel } from "@/components/DateField";
import { formatCurrency, formatDurationMinutes, formatTime } from "@/lib/flight-utils";
import { buildConfirmationIcs, loadConfirmation, type ConfirmationSnapshot } from "@/lib/confirmation";
import { MANZO_CONTACT } from "@/lib/manzo-data";
import { buttonClass } from "@/components/ui";

const dayOf = (iso?: string) => (iso && /^\d{4}-\d{2}-\d{2}/.test(iso) ? formatDayLabel(iso.slice(0, 10)) : "");

function CopyChip({ label, value, mono }: { label: string; value: string; mono?: boolean }) {
  const [copied, setCopied] = useState(false);
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard can be blocked; the value stays selectable on screen.
    }
  };
  return (
    <button
      type="button"
      onClick={copy}
      aria-label={`Copy ${label} ${value}`}
      className="pressable group flex min-h-[44px] w-full items-center justify-between gap-3 rounded-xl px-3 py-2 text-left hover:bg-slate-50"
    >
      <span className="min-w-0">
        <span className="block text-xs font-semibold uppercase tracking-wider text-slate-500">{label}</span>
        <span
          className={`block truncate text-slate-950 ${
            mono ? "font-mono text-2xl font-bold tracking-[0.2em]" : "text-sm font-bold"
          }`}
        >
          {value}
        </span>
      </span>
      <span
        className={`inline-flex shrink-0 items-center gap-1 text-xs font-semibold ${
          copied ? "text-emerald-700" : "text-manzo-blue-ink"
        }`}
        aria-live="polite"
      >
        {copied ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
        {copied ? "Copied" : "Copy"}
      </span>
    </button>
  );
}

/** Boarding-pass style summary. Falls back to `fallback` when this tab has no saved itinerary. */
export function BoardingPass({
  issueId,
  reference,
  fallback,
  footer,
}: {
  issueId: string;
  reference?: string;
  fallback: React.ReactNode;
  /** Return-home / support links, shown under the pass. */
  footer?: React.ReactNode;
}) {
  const [snap, setSnap] = useState<ConfirmationSnapshot | null | undefined>(undefined);
  const [canShare, setCanShare] = useState(false);
  const [shared, setShared] = useState<"idle" | "copied">("idle");

  useEffect(() => {
    queueMicrotask(() => {
      setSnap(loadConfirmation(issueId));
      setCanShare(typeof navigator !== "undefined" && typeof navigator.share === "function");
    });
  }, [issueId]);

  if (snap === undefined) return <div className="min-h-[60vh]" aria-busy="true" />;
  if (!snap) return <>{fallback}</>;

  const first = snap.itineraries[0];
  const last = snap.itineraries[snap.itineraries.length - 1];
  const isReturn =
    snap.itineraries.length === 2 && first?.from === last?.to && first?.to === last?.from;
  const routeTo = isReturn ? first?.to : last?.to;
  const bookingCode = snap.pnr || (issueId !== "confirmed" ? issueId : undefined);

  const ics = buildConfirmationIcs(snap, MANZO_CONTACT.tradingAs);

  const shareText = [
    `✈️ ${first?.from} → ${routeTo}${isReturn ? " (return)" : ""}`,
    ...snap.itineraries.map(
      (it) =>
        `${it.from}–${it.to} ${dayOf(it.departAt)} ${formatTime(it.departAt)}${
          it.flightNumber ? ` · ${it.flightNumber}` : ""
        }`
    ),
    snap.pnr ? `Booking ref (PNR): ${snap.pnr}` : bookingCode ? `Ticket ID: ${bookingCode}` : "",
    snap.passengers.length ? `Passengers: ${snap.passengers.join(", ")}` : "",
    `Booked with ${MANZO_CONTACT.tradingAs}`,
  ]
    .filter(Boolean)
    .join("\n");

  const share = async () => {
    if (canShare) {
      try {
        await navigator.share({ title: "My Fly Manzo booking", text: shareText });
      } catch {
        // User dismissed the share sheet.
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(shareText);
      setShared("copied");
      window.setTimeout(() => setShared("idle"), 2000);
    } catch {
      // Clipboard blocked.
    }
  };

  return (
    <div className="mx-auto max-w-md">
      <div className="flex items-center justify-center gap-2 text-emerald-700">
        <CheckCircle2 className="h-6 w-6" aria-hidden="true" />
        <p className="text-sm font-semibold">Payment received · Tickets issued</p>
      </div>
      <h1 className="mt-2 text-center text-h1 font-extrabold text-slate-900">You&apos;re booked</h1>

      {/* Pass */}
      <article
        aria-label="Boarding details"
        className="relative mt-6 overflow-hidden rounded-2xl bg-white shadow-raised ring-1 ring-slate-200"
      >
        {/* Header strip */}
        <div className="hero-surface flex items-center justify-between px-5 py-4 text-white">
          <p className="text-sm font-semibold tracking-wide">FLY MANZO</p>
          <span className="rounded-lg bg-emerald-400/15 px-2 py-1 text-xs font-semibold text-emerald-300 ring-1 ring-emerald-300/30">
            Ticketed
          </span>
        </div>

        {/* Route */}
        <div className="px-5 pb-5 pt-6">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="font-mono text-4xl font-bold tracking-tight text-slate-950">{first?.from}</p>
              <p className="mt-1 text-xs font-semibold text-slate-500">{dayOf(first?.departAt)}</p>
            </div>
            <div className="flex flex-1 flex-col items-center px-1 text-manzo-blue-ink">
              <div className="relative h-px w-full border-t-2 border-dashed border-manzo-blue/40">
                <Plane
                  className="absolute left-1/2 top-1/2 h-5 w-5 -translate-x-1/2 -translate-y-1/2 bg-white px-0.5"
                  aria-hidden="true"
                />
              </div>
              {isReturn && <p className="mt-2 text-xs font-semibold text-slate-500">Return</p>}
            </div>
            <div className="text-right">
              <p className="font-mono text-4xl font-bold tracking-tight text-slate-950">{routeTo}</p>
              <p className="mt-1 text-xs font-semibold text-slate-500">
                {isReturn ? dayOf(last?.departAt) : dayOf(last?.arriveAt)}
              </p>
            </div>
          </div>

          {/* Legs */}
          <ul className="mt-5 space-y-2.5">
            {snap.itineraries.map((it, i) => (
              <li key={i} className="rounded-xl bg-slate-50 px-3.5 py-3">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                  <span>
                    {snap.itineraries.length === 1
                      ? "Flight"
                      : isReturn
                      ? i === 0
                        ? "Outbound"
                        : "Return"
                      : `Flight ${i + 1}`}
                    {" · "}
                    {dayOf(it.departAt)}
                  </span>
                  <span>
                    {it.carrier}
                    {it.flightNumber ? ` ${it.flightNumber}` : ""}
                  </span>
                </div>
                <div className="mt-1 flex items-center justify-between text-sm font-bold text-slate-900 tabular-nums">
                  <span>
                    {formatTime(it.departAt)} {it.from}
                  </span>
                  <span className="text-xs font-semibold text-slate-500">
                    {formatDurationMinutes(it.durationMinutes)} ·{" "}
                    {it.stops === 0 ? "Non-stop" : `${it.stops} ${it.stops === 1 ? "stop" : "stops"}`}
                  </span>
                  <span>
                    {formatTime(it.arriveAt)} {it.to}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        </div>

        {/* Perforation */}
        <div className="relative" aria-hidden="true">
          <span className="absolute -left-3 top-1/2 h-6 w-6 -translate-y-1/2 rounded-full bg-surface-page ring-1 ring-slate-200" />
          <span className="absolute -right-3 top-1/2 h-6 w-6 -translate-y-1/2 rounded-full bg-surface-page ring-1 ring-slate-200" />
          <div className="mx-5 border-t-2 border-dashed border-slate-200" />
        </div>

        {/* Stub */}
        <div className="space-y-1 px-2 pb-3 pt-3">
          {snap.pnr && <CopyChip label="Booking reference (PNR)" value={snap.pnr} mono />}
          {!snap.pnr && bookingCode && <CopyChip label="Ticket issue ID" value={bookingCode} mono />}
          {snap.pnr && issueId !== "confirmed" && <CopyChip label="Ticket issue ID" value={issueId} />}
          {reference && <CopyChip label="Payment reference" value={reference} />}

          {snap.passengers.length > 0 && (
            <div className="px-3 py-2">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                {snap.passengers.length === 1 ? "Passenger" : "Passengers"}
              </p>
              <ul className="mt-1 space-y-0.5">
                {snap.passengers.map((name, i) => (
                  <li key={i} className="text-sm font-semibold uppercase tracking-wide text-slate-900">
                    {name}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="flex items-end justify-between px-3 py-2">
            {snap.cabin && (
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Cabin</p>
                <p className="text-sm font-semibold text-slate-900">{snap.cabin.replace("_", " ")}</p>
              </div>
            )}
            {typeof snap.totalPaid === "number" && Number.isFinite(snap.totalPaid) && (
              <div className="text-right">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">Total paid</p>
                <p className="text-sm font-bold text-slate-900 tabular-nums">
                  {formatCurrency(snap.totalPaid, snap.currency)}
                </p>
              </div>
            )}
          </div>
        </div>
      </article>

      <div data-print-hidden className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        <button
          type="button"
          onClick={share}
          className="pressable inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-manzo-blue/30 bg-white px-4 text-sm font-semibold text-manzo-blue-ink hover:bg-manzo-tint-blue"
        >
          {shared === "copied" ? <Check className="h-4 w-4" /> : <Share2 className="h-4 w-4" />}
          {canShare ? "Share trip details" : shared === "copied" ? "Trip details copied" : "Copy trip details"}
        </button>
        <button
          type="button"
          onClick={() => window.print()}
          className={buttonClass({ variant: "secondary", size: "lg" })}
        >
          <Printer className="h-4 w-4 text-slate-600" />
          Print / Save PDF
        </button>
        {ics && (
          <button
            type="button"
            onClick={() => {
              const url = URL.createObjectURL(new Blob([ics], { type: "text/calendar;charset=utf-8" }));
              const a = document.createElement("a");
              a.href = url;
              a.download = `flight-${first?.from ?? ""}-${routeTo ?? ""}.ics`;
              a.click();
              setTimeout(() => URL.revokeObjectURL(url), 1000);
            }}
            className={buttonClass({ variant: "secondary", size: "lg", className: "sm:col-span-2" })}
          >
            <CalendarPlus className="h-4 w-4 text-slate-600" />
            Add to calendar
          </button>
        )}
        <p className="text-center text-xs text-slate-500 sm:col-span-2">
          Your e-ticket is also sent to the passenger email. Keep this page or a PDF copy handy.
        </p>
      </div>
      <div data-print-hidden>{footer}</div>
    </div>
  );
}
