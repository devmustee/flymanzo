"use client";

import React from "react";
import {
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Luggage,
  Plane,
} from "lucide-react";
import {
  formatCurrency,
  formatDurationMinutes,
  formatShortDate,
  formatTime,
  getAirlineLogoUrl,
  getItineraryStops,
  formatCheckedBaggage,
  type ServiceCharge,
  getOfferCheckedBaggage,
  getOfferPrice,
  parseDurationToMinutes,
} from "@/lib/flight-utils";
import type {
  FlightDictionaries,
  FlightItinerary,
  FlightOffer,
} from "@/types/flight";
import { buttonClass } from "@/components/ui";

interface OfferCardProps {
  /** "Cheapest" / "Fastest" on the winning offer only; at most one per card. */
  badge?: "Cheapest" | "Fastest";
  offer: FlightOffer;
  dictionaries: FlightDictionaries;
  currency: string;
  /** Manzo service charge for this search, or null when it can't be paid online in this currency. */
  serviceCharge: ServiceCharge | null;
  expanded: boolean;
  onToggleDetails: () => void;
  onSelect: () => void;
}

/** Seats-left nudges only matter when they're genuinely low. */
const LOW_SEATS = 5;

function stopsLabel(stops: number) {
  return stops === 0
    ? "Non-stop"
    : `${stops} ${stops === 1 ? "stop" : "stops"}`;
}

function AirlineLogo({
  code,
  name,
  size,
}: {
  code: string;
  name: string;
  size: "sm" | "md";
}) {
  const [imgFailed, setImgFailed] = React.useState(false);

  return (
    <div
      title={name}
      className={`flex shrink-0 items-center justify-center overflow-hidden border border-slate-200/80 bg-slate-50 p-1 ${
        size === "sm" ? "h-8 w-8 rounded-lg" : "h-10 w-10 rounded-xl"
      }`}
    >
      {code && !imgFailed ? (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          src={getAirlineLogoUrl(code)}
          alt=""
          aria-hidden="true"
          loading="lazy"
          className="h-full w-full object-contain"
          onError={() => setImgFailed(true)}
        />
      ) : (
        <span
          aria-hidden="true"
          className="font-mono text-xs font-semibold tracking-tight text-manzo-blue-ink"
        >
          {code || "✈"}
        </span>
      )}
    </div>
  );
}

function getCalendarDayOffset(departIso?: string, arriveIso?: string): number {
  const dep = departIso?.slice(0, 10);
  const arr = arriveIso?.slice(0, 10);
  if (!dep || !arr || !/^\d{4}-\d{2}-\d{2}$/.test(dep) || !/^\d{4}-\d{2}-\d{2}$/.test(arr)) {
    return 0;
  }
  const diff = Math.round((Date.parse(`${arr}T00:00:00Z`) - Date.parse(`${dep}T00:00:00Z`)) / 86400000);
  return diff > 0 ? diff : 0;
}

