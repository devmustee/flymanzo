"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Plane,
  ArrowLeftRight,
  Users,
  Search,
  Plus,
  Trash2,
  ChevronDown,
  MessageCircle,
  Clock,
  Briefcase,
  AlertCircle,
  X,
  Building2,
  Car,
  FileCheck2,
  Compass,
  ArrowRight,
} from "lucide-react";
import { useCurrency } from "@/components/CurrencyProvider";
import { MobileSheet } from "@/components/MobileSheet";
import { DateField } from "@/components/DateField";
import { MANZO_CONTACT, MANZO_SERVICES } from "@/lib/manzo-data";
import { buttonClass } from "@/components/ui";
import { buildWhatsAppHref } from "@/lib/flight-utils";
import type {
  AirportRecord,
  CabinClass,
  FlightLegInput,
  PassengerCounts,
  TripType,
} from "@/types/flight";


type ServiceTabId = "hotels" | "rides" | "visa" | "tours";

const PRODUCT_TABS: { id: "flights" | ServiceTabId; label: string; Icon: React.ComponentType<{ className?: string }> }[] = [
  { id: "flights", label: "Flights", Icon: Plane },
  { id: "hotels", label: "Hotels", Icon: Building2 },
  { id: "rides", label: "Rides", Icon: Car },
  { id: "visa", label: "Visa", Icon: FileCheck2 },
  { id: "tours", label: "Tours", Icon: Compass },
];

/** Non-flight products are arranged by the team, so the tab explains that instead of showing a search form. */
function ServicePanel({ id }: { id: ServiceTabId }) {
  const service = MANZO_SERVICES.find((s) => s.id === id);
  if (!service) return null;
  const whatsapp = buildWhatsAppHref(
    MANZO_CONTACT.whatsappHref,
    `Hello Manzo, I'd like help with ${service.title.toLowerCase()}.`
  );
  return (
    <div role="tabpanel" className="rounded-2xl bg-manzo-tint-blue p-4 sm:p-6">
      <p className="text-caption font-semibold text-manzo-blue-ink">Booked with our team</p>
      <h3 className="mt-1 text-title font-bold text-slate-900">{service.title}</h3>
      <p className="mt-1.5 text-sm text-slate-600">{service.description}</p>
      <div className="mt-4 grid gap-2.5 sm:flex">
        <Link href={service.href} className={buttonClass({ size: "lg" })}>
          {service.cta}
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
        <a href={whatsapp} target="_blank" rel="noopener noreferrer" className={buttonClass({ variant: "secondary", size: "lg" })}>
          <MessageCircle className="h-4 w-4 text-emerald-700" aria-hidden="true" />
          WhatsApp the team
        </a>
      </div>
    </div>
  );
}

let cachedAirports: AirportRecord[] | null = null;
let airportsPromise: Promise<AirportRecord[]> | null = null;

async function loadAirports(): Promise<AirportRecord[]> {
  if (cachedAirports) return cachedAirports;
  if (!airportsPromise) {
    // Slim list generated at build time by scripts/build-airports.mjs: [IATA, name, location][]
    airportsPromise = fetch("/airports.min.json")
      .then((res) => {
        if (!res.ok) throw new Error("Failed to load airports");
        return res.json() as Promise<[string, string, string][]>;
      })
      .then((rows) =>
        rows.map(([IATA, Airport_name, Location_served]) => ({ IATA, Airport_name, Location_served }))
      )
      .then((data) => {
        cachedAirports = data;
        return data;
      })
      .catch((err) => {
        airportsPromise = null;
        throw err;
      });
  }
  return airportsPromise;
}

const POPULAR_AIRPORTS: AirportRecord[] = [
  {
    IATA: "LOS",
    ICAO: "DNMM",
    Airport_name: "Murtala Muhammed International Airport",
    Location_served: "Lagos, Nigeria",
    Time: "UTC+01:00",
    DST: null,
  },
  {
    IATA: "ABV",
    ICAO: "DNAA",
    Airport_name: "Nnamdi Azikiwe International Airport",
    Location_served: "Abuja, Nigeria",
    Time: "UTC+01:00",
    DST: null,
  },
  {
    IATA: "PHC",
    ICAO: "DNPO",
    Airport_name: "Port Harcourt International Airport",
    Location_served: "Port Harcourt, Nigeria",
    Time: "UTC+01:00",
    DST: null,
  },
  {
    IATA: "KAN",
    ICAO: "DNKN",
    Airport_name: "Mallam Aminu Kano International Airport",
    Location_served: "Kano, Nigeria",
    Time: "UTC+01:00",
    DST: null,
  },
  {
    IATA: "LHR",
    ICAO: "EGLL",
    Airport_name: "Heathrow Airport",
    Location_served: "London, United Kingdom",
    Time: "UTC+00:00",
    DST: null,
  },
  {
    IATA: "DXB",
    ICAO: "OMDB",
    Airport_name: "Dubai International Airport",
    Location_served: "Dubai, United Arab Emirates",
    Time: "UTC+04:00",
    DST: null,
  },
];

