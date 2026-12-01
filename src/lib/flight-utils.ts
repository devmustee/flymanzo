import type { FlightItinerary, FlightOffer, FlightSearchPayload } from "@/types/flight";
import { SERVICE_CHARGE_PER_PASSENGER } from "@/lib/manzo-data";

const ISO_DURATION_REGEX = /PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/i;

export function parseDurationToMinutes(duration?: string): number {
  if (!duration) return 0;
  const match = duration.match(ISO_DURATION_REGEX);
  if (!match) return 0;
  const hours = match[1] ? Number(match[1]) : 0;
  const minutes = match[2] ? Number(match[2]) : 0;
  const seconds = match[3] ? Number(match[3]) : 0;
  const total = hours * 60 + minutes + seconds / 60;
  return Number.isFinite(total) ? total : 0;
}

export function formatDurationMinutes(minutes: number): string {
  if (!Number.isFinite(minutes) || minutes <= 0) return "—";
  const rounded = Math.round(minutes);
  const h = Math.floor(rounded / 60);
  const m = rounded % 60;
  if (h === 0) return `${m}m`;
  if (m === 0) return `${h}h`;
  return `${h}h ${m}m`;
}

export function getItineraryStops(itinerary: FlightItinerary): number {
  if (!itinerary.segments || itinerary.segments.length === 0) return 0;
  const segmentConnections = Math.max(0, itinerary.segments.length - 1);
  const technicalStops = itinerary.segments.reduce(
    (sum, seg) => sum + (typeof seg.numberOfStops === "number" ? seg.numberOfStops : 0),
    0
  );
  return segmentConnections + technicalStops;
}

export function getOfferTotalDuration(offer: FlightOffer): number {
  return offer.itineraries.reduce(
    (sum, it) => sum + parseDurationToMinutes(it.duration),
    0
  );
}

export function getOfferPrice(offer: FlightOffer): number {
  const raw = offer.price?.grandTotal ?? offer.price?.total ?? offer.price?.base;
  const num = Number(raw);
  return Number.isFinite(num) ? num : Infinity;
}

export interface CheckedBaggage {
  /** The fare says something about checked bags (even "none"). */
  known: boolean;
  /** At least one checked bag is included. */
  included: boolean;
  quantity?: number;
  /** Only when the airline states a weight; never assumed. */
  weightKg?: number;
}

/** Checked-bag allowance exactly as the fare states it: no assumed weights. */
export function getOfferCheckedBaggage(offer: FlightOffer): CheckedBaggage {
  const bags = offer.travelerPricings?.[0]?.fareDetailsBySegment?.[0]?.includedCheckedBags;
  if (!bags) return { known: false, included: false };
  const quantity = typeof bags.quantity === "number" && Number.isFinite(bags.quantity) ? bags.quantity : undefined;
  let weightKg: number | undefined;
  if (typeof bags.weight === "number" && Number.isFinite(bags.weight) && bags.weight > 0) {
    const unit = bags.weightUnit?.trim().toUpperCase();
    weightKg =
      unit === "LB" || unit === "LBS" || unit === "POUND" || unit === "POUNDS"
        ? Math.round(bags.weight * 0.45359237)
        : bags.weight;
  }
  const known = quantity !== undefined || weightKg !== undefined || bags.weight === 0;
  const included = (quantity ?? 0) > 0 || (weightKg ?? 0) > 0;
  return { known, included, quantity, weightKg };
}

/** Stated checked-bag weight in kg, or 0 when the fare gives no weight. */
export function getOfferCheckedBagWeight(offer: FlightOffer): number {
  return getOfferCheckedBaggage(offer).weightKg ?? 0;
}

/**
 * Human label for the allowance, or null when the fare doesn't say (show nothing rather than guess).
 * `short` is for chips ("23kg bag", "1 checked bag"), long for detail rows ("23kg checked").
 */
export function formatCheckedBaggage(b: CheckedBaggage, style: "short" | "long" = "short"): string | null {
  if (!b.known) return null;
  if (!b.included) return "No checked bag";
  const q = b.quantity && b.quantity > 1 ? b.quantity : undefined;
  if (b.weightKg) {
    if (q) return `${q} × ${b.weightKg}kg ${style === "short" ? "bags" : "checked"}`;
    return style === "short" ? `${b.weightKg}kg bag` : `${b.weightKg}kg checked`;
  }
  const n = b.quantity ?? 1;
  return `${n} checked ${n === 1 ? "bag" : "bags"}`;
}

export function getOfferDepartureMinutes(offer: FlightOffer): number {
  const firstSeg = offer.itineraries?.[0]?.segments?.[0];
  if (!firstSeg?.departure?.at) return 0;
  const d = new Date(firstSeg.departure.at);
  if (Number.isNaN(d.getTime())) return 0;
  return d.getHours() * 60 + d.getMinutes();
}

export function extractAirlineCodes(offer: FlightOffer): string[] {
  const codes = new Set<string>();
  offer.validatingAirlineCodes?.forEach((c) => {
    if (c) codes.add(c);
  });
  offer.itineraries.forEach((it) => {
    it.segments.forEach((seg) => {
      if (seg.operating?.carrierCode) codes.add(seg.operating.carrierCode);
      if (seg.carrierCode) codes.add(seg.carrierCode);
    });
  });
  return Array.from(codes);
}