/** `08:00 LOS ──✈── 09:15 ABV` with duration above, stops + layovers below, and `+1d` overnight marker. */
function Timeline({
  itinerary,
  dense,
  legLabel,
}: {
  itinerary: FlightItinerary;
  dense?: boolean;
  legLabel?: string;
}) {
  const firstSeg = itinerary.segments[0];
  const lastSeg = itinerary.segments[itinerary.segments.length - 1];
  const stops = getItineraryStops(itinerary);
  const layoverCodes = itinerary.segments
    .slice(0, -1)
    .map((seg) => seg.arrival?.iataCode)
    .filter(Boolean);
  const dayOffset = getCalendarDayOffset(firstSeg?.departure?.at, lastSeg?.arrival?.at);
  const duration = formatDurationMinutes(
    parseDurationToMinutes(itinerary.duration),
  );
  const timeCls = dense
    ? "text-base font-extrabold leading-tight text-slate-900 tabular-nums"
    : "text-lg font-extrabold text-slate-900 tabular-nums";

  const stopText =
    stops === 0
      ? "Non-stop"
      : layoverCodes.length > 0
        ? `${stopsLabel(stops)} · ${layoverCodes.join(", ")}`
        : stopsLabel(stops);

  return (
    <div>
      {legLabel && (
        <p className="mb-1 text-xs font-semibold uppercase tracking-wider text-slate-500">
          {legLabel}
        </p>
      )}
      <div className="flex items-center gap-3">
        <div className="text-left">
          <p className={timeCls}>{formatTime(firstSeg?.departure?.at)}</p>
          <p className="text-xs font-semibold text-slate-500">
            {firstSeg?.departure?.iataCode}
          </p>
        </div>
        <div className="flex min-w-0 flex-1 flex-col items-center">
          <span className="text-xs font-semibold text-slate-500 tabular-nums">
            {duration}
          </span>
          <div className="relative my-1 h-px w-full bg-slate-300">
            <Plane className="absolute left-1/2 top-1/2 h-3.5 w-3.5 -translate-x-1/2 -translate-y-1/2 bg-white px-0.5 text-manzo-blue-ink" />
          </div>
          <span
            className={`max-w-full truncate text-xs font-semibold ${stops === 0 ? "text-emerald-700" : "text-amber-700"}`}
          >
            {stopText}
          </span>
        </div>
        <div className="text-right">
          <p className={timeCls}>
            {formatTime(lastSeg?.arrival?.at)}
            {dayOffset > 0 && (
              <sup className="ml-0.5 text-xs font-semibold text-amber-700">
                +{dayOffset}d
              </sup>
            )}
          </p>
          <p className="text-xs font-semibold text-slate-500">
            {lastSeg?.arrival?.iataCode}
          </p>
        </div>
      </div>
    </div>
  );
}