interface AirportInputProps {
  id: string;
  label: string;
  placeholder: string;
  code: string;
  displayValue: string;
  onSelect: (code: string, label: string) => void;
}

function AirportInput({
  id,
  label,
  placeholder,
  code,
  displayValue,
  onSelect,
}: AirportInputProps) {
  const [query, setQuery] = useState(displayValue);
  const [prevDisplayValue, setPrevDisplayValue] = useState(displayValue);
  const [open, setOpen] = useState(false);
  const [mobileSheetOpen, setMobileSheetOpen] = useState(false);
  const [airports, setAirports] = useState<AirportRecord[]>(cachedAirports || []);
  const containerRef = useRef<HTMLDivElement>(null);

  if (displayValue !== prevDisplayValue) {
    setPrevDisplayValue(displayValue);
    setQuery(displayValue);
  }

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const ensureAirportsLoaded = async () => {
    if (airports.length === 0) {
      try {
        const list = await loadAirports();
        setAirports(list);
      } catch {
        // Fallback to popular airports
      }
    }
  };

  const handleOpen = async () => {
    if (typeof window !== "undefined" && window.innerWidth < 768) {
      setMobileSheetOpen(true);
    } else {
      setOpen(true);
    }
    await ensureAirportsLoaded();
  };

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return POPULAR_AIRPORTS;
    const pool = airports.length > 0 ? airports : POPULAR_AIRPORTS;
    const exactCode: AirportRecord[] = [];
    const prefixMatch: AirportRecord[] = [];
    const partial: AirportRecord[] = [];

    for (const item of pool) {
      const iata = item.IATA?.toLowerCase() || "";
      const loc = item.Location_served?.toLowerCase() || "";
      const name = item.Airport_name?.toLowerCase() || "";
      if (iata === q) {
        exactCode.push(item);
      } else if (iata.startsWith(q) || loc.startsWith(q)) {
        if (prefixMatch.length < 8) prefixMatch.push(item);
      } else if (partial.length < 8 && (loc.includes(q) || name.includes(q))) {
        partial.push(item);
      }
      if (exactCode.length >= 8) break;
    }
    return [...exactCode, ...prefixMatch, ...partial].slice(0, 8);
  }, [query, airports]);

  const selectAirport = (airport: AirportRecord) => {
    const formatted = `${airport.Location_served} (${airport.IATA})`;
    setQuery(formatted);
    onSelect(airport.IATA, formatted);
    setOpen(false);
    setMobileSheetOpen(false);
  };

  return (
    <div ref={containerRef} className="relative">
      <label
        htmlFor={id}
        className="mb-1 hidden text-xs font-semibold uppercase tracking-wider text-slate-500 md:block"
      >
        {label}
      </label>

      {/* Mobile trigger button (<768px): boarding-card layout with left IATA chip so right-edge swap never collides */}
      <button
        type="button"
        onClick={handleOpen}
        aria-label={`${label}: ${query || placeholder}`}
        className="pressable flex min-h-[56px] w-full items-center gap-2.5 rounded-xl border border-slate-300 bg-white px-3 py-2 pr-12 text-left transition active:border-manzo-blue md:hidden"
      >
        {code ? (
          <span className="inline-flex h-8 min-w-[3rem] shrink-0 items-center justify-center rounded-lg bg-manzo-tint-blue px-2 text-xs font-semibold tracking-wider text-manzo-blue-ink tabular-nums">
            {code}
          </span>
        ) : (
          <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-slate-200/70 text-slate-500">
            <Plane className="h-4 w-4" aria-hidden="true" />
          </span>
        )}
        <span className="min-w-0 flex-1">
          <span className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
            {label}
          </span>
          <span
            className={`block truncate text-sm ${
              query ? "font-bold text-slate-900" : "font-medium text-slate-400"
            }`}
          >
            {query || placeholder}
          </span>
        </span>
      </button>

      {/* Desktop inline autocomplete (>=768px) */}
      <div className="relative hidden min-h-[48px] items-center rounded-xl border border-slate-200 bg-slate-50/80 px-3.5 transition focus-within:border-manzo-blue focus-within:bg-white focus-within:ring-4 focus-within:ring-manzo-blue/10 md:flex">
        <Plane className="mr-2.5 h-4 w-4 shrink-0 text-manzo-blue-ink" />
        <input
          id={id}
          type="text"
          value={query}
          onFocus={handleOpen}
          onChange={(e) => {
            const val = e.target.value;
            setQuery(val);
            setOpen(true);
            if (/^[A-Za-z]{3}$/.test(val.trim())) {
              onSelect(val.trim().toUpperCase(), val.trim().toUpperCase());
            } else if (!val.trim()) {
              onSelect("", "");
            }
          }}
          placeholder={placeholder}
          autoComplete="off"
          className="min-h-[46px] w-full bg-transparent text-sm font-semibold text-slate-900 placeholder:font-normal placeholder:text-slate-400 focus:outline-none"
        />
        {code && (
          <span className="ml-2 shrink-0 rounded-lg bg-manzo-tint-blue px-2 py-0.5 text-xs font-semibold tracking-wider text-manzo-blue-ink tabular-nums">
            {code}
          </span>
        )}
      </div>

      {/* Desktop Dropdown */}
      {open && matches.length > 0 && (
        <ul
          role="listbox"
          aria-label={`${label} suggestions`}
          className="absolute left-0 right-0 top-full z-50 mt-1.5 hidden max-h-64 overflow-y-auto rounded-2xl border border-slate-200 bg-white p-1.5 shadow-raised md:block"
        >
          {!query.trim() && (
            <li className="px-3 py-1 text-xs font-semibold uppercase tracking-wider text-slate-400">
              Popular Airports
            </li>
          )}
          {matches.map((airport) => (
            <li key={`${airport.IATA}-${airport.Airport_name}`}>
              <button
                type="button"
                onClick={() => selectAirport(airport)}
                className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-left transition hover:bg-manzo-tint-blue"
              >
                <div className="min-w-0 pr-2">
                  <p className="truncate text-sm font-semibold text-slate-900">
                    {airport.Location_served}
                  </p>
                  <p className="truncate text-xs text-slate-500">{airport.Airport_name}</p>
                </div>
                <span className="shrink-0 rounded-lg bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-800">
                  {airport.IATA}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}

      {/* Mobile Bottom Sheet Airport Picker */}
      <MobileSheet
        open={mobileSheetOpen}
        onClose={() => setMobileSheetOpen(false)}
        title={`Select ${label} Airport`}
      >
        <div className="space-y-4">
          <div className="flex items-center rounded-xl border border-manzo-blue bg-slate-50 px-3.5 py-2.5 ring-4 ring-manzo-blue/10">
            <Search className="mr-2.5 h-4 w-4 shrink-0 text-manzo-blue-ink" />
            <input
              type="text"
              autoFocus
              value={query}
              onChange={(e) => {
                const val = e.target.value;
                setQuery(val);
                if (/^[A-Za-z]{3}$/.test(val.trim())) {
                  onSelect(val.trim().toUpperCase(), val.trim().toUpperCase());
                } else if (!val.trim()) {
                  onSelect("", "");
                }
              }}
              placeholder="Search city, airport, or 3-letter code"
              enterKeyHint="search"
              autoCapitalize="words"
              autoCorrect="off"
              spellCheck={false}
              className="w-full bg-transparent text-base font-semibold text-slate-900 outline-none placeholder:font-normal placeholder:text-slate-400"
            />
            {query && (
              <button
                type="button"
                aria-label="Clear search"
                onClick={() => {
                  setQuery("");
                  onSelect("", "");
                }}
                className="-my-2 -mr-2 ml-1 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-slate-400 transition hover:bg-slate-200/70 hover:text-slate-700"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
              {query.trim() ? "Matching Airports" : "Popular Airports"}
            </p>
            <div className="space-y-1.5">
              {matches.map((airport) => (
                <button
                  key={`m-${airport.IATA}-${airport.Airport_name}`}
                  type="button"
                  onClick={() => selectAirport(airport)}
                  className="flex min-h-[56px] w-full items-center justify-between rounded-2xl border border-slate-100 bg-slate-50/70 px-3.5 py-2.5 text-left transition active:bg-manzo-tint-blue"
                >
                  <div className="min-w-0 pr-3">
                    <p className="truncate text-sm font-semibold text-slate-900">
                      {airport.Location_served}
                    </p>
                    <p className="truncate text-xs text-slate-500">{airport.Airport_name}</p>
                  </div>
                  <span className="shrink-0 rounded-lg bg-white px-2.5 py-1 text-xs font-semibold text-manzo-blue-ink shadow-card">
                    {airport.IATA}
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
      </MobileSheet>
    </div>
  );
}

function getDefaultDate(daysFromNow: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysFromNow);
  return d.toISOString().split("T")[0];
}

export interface FlightSearchWidgetProps {
  initialTripType?: TripType;
  initialFrom?: string;
  initialTo?: string;
  initialDate?: string;
  initialReturnDate?: string;
  initialAdults?: number;
  initialChildren?: number;
  initialInfants?: number;
  initialCabin?: CabinClass;
  initialFlexible?: boolean;
  compact?: boolean;
}

export function FlightSearchWidget({
  initialTripType = "one-way",
  initialFrom = "LOS",
  initialTo = "ABV",
  initialDate,
  initialReturnDate,
  initialAdults = 1,
  initialChildren = 0,
  initialInfants = 0,
  initialCabin = "ECONOMY",
  initialFlexible = false,
  compact = false,
}: FlightSearchWidgetProps) {
  const router = useRouter();
  const { currency } = useCurrency();
  const today = useMemo(() => getDefaultDate(0), []);

  const [activeTab, setActiveTab] = useState<"flights" | "manage" | "checkin" | "service">("flights");
  const [serviceTab, setServiceTab] = useState<ServiceTabId>("hotels");
  const [tripType, setTripType] = useState<TripType>(initialTripType);
  const [flexible, setFlexible] = useState(initialFlexible);

  const [fromCode, setFromCode] = useState(initialFrom);
  const [fromLabel, setFromLabel] = useState(
    initialFrom === "LOS" ? "Lagos, Nigeria (LOS)" : initialFrom
  );
  const [toCode, setToCode] = useState(initialTo);
  const [toLabel, setToLabel] = useState(
    initialTo === "ABV" ? "Abuja, Nigeria (ABV)" : initialTo
  );
  const [departureDate, setDepartureDate] = useState(initialDate || getDefaultDate(7));
  const [returnDate, setReturnDate] = useState(initialReturnDate || getDefaultDate(14));

  const [legs, setLegs] = useState<FlightLegInput[]>([
    {
      id: 1,
      originLocationCode: initialFrom || "LOS",
      originLabel: initialFrom === "LOS" ? "Lagos, Nigeria (LOS)" : initialFrom,
      destinationLocationCode: initialTo || "ABV",
      destinationLabel: initialTo === "ABV" ? "Abuja, Nigeria (ABV)" : initialTo,
      departureDate: initialDate || getDefaultDate(7),
      travelClass: initialCabin,
    },
    {
      id: 2,
      originLocationCode: initialTo || "ABV",
      originLabel: initialTo === "ABV" ? "Abuja, Nigeria (ABV)" : initialTo,
      destinationLocationCode: "LHR",
      destinationLabel: "London, United Kingdom (LHR)",
      departureDate: getDefaultDate(14),
      travelClass: initialCabin,
    },
  ]);

  const [passengers, setPassengers] = useState<PassengerCounts>({
    adults: initialAdults,
    children: initialChildren,
    infants: initialInfants,
  });
  const [cabinClass, setCabinClass] = useState<CabinClass>(initialCabin);
  const [travelerOpen, setTravelerOpen] = useState(false);
  const [travelerMobileOpen, setTravelerMobileOpen] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [bookingRef, setBookingRef] = useState("");

  const travelerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (travelerRef.current && !travelerRef.current.contains(e.target as Node)) {
        setTravelerOpen(false);
      }
    };
    document.addEventListener("mousedown", handleOutside);
    return () => document.removeEventListener("mousedown", handleOutside);
  }, []);

  const totalTravelers = passengers.adults + passengers.children + passengers.infants;

  const cabinLabelMap: Record<CabinClass, string> = {
    ECONOMY: "Economy",
    PREMIUM_ECONOMY: "Premium Economy",
    BUSINESS: "Business",
    FIRST: "First",
  };

  const handleSwap = () => {
    setFromCode(toCode);
    setFromLabel(toLabel);
    setToCode(fromCode);
    setToLabel(fromLabel);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    if (tripType === "multi-city") {
      for (let i = 0; i < legs.length; i++) {
        const leg = legs[i];
        if (!leg.originLocationCode || !leg.destinationLocationCode || !leg.departureDate) {
          setErrorMsg(`Please complete origin, destination, and date for Flight ${i + 1}.`);
          return;
        }
        if (leg.originLocationCode === leg.destinationLocationCode) {
          setErrorMsg(`Flight ${i + 1} origin and destination cannot be the same.`);
          return;
        }
      }
      const params = new URLSearchParams({
        tripType: "multi-city",
        adults: String(passengers.adults),
        children: String(passengers.children),
        infants: String(passengers.infants),
        class: cabinClass,
        flexible: String(flexible),
        currency,
        legs: JSON.stringify(
          legs.map((l, idx) => ({
            id: idx + 1,
            originLocationCode: l.originLocationCode,
            destinationLocationCode: l.destinationLocationCode,
            departureDateTimeRange: l.departureDate,
          }))
        ),
      });
      router.push(`/results?${params.toString()}`);
      return;
    }

    if (!fromCode || !toCode) {
      setErrorMsg("Please select both a departure and arrival airport.");
      return;
    }
    if (fromCode === toCode) {
      setErrorMsg("Departure and arrival airports cannot be the same.");
      return;
    }
    if (!departureDate) {
      setErrorMsg("Please select a departure date.");
      return;
    }
    if (tripType === "round-trip" && (!returnDate || returnDate < departureDate)) {
      setErrorMsg("Return date must be on or after the departure date.");
      return;
    }

    const params = new URLSearchParams({
      tripType,
      from: fromCode,
      to: toCode,
      date: departureDate,
      adults: String(passengers.adults),
      children: String(passengers.children),
      infants: String(passengers.infants),
      class: cabinClass,
      flexible: String(flexible),
      currency,
    });
    if (tripType === "round-trip" && returnDate) {
      params.set("returnDate", returnDate);
    }

    router.push(`/results?${params.toString()}`);
  };

  const TravelerPanelBody = (onDone: () => void) => (
    <div className="space-y-4">
      {[
        { key: "adults" as const, label: "Adults", sub: "12+ years", min: 1, max: 9 },
        { key: "children" as const, label: "Children", sub: "2–11 years", min: 0, max: 8 },
        {
          key: "infants" as const,
          label: "Infants",
          sub: "Under 2 years",
          min: 0,
          max: passengers.adults,
        },
      ].map((row) => (
        <div key={row.key} className="flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold text-slate-900">{row.label}</p>
            <p className="text-xs text-slate-500">{row.sub}</p>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() =>
                setPassengers((p) => ({
                  ...p,
                  [row.key]: Math.max(row.min, p[row.key] - 1),
                }))
              }
              aria-label={`Decrease ${row.label}`}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-slate-200 text-base font-semibold text-slate-700 transition hover:bg-slate-100 active:bg-slate-200"
            >
              -
            </button>
            <span className="w-5 text-center text-sm font-bold tabular-nums">
              {passengers[row.key]}
            </span>
            <button
              type="button"
              onClick={() =>
                setPassengers((p) => ({
                  ...p,
                  [row.key]: Math.min(row.max, p[row.key] + 1),
                }))
              }
              aria-label={`Increase ${row.label}`}
              className="flex h-11 w-11 items-center justify-center rounded-full border border-slate-200 text-base font-semibold text-slate-700 transition hover:bg-slate-100 active:bg-slate-200"
            >
              +
            </button>
          </div>
        </div>
      ))}

      <div className="border-t border-slate-100 pt-3">
        <label
          htmlFor="cabin-select-widget"
          className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500"
        >
          Cabin Class
        </label>
        <select
          id="cabin-select-widget"
          value={cabinClass}
          onChange={(e) => setCabinClass(e.target.value as CabinClass)}
          className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-base md:text-sm font-semibold text-slate-900 outline-none focus:border-manzo-blue"
        >
          <option value="ECONOMY">Economy</option>
          <option value="PREMIUM_ECONOMY">Premium Economy</option>
          <option value="BUSINESS">Business</option>
          <option value="FIRST">First</option>
        </select>
      </div>

      <button
        type="button"
        onClick={onDone}
        className="pressable min-h-[44px] w-full rounded-xl bg-manzo-blue py-2.5 text-sm font-semibold text-white"
      >
        Done
      </button>
    </div>
  );

  return (
    <div
      id="flight-search"
      className={`w-full rounded-2xl border border-slate-200/90 bg-white text-slate-900 shadow-overlay ${
        compact ? "p-4 sm:p-5" : "p-4 sm:p-7"
      }`}
    >
      {/* Booking hub: product tabs (flights search live; other services go through the team) */}
      {!compact && (
        <div
          className="no-scrollbar -mx-4 -mt-1 mb-3 flex gap-1 overflow-x-auto border-b border-slate-100 px-3 sm:-mx-7 sm:mb-5 sm:px-6"
          role="tablist"
          aria-label="What would you like to book?"
        >
          {PRODUCT_TABS.map(({ id, label, Icon }) => {
            const selected = id === "flights" ? activeTab !== "service" : activeTab === "service" && serviceTab === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={selected}
                onClick={() => {
                  if (id === "flights") setActiveTab("flights");
                  else {
                    setServiceTab(id);
                    setActiveTab("service");
                  }
                }}
                className={`pressable relative flex min-h-[52px] min-w-[60px] flex-1 shrink-0 flex-col items-center justify-center gap-0.5 px-1.5 pb-1.5 pt-1 sm:flex-none sm:px-2.5 text-xs font-semibold transition sm:min-w-[84px] sm:text-sm ${
                  selected ? "text-manzo-blue-ink" : "text-slate-500 hover:text-slate-900"
                }`}
              >
                <Icon className="h-5 w-5" aria-hidden="true" />
                {label}
                <span
                  aria-hidden="true"
                  className={`absolute inset-x-2 bottom-0 h-0.5 rounded-full ${selected ? "bg-manzo-blue" : "bg-transparent"}`}
                />
              </button>
            );
          })}
        </div>
      )}

      {activeTab === "flights" && (
        <label className="mb-3 hidden min-h-[44px] cursor-pointer items-center gap-2 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold text-slate-700 transition hover:border-slate-300 sm:float-right sm:inline-flex">
          <input
            type="checkbox"
            checked={flexible}
            onChange={(e) => setFlexible(e.target.checked)}
            className="h-4 w-4 rounded border-slate-300 text-manzo-blue-ink focus:ring-manzo-blue"
          />
          Flexible dates
        </label>
      )}

      {activeTab === "service" && <ServicePanel id={serviceTab} />}

      {/* Tab 1: Live Flight Search */}
      {activeTab === "flights" && (
        <form onSubmit={handleSubmit} noValidate>
          {/* Trip Type Selector */}
          <div className="mb-3.5 grid grid-cols-3 gap-1 rounded-xl bg-slate-100/90 p-1 sm:mb-4 sm:inline-flex">
            {(
              [
                { id: "one-way", label: "One way" },
                { id: "round-trip", label: "Round trip" },
                { id: "multi-city", label: "Multi-city" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                aria-pressed={tripType === opt.id}
                onClick={() => setTripType(opt.id)}
                className={`pressable min-h-[44px] rounded-lg px-2.5 py-1.5 text-xs font-semibold transition sm:px-4 ${
                  tripType === opt.id
                    ? "bg-white text-manzo-navy shadow-card"
                    : "text-slate-600 hover:text-slate-950"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {tripType !== "multi-city" ? (
            <div className="grid grid-cols-1 gap-3 md:grid-cols-12 md:items-end">
              {/* Paired Origin + Destination boarding-card stack with seam-anchored Swap */}
              <div
                className={`relative grid grid-cols-1 gap-2 md:col-span-12 md:grid-cols-2 md:gap-2.5 ${
                  tripType === "round-trip" ? "lg:col-span-5" : "lg:col-span-6"
                }`}
              >
                <AirportInput
                  id="flight-from"
                  label="From"
                  placeholder="City or airport (e.g. LOS)"
                  code={fromCode}
                  displayValue={fromLabel}
                  onSelect={(c, l) => {
                    setFromCode(c);
                    setFromLabel(l);
                  }}
                />

                <button
                  type="button"
                  onClick={handleSwap}
                  aria-label="Swap departure and arrival airports"
                  className="pressable absolute right-3 top-1/2 z-10 inline-flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-600 shadow-card ring-2 ring-white transition hover:border-manzo-blue hover:text-manzo-blue-ink md:left-1/2 md:right-auto md:top-[calc(50%+10px)] lg:h-9 lg:w-9 md:-translate-x-1/2 md:-translate-y-1/2"
                >
                  <ArrowLeftRight className="h-4 w-4 rotate-90 md:rotate-0" />
                </button>

                <AirportInput
                  id="flight-to"
                  label="To"
                  placeholder="City or airport (e.g. ABV)"
                  code={toCode}
                  displayValue={toLabel}
                  onSelect={(c, l) => {
                    setToCode(c);
                    setToLabel(l);
                  }}
                />
              </div>

              {/* Dates */}
              <DateField
                mode={tripType === "round-trip" ? "range" : "single"}
                start={departureDate}
                end={returnDate}
                min={today}
                onChange={(start, end) => {
                  setDepartureDate(start);
                  if (tripType === "round-trip") setReturnDate(end);
                  else if (returnDate && start > returnDate) setReturnDate(start);
                }}
                startLabel="Departure"
                endLabel="Return"
                startId="flight-depart"
                endId="flight-return"
                sheetExtra={
                  <label className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 text-sm font-semibold text-slate-700">
                    <input
                      type="checkbox"
                      checked={flexible}
                      onChange={(e) => setFlexible(e.target.checked)}
                      className="h-5 w-5 rounded border-slate-300 text-manzo-blue-ink focus:ring-manzo-blue"
                    />
                    My dates are flexible
                  </label>
                }
                className={
                  tripType === "round-trip"
                    ? "grid grid-cols-2 gap-2.5 md:col-span-7 lg:col-span-4"
                    : "md:col-span-6 lg:col-span-3"
                }
              />

              {/* Travelers & Cabin */}
              <div
                ref={travelerRef}
                className={`relative ${
                  tripType === "round-trip" ? "md:col-span-5 lg:col-span-3" : "md:col-span-6 lg:col-span-3"
                }`}
              >
                <span className="mb-1 hidden text-xs font-semibold uppercase tracking-wider text-slate-500 md:block">
                  Travelers &amp; Class
                </span>
                <button
                  type="button"
                  onClick={() => {
                    if (typeof window !== "undefined" && window.innerWidth < 768) {
                      setTravelerMobileOpen(true);
                    } else {
                      setTravelerOpen((o) => !o);
                    }
                  }}
                  aria-label={`Travelers and class: ${totalTravelers} ${totalTravelers === 1 ? "traveler" : "travelers"}, ${cabinLabelMap[cabinClass]}`}
                  className="flex min-h-[56px] w-full items-center justify-between rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-left text-sm font-semibold text-slate-900 transition hover:border-slate-400 md:min-h-[48px] md:border-slate-200 md:bg-slate-50/80 md:py-2.5"
                >
                  <span className="flex min-w-0 items-center gap-2.5">
                    <Users className="h-4 w-4 shrink-0 text-manzo-blue-ink" />
                    <span className="min-w-0">
                      <span className="block text-caption font-semibold uppercase tracking-wider text-slate-500 md:hidden">
                        Travelers &amp; class
                      </span>
                      <span className="block truncate">
                        {totalTravelers} {totalTravelers === 1 ? "Traveler" : "Travelers"} ·{" "}
                        {cabinLabelMap[cabinClass]}
                      </span>
                    </span>
                  </span>
                  <ChevronDown className="ml-1 h-4 w-4 shrink-0 text-slate-400" />
                </button>

                {travelerOpen && (
                  <div className="absolute right-0 top-full z-50 mt-2 hidden w-72 rounded-2xl border border-slate-200 bg-white p-4 shadow-raised md:block">
                    {TravelerPanelBody(() => setTravelerOpen(false))}
                  </div>
                )}

                <MobileSheet
                  open={travelerMobileOpen}
                  onClose={() => setTravelerMobileOpen(false)}
                  title="Travelers & Cabin Class"
                >
                  {TravelerPanelBody(() => setTravelerMobileOpen(false))}
                </MobileSheet>
              </div>
            </div>
          ) : (
            /* Multi-city legs */
            <div className="space-y-3">
              {legs.map((leg, idx) => (
                <div
                  key={leg.id}
                  className="grid grid-cols-1 gap-3 rounded-2xl border border-slate-100 bg-slate-50/50 p-3.5 md:grid-cols-12 md:items-end"
                >
                  <div className="md:col-span-6 lg:col-span-4">
                    <AirportInput
                      id={`multi-from-${leg.id}`}
                      label={`Flight ${idx + 1} · From`}
                      placeholder="Origin airport"
                      code={leg.originLocationCode}
                      displayValue={leg.originLabel}
                      onSelect={(c, l) =>
                        setLegs((prev) =>
                          prev.map((item) =>
                            item.id === leg.id
                              ? { ...item, originLocationCode: c, originLabel: l }
                              : item
                          )
                        )
                      }
                    />
                  </div>
                  <div className="md:col-span-6 lg:col-span-4">
                    <AirportInput
                      id={`multi-to-${leg.id}`}
                      label={`Flight ${idx + 1} · To`}
                      placeholder="Destination airport"
                      code={leg.destinationLocationCode}
                      displayValue={leg.destinationLabel}
                      onSelect={(c, l) =>
                        setLegs((prev) =>
                          prev.map((item) =>
                            item.id === leg.id
                              ? { ...item, destinationLocationCode: c, destinationLabel: l }
                              : item
                          )
                        )
                      }
                    />
                  </div>
                  <DateField
                    mode="single"
                    start={leg.departureDate}
                    min={
                      idx > 0 && legs[idx - 1]?.departureDate > today
                        ? legs[idx - 1].departureDate
                        : today
                    }
                    onChange={(start) =>
                      setLegs((prev) =>
                        prev.map((item) =>
                          item.id === leg.id ? { ...item, departureDate: start } : item
                        )
                      )
                    }
                    startLabel="Departure Date"
                    startId={`multi-date-${leg.id}`}
                    className="md:col-span-10 lg:col-span-3"
                  />
                  <div className="flex items-center justify-end md:col-span-2 lg:col-span-1">
                    {legs.length > 2 && (
                      <button
                        type="button"
                        onClick={() =>
                          setLegs((prev) => prev.filter((item) => item.id !== leg.id))
                        }
                        aria-label={`Remove flight ${idx + 1}`}
                        className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-red-200 text-red-600 transition hover:bg-red-50"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>
                </div>
              ))}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                {legs.length < 5 ? (
                  <button
                    type="button"
                    onClick={() =>
                      setLegs((prev) => [
                        ...prev,
                        {
                          id: Date.now(),
                          originLocationCode: "",
                          originLabel: "",
                          destinationLocationCode: "",
                          destinationLabel: "",
                          departureDate: prev[prev.length - 1]?.departureDate || getDefaultDate(14),
                          travelClass: cabinClass,
                        },
                      ])
                    }
                    className="pressable inline-flex min-h-[44px] items-center gap-1.5 rounded-xl border border-manzo-blue/30 bg-manzo-tint-blue px-3.5 py-2 text-xs font-semibold text-manzo-blue-ink transition hover:bg-manzo-blue hover:text-white"
                  >
                    <Plus className="h-4 w-4" />
                    Add flight
                  </button>
                ) : (
                  <span />
                )}

                <select
                  value={cabinClass}
                  onChange={(e) => setCabinClass(e.target.value as CabinClass)}
                  aria-label="Cabin class"
                  className="min-h-[44px] rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-base md:text-xs font-semibold text-slate-800"
                >
                  <option value="ECONOMY">Economy</option>
                  <option value="PREMIUM_ECONOMY">Premium Economy</option>
                  <option value="BUSINESS">Business</option>
                  <option value="FIRST">First</option>
                </select>
              </div>
            </div>
          )}

          {errorMsg && (
            <div className="mt-3 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-700">
              <AlertCircle className="h-4 w-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="mt-4 flex flex-col gap-2 sm:mt-5 sm:flex-row-reverse sm:items-center sm:justify-between sm:gap-3 sm:border-t sm:border-slate-100 sm:pt-5">
            <button
              type="submit"
              className="pressable inline-flex min-h-[56px] w-full items-center justify-center gap-2 rounded-full bg-manzo-blue px-8 text-base font-semibold text-white shadow-raised shadow-manzo-blue/25 transition hover:bg-manzo-blue-dark sm:min-h-[52px] sm:w-auto"
            >
              <Search className="h-5 w-5" aria-hidden="true" />
              Search flights
            </button>
            <p className="text-center text-xs text-slate-500 sm:text-left">
              Live fares in <span className="font-semibold text-slate-700">{currency}</span> ·{" "}
              <Link href="/contact" className="-my-3.5 inline-block py-3.5 font-semibold text-manzo-blue-ink hover:underline">
                Need group or negotiated fares?
              </Link>
            </p>
          </div>
        </form>
      )}

      {/* Tab 2: Manage Booking */}
      {activeTab === "manage" && (
        <div className="rounded-2xl bg-manzo-tint-blue p-5 sm:p-6">
          <h3 className="text-base font-bold text-slate-900">
            Need to modify, cancel, or check an existing booking?
          </h3>
          <p className="mt-1.5 text-sm text-slate-600">
            Enter your booking reference below to reach our support team directly on WhatsApp or
            via our priority support form.
          </p>
          <div className="mt-4 flex flex-col gap-3 sm:flex-row">
            <input
              type="text"
              value={bookingRef}
              onChange={(e) => setBookingRef(e.target.value.toUpperCase())}
              placeholder="Booking reference (e.g. MNZ-12345)"
              className="min-h-[46px] flex-1 rounded-xl border border-slate-200 bg-white px-4 py-3 text-base md:text-sm font-semibold text-slate-900 outline-none focus:border-manzo-blue"
            />
            <a
              href={`${MANZO_CONTACT.whatsappHref}?text=${encodeURIComponent(
                `Hello Manzo Support, I need assistance with my booking${
                  bookingRef ? ` (Reference: ${bookingRef})` : ""
                }.`
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-emerald-800"
            >
              <MessageCircle className="h-4 w-4" />
              WhatsApp Support
            </a>
            <Link
              href={`/contact?topic=Existing+booking${
                bookingRef ? `&ref=${encodeURIComponent(bookingRef)}` : ""
              }`}
              className="pressable inline-flex min-h-[46px] items-center justify-center rounded-xl bg-manzo-blue px-5 py-3 text-sm font-semibold text-white transition hover:bg-manzo-blue-dark"
            >
              Submit Request
            </Link>
          </div>
        </div>
      )}

      {/* Tab 3: Check-in Guidance */}
      {activeTab === "checkin" && (
        <div className="rounded-2xl bg-manzo-tint-amber p-5 sm:p-6">
          <h3 className="text-base font-bold text-slate-900">Airport Check-in Guidelines</h3>
          <p className="mt-1.5 text-sm text-slate-700">
            Check-in opens <strong>3 hours before international</strong> flights and{" "}
            <strong>2 hours before domestic</strong> flights. Please ensure your passport is valid
            for at least 6 months beyond your return date.
          </p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Link
              href="/terms-and-conditions"
              className="inline-flex min-h-[44px] items-center rounded-xl bg-white px-4 py-2.5 text-xs font-semibold text-slate-800 shadow-card transition hover:bg-slate-50"
            >
              View Ticket &amp; Baggage Terms
            </Link>
            <a
              href={MANZO_CONTACT.whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl bg-manzo-navy px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-slate-800"
            >
              <MessageCircle className="h-3.5 w-3.5 text-manzo-amber" />
              Need Check-in Help? Chat on WhatsApp
            </a>
          </div>
        </div>
      )}
      {!compact && activeTab !== "service" && (
        <div className="mt-1 flex items-center justify-center gap-1 text-xs font-semibold text-slate-500 sm:justify-start">
          {activeTab !== "flights" && (
            <>
              <button type="button" onClick={() => setActiveTab("flights")} className="min-h-[44px] px-1 text-manzo-blue-ink hover:underline">
                Search flights
              </button>
              <span aria-hidden="true">·</span>
            </>
          )}
          {activeTab !== "manage" && (
            <button type="button" onClick={() => setActiveTab("manage")} className="inline-flex min-h-[44px] items-center gap-1 px-1 hover:text-slate-900">
              <Briefcase className="h-3.5 w-3.5" aria-hidden="true" />
              Manage a booking
            </button>
          )}
          {activeTab === "flights" && <span aria-hidden="true">·</span>}
          {activeTab !== "checkin" && (
            <button type="button" onClick={() => setActiveTab("checkin")} className="inline-flex min-h-[44px] items-center gap-1 px-1 hover:text-slate-900">
              <Clock className="h-3.5 w-3.5" aria-hidden="true" />
              Online check-in
            </button>
          )}
        </div>
      )}

    </div>
  );
}
