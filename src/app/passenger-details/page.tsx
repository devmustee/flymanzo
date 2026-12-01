"use client";

import React, { Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronDown,
  Loader2,
  Lock,
  Shield,
  UserCheck,
} from "lucide-react";
import { BookingStepper } from "@/components/BookingStepper";
import { CheckoutSkeleton } from "@/components/RouteSkeletons";
import { BookingSessionMissing } from "@/components/BookingSessionMissing";
import { useKeepFocusedFieldVisible, useKeyboardOpen } from "@/hooks/useKeyboardOpen";
import { FLIGHT_EXTRAS, PHONE_COUNTRY_CODES } from "@/lib/manzo-data";
import {
  formatCurrency,
  formatShortDate,
  formatTime,
  getServiceCharge,
  buildResultsHref,
  describeOfferForWhatsApp,
  getOfferPrice,
} from "@/lib/flight-utils";
import type {
  BookingSessionState,
  PassengerFormEntry,
} from "@/types/flight";
import { buttonClass } from "@/components/ui";

function buildInitialPassengers(state: BookingSessionState): PassengerFormEntry[] {
  const counts = state.searchPayload?.passenger || {
    adults: 1,
    children: 0,
    infants: 0,
  };

  if (state.passengers && state.passengers.length > 0) {
    return state.passengers;
  }

  const list: PassengerFormEntry[] = [];
  let idx = 1;

  for (let i = 0; i < (counts.adults || 1); i++) {
    list.push({
      id: String(idx),
      label: `Adult ${i + 1}`,
      travelerType: "ADULT",
      gender: "Male",
      title: "Mr",
      firstName: "",
      middleName: "",
      lastName: "",
      dateOfBirth: "",
      passportNumber: "",
      phoneCode: "+234",
      phoneNumber: "",
      email: "",
    });
    idx++;
  }

  for (let i = 0; i < (counts.children || 0); i++) {
    list.push({
      id: String(idx),
      label: `Child ${i + 1} (2–11 yrs)`,
      travelerType: "CHILD",
      gender: "Male",
      title: "Master",
      firstName: "",
      middleName: "",
      lastName: "",
      dateOfBirth: "",
      passportNumber: "",
      phoneCode: "+234",
      phoneNumber: "",
      email: "",
    });
    idx++;
  }

  for (let i = 0; i < (counts.infants || 0); i++) {
    list.push({
      id: String(idx),
      label: `Infant ${i + 1} (<2 yrs)`,
      travelerType: "INFANT",
      gender: "Male",
      title: "Master",
      firstName: "",
      middleName: "",
      lastName: "",
      dateOfBirth: "",
      passportNumber: "",
      phoneCode: "+234",
      phoneNumber: "",
      email: "",
    });
    idx++;
  }

  return list;
}

type RequiredField = "firstName" | "lastName" | "passportNumber" | "email";
type PassengerErrors = Partial<Record<RequiredField, string>>;

const REQUIRED_FIELDS: RequiredField[] = ["firstName", "lastName", "passportNumber", "email"];

