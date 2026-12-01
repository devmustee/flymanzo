"use client";

import React, {
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useId,
} from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  AlertCircle,
  Filter,
  MessageCircle,
  Pencil,
  Plane,
  RefreshCw,
  SlidersHorizontal,
  X,
} from "lucide-react";
import { BookingStepper } from "@/components/BookingStepper";
import { ResultsSkeleton } from "@/components/RouteSkeletons";
import { FlightSearchWidget } from "@/components/FlightSearchWidget";
import { MobileSheet } from "@/components/MobileSheet";
import { formatShortDate as formatDayLabel } from "@/components/DateField";
import { OfferCard } from "./OfferCard";
import { MANZO_API, MANZO_CONTACT } from "@/lib/manzo-data";
import {
  extractAirlineCodes,
  formatCurrency,
  formatDurationMinutes,
  getItineraryStops,
  getOfferCheckedBaggage,
  getServiceCharge,
  getOfferDepartureMinutes,
  getOfferPrice,
  getOfferTotalDuration,
  getFutureDateString,
  buildResultsHref,
  buildWhatsAppHref,
  shiftISODate,
} from "@/lib/flight-utils";
import type {
  CabinClass,
  FlightDictionaries,
  FlightOffer,
  FlightSearchPayload,
  FlightSearchResponse,
  TripType,
} from "@/types/flight";
import { buttonClass } from "@/components/ui";

type SortKey = "best" | "cheapest" | "quickest";

const SORT_TABS: { id: SortKey; label: string }[] = [
  { id: "best", label: "Best" },
  { id: "cheapest", label: "Cheapest" },
  { id: "quickest", label: "Fastest" },
];

/** Nearby-date offsets offered when a search comes back empty or fails. */
const NEARBY_DAY_OFFSETS = [-3, -2, -1, 1, 2, 3];
/** Baggage filter value meaning "any checked bag included", whatever its weight. */
const BAG_INCLUDED = 1;

function ResultsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const tripType = (searchParams.get("tripType") as TripType) || "one-way";
  const from = searchParams.get("from") || "LOS";
  const to = searchParams.get("to") || "ABV";
  const date = searchParams.get("date") || getFutureDateString(7);
  const returnDate = searchParams.get("returnDate") || "";
  const adults = Math.max(1, Number(searchParams.get("adults") || 1));
  const children = Math.max(0, Number(searchParams.get("children") || 0));
  const infants = Math.max(0, Number(searchParams.get("infants") || 0));
  const cabinClass = (searchParams.get("class") as CabinClass) || "ECONOMY";
  const flexible = searchParams.get("flexible") === "true";
  const currency = searchParams.get("currency") || "NGN";
  const legsParam = searchParams.get("legs");

  const [showModify, setShowModify] = useState(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const summaryRef = useRef<HTMLDivElement>(null);
  const [summaryOutOfView, setSummaryOutOfView] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [offers, setOffers] = useState<FlightOffer[]>([]);
  const [dictionaries, setDictionaries] = useState<FlightDictionaries>({});
  const [expandedOfferId, setExpandedOfferId] = useState<string | null>(null);

  // Filters & Sorting
  const [sortBy, setSortBy] = useState<SortKey>("best");
  const [selectedAirlines, setSelectedAirlines] = useState<string[]>([]);
  const [selectedStops, setSelectedStops] = useState<number[]>([]);
  const [minBagWeight, setMinBagWeight] = useState<number>(0);
  const [timeWindow, setTimeWindow] = useState<string[]>([]);

  const payload = useMemo<FlightSearchPayload>(() => {
    if (tripType === "multi-city" && legsParam) {
      try {
        const parsedLegs = JSON.parse(legsParam);
        return {
          flexible,
          currencyCode: currency,
          passenger: {
            adults,
            children,
            infants,
            travelClass: cabinClass,
          },
          flightSearch: parsedLegs,
          tripType: "multi-city",
        };
      } catch {
        // Fallback to single leg
      }
    }

    const flightSearch = [
      {
        id: 1,
        originLocationCode: from,
        destinationLocationCode: to,
        departureDateTimeRange: date,
      },
    ];
    if (tripType === "round-trip" && returnDate) {
      flightSearch.push({
        id: 2,
        originLocationCode: to,
        destinationLocationCode: from,
        departureDateTimeRange: returnDate,
      });
    }

    return {
      flexible,
      currencyCode: currency,
      passenger: {
        adults,
        children,
        infants,
        travelClass: cabinClass,
      },
      flightSearch,
      tripType,
      returnDate: returnDate || undefined,
    };
  }, [
    tripType,
    legsParam,
    flexible,
    currency,
    adults,
    children,
    infants,
    cabinClass,
    from,
    to,
    date,
    returnDate,
  ]);

  const [retryNonce, setRetryNonce] = useState(0);

  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();

    const runSearch = async () => {
      try {
        const endpoint =
          payload.tripType === "multi-city"
            ? MANZO_API.flightOffersSearchMultiCity
            : MANZO_API.flightOffersSearch;

        const bodyToSend = {
          flexible: payload.flexible,
          currencyCode: payload.currencyCode,
          passenger: payload.passenger,
          flightSearch: payload.flightSearch,
        };

        const res = await fetch(endpoint, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(bodyToSend),
          signal: controller.signal,
        });

        if (!res.ok) {
          const errText = await res.text();
          throw new Error(errText || `Flight search failed (${res.status})`);
        }

        const data = (await res.json()) as FlightSearchResponse;
        if (!cancelled) {
          setOffers(Array.isArray(data.flightRights) ? data.flightRights : []);
          setDictionaries(data.flightRightsDictionaries || {});
          setError(null);
        }
      } catch (err) {
        if (
          !cancelled &&
          !(err instanceof DOMException && err.name === "AbortError")
        ) {
          setError(
            err instanceof Error
              ? err.message
              : "Unable to load live flight offers right now.",
          );
          setOffers([]);
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    runSearch();
    return () => {
      cancelled = true;
      controller.abort();
    };
  }, [payload, retryNonce]);

  const triggerRetry = useCallback(() => {
    setLoading(true);
    setError(null);
    setRetryNonce((n) => n + 1);
  }, []);

  const availableAirlines = useMemo(() => {
    const map = new Map<string, string>();
    offers.forEach((offer) => {
      extractAirlineCodes(offer).forEach((code) => {
        if (!map.has(code)) {
          map.set(code, dictionaries.carriers?.[code] || code);
        }
      });
    });
    return Array.from(map.entries());
  }, [offers, dictionaries]);

  const filterStats = useMemo(() => {
    const stopCounts: Record<number, number> = { 0: 0, 1: 0, 2: 0 };
    const airlineCounts: Record<string, number> = {};
    let checkedBagCount = 0;
    let hasBagWeights = false;

    for (const offer of offers) {
      const maxStops = Math.max(...offer.itineraries.map((it) => getItineraryStops(it)));
      const cat = maxStops >= 2 ? 2 : maxStops;
      stopCounts[cat] = (stopCounts[cat] || 0) + 1;
      for (const code of extractAirlineCodes(offer)) {
        airlineCounts[code] = (airlineCounts[code] || 0) + 1;
      }
      const bag = getOfferCheckedBaggage(offer);
      if (bag.included) checkedBagCount += 1;
      if (bag.weightKg) hasBagWeights = true;
    }
    return { stopCounts, airlineCounts, checkedBagCount, hasBagWeights };
  }, [offers]);

  const serviceCharge = useMemo(
    () =>
      getServiceCharge(
        payload.passenger.travelClass,
        payload.passenger.adults + payload.passenger.children + payload.passenger.infants,
        currency,
      ),
    [payload, currency],
  );

  const filteredAndSorted = useMemo(() => {
    const filtered = offers.filter((offer) => {
      if (selectedAirlines.length > 0) {
        const codes = extractAirlineCodes(offer);
        if (!codes.some((c) => selectedAirlines.includes(c))) return false;
      }

      if (selectedStops.length > 0) {
        const maxStops = Math.max(
          ...offer.itineraries.map((it) => getItineraryStops(it)),
        );
        const category = maxStops >= 2 ? 2 : maxStops;
        if (!selectedStops.includes(category)) return false;
      }

      if (minBagWeight > 0) {
        const bag = getOfferCheckedBaggage(offer);
        if (!bag.included) return false;
        // Weight thresholds only match fares that actually state a weight.
        if (minBagWeight > BAG_INCLUDED && (bag.weightKg ?? 0) < minBagWeight) return false;
      }

      if (timeWindow.length > 0) {
        const mins = getOfferDepartureMinutes(offer);
        const bucket =
          mins < 12 * 60 ? "morning" : mins < 18 * 60 ? "afternoon" : "evening";
        if (!timeWindow.includes(bucket)) return false;
      }

      return true;
    });

    const sorted = [...filtered];
    sorted.sort((a, b) => {
      if (sortBy === "cheapest") return getOfferPrice(a) - getOfferPrice(b);
      if (sortBy === "quickest")
        return getOfferTotalDuration(a) - getOfferTotalDuration(b);
      // "best": balanced score of price & duration
      const scoreA = getOfferPrice(a) + getOfferTotalDuration(a) * 150;
      const scoreB = getOfferPrice(b) + getOfferTotalDuration(b) * 150;
      return scoreA - scoreB;
    });

    return sorted;
  }, [
    offers,
    selectedAirlines,
    selectedStops,
    minBagWeight,
    timeWindow,
    sortBy,
  ]);

  const sortInsights = useMemo(() => {
    const pool = filteredAndSorted.length > 0 ? filteredAndSorted : offers;
    if (pool.length === 0) return { best: "", cheapest: "", quickest: "" };
    let minPrice = Infinity;
    let minDur = Infinity;
    let priceCurrency = currency;
    let bestOffer = pool[0];
    let bestScore = Infinity;
    for (const o of pool) {
      const score = getOfferPrice(o) + getOfferTotalDuration(o) * 150;
      if (score < bestScore) {
        bestScore = score;
        bestOffer = o;
      }
      const p = getOfferPrice(o);
      if (p < minPrice) {
        minPrice = p;
        priceCurrency = o.price?.currency || currency;
      }
      const d = getOfferTotalDuration(o);
      if (d > 0 && d < minDur) minDur = d;
    }
    return {
      best: formatCurrency(getOfferPrice(bestOffer), bestOffer.price?.currency || currency),
      cheapest: Number.isFinite(minPrice) ? formatCurrency(minPrice, priceCurrency) : "",
      quickest: Number.isFinite(minDur) ? formatDurationMinutes(minDur) : "",
    };
  }, [filteredAndSorted, offers, currency]);

  // Show the compact sticky summary on mobile once the full summary card scrolls away
  useEffect(() => {
    const el = summaryRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) =>
        setSummaryOutOfView(
          !entry.isIntersecting && entry.boundingClientRect.top < 0,
        ),
      { threshold: 0 },
    );
    io.observe(el);
    return () => io.disconnect();
  });

  const activeFilterCount =
    selectedAirlines.length +
    selectedStops.length +
    timeWindow.length +
    (minBagWeight > 0 ? 1 : 0);

  const handleSelectOffer = (offer: FlightOffer) => {
    try {
      sessionStorage.setItem(
        "manzo_booking_state",
        JSON.stringify({
          selectedOffer: offer,
          dictionaries,
          searchPayload: payload,
          currency: offer.price?.currency || currency,
        }),
      );
    } catch {
      // Continue even if storage is restricted
    }
    router.push(`/passenger-details?offerId=${encodeURIComponent(offer.id)}`);
  };

  // Recovery helpers for empty/error states.
  const nearbyDates = useMemo(() => {
    if (tripType === "multi-city" || !/^\d{4}-\d{2}-\d{2}$/.test(date))
      return [];
    const today = getFutureDateString(0);
    return NEARBY_DAY_OFFSETS.map((offset) => {
      const newDate = shiftISODate(date, offset);
      const newReturn =
        tripType === "round-trip" && returnDate
          ? shiftISODate(returnDate, offset)
          : undefined;
      return {
        offset,
        date: newDate,
        href: buildResultsHref(payload, {
          date: newDate,
          returnDate: newReturn,
        }),
      };
    }).filter((d) => d.date >= today);
  }, [tripType, date, returnDate, payload]);

  const whatsappSearchHref = useMemo(() => {
    const pax = adults + children + infants;
    const cabin = cabinClass.replace("_", " ").toLowerCase();
    const route =
      tripType === "multi-city"
        ? payload.flightSearch
            .map(
              (l) =>
                `${l.originLocationCode} → ${l.destinationLocationCode} on ${formatDayLabel(
                  l.departureDateTimeRange,
                )}`,
            )
            .join("; ")
        : `${from} → ${to} on ${formatDayLabel(date)}${
            tripType === "round-trip" && returnDate
              ? `, returning ${formatDayLabel(returnDate)}`
              : ""
          }`;
    return buildWhatsAppHref(
      MANZO_CONTACT.whatsappHref,
      `Hello Manzo, I'm looking for flights: ${route}, ${pax} ${
        pax === 1 ? "passenger" : "passengers"
      }, ${cabin}. Can you help?`,
    );
  }, [
    adults,
    children,
    infants,
    cabinClass,
    tripType,
    payload,
    from,
    to,
    date,
    returnDate,
  ]);

  const [isOffline, setIsOffline] = useState(false);
  useEffect(() => {
    const sync = () => setIsOffline(!navigator.onLine);
    queueMicrotask(sync);
    window.addEventListener("online", sync);
    window.addEventListener("offline", sync);
    return () => {
      window.removeEventListener("online", sync);
      window.removeEventListener("offline", sync);
    };
  }, []);

  // Backend errors can be raw JSON/HTML; only show short plain-text messages.
  const friendlyError =
    error &&
    error.length < 160 &&
    !/^\s*[<{[]/.test(error) &&
    !/failed to fetch|networkerror|load failed|network request failed/i.test(
      error,
    )
      ? error
      : "The live fare search didn't respond. This is usually temporary, so please try again in a moment.";

  const openModifySearch = () => {
    setShowModify(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const resetFilters = () => {
    setSelectedAirlines([]);
    setSelectedStops([]);
    setMinBagWeight(0);
    setTimeWindow([]);
  };

  // One badge per card, only when there is a real choice and a strict winner.
  const winners = useMemo(() => {
    const pool = filteredAndSorted;
    if (pool.length < 2) return { cheapest: "", fastest: "" };
    const strictMin = (val: (o: (typeof pool)[number]) => number) => {
      const vals = pool.map(val).filter((v) => v > 0);
      const min = Math.min(...vals);
      const hits = pool.filter((o) => val(o) === min);
      return hits.length === 1 ? hits[0].id : "";
    };
    return { cheapest: strictMin(getOfferPrice), fastest: strictMin(getOfferTotalDuration) };
  }, [filteredAndSorted]);

  const sortSub = (id: SortKey) =>
    id === "best" ? sortInsights.best : id === "cheapest" ? sortInsights.cheapest : sortInsights.quickest;

  // Phones: route line + three sort segments + filter/modify icons. Used inline and as the sticky bar.
  const phoneBar = (
    <>
      <p className="flex items-baseline gap-1 truncate pt-1.5 text-xs text-slate-600">
        <strong className="text-sm font-bold text-slate-900">
          {tripType === "multi-city" ? "Multi-city" : `${from} → ${to}`}
        </strong>
        <span className="truncate">
          {tripType !== "multi-city" && <> · {formatDayLabel(date)}</>} · {adults + children + infants} pax ·{" "}
          {cabinClass.replace("_", " ").toLowerCase()}
        </span>
        {!loading && !error && (
          <span className="ml-auto shrink-0 tabular-nums">
            {filteredAndSorted.length} {filteredAndSorted.length === 1 ? "flight" : "flights"}
          </span>
        )}
      </p>
      <div className="flex items-center gap-1.5 pb-1.5 pt-1">
        <div role="group" aria-label="Sort flights" className="grid min-w-0 flex-1 grid-cols-3 gap-0.5 rounded-xl bg-slate-100 p-0.5">
          {SORT_TABS.map((tab) => {
            const sub = !loading && !error ? sortSub(tab.id) : "";
            const active = sortBy === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                aria-pressed={active}
                onClick={() => setSortBy(tab.id)}
                className={`pressable flex min-h-[44px] min-w-0 flex-col items-center justify-center rounded-[10px] px-1 leading-tight transition ${
                  active ? "bg-white text-manzo-blue-ink shadow-card" : "text-slate-600"
                }`}
              >
                <span className="text-xs font-semibold">{tab.label}</span>
                {sub && (
                  <span className={`max-w-full truncate text-caption tabular-nums ${active ? "text-slate-700" : "text-slate-500"}`}>
                    {sub}
                  </span>
                )}
              </button>
            );
          })}
        </div>
        <button
          type="button"
          onClick={() => setMobileFiltersOpen(true)}
          aria-label={`Filters${activeFilterCount ? `, ${activeFilterCount} active` : ""}`}
          className="pressable relative inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700"
        >
          <SlidersHorizontal className="h-4 w-4" />
          {activeFilterCount > 0 && (
            <span className="absolute -right-1 -top-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-manzo-blue px-1 text-xs font-semibold text-white tabular-nums">
              {activeFilterCount}
            </span>
          )}
        </button>
        <button
          type="button"
          onClick={openModifySearch}
          aria-label="Modify search"
          className="pressable inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-manzo-navy text-white"
        >
          <Pencil className="h-4 w-4" />
        </button>
      </div>
    </>
  );

  return (
    <div className="min-h-dvh bg-surface-page pb-16 pt-3 sm:pt-8">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="hidden sm:block">
          <BookingStepper currentStep={1} />
        </div>

        {/* Compact sticky summary (mobile/tablet, appears after scrolling past the full card) */}
        {summaryOutOfView && (
          <div className="fixed inset-x-0 top-[var(--header-h,93px)] z-30 translate-y-[calc(var(--header-offset,0px)*-1)] border-b transition-transform duration-200 ease-out motion-reduce:transition-none border-slate-200 bg-white/95 shadow-card backdrop-blur-md lg:hidden">
            <div className="mx-auto max-w-7xl px-4 sm:px-6">{phoneBar}</div>
          </div>
        )}

        {/* Summary Header Bar */}
        <div ref={summaryRef}>
        <div className="mb-3 rounded-2xl border border-border-subtle bg-white px-2.5 shadow-card sm:hidden">{phoneBar}</div>
        <div
          className="mb-6 hidden flex-col justify-between gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-card sm:flex sm:flex-row sm:items-center"
        >
          <div>
            <div className="flex flex-wrap items-center gap-2 text-lg font-bold text-slate-900 sm:text-xl">
              <span>
                {tripType === "multi-city"
                  ? "Multi-City Itinerary"
                  : `${from} → ${to}`}
              </span>
              <span className="rounded-full bg-manzo-tint-blue px-2.5 py-0.5 text-xs font-semibold text-manzo-blue-ink">
                {cabinClass.replace("_", " ")}
              </span>
            </div>
            <p className="mt-1 text-xs text-slate-500 sm:text-sm">
              {tripType !== "multi-city" && (
                <>
                  Departure: <strong>{formatDayLabel(date)}</strong>
                  {tripType === "round-trip" && returnDate && (
                    <>
                      {" "}
                      · Return: <strong>{formatDayLabel(returnDate)}</strong>
                    </>
                  )}{" "}
                  ·{" "}
                </>
              )}
              <strong>
                {adults + children + infants}{" "}
                {adults + children + infants === 1 ? "Passenger" : "Passengers"}
              </strong>{" "}
              · Currency: <strong>{currency}</strong>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(true)}
              className="min-h-[44px] inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 lg:hidden"
            >
              <SlidersHorizontal className="h-4 w-4" />
              Filters
            </button>
            <button
              type="button"
              onClick={() => setShowModify((prev) => !prev)}
              className="min-h-[44px] inline-flex items-center gap-1.5 rounded-xl bg-manzo-navy px-4 py-2 text-xs font-semibold text-white transition hover:bg-slate-800"
            >
              {showModify ? "Hide Search" : "Modify Search"}
            </button>
          </div>
        </div>
        </div>

        {/* Inline Modify Search */}
        {showModify && (
          <div className="mb-8">
            <FlightSearchWidget
              initialTripType={tripType}
              initialFrom={from}
              initialTo={to}
              initialDate={date}
              initialReturnDate={returnDate}
              initialAdults={adults}
              initialChildren={children}
              initialInfants={infants}
              initialCabin={cabinClass}
              initialFlexible={flexible}
              compact
            />
          </div>
        )}

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Desktop Sidebar Filters */}
          <aside className="hidden lg:col-span-3 lg:block">
            <div className="sticky top-28 rounded-2xl border border-slate-200 bg-white p-5 shadow-card">
              <ResultsFilterPanel
                availableAirlines={availableAirlines}
                stopCounts={filterStats.stopCounts}
                airlineCounts={filterStats.airlineCounts}
                selectedAirlines={selectedAirlines}
                setSelectedAirlines={setSelectedAirlines}
                selectedStops={selectedStops}
                setSelectedStops={setSelectedStops}
                minBagWeight={minBagWeight}
                hasBagWeights={filterStats.hasBagWeights}
                setMinBagWeight={setMinBagWeight}
                timeWindow={timeWindow}
                setTimeWindow={setTimeWindow}
                onReset={resetFilters}
              />
            </div>
          </aside>

          {/* Results Column */}
          <div className="lg:col-span-9">
            {/* Sort Tabs */}
            <div className="mb-3 hidden flex-wrap items-center justify-between gap-2 rounded-2xl border border-slate-200 bg-white p-2 shadow-card sm:flex">
              <div className="no-scrollbar flex flex-1 gap-1.5 overflow-x-auto">
                {SORT_TABS.map((tab) => {
                  const sub = sortSub(tab.id);
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      aria-pressed={sortBy === tab.id}
                      onClick={() => setSortBy(tab.id)}
                      className={`pressable min-h-[44px] shrink-0 rounded-xl px-3.5 py-2 text-xs font-semibold transition sm:px-4 sm:text-sm ${
                        sortBy === tab.id
                          ? "bg-manzo-blue text-white shadow-card"
                          : "text-slate-600 hover:bg-slate-100"
                      }`}
                    >
                      <span>{tab.label}</span>
                      {sub && (
                        <span
                          className={`ml-1.5 font-semibold tabular-nums ${
                            sortBy === tab.id ? "text-white/90" : "text-slate-400"
                          }`}
                        >
                          · {sub}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
              {!loading && !error && (
                <span className="px-3 text-xs font-semibold text-slate-500 tabular-nums">
                  {filteredAndSorted.length}{" "}
                  {filteredAndSorted.length === 1 ? "flight" : "flights"}
                </span>
              )}
            </div>

            {/* One-tap quick filters & active filter chips */}
            {!loading && !error && offers.length > 0 && (
              <div className="no-scrollbar mb-4 hidden items-center gap-2 overflow-x-auto pb-0.5 sm:flex">
                {filterStats.stopCounts[0] > 0 && (
                  <button
                    type="button"
                    aria-pressed={selectedStops.includes(0)}
                    onClick={() =>
                      setSelectedStops((prev) =>
                        prev.includes(0) ? prev.filter((s) => s !== 0) : [...prev, 0],
                      )
                    }
                    className={`pressable inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                      selectedStops.includes(0)
                        ? "border-manzo-blue bg-manzo-tint-blue text-manzo-blue-ink"
                        : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
                    }`}
                  >
                    Non-stop ({filterStats.stopCounts[0]})
                  </button>
                )}
                {filterStats.checkedBagCount > 0 && (
                  <button
                    type="button"
                    aria-pressed={minBagWeight > 0}
                    onClick={() => setMinBagWeight((w) => (w > 0 ? 0 : BAG_INCLUDED))}
                    className={`pressable inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                      minBagWeight > 0
                        ? "border-manzo-blue bg-manzo-tint-blue text-manzo-blue-ink"
                        : "border-slate-200 bg-white text-slate-700 hover:border-slate-300"
                    }`}
                  >
                    Checked bag ({filterStats.checkedBagCount})
                  </button>
                )}
                {selectedAirlines.map((code) => (
                  <button
                    key={code}
                    type="button"
                    onClick={() =>
                      setSelectedAirlines((prev) => prev.filter((c) => c !== code))
                    }
                    className="pressable inline-flex min-h-[44px] shrink-0 items-center gap-1 rounded-full border border-manzo-blue bg-manzo-tint-blue px-3 py-1.5 text-xs font-semibold text-manzo-blue-ink"
                  >
                    <span>{dictionaries.carriers?.[code] || code}</span>
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                ))}
                {timeWindow.map((slot) => (
                  <button
                    key={slot}
                    type="button"
                    onClick={() =>
                      setTimeWindow((prev) => prev.filter((t) => t !== slot))
                    }
                    className="pressable inline-flex min-h-[44px] shrink-0 items-center gap-1 rounded-full border border-manzo-blue bg-manzo-tint-blue px-3 py-1.5 text-xs font-semibold capitalize text-manzo-blue-ink"
                  >
                    <span>{slot}</span>
                    <X className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                ))}
                {activeFilterCount > 0 && (
                  <button
                    type="button"
                    onClick={resetFilters}
                    className="shrink-0 px-2 text-xs font-semibold text-manzo-blue-ink hover:underline"
                  >
                    Clear all
                  </button>
                )}
              </div>
            )}

            {/* Loading Skeletons */}
            {loading && (
              <div className="space-y-4">
                {[1, 2, 3, 4].map((i) => (
                  <div
                    key={i}
                    aria-hidden="true"
                    className="rounded-2xl border border-slate-200 bg-white p-6"
                  >
                    <div className="flex items-center justify-between">
                      <div className="skeleton h-5 w-40 rounded" />
                      <div className="skeleton h-7 w-28 rounded" />
                    </div>
                    <div className="skeleton mt-4 h-12 w-full rounded-xl" />
                  </div>
                ))}
              </div>
            )}

            {/* Error State */}
            {!loading && error && (
              <div
                role="alert"
                className="rounded-2xl border border-red-200 bg-white p-5 text-center shadow-card sm:p-8"
              >
                <AlertCircle className="mx-auto h-10 w-10 text-red-500" />
                <h3 className="mt-3 text-lg font-bold text-slate-900">
                  {isOffline
                    ? "You're offline"
                    : "We couldn't load live flight offers"}
                </h3>
                <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-600">
                  {isOffline
                    ? "Reconnect to the internet and try again. Your search is saved in this page's link."
                    : friendlyError}
                </p>
                <div className="mt-5 flex flex-col justify-center gap-2.5 sm:flex-row">
                  <button
                    type="button"
                    onClick={triggerRetry}
                    className={buttonClass({ size: "lg" })}
                  >
                    <RefreshCw className="h-4 w-4" />
                    Try Again
                  </button>
                  <a
                    href={whatsappSearchHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="pressable inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50"
                  >
                    <MessageCircle className="h-4 w-4 text-emerald-600" />
                    WhatsApp the travel desk
                  </a>
                </div>
                {nearbyDates.length > 0 && <NearbyDates dates={nearbyDates} />}
              </div>
            )}

            {/* Empty: the search itself returned nothing */}
            {!loading && !error && offers.length === 0 && (
              <div className="rounded-2xl border border-slate-200 bg-white p-5 text-center shadow-card sm:p-8">
                <Plane className="mx-auto h-10 w-10 text-slate-400" />
                <h3 className="mt-3 text-lg font-bold text-slate-900">
                  {tripType === "multi-city"
                    ? "No flights found for this itinerary"
                    : `No flights found for ${from} → ${to} on ${formatDayLabel(date)}`}
                </h3>
                <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-600">
                  {nearbyDates.length > 0
                    ? "Seats often open up a day or two either side. Try a nearby date, or send us the search and our travel desk will check other routes and negotiated fares."
                    : "Send us the search and our travel desk will check other routes and negotiated fares."}
                </p>
                {nearbyDates.length > 0 && <NearbyDates dates={nearbyDates} />}
                <div className="mt-5 flex flex-col justify-center gap-2.5 sm:flex-row">
                  <a
                    href={whatsappSearchHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={buttonClass({ size: "lg" })}
                  >
                    <MessageCircle className="h-4 w-4" />
                    WhatsApp the travel desk
                  </a>
                  <button
                    type="button"
                    onClick={openModifySearch}
                    className="pressable inline-flex min-h-[48px] items-center justify-center gap-2 rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50"
                  >
                    <Pencil className="h-4 w-4" />
                    Change search
                  </button>
                </div>
              </div>
            )}

            {/* Empty: everything was filtered out */}
            {!loading &&
              !error &&
              offers.length > 0 &&
              filteredAndSorted.length === 0 && (
                <div className="rounded-2xl border border-slate-200 bg-white p-5 text-center shadow-card sm:p-8">
                  <SlidersHorizontal className="mx-auto h-10 w-10 text-slate-400" />
                  <h3 className="mt-3 text-lg font-bold text-slate-900">
                    No flights match your filters
                  </h3>
                  <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-600">
                    {offers.length}{" "}
                    {offers.length === 1 ? "flight is" : "flights are"} hidden
                    by{" "}
                    {activeFilterCount === 1
                      ? "the filter"
                      : `${activeFilterCount} filters`}{" "}
                    you chose.
                  </p>
                  <div className="mt-5 flex flex-col justify-center gap-2.5 sm:flex-row">
                    <button
                      type="button"
                      onClick={resetFilters}
                      className={buttonClass({ size: "lg" })}
                    >
                      Show all {offers.length}{" "}
                      {offers.length === 1 ? "flight" : "flights"}
                    </button>
                    <button
                      type="button"
                      onClick={() => setMobileFiltersOpen(true)}
                      className="pressable inline-flex min-h-[48px] items-center justify-center rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-800 hover:bg-slate-50 lg:hidden"
                    >
                      Adjust filters
                    </button>
                  </div>
                </div>
              )}

            {/* Flight Offer Cards */}
            {!loading && !error && filteredAndSorted.length > 0 && (
              <div className="space-y-3 sm:space-y-4">
                {filteredAndSorted.map((offer) => (
                  <OfferCard
                    key={offer.id}
                    offer={offer}
                    dictionaries={dictionaries}
                    currency={currency}
                    serviceCharge={serviceCharge}
                    expanded={expandedOfferId === offer.id}
                    onToggleDetails={() =>
                      setExpandedOfferId(
                        expandedOfferId === offer.id ? null : offer.id,
                      )
                    }
                    onSelect={() => handleSelectOffer(offer)}
                    badge={
                      offer.id === winners.cheapest ? "Cheapest" : offer.id === winners.fastest ? "Fastest" : undefined
                    }
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Filters Bottom Sheet */}
      <MobileSheet
        open={mobileFiltersOpen}
        onClose={() => setMobileFiltersOpen(false)}
        title="Filter Flights"
        snapPoints={["50%", "92%"]}
        footer={
          <button
            type="button"
            onClick={() => setMobileFiltersOpen(false)}
            className={buttonClass({ size: "lg", fullWidth: true })}
          >
            Show {filteredAndSorted.length}{" "}
            {filteredAndSorted.length === 1 ? "Flight" : "Flights"}
          </button>
        }
      >
        <ResultsFilterPanel
          availableAirlines={availableAirlines}
          stopCounts={filterStats.stopCounts}
          airlineCounts={filterStats.airlineCounts}
          selectedAirlines={selectedAirlines}
          setSelectedAirlines={setSelectedAirlines}
          selectedStops={selectedStops}
          setSelectedStops={setSelectedStops}
          minBagWeight={minBagWeight}
                hasBagWeights={filterStats.hasBagWeights}
          setMinBagWeight={setMinBagWeight}
          timeWindow={timeWindow}
          setTimeWindow={setTimeWindow}
          onReset={resetFilters}
        />
      </MobileSheet>
    </div>
  );
}

function NearbyDates({
  dates,
}: {
  dates: { offset: number; date: string; href: string }[];
}) {
  return (
    <div className="mt-5">
      <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
        Try nearby dates
      </p>
      <div className="no-scrollbar -mx-2 mt-2 flex gap-2 overflow-x-auto px-2 pb-1 sm:flex-wrap sm:justify-center">
        {dates.map((d) => (
          <Link
            key={d.offset}
            href={d.href}
            className="pressable flex min-h-[48px] shrink-0 flex-col items-center justify-center rounded-xl border border-slate-200 bg-white px-3 py-1.5 hover:border-manzo-blue hover:bg-manzo-tint-blue"
          >
            <span className="text-sm font-bold text-slate-900 tabular-nums">
              {formatDayLabel(d.date)}
            </span>
            <span className="text-xs font-semibold text-slate-500">
              {d.offset > 0 ? `+${d.offset}` : `−${Math.abs(d.offset)}`}{" "}
              {Math.abs(d.offset) === 1 ? "day" : "days"}
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}

interface ResultsFilterPanelProps {
  availableAirlines: [string, string][];
  stopCounts: Record<number, number>;
  airlineCounts: Record<string, number>;
  selectedAirlines: string[];
  setSelectedAirlines: React.Dispatch<React.SetStateAction<string[]>>;
  selectedStops: number[];
  setSelectedStops: React.Dispatch<React.SetStateAction<number[]>>;
  minBagWeight: number;
  hasBagWeights: boolean;
  setMinBagWeight: React.Dispatch<React.SetStateAction<number>>;
  timeWindow: string[];
  setTimeWindow: React.Dispatch<React.SetStateAction<string[]>>;
  onReset: () => void;
}

function ResultsFilterPanel({
  availableAirlines,
  stopCounts,
  airlineCounts,
  selectedAirlines,
  setSelectedAirlines,
  selectedStops,
  setSelectedStops,
  minBagWeight,
  hasBagWeights,
  setMinBagWeight,
  timeWindow,
  setTimeWindow,
  onReset,
}: ResultsFilterPanelProps) {
  // Sidebar and phone sheet both render this panel; each needs its own radio group.
  const radioGroup = useId();
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-slate-900">
          <Filter className="h-4 w-4 text-manzo-blue-ink" />
          Filters
        </h2>
        {(selectedAirlines.length > 0 ||
          selectedStops.length > 0 ||
          minBagWeight > 0 ||
          timeWindow.length > 0) && (
          <button
            type="button"
            onClick={onReset}
            className="text-xs font-semibold text-manzo-blue-ink hover:underline"
          >
            Reset all
          </button>
        )}
      </div>

      {/* Stops */}
      <div className="border-t border-slate-100 pt-4">
        <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
          Stops
        </h3>
        <div className="space-y-2">
          {[
            { value: 0, label: "Non-stop" },
            { value: 1, label: "1 Stop" },
            { value: 2, label: "2+ Stops" },
          ].map((opt) => (
            <label
              key={opt.value}
              className="flex min-h-[44px] cursor-pointer items-center justify-between gap-2.5 text-sm"
            >
              <span className="flex items-center gap-2.5">
                <input
                  type="checkbox"
                  checked={selectedStops.includes(opt.value)}
                  onChange={() =>
                    setSelectedStops((prev) =>
                      prev.includes(opt.value)
                        ? prev.filter((x) => x !== opt.value)
                        : [...prev, opt.value],
                    )
                  }
                  className="h-4 w-4 rounded border-slate-300 text-manzo-blue-ink"
                />
                <span className="font-medium text-slate-700">{opt.label}</span>
              </span>
              {typeof stopCounts[opt.value] === "number" && (
                <span className="text-xs font-semibold text-slate-400 tabular-nums">
                  {stopCounts[opt.value]}
                </span>
              )}
            </label>
          ))}
        </div>
      </div>

      {/* Airlines */}
      {availableAirlines.length > 0 && (
        <div className="border-t border-slate-100 pt-4">
          <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
            Airlines
          </h3>
          <div className="space-y-2">
            {availableAirlines.map(([code, name]) => (
              <label
                key={code}
                className="flex min-h-[44px] cursor-pointer items-center justify-between gap-2.5 text-sm"
              >
                <span className="flex min-w-0 items-center gap-2.5">
                  <input
                    type="checkbox"
                    checked={selectedAirlines.includes(code)}
                    onChange={() =>
                      setSelectedAirlines((prev) =>
                        prev.includes(code)
                          ? prev.filter((x) => x !== code)
                          : [...prev, code],
                      )
                    }
                    className="h-4 w-4 shrink-0 rounded border-slate-300 text-manzo-blue-ink"
                  />
                  <span className="truncate font-medium text-slate-700">
                    {name}
                  </span>
                </span>
                {typeof airlineCounts[code] === "number" && (
                  <span className="shrink-0 text-xs font-semibold text-slate-400 tabular-nums">
                    {airlineCounts[code]}
                  </span>
                )}
              </label>
            ))}
          </div>
        </div>
      )}

      {/* Baggage Weight */}
      <div className="border-t border-slate-100 pt-4">
        <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
          Checked Baggage
        </h3>
        <div className="space-y-2">
          {[
            { weight: 0, label: "Any baggage allowance" },
            { weight: BAG_INCLUDED, label: "Checked bag included" },
            // kg thresholds only when some fare states a weight; we never assume one.
            ...(hasBagWeights
              ? [
                  { weight: 20, label: "20kg or more" },
                  { weight: 23, label: "23kg or more" },
                  { weight: 30, label: "30kg or more" },
                ]
              : []),
          ].map((opt) => (
            <label
              key={opt.weight}
              className="flex cursor-pointer items-center gap-2.5 text-sm"
            >
              <input
                type="radio"
                name={`baggage-${radioGroup}`}
                checked={minBagWeight === opt.weight}
                onChange={() => setMinBagWeight(opt.weight)}
                className="h-4 w-4 border-slate-300 text-manzo-blue-ink"
              />
              <span className="font-medium text-slate-700">{opt.label}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Departure Time */}
      <div className="border-t border-slate-100 pt-4">
        <h3 className="mb-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
          Departure Time
        </h3>
        <div className="space-y-2">
          {[
            { id: "morning", label: "Morning (00:00 – 11:59)" },
            { id: "afternoon", label: "Afternoon (12:00 – 17:59)" },
            { id: "evening", label: "Evening (18:00 – 23:59)" },
          ].map((slot) => (
            <label
              key={slot.id}
              className="flex cursor-pointer items-center gap-2.5 text-sm"
            >
              <input
                type="checkbox"
                checked={timeWindow.includes(slot.id)}
                onChange={() =>
                  setTimeWindow((prev) =>
                    prev.includes(slot.id)
                      ? prev.filter((x) => x !== slot.id)
                      : [...prev, slot.id],
                  )
                }
                className="h-4 w-4 rounded border-slate-300 text-manzo-blue-ink"
              />
              <span className="font-medium text-slate-700">{slot.label}</span>
            </label>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function ResultsPage() {
  return (
    <Suspense
      fallback={<ResultsSkeleton />}
    >
      <ResultsContent />
    </Suspense>
  );
}