function SegmentDetails({
  offer,
  dictionaries,
  bagLabel,
}: {
  offer: FlightOffer;
  dictionaries: FlightDictionaries;
  bagLabel: string | null;
}) {
  return (
    <div className="border-t border-slate-100 bg-slate-50/70 px-4 py-4 sm:px-6">
      <div className="space-y-4">
        {offer.itineraries.map((itinerary, itIdx) => (
          <div key={`exp-${offer.id}-${itIdx}`}>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
              {offer.itineraries.length === 2
                ? itIdx === 0
                  ? "Outbound"
                  : "Return"
                : offer.itineraries.length === 1
                  ? "Flight"
                  : `Flight ${itIdx + 1}`}{" "}
              ·{" "}
              {formatDurationMinutes(
                parseDurationToMinutes(itinerary.duration),
              )}
            </p>
            <div className="space-y-2.5">
              {itinerary.segments.map((seg) => {
                const aircraftName = seg.aircraft?.code
                  ? dictionaries.aircraft?.[seg.aircraft.code] ||
                    seg.aircraft.code
                  : "";
                return (
                  <div
                    key={seg.id}
                    className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white p-3 text-xs"
                  >
                    <div>
                      <p className="font-semibold text-slate-900">
                        {seg.departure.iataCode}{" "}
                        {seg.departure.terminal
                          ? `(Terminal ${seg.departure.terminal})`
                          : ""}{" "}
                        → {seg.arrival.iataCode}{" "}
                        {seg.arrival.terminal
                          ? `(Terminal ${seg.arrival.terminal})`
                          : ""}
                      </p>
                      <p className="mt-0.5 text-slate-500">
                        {formatShortDate(seg.departure.at)} ·{" "}
                        {formatTime(seg.departure.at)} –{" "}
                        {formatTime(seg.arrival.at)} ·{" "}
                        {dictionaries.carriers?.[seg.carrierCode] ||
                          seg.carrierCode}{" "}
                        {seg.carrierCode}
                        {seg.number}
                        {aircraftName ? ` · ${aircraftName}` : ""}
                      </p>
                    </div>
                    {bagLabel && (
                      <div className="flex items-center gap-1.5 font-semibold text-slate-700">
                        <Luggage className="h-3.5 w-3.5 text-manzo-blue-ink" />
                        <span>{bagLabel}</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function OfferCard({
  offer,
  dictionaries,
  currency,
  serviceCharge,
  expanded,
  onToggleDetails,
  onSelect,
  badge,
}: OfferCardProps) {
  const primaryCode =
    offer.validatingAirlineCodes?.[0] ||
    offer.itineraries?.[0]?.segments?.[0]?.carrierCode ||
    "";
  const carrierName = dictionaries.carriers?.[primaryCode] || primaryCode;
  const baggage = getOfferCheckedBaggage(offer);
  const bagChip = formatCheckedBaggage(baggage, "short");
  const bagDetail = formatCheckedBaggage(baggage, "long");
  const totalPrice = getOfferPrice(offer);
  const offerCurrency = offer.price?.currency || currency;
  const priceText = formatCurrency(totalPrice, offerCurrency);
  // Shown under every fare so the step-2 total is never a surprise.
  const chargeNote = serviceCharge
    ? `+ ${formatCurrency(serviceCharge.total, offerCurrency)} service charge`
    : `Book with our team in ${offerCurrency}`;
  const seats = offer.numberOfBookableSeats;
  const detailsId = `offer-details-${offer.id}`;
  const firstSeg = offer.itineraries?.[0]?.segments?.[0];
  const lastIt = offer.itineraries?.[offer.itineraries.length - 1];
  const lastSeg = lastIt?.segments?.[lastIt.segments.length - 1];
  const bookLabel = `Book ${carrierName} ${firstSeg?.departure?.iataCode ?? ""} to ${
    offer.itineraries.length === 2
      ? (lastIt?.segments?.[0]?.departure?.iataCode ?? "")
      : (lastSeg?.arrival?.iataCode ?? "")
  }, departing ${formatTime(firstSeg?.departure?.at)}, ${priceText}`;

  const detailsButton = (className: string) => (
    <button
      type="button"
      onClick={onToggleDetails}
      aria-expanded={expanded}
      aria-controls={detailsId}
      className={className}
    >
      Details
      {expanded ? (
        <ChevronUp className="h-3.5 w-3.5" />
      ) : (
        <ChevronDown className="h-3.5 w-3.5" />
      )}
    </button>
  );

  return (
    <article
      aria-label={`${carrierName}, ${priceText}, ${chargeNote}${badge ? `, ${badge.toLowerCase()}` : ""}`}
      className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-card transition hover:border-manzo-blue/50 hover:shadow-raised"
    >
      {/* ---------- Phones (< sm): compact, whole card books ---------- */}
      <div className="pressable relative p-3.5 sm:hidden">
        {/* Row 1: airline + price */}
        <div className="flex items-center gap-2.5">
          <AirlineLogo code={primaryCode} name={carrierName} size="sm" />
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-slate-900">{carrierName}</p>
            {badge && (
            <span className="mt-0.5 inline-flex items-center rounded-full bg-emerald-50 px-2 py-0.5 text-caption font-semibold text-emerald-800">
              {badge}
            </span>
          )}
          </div>
          <div className="shrink-0 text-right">
            <p className="text-lg font-bold leading-none text-slate-950 tabular-nums">
              {priceText}
            </p>
            <p className="mt-1 text-xs font-medium text-slate-500 tabular-nums">{chargeNote}</p>
          </div>
        </div>

        {/* Row 2: timeline per itinerary */}
        <div className="mt-2.5 space-y-2.5">
          {offer.itineraries.map((it, idx) => (
            <Timeline
              key={idx}
              itinerary={it}
              dense
              legLabel={
                offer.itineraries.length === 2
                  ? idx === 0
                    ? "Outbound"
                    : "Return"
                  : offer.itineraries.length > 2
                    ? `Flight ${idx + 1}`
                    : undefined
              }
            />
          ))}
        </div>

        {/* Row 3: chips + actions */}
        <div className="mt-2.5 flex items-center gap-1.5">
          <div className="flex min-w-0 flex-1 gap-1 overflow-hidden">
            {bagChip && (
              <span className="inline-flex shrink-0 items-center gap-1 whitespace-nowrap rounded-full bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-700">
                <Luggage
                  className="h-3.5 w-3.5 text-manzo-blue-ink"
                  aria-hidden="true"
                />
                {bagChip}
              </span>
            )}
            {typeof seats === "number" && seats <= LOW_SEATS && (
              <span className="inline-flex shrink-0 items-center whitespace-nowrap rounded-full bg-amber-50 px-2 py-1 text-xs font-semibold text-amber-800">
                <span aria-hidden="true">{seats} left</span>
                <span className="sr-only">{seats} seats left at this fare</span>
              </span>
            )}
          </div>
          {detailsButton(
            "relative z-10 -my-1 inline-flex min-h-[44px] shrink-0 items-center gap-0.5 rounded-xl px-2 text-xs font-bold text-slate-600 hover:bg-slate-100",
          )}
          {/* Stretched button: its ::after covers the card so a tap anywhere books */}
          <button
            type="button"
            onClick={onSelect}
            aria-label={bookLabel}
            className="-my-1 inline-flex min-h-[44px] shrink-0 items-center gap-1 rounded-xl bg-manzo-blue px-3 text-sm font-semibold text-white after:absolute after:inset-0 after:content-['']"
          >
            Book
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* ---------- sm and up ---------- */}
      <div className="hidden grid-cols-1 gap-5 p-5 sm:grid sm:p-6 md:grid-cols-12 md:items-center">
        <div className="space-y-4 md:col-span-8">
          {offer.itineraries.map((itinerary, idx) => {
            const seg0 = itinerary.segments[0];
            const segCode = seg0?.carrierCode || primaryCode;
            return (
              <div
                key={`${offer.id}-it-${idx}`}
                className="flex flex-row items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3">
                  <AirlineLogo code={segCode} name={carrierName} size="md" />
                  <div>
                    <p className="text-sm font-semibold text-slate-900">
                      {dictionaries.carriers?.[segCode] || carrierName}
                    </p>
                    <p className="text-xs text-slate-500">
                      {seg0?.carrierCode} {seg0?.number}
                      {baggage.weightKg ? ` · ${baggage.weightKg}kg checked` : ""}
                    </p>
                  </div>
                </div>
                <div className="max-w-md flex-1">
                  <Timeline itinerary={itinerary} />
                </div>
              </div>
            );
          })}
        </div>

        <div className="flex flex-row items-center justify-between gap-3 border-t border-slate-100 pt-4 md:col-span-4 md:flex-col md:items-end md:border-l md:border-t-0 md:pl-6 md:pt-0">
          <div className="md:text-right">
            {badge && (
            <span className="mb-1 inline-flex items-center rounded-full bg-emerald-50 px-2 py-0.5 text-caption font-semibold text-emerald-800">
              {badge}
            </span>
          )}
            <p className="text-xs font-semibold text-slate-500">Airfare</p>
            <p className="text-2xl font-extrabold text-slate-950 tabular-nums">
              {priceText}
            </p>
            <p className="text-xs font-medium text-slate-500 tabular-nums">{chargeNote}</p>
            {typeof seats === "number" && (
              <p className="mt-0.5 text-xs font-semibold text-amber-700">
                {seats} seats left at this fare
              </p>
            )}
          </div>
          <div className="flex items-center gap-2">
            {detailsButton(
              "inline-flex min-h-[44px] items-center justify-center gap-1 rounded-xl border border-slate-200 px-3.5 py-2.5 text-xs font-bold text-slate-700 hover:bg-slate-50",
            )}
            <button
              type="button"
              onClick={onSelect}
              aria-label={bookLabel}
              className={buttonClass()}
            >
              Book Now
            </button>
          </div>
        </div>
      </div>

      {expanded && (
        <div id={detailsId}>
          <SegmentDetails
            offer={offer}
            dictionaries={dictionaries}
            bagLabel={bagDetail}
          />
        </div>
      )}
    </article>
  );
}
