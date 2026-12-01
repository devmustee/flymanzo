import type { FlightItinerary, FlightOffer, FlightSearchPayload } from "@/types/flight";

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

export function getOfferCheckedBagWeight(offer: FlightOffer): number {
  const firstTraveler = offer.travelerPricings?.[0];
  const firstSegmentFare = firstTraveler?.fareDetailsBySegment?.[0];
  const bags = firstSegmentFare?.includedCheckedBags;
  if (!bags) return 0;
  if (typeof bags.weight === "number" && Number.isFinite(bags.weight)) {
    const unit = bags.weightUnit?.trim().toUpperCase();
    if (unit === "LB" || unit === "LBS" || unit === "POUND" || unit === "POUNDS") {
      return Math.round(bags.weight * 0.45359237);
    }
    return bags.weight;
  }
  if (typeof bags.quantity === "number" && bags.quantity > 0) {
    return bags.quantity * 23;
  }
  return 0;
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

export function getFlightClassSurcharge(
  travelClass?: string,
  passengerCount = 1
): number {
  const perPax = travelClass?.toUpperCase().includes("BUSINESS") ? 500000 : 100000;
  return perPax * Math.max(1, passengerCount);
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

export function formatShortDate(isoString?: string): string {
  if (!isoString) return "—";
  const d = new Date(isoString);
  if (Number.isNaN(d.getTime())) return isoString;
  return d.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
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
  overrides: { date?: string; returnDate?: string } = {}
): string {
  const tripType = payload.tripType || (payload.flightSearch.length > 1 ? "round-trip" : "one-way");
  const params = new URLSearchParams({
    tripType,
    adults: String(payload.passenger.adults),
    children: String(payload.passenger.children),
    infants: String(payload.passenger.infants),
    class: payload.passenger.travelClass,
    flexible: String(payload.flexible),
    currency: payload.currencyCode,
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