const FIELD_LABELS: Record<RequiredField, string> = {
  firstName: "first name",
  lastName: "last name",
  passportNumber: "passport number",
  email: "email address",
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validatePassenger(p: PassengerFormEntry): PassengerErrors {
  const errors: PassengerErrors = {};
  if (!p.firstName.trim()) errors.firstName = "Enter the first name exactly as on the passport.";
  if (!p.lastName.trim()) errors.lastName = "Enter the last name exactly as on the passport.";
  if (!p.passportNumber.trim()) errors.passportNumber = "Enter the passport number.";
  if (!p.email.trim()) errors.email = "Enter an email address for the e-ticket.";
  else if (!EMAIL_PATTERN.test(p.email.trim()))
    errors.email = "Enter a valid email, like name@example.com.";
  return errors;
}

const fieldId = (idx: number, field: keyof PassengerFormEntry) => `pax-${idx}-${field}`;

const inputClass = (hasError: boolean) =>
  `min-h-[46px] w-full rounded-xl border px-3.5 py-2.5 text-base md:text-sm font-medium text-slate-900 outline-none transition focus:bg-white ${
    hasError
      ? "border-red-400 bg-red-50/40 focus:border-red-500"
      : "border-slate-200 bg-slate-50 focus:border-manzo-blue"
  }`;

const DOB_MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/**
 * Date of birth as day / month / year selects: the same on every phone, fast for birth years, and never
 * an impossible date. Emits "yyyy-mm-dd" once all three are set, "" otherwise.
 */
function DobField({ id, value, onChange }: { id: string; value: string; onChange: (iso: string) => void }) {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  const [parts, setParts] = useState({ d: m ? String(+m[3]) : "", mo: m ? String(+m[2]) : "", y: m ? m[1] : "" });
  const thisYear = new Date().getFullYear();
  const daysIn = parts.y && parts.mo ? new Date(+parts.y, +parts.mo, 0).getDate() : 31;

  const update = (next: typeof parts) => {
    if (next.d && +next.d > (next.y && next.mo ? new Date(+next.y, +next.mo, 0).getDate() : 31)) next = { ...next, d: "" };
    setParts(next);
    onChange(
      next.d && next.mo && next.y
        ? `${next.y}-${next.mo.padStart(2, "0")}-${next.d.padStart(2, "0")}`
        : ""
    );
  };

  const cls = inputClass(false).replace("px-3.5", "px-2.5");
  return (
    <div className="grid grid-cols-[1fr_1.2fr_1.3fr] gap-2" role="group" aria-labelledby={`${id}-label`}>
      <select id={id} aria-label="Day" value={parts.d} onChange={(e) => update({ ...parts, d: e.target.value })} className={cls}>
        <option value="">Day</option>
        {Array.from({ length: daysIn }, (_, i) => (
          <option key={i + 1} value={String(i + 1)}>
            {i + 1}
          </option>
        ))}
      </select>
      <select aria-label="Month" value={parts.mo} onChange={(e) => update({ ...parts, mo: e.target.value })} className={cls}>
        <option value="">Month</option>
        {DOB_MONTHS.map((name, i) => (
          <option key={name} value={String(i + 1)}>
            {name}
          </option>
        ))}
      </select>
      <select aria-label="Year" value={parts.y} onChange={(e) => update({ ...parts, y: e.target.value })} className={cls}>
        <option value="">Year</option>
        {Array.from({ length: 121 }, (_, i) => String(thisYear - i)).map((y) => (
          <option key={y} value={y}>
            {y}
          </option>
        ))}
      </select>
    </div>
  );
}

function Field({
  id,
  label,
  required,
  error,
  children,
}: {
  id: string;
  label: string;
  required?: boolean;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div data-field>
      <label
        id={`${id}-label`}
        htmlFor={id}
        className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500"
      >
        {label}
        {required && " *"}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="mt-1.5 flex items-start gap-1 text-xs font-semibold text-red-600">
          <AlertCircle className="mt-px h-3.5 w-3.5 shrink-0" />
          {error}
        </p>
      )}
    </div>
  );
}

function PassengerDetailsContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const offerId = searchParams.get("offerId") || "";

  const [bookingState, setBookingState] = useState<BookingSessionState | null>(null);
  const [passengers, setPassengers] = useState<PassengerFormEntry[]>([]);
  const [selectedExtraIds, setSelectedExtraIds] = useState<string[]>([]);
  const [agreedTerms, setAgreedTerms] = useState(false);
  const [confirmedAccuracy, setConfirmedAccuracy] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [mobileSummaryOpen, setMobileSummaryOpen] = useState(false);
  const [openIdx, setOpenIdx] = useState<number | null>(0);
  const [touched, setTouched] = useState<Set<string>>(() => new Set());
  const [showAllErrors, setShowAllErrors] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const errorSummaryRef = useRef<HTMLDivElement>(null);
  const keyboardOpen = useKeyboardOpen();
  useKeepFocusedFieldVisible(formRef);

  useEffect(() => {
    queueMicrotask(() => {
      try {
        const raw = sessionStorage.getItem("manzo_booking_state");
        if (raw) {
          const parsed = JSON.parse(raw) as BookingSessionState;
          setBookingState(parsed);
          const initial = buildInitialPassengers(parsed);
          setPassengers(initial);
          // Resume a saved draft at the first passenger that still needs details.
          const firstIncomplete = initial.findIndex(
            (p) => Object.keys(validatePassenger(p)).length > 0
          );
          if (firstIncomplete > 0) setOpenIdx(firstIncomplete);
          if (parsed.selectedExtraIds) {
            setSelectedExtraIds(parsed.selectedExtraIds);
          }
        }
      } catch {
        // Ignore storage errors
      } finally {
        setLoaded(true);
      }
    });
  }, []);

  const offer = bookingState?.selectedOffer;
  const currency = offer?.price?.currency || bookingState?.currency || "NGN";
  const travelClass =
    bookingState?.searchPayload?.passenger?.travelClass ||
    offer?.travelerPricings?.[0]?.fareDetailsBySegment?.[0]?.cabin ||
    "ECONOMY";

  const baseFare = offer ? getOfferPrice(offer) : 0;
  // null = no approved service charge in this currency, so online payment isn't offered.
  const serviceCharge = useMemo(
    () => getServiceCharge(travelClass, passengers.length || 1, currency),
    [travelClass, passengers.length, currency],
  );
  const surcharge = serviceCharge?.total ?? 0;
  const extrasTotal = useMemo(
    () =>
      FLIGHT_EXTRAS.filter((e) => selectedExtraIds.includes(e.id)).reduce(
        (sum, e) => sum + e.price,
        0
      ),
    [selectedExtraIds]
  );
  const grandTotal = baseFare + surcharge + extrasTotal;

  const passengerErrors = useMemo(() => passengers.map(validatePassenger), [passengers]);
  const passengersValid = passengerErrors.every((e) => Object.keys(e).length === 0);
  const isFormValid =
    passengers.length > 0 && passengersValid && agreedTerms && confirmedAccuracy;

  // Keep in-progress passenger details in the session so a reload or back-navigation keeps them.
  useEffect(() => {
    if (!loaded || !bookingState) return;
    try {
      sessionStorage.setItem(
        "manzo_booking_state",
        JSON.stringify({ ...bookingState, passengers, selectedExtraIds })
      );
    } catch {
      // Ignore storage errors (private mode, quota)
    }
  }, [loaded, bookingState, passengers, selectedExtraIds]);

  const markTouched = (idx: number, field: RequiredField) =>
    setTouched((prev) => {
      const key = `${idx}.${field}`;
      if (prev.has(key)) return prev;
      const next = new Set(prev);
      next.add(key);
      return next;
    });

  const errorFor = (idx: number, field: RequiredField) =>
    showAllErrors || touched.has(`${idx}.${field}`) ? passengerErrors[idx]?.[field] : undefined;

  const passengerNeedsAttention = (idx: number) =>
    REQUIRED_FIELDS.some((f) => errorFor(idx, f));

  const focusField = useCallback((id: string) => {
    // Wait for the accordion panel to render before focusing.
    window.requestAnimationFrame(() => {
      const el = document.getElementById(id);
      if (!el) return;
      el.focus({ preventScroll: true });
      el.closest("[data-field]")?.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  }, []);

  const goToNextPassenger = (idx: number) => {
    REQUIRED_FIELDS.forEach((f) => markTouched(idx, f));
    const firstInvalid = REQUIRED_FIELDS.find((f) => passengerErrors[idx]?.[f]);
    if (firstInvalid) {
      focusField(fieldId(idx, firstInvalid));
      return;
    }
    const nextIdx = idx + 1;
    setOpenIdx(nextIdx);
    window.requestAnimationFrame(() => {
      document
        .getElementById(`pax-card-${nextIdx}`)
        ?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  };

  // Make the keyboard's Enter/Next key move to the next field instead of submitting the form.
  const handleFormKeyDown = (e: React.KeyboardEvent<HTMLFormElement>) => {
    if (e.key !== "Enter") return;
    const target = e.target as HTMLElement;
    if (!(target instanceof HTMLInputElement)) return;
    if (["checkbox", "radio", "submit", "button"].includes(target.type)) return;
    e.preventDefault();
    const fields = Array.from(
      formRef.current?.querySelectorAll<HTMLElement>(
        "input:not([type=hidden]):not([type=checkbox]):not([type=radio]), textarea"
      ) ?? []
    ).filter((el) => el.offsetParent !== null);
    const next = fields[fields.indexOf(target) + 1];
    const paxIdx = Number(target.closest<HTMLElement>("[data-pax]")?.dataset.pax ?? -1);
    const nextPaxIdx = Number(next?.closest<HTMLElement>("[data-pax]")?.dataset.pax ?? -1);
    if (paxIdx >= 0 && nextPaxIdx !== paxIdx && paxIdx < passengers.length - 1) {
      goToNextPassenger(paxIdx);
    } else if (next) {
      next.focus();
    } else {
      target.blur();
    }
  };

  const updatePassenger = (
    idx: number,
    field: keyof PassengerFormEntry,
    value: string
  ) => {
    setPassengers((prev) =>
      prev.map((p, i) => (i === idx ? { ...p, [field]: value } : p))
    );
  };

  const toggleExtra = (id: string) => {
    setSelectedExtraIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!offer || submitting) return;

    if (!isFormValid) {
      setShowAllErrors(true);
      const badIdx = passengerErrors.findIndex((errs) => Object.keys(errs).length > 0);
      if (badIdx >= 0) setOpenIdx(badIdx);
      // Move focus to the error summary (not a field), so no keyboard pops up over it.
      window.requestAnimationFrame(() => {
        const summary = errorSummaryRef.current;
        summary?.focus({ preventScroll: true });
        summary?.scrollIntoView({ behavior: "smooth", block: "start" });
      });
      return;
    }

    setSubmitting(true);
    setErrorMsg(null);

    try {
      const selectedExtras = FLIGHT_EXTRAS.filter((x) =>
        selectedExtraIds.includes(x.id)
      );

      const travelers = passengers.map((p, idx) => {
        const firstAndMiddle = p.middleName.trim()
          ? `${p.firstName.trim()} ${p.middleName.trim()}`
          : p.firstName.trim();
        const callingCode = p.phoneCode.replace(/\D+/g, "");
        const phoneDigits = p.phoneNumber.replace(/\D+/g, "");

        return {
          id: String(idx + 1),
          dateOfBirth: p.dateOfBirth.trim() || null,
          name: {
            firstName: firstAndMiddle,
            lastName: p.lastName.trim(),
          },
          gender: p.gender.trim().toUpperCase() || "UNSPECIFIED",
          contact: {
            emailAddress: p.email.trim(),
            phones: phoneDigits
              ? [
                  {
                    deviceType: "MOBILE",
                    countryCallingCode: callingCode,
                    number: phoneDigits,
                  },
                ]
              : [],
          },
        };
      });

      const ticketPayload = {
        flight: offer,
        travelers,
        littelFlightInfo: [
          {
            dictionaries: bookingState?.dictionaries || {},
          },
        ],
      };

      const res = await fetch("/api/flights/reserve-ticket", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(ticketPayload),
      });

      const data = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(
          data?.error || "Unable to reserve your ticket right now. Please try again."
        );
      }

      const updatedState: BookingSessionState = {
        ...bookingState!,
        passengers,
        selectedExtras,
        selectedExtraIds,
        reservedId: data?.reservedId,
        currency,
      };
      sessionStorage.setItem("manzo_booking_state", JSON.stringify(updatedState));

      const targetId = offer.id || offerId;
      const qs = new URLSearchParams();
      if (targetId) qs.set("offerId", targetId);
      if (data?.reservedId) qs.set("reservedId", data.reservedId);
      router.push(`/overviewAndpayment?${qs.toString()}`);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : "Something went wrong while reserving your booking."
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (!loaded) return <CheckoutSkeleton step={2} />;

  if (!offer) {
    return (
      <BookingSessionMissing
        title="No flight selected"
        body="Search for a flight and choose an offer before entering passenger details. If your session ended mid-booking, our team can finish it with you."
      />
    );
  }

  if (!serviceCharge) {
    return (
      <BookingSessionMissing
        title={`Online payment isn't available in ${currency} yet`}
        body={`Our team can book this exact flight for you in ${currency}, or you can search again in naira and pay online. Nothing has been charged.`}
        actionHref={
          bookingState?.searchPayload
            ? buildResultsHref(bookingState.searchPayload, { currencyCode: "NGN" })
            : "/#flight-search"
        }
        actionLabel="Search again in NGN"
        whatsappLabel="Book this flight with our team"
        whatsappMessage={describeOfferForWhatsApp(
          offer,
          bookingState?.dictionaries?.carriers,
          passengers.length || 1,
        )}
      />
    );
  }


  // One line per passenger (listing what's missing) keeps the summary short on phones.
  const errorSummary: { id: string; text: string; idx: number | null }[] = showAllErrors
    ? [
        ...passengers.flatMap((_, idx) => {
          const missing = REQUIRED_FIELDS.filter((f) => passengerErrors[idx]?.[f]);
          if (missing.length === 0) return [];
          return [
            {
              id: fieldId(idx, missing[0]),
              text: `Passenger ${idx + 1}: ${missing.map((f) => FIELD_LABELS[f]).join(", ")}`,
              idx,
            },
          ];
        }),
        ...(!agreedTerms
          ? [{ id: "agree-terms", text: "Accept the Terms & Conditions", idx: null }]
          : []),
        ...(!confirmedAccuracy
          ? [{ id: "confirm-accuracy", text: "Confirm the passenger details are correct", idx: null }]
          : []),
      ]
    : [];

  const firstSeg = offer?.itineraries?.[0]?.segments?.[0];
  const lastIt = offer?.itineraries?.[offer.itineraries.length - 1];
  const lastSeg = lastIt?.segments?.[lastIt.segments.length - 1];

  return (
    <div className="min-h-dvh bg-surface-page pb-28 pt-6 sm:pt-8 lg:pb-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <BookingStepper currentStep={2} />

        {/* Mobile Collapsible Trip & Price Summary (<lg) */}
        {firstSeg && lastSeg && (
          <div className="mb-5 rounded-2xl border border-slate-200 bg-white shadow-card lg:hidden">
            <button
              type="button"
              onClick={() => setMobileSummaryOpen((o) => !o)}
              className="flex min-h-[56px] w-full items-center justify-between px-4 py-3 text-left"
              aria-expanded={mobileSummaryOpen}
            >
              <div>
                <p className="text-sm font-semibold text-slate-900">
                  {firstSeg.departure.iataCode} → {lastSeg.arrival.iataCode} ·{" "}
                  <span className="text-manzo-blue-ink tabular-nums">
                    {formatCurrency(grandTotal, currency)}
                  </span>
                </p>
                <p className="text-xs text-slate-500">
                  {formatShortDate(firstSeg.departure.at)} · {passengers.length}{" "}
                  {passengers.length === 1 ? "Passenger" : "Passengers"} · {travelClass}
                </p>
              </div>
              <ChevronDown
                className={`h-5 w-5 text-slate-400 transition ${
                  mobileSummaryOpen ? "rotate-180 text-manzo-blue-ink" : ""
                }`}
              />
            </button>
            {mobileSummaryOpen && (
              <div className="space-y-2 border-t border-slate-100 px-4 py-3 text-xs">
                <div className="flex justify-between text-slate-600">
                  <span>Airfare</span>
                  <span className="font-bold text-slate-900 tabular-nums">
                    {formatCurrency(baseFare, currency)}
                  </span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>
                    Service charge
                    {serviceCharge && serviceCharge.passengers > 1 && (
                      <span className="text-slate-500">
                        {" "}
                        ({serviceCharge.passengers} × {formatCurrency(serviceCharge.perPassenger, currency)})
                      </span>
                    )}
                  </span>
                  <span className="font-bold text-slate-900 tabular-nums">
                    {formatCurrency(surcharge, currency)}
                  </span>
                </div>
                <div className="flex justify-between border-t border-slate-100 pt-2 font-semibold text-slate-900">
                  <span>Total Price</span>
                  <span className="tabular-nums">{formatCurrency(grandTotal, currency)}</span>
                </div>
              </div>
            )}
          </div>
        )}

        <div className="mb-5">
          <button
            type="button"
            onClick={() => router.back()}
            className="min-h-[44px] inline-flex items-center gap-1.5 text-xs font-semibold text-slate-600 hover:text-manzo-blue-ink"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to flight results
          </button>
        </div>

        <form
          ref={formRef}
          onSubmit={handleSubmit}
          onKeyDown={handleFormKeyDown}
          noValidate
          className="grid grid-cols-1 gap-8 lg:grid-cols-12"
        >
          {/* Left Column: Passenger Forms & Extras */}
          <div className="space-y-6 lg:col-span-8">
            {errorSummary.length > 0 && (
              <div
                ref={errorSummaryRef}
                role="alert"
                tabIndex={-1}
                className="scroll-mt-[calc(var(--header-h,93px)+1rem)] rounded-2xl outline-none focus-visible:ring-2 focus-visible:ring-red-300 border border-red-200 bg-red-50 p-4 text-sm text-red-800"
              >
                <p className="flex items-center gap-2 font-semibold">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  {errorSummary.length === 1
                    ? "One thing needs your attention"
                    : `${errorSummary.length} things need your attention`}
                </p>
                <ul className="mt-2 space-y-1">
                  {errorSummary.map((item) => (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => {
                          if (item.idx !== null) setOpenIdx(item.idx);
                          focusField(item.id);
                        }}
                        className="min-h-[44px] text-left font-semibold underline underline-offset-2"
                      >
                        {item.text}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {passengers.map((pax, idx) => {
              const isOpen = openIdx === idx;
              const complete = Object.keys(passengerErrors[idx] ?? {}).length === 0;
              const needsAttention = passengerNeedsAttention(idx);
              const fullName = [pax.title, pax.firstName, pax.middleName, pax.lastName]
                .filter((part, i) => (i === 0 ? pax.firstName || pax.lastName : part.trim()))
                .join(" ");
              const describedBy = (field: RequiredField) =>
                errorFor(idx, field) ? `${fieldId(idx, field)}-error` : undefined;

              return (
                <section
                  key={pax.id}
                  id={`pax-card-${idx}`}
                  className={`scroll-mt-[calc(var(--header-h,93px)+1rem)] rounded-2xl border bg-white shadow-card transition ${
                    needsAttention && !isOpen ? "border-red-300" : "border-slate-200"
                  }`}
                >
                  <h2>
                    <button
                      type="button"
                      onClick={() => setOpenIdx(isOpen ? null : idx)}
                      aria-expanded={isOpen}
                      aria-controls={`pax-panel-${idx}`}
                      className="flex min-h-[64px] w-full items-center gap-3 px-5 py-4 text-left sm:px-6"
                    >
                      <span
                        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm font-semibold ${
                          complete
                            ? "bg-emerald-50 text-emerald-600"
                            : needsAttention
                            ? "bg-red-50 text-red-600"
                            : "bg-manzo-tint-blue text-manzo-blue-ink"
                        }`}
                      >
                        {complete ? <CheckCircle2 className="h-5 w-5" /> : idx + 1}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-base font-semibold text-slate-900">
                          Passenger {idx + 1}{" "}
                          <span className="font-semibold text-slate-500">({pax.label})</span>
                        </span>
                        <span
                          className={`block text-xs ${isOpen ? "" : "truncate"} ${
                            needsAttention && !isOpen ? "font-semibold text-red-600" : "text-slate-500"
                          }`}
                        >
                          {isOpen
                            ? "Names must exactly match the passport or official ID."
                            : needsAttention
                            ? "Needs attention"
                            : fullName || "Not filled in yet"}
                        </span>
                      </span>
                      <ChevronDown
                        className={`h-5 w-5 shrink-0 text-slate-400 transition ${
                          isOpen ? "rotate-180 text-manzo-blue-ink" : ""
                        }`}
                      />
                    </button>
                  </h2>

                  {isOpen && (
                    <div
                      id={`pax-panel-${idx}`}
                      data-pax={idx}
                      className="border-t border-slate-100 px-5 pb-6 pt-5 sm:px-6"
                    >
                      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        <div className="grid grid-cols-2 gap-3 sm:contents">
                          <Field id={fieldId(idx, "gender")} label="Gender">
                            <select
                              id={fieldId(idx, "gender")}
                              value={pax.gender}
                              onChange={(e) => updatePassenger(idx, "gender", e.target.value)}
                              className={inputClass(false)}
                            >
                              <option value="Male">Male</option>
                              <option value="Female">Female</option>
                              <option value="Other">Other</option>
                            </select>
                          </Field>

                          <Field id={fieldId(idx, "title")} label="Title">
                            <select
                              id={fieldId(idx, "title")}
                              value={pax.title}
                              onChange={(e) => updatePassenger(idx, "title", e.target.value)}
                              className={inputClass(false)}
                            >
                              <option value="Mr">Mr</option>
                              <option value="Mrs">Mrs</option>
                              <option value="Ms">Ms</option>
                              <option value="Miss">Miss</option>
                              <option value="Master">Master</option>
                              <option value="Dr">Dr</option>
                            </select>
                          </Field>
                        </div>

                        <Field id={fieldId(idx, "dateOfBirth")} label="Date of Birth">
                          <DobField
                            id={fieldId(idx, "dateOfBirth")}
                            value={pax.dateOfBirth}
                            onChange={(iso) => updatePassenger(idx, "dateOfBirth", iso)}
                          />
                        </Field>

                        <Field
                          id={fieldId(idx, "firstName")}
                          label="First name"
                          required
                          error={errorFor(idx, "firstName")}
                        >
                          <input
                            id={fieldId(idx, "firstName")}
                            type="text"
                            required
                            autoComplete="given-name"
                            autoCapitalize="words"
                            autoCorrect="off"
                            spellCheck={false}
                            enterKeyHint="next"
                            value={pax.firstName}
                            onChange={(e) => updatePassenger(idx, "firstName", e.target.value)}
                            onBlur={() => markTouched(idx, "firstName")}
                            aria-invalid={!!errorFor(idx, "firstName")}
                            aria-describedby={describedBy("firstName")}
                            placeholder="Given name"
                            className={inputClass(!!errorFor(idx, "firstName"))}
                          />
                        </Field>

                        <Field id={fieldId(idx, "middleName")} label="Middle name">
                          <input
                            id={fieldId(idx, "middleName")}
                            type="text"
                            autoComplete="additional-name"
                            autoCapitalize="words"
                            autoCorrect="off"
                            spellCheck={false}
                            enterKeyHint="next"
                            value={pax.middleName}
                            onChange={(e) => updatePassenger(idx, "middleName", e.target.value)}
                            placeholder="Optional"
                            className={inputClass(false)}
                          />
                        </Field>

                        <Field
                          id={fieldId(idx, "lastName")}
                          label="Last name"
                          required
                          error={errorFor(idx, "lastName")}
                        >
                          <input
                            id={fieldId(idx, "lastName")}
                            type="text"
                            required
                            autoComplete="family-name"
                            autoCapitalize="words"
                            autoCorrect="off"
                            spellCheck={false}
                            enterKeyHint="next"
                            value={pax.lastName}
                            onChange={(e) => updatePassenger(idx, "lastName", e.target.value)}
                            onBlur={() => markTouched(idx, "lastName")}
                            aria-invalid={!!errorFor(idx, "lastName")}
                            aria-describedby={describedBy("lastName")}
                            placeholder="Surname"
                            className={inputClass(!!errorFor(idx, "lastName"))}
                          />
                        </Field>

                        <Field
                          id={fieldId(idx, "passportNumber")}
                          label="Passport number"
                          required
                          error={errorFor(idx, "passportNumber")}
                        >
                          <input
                            id={fieldId(idx, "passportNumber")}
                            type="text"
                            required
                            value={pax.passportNumber}
                            onChange={(e) =>
                              updatePassenger(idx, "passportNumber", e.target.value.toUpperCase())
                            }
                            onBlur={() => markTouched(idx, "passportNumber")}
                            aria-invalid={!!errorFor(idx, "passportNumber")}
                            aria-describedby={describedBy("passportNumber")}
                            placeholder="e.g. A12345678"
                            autoComplete="off"
                            autoCapitalize="characters"
                            autoCorrect="off"
                            spellCheck={false}
                            enterKeyHint="next"
                            className={inputClass(!!errorFor(idx, "passportNumber"))}
                          />
                        </Field>

                        <Field id={fieldId(idx, "phoneNumber")} label="Phone number">
                          <div className="flex gap-2">
                            <select
                              value={pax.phoneCode}
                              onChange={(e) => updatePassenger(idx, "phoneCode", e.target.value)}
                              aria-label="Country calling code"
                              className="min-h-[46px] w-28 shrink-0 rounded-xl border border-slate-200 bg-slate-50 px-2 py-2.5 text-base md:text-xs font-semibold text-slate-900 outline-none focus:border-manzo-blue"
                            >
                              {PHONE_COUNTRY_CODES.map((c) => (
                                <option key={c.code} value={c.code}>
                                  {c.label}
                                </option>
                              ))}
                            </select>
                            <input
                              id={fieldId(idx, "phoneNumber")}
                              type="tel"
                              inputMode="tel"
                              autoComplete="tel-national"
                              enterKeyHint="next"
                              value={pax.phoneNumber}
                              onChange={(e) => updatePassenger(idx, "phoneNumber", e.target.value)}
                              placeholder="808 328 5012"
                              className={inputClass(false)}
                            />
                          </div>
                        </Field>

                        <Field
                          id={fieldId(idx, "email")}
                          label="Email address"
                          required
                          error={errorFor(idx, "email")}
                        >
                          <input
                            id={fieldId(idx, "email")}
                            type="email"
                            inputMode="email"
                            autoComplete="email"
                            enterKeyHint={idx < passengers.length - 1 ? "next" : "done"}
                            required
                            value={pax.email}
                            onChange={(e) => updatePassenger(idx, "email", e.target.value)}
                            onBlur={() => markTouched(idx, "email")}
                            aria-invalid={!!errorFor(idx, "email")}
                            aria-describedby={describedBy("email")}
                            placeholder="traveler@example.com"
                            className={inputClass(!!errorFor(idx, "email"))}
                          />
                        </Field>
                      </div>

                      {idx < passengers.length - 1 && (
                        <div className="mt-6 flex justify-end border-t border-slate-100 pt-5">
                          <button
                            type="button"
                            onClick={() => goToNextPassenger(idx)}
                            className="inline-flex min-h-[46px] w-full items-center justify-center gap-2 rounded-xl border border-manzo-blue px-5 text-sm font-semibold text-manzo-blue-ink transition hover:bg-manzo-tint-blue sm:w-auto"
                          >
                            Next passenger
                            <ArrowRight className="h-4 w-4" />
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </section>
              );
            })}

            {/* Extras */}
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
              <div className="mb-4 flex items-center gap-2">
                <Shield className="h-5 w-5 text-manzo-blue-ink" />
                <h2 className="text-base font-bold text-slate-900">
                  Customize and safeguard your flight
                </h2>
              </div>
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {FLIGHT_EXTRAS.map((extra) => {
                  const checked = selectedExtraIds.includes(extra.id);
                  return (
                    <label
                      key={extra.id}
                      className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition ${
                        checked
                          ? "border-manzo-blue bg-manzo-tint-blue"
                          : "border-slate-200 hover:border-slate-300"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleExtra(extra.id)}
                        className="mt-0.5 h-4 w-4 rounded border-slate-300 text-manzo-blue-ink"
                      />
                      <div>
                        <p className="text-sm font-semibold text-slate-900">{extra.label}</p>
                        <p className="mt-0.5 text-xs text-slate-600">{extra.description}</p>
                      </div>
                    </label>
                  );
                })}
              </div>
            </section>

            {/* Confirmations */}
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
              <div className="space-y-3">
                <label
                  className={`flex cursor-pointer items-start gap-3 rounded-xl p-2 text-sm text-slate-700 ${
                    showAllErrors && !agreedTerms ? "bg-red-50 ring-1 ring-red-200" : ""
                  }`}
                >
                  <input
                    id="agree-terms"
                    type="checkbox"
                    aria-invalid={showAllErrors && !agreedTerms}
                    checked={agreedTerms}
                    onChange={(e) => setAgreedTerms(e.target.checked)}
                    className="mt-1 h-4 w-4 rounded border-slate-300 text-manzo-blue-ink"
                  />
                  <span>
                    I have read and agree to the{" "}
                    <Link
                      href="/terms-and-conditions"
                      target="_blank"
                      className="font-semibold text-manzo-blue-ink underline"
                    >
                      Terms &amp; Conditions
                    </Link>
                    .
                  </span>
                </label>

                <label
                  className={`flex cursor-pointer items-start gap-3 rounded-xl p-2 text-sm text-slate-700 ${
                    showAllErrors && !confirmedAccuracy ? "bg-red-50 ring-1 ring-red-200" : ""
                  }`}
                >
                  <input
                    id="confirm-accuracy"
                    type="checkbox"
                    aria-invalid={showAllErrors && !confirmedAccuracy}
                    checked={confirmedAccuracy}
                    onChange={(e) => setConfirmedAccuracy(e.target.checked)}
                    className="mt-1 h-4 w-4 rounded border-slate-300 text-manzo-blue-ink"
                  />
                  <span>
                    I confirm that the passenger details provided are correct and match the
                    travelers’ identification documents.
                  </span>
                </label>
              </div>

              {errorMsg && (
                <div className="mt-4 flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs font-semibold text-red-700">
                  <AlertCircle className="h-4 w-4 shrink-0" />
                  <span>{errorMsg}</span>
                </div>
              )}

              <div className="mt-6 hidden lg:flex lg:justify-end">
                <button
                  type="submit"
                  disabled={submitting}
                  className={buttonClass({ size: "lg", className: "shadow-raised" })}
                >
                  {submitting ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Reserving Booking...
                    </>
                  ) : (
                    <>
                      <UserCheck className="h-4 w-4" />
                      Continue to Overview &amp; Payment
                    </>
                  )}
                </button>
              </div>
            </section>
          </div>

          {/* Right Column: Sticky Booking Summary */}
          <aside className="lg:col-span-4">
            <div className="sticky top-28 rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
              <h3 className="text-base font-bold text-slate-900">Booking Summary</h3>

              {firstSeg && lastSeg && (
                <div className="mt-4 rounded-xl bg-manzo-tint-blue p-4">
                  <p className="text-base font-semibold text-slate-900">
                    {firstSeg.departure.iataCode} → {lastSeg.arrival.iataCode}
                  </p>
                  <p className="mt-1 text-xs font-medium text-slate-600">
                    {formatShortDate(firstSeg.departure.at)} ·{" "}
                    {formatTime(firstSeg.departure.at)} – {formatTime(lastSeg.arrival.at)}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-2 text-xs font-semibold text-manzo-blue-ink">
                    <span className="rounded bg-white px-2 py-0.5">{travelClass}</span>
                    <span className="rounded bg-white px-2 py-0.5">
                      {passengers.length}{" "}
                      {passengers.length === 1 ? "Passenger" : "Passengers"}
                    </span>
                  </div>
                </div>
              )}

              <div className="mt-5 space-y-2.5 border-t border-slate-100 pt-4 text-sm">
                <div className="flex justify-between text-slate-600">
                  <span>Airfare</span>
                  <span className="font-semibold text-slate-900 tabular-nums">
                    {formatCurrency(baseFare, currency)}
                  </span>
                </div>
                <div className="flex justify-between text-slate-600">
                  <span>
                    Service charge
                    {serviceCharge && serviceCharge.passengers > 1 && (
                      <span className="text-slate-500">
                        {" "}
                        ({serviceCharge.passengers} × {formatCurrency(serviceCharge.perPassenger, currency)})
                      </span>
                    )}
                  </span>
                  <span className="font-semibold text-slate-900 tabular-nums">
                    {formatCurrency(surcharge, currency)}
                  </span>
                </div>
                {selectedExtraIds.length > 0 && (
                  <div className="flex justify-between text-slate-600">
                    <span>Selected Add-ons ({selectedExtraIds.length})</span>
                    <span className="font-semibold text-slate-900 tabular-nums">
                      {formatCurrency(extrasTotal, currency)}
                    </span>
                  </div>
                )}
              </div>

              <div className="mt-4 border-t border-slate-200 pt-4">
                <div className="flex items-baseline justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Total Price
                  </span>
                  <span className="text-2xl font-extrabold text-slate-950 tabular-nums">
                    {formatCurrency(grandTotal, currency)}
                  </span>
                </div>
                <p className="mt-1.5 flex items-center gap-1.5 text-xs text-slate-500">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                  Taxes and fees are included in the displayed amount.
                </p>
              </div>

              <div className="mt-5 flex items-center gap-2 rounded-xl bg-slate-50 p-3 text-xs text-slate-600">
                <Lock className="h-4 w-4 shrink-0 text-manzo-blue-ink" />
                <span>Protected checkout powered by Paystack.</span>
              </div>
            </div>
          </aside>

          {/* Sticky Mobile Checkout Bar (<lg) */}
          <div
            aria-hidden={keyboardOpen}
            className={`fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 px-4 py-3 shadow-overlay backdrop-blur-md pb-safe transition duration-150 lg:hidden ${
              keyboardOpen ? "pointer-events-none translate-y-full opacity-0" : ""
            }`}
          >
            <div className="mx-auto flex max-w-xl items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Total Price
                </p>
                <p className="text-base font-bold text-slate-950 tabular-nums">
                  {formatCurrency(grandTotal, currency)}
                </p>
              </div>
              <button
                type="submit"
                disabled={submitting}
                className={buttonClass()}
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Reserving...
                  </>
                ) : (
                  "Continue"
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

export default function PassengerDetailsPage() {
  return (
    <Suspense
      fallback={<CheckoutSkeleton step={2} />}
    >
      <PassengerDetailsContent />
    </Suspense>
  );
}
