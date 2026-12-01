import type { BookingSessionState } from "@/types/flight";
import { getItineraryStops, parseDurationToMinutes } from "@/lib/flight-utils";

/** What the confirmation page needs to draw the boarding-pass card, saved when tickets are issued. */
export interface ConfirmationSnapshot {
  issueId: string;
  reference?: string;
  /** Airline/GDS record locator, only when the issue response actually contains one. */
  pnr?: string;
  cabin?: string;
  totalPaid?: number;
  currency?: string;
  passengers: string[];
  itineraries: {
    from: string;
    to: string;
    departAt?: string;
    arriveAt?: string;
    carrier?: string;
    flightNumber?: string;
    durationMinutes: number;
    stops: number;
  }[];
}

const KEY = "manzo_last_confirmation";

/**
 * Look for a record locator in the issue-ticket response without assuming its exact shape:
 * explicit `pnr`/`bookingReference` fields first, then Amadeus-style `associatedRecords[].reference`.
 */
export function extractPnr(data: unknown): string | undefined {
  const isLocator = (v: unknown): v is string => typeof v === "string" && /^[A-Z0-9]{5,8}$/i.test(v.trim());
  const seen = new Set<unknown>();
  const queue: { value: unknown; depth: number }[] = [{ value: data, depth: 0 }];
  let associated: string | undefined;
  while (queue.length) {
    const { value, depth } = queue.shift()!;
    if (!value || typeof value !== "object" || seen.has(value) || depth > 5) continue;
    seen.add(value);
    const obj = value as Record<string, unknown>;
    for (const key of ["pnr", "PNR", "bookingReference", "recordLocator"]) {
      if (isLocator(obj[key])) return String(obj[key]).trim().toUpperCase();
    }
    if (Array.isArray(obj.associatedRecords) && !associated) {
      const ref = (obj.associatedRecords as Record<string, unknown>[]).find((r) => isLocator(r?.reference));
      if (ref) associated = String(ref.reference).trim().toUpperCase();
    }
    for (const child of Object.values(obj)) {
      if (child && typeof child === "object") queue.push({ value: child, depth: depth + 1 });
    }
  }
  return associated;
}

export function buildConfirmationSnapshot(
  state: BookingSessionState,
  opts: { issueId: string; reference?: string; pnr?: string; totalPaid?: number; currency?: string }
): ConfirmationSnapshot {
  const offer = state.selectedOffer;
  const passengers = (state.passengers || [])
    .map((p) => [p.title, p.firstName, p.middleName, p.lastName].map((x) => x?.trim()).filter(Boolean).join(" "))
    .filter(Boolean);
  return {
    issueId: opts.issueId,
    reference: opts.reference,
    pnr: opts.pnr,
    totalPaid: opts.totalPaid,
    currency: opts.currency,
    cabin:
      state.searchPayload?.passenger?.travelClass ||
      offer?.travelerPricings?.[0]?.fareDetailsBySegment?.[0]?.cabin,
    passengers,
    itineraries: (offer?.itineraries || []).map((it) => {
      const first = it.segments[0];
      const last = it.segments[it.segments.length - 1];
      return {
        from: first?.departure?.iataCode || "",
        to: last?.arrival?.iataCode || "",
        departAt: first?.departure?.at,
        arriveAt: last?.arrival?.at,
        carrier: first?.carrierCode ? state.dictionaries?.carriers?.[first.carrierCode] || first.carrierCode : undefined,
        flightNumber: first ? `${first.carrierCode}${first.number}` : undefined,
        durationMinutes: parseDurationToMinutes(it.duration),
        stops: getItineraryStops(it),
      };
    }),
  };
}

export function saveConfirmation(snapshot: ConfirmationSnapshot) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(snapshot));
  } catch {
    // Storage may be unavailable; the page falls back to the plain confirmation.
  }
}

export function loadConfirmation(issueId: string): ConfirmationSnapshot | null {
  try {
    const raw = sessionStorage.getItem(KEY);
    if (!raw) return null;
    const snap = JSON.parse(raw) as ConfirmationSnapshot;
    return snap.issueId === issueId ? snap : null;
  } catch {
    return null;
  }
}

/**
 * Calendar file (.ics) with one event per flight. GDS times are local airport times with no zone, so they are
 * written as "floating" times and the description says so; no network or backend needed.
 */
export function buildConfirmationIcs(snap: ConfirmationSnapshot, bookedWith: string): string | null {
  const toIcs = (iso?: string) => {
    const m = iso && /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(iso);
    return m ? `${m[1]}${m[2]}${m[3]}T${m[4]}${m[5]}00` : null;
  };
  const esc = (t: string) => t.replace(/\\/g, "\\\\").replace(/[,;]/g, (c) => `\\${c}`).replace(/\n/g, "\\n");
  const stamp = new Date().toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  const ref = snap.pnr ? `Booking ref (PNR): ${snap.pnr}` : `Ticket ID: ${snap.issueId}`;

  const events = snap.itineraries
    .map((it, i) => {
      const start = toIcs(it.departAt);
      if (!start) return null;
      const end = toIcs(it.arriveAt) ?? start;
      const title = `Flight ${it.from} → ${it.to}${it.flightNumber ? ` (${it.flightNumber})` : ""}`;
      const desc = [
        ref,
        it.carrier ? `Airline: ${it.carrier}` : "",
        snap.passengers.length ? `Passengers: ${snap.passengers.join(", ")}` : "",
        "Times are local airport times.",
        `Booked with ${bookedWith}`,
      ]
        .filter(Boolean)
        .join("\n");
      return [
        "BEGIN:VEVENT",
        `UID:${snap.issueId}-${i}@flymanzo`,
        `DTSTAMP:${stamp}`,
        `DTSTART:${start}`,
        `DTEND:${end}`,
        `SUMMARY:${esc(title)}`,
        `LOCATION:${esc(`${it.from} airport`)}`,
        `DESCRIPTION:${esc(desc)}`,
        "END:VEVENT",
      ].join("\r\n");
    })
    .filter(Boolean);

  if (events.length === 0) return null;
  return ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Fly Manzo//Booking//EN", "CALSCALE:GREGORIAN", ...events, "END:VCALENDAR", ""].join("\r\n");
}