export interface ServiceCharge {
  currency: string;
  perPassenger: number;
  passengers: number;
  total: number;
}

/**
 * Manzo's service charge for a booking, or null when no approved amount exists for this currency
 * (online payment must then be unavailable; never add a naira figure to a foreign-currency total).
 */
export function getServiceCharge(
  travelClass: string | undefined,
  passengerCount: number,
  currency: string
): ServiceCharge | null {
  const rates = SERVICE_CHARGE_PER_PASSENGER[currency?.toUpperCase()];
  if (!rates) return null;
  const perPassenger = travelClass?.toUpperCase().includes("BUSINESS") ? rates.business : rates.standard;
  const passengers = Math.max(1, passengerCount);
  return { currency: currency.toUpperCase(), perPassenger, passengers, total: perPassenger * passengers };
}

export function formatCurrency(amount: number, currency = "NGN"): string {
  if (!Number.isFinite(amount)) return `${currency} —`;
  try {
    return new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  } catch {
    return `${currency} ${amount.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  }
}

export function formatTime(isoString?: string): string {
  if (!isoString) return "—";
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return isoString;
  return d.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}

const TRIP_WEEKDAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const TRIP_MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/**
 * The one date format for trips: "Sun, 6 Dec" (day before month, as Nigerian travellers read it).
 * Uses the date part exactly as written, which for flights is the airport's local date, so the
 * viewer's own time zone can never shift it to the day before.
 */
export function formatTripDate(isoString?: string): string {
  if (!isoString) return "—";
  const match = /^(\d{4})-(\d{2})-(\d{2})/.exec(isoString);
  if (!match) return isoString;
  const [, y, m, d] = match.map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  // Reject impossible dates (e.g. 2026-02-29) instead of letting them roll into the next month.
  if (date.getUTCMonth() !== m - 1 || date.getUTCDate() !== d) return isoString;
  return `${TRIP_WEEKDAYS[date.getUTCDay()]}, ${d} ${TRIP_MONTHS[m - 1]}`;
}

/** @deprecated Kept for existing callers; same output as `formatTripDate`. */
export function formatShortDate(isoString?: string): string {
  return formatTripDate(isoString);
}

export function getAirlineLogoUrl(iataCode?: string): string {
  if (!iataCode) return "";
  return `https://images.wakanow.com/Images/flight-logos/${iataCode.toUpperCase()}.gif`;
}

export function getFutureDateString(daysFromNow = 7): string {
  const d = new Date();
  d.setDate(d.getDate() + daysFromNow);
  return d.toISOString().split("T")[0];
}

/** Shift an ISO `YYYY-MM-DD` date by whole days (UTC maths, so no time-zone drift). */
export function shiftISODate(iso: string, days: number): string {
  const [y, m, d] = iso.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d + days));
  return date.toISOString().slice(0, 10);
}

/** Rebuild the `/results` URL for a search payload (the same params the search widget writes). */
export function buildResultsHref(
  payload: FlightSearchPayload,
  overrides: { date?: string; returnDate?: string; currencyCode?: string } = {}
): string {
  const tripType = payload.tripType || (payload.flightSearch.length > 1 ? "round-trip" : "one-way");
  const params = new URLSearchParams({
    tripType,
    adults: String(payload.passenger.adults),
    children: String(payload.passenger.children),
    infants: String(payload.passenger.infants),
    class: payload.passenger.travelClass,
    flexible: String(payload.flexible),
    currency: overrides.currencyCode || payload.currencyCode,
  });
  if (tripType === "multi-city") {
    params.set("legs", JSON.stringify(payload.flightSearch));
    return `/results?${params.toString()}`;
  }
  const first = payload.flightSearch[0];
  params.set("from", first?.originLocationCode || "");
  params.set("to", first?.destinationLocationCode || "");
  params.set("date", overrides.date || first?.departureDateTimeRange || "");
  const ret = overrides.returnDate || payload.returnDate || payload.flightSearch[1]?.departureDateTimeRange;
  if (tripType === "round-trip" && ret) params.set("returnDate", ret);
  return `/results?${params.toString()}`;
}

/** wa.me link with a prefilled message. */
export function buildWhatsAppHref(baseHref: string, message: string): string {
  return `${baseHref}?text=${encodeURIComponent(message)}`;
}

/** WhatsApp text describing a chosen offer, so the travel desk can book the exact same flight. */
export function describeOfferForWhatsApp(
  offer: FlightOffer,
  carriers: Record<string, string> | undefined,
  passengerCount: number
): string {
  const legs = offer.itineraries
    .map((it) => {
      const a = it.segments[0];
      const b = it.segments[it.segments.length - 1];
      const carrier = a?.carrierCode ? carriers?.[a.carrierCode] || a.carrierCode : "";
      return `${a?.departure?.iataCode}→${b?.arrival?.iataCode} ${formatTripDate(a?.departure?.at)} ${formatTime(
        a?.departure?.at
      )} ${carrier} ${[a?.carrierCode, a?.number].filter(Boolean).join(" ")}`.trim();
    })
    .join("; ");
  return `Hello Manzo, I'd like to book this flight: ${legs}. Fare shown: ${formatCurrency(
    getOfferPrice(offer),
    offer.price?.currency || "NGN"
  )} for ${passengerCount} passenger${passengerCount === 1 ? "" : "s"}.`;
}
