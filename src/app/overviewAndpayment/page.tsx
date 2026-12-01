"use client";

import React, { Suspense, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  CreditCard,
  Loader2,
  MessageCircle,
  Lock,
  Plane,
  ShieldCheck,
  User,
} from "lucide-react";
import { BookingStepper } from "@/components/BookingStepper";
import { CheckoutSkeleton } from "@/components/RouteSkeletons";
import { BookingSessionMissing } from "@/components/BookingSessionMissing";
import { useKeyboardOpen } from "@/hooks/useKeyboardOpen";
import {
  buildConfirmationSnapshot,
  extractPnr,
  saveConfirmation,
} from "@/lib/confirmation";
import { MANZO_API, MANZO_CONTACT } from "@/lib/manzo-data";
import {
  buildWhatsAppHref,
  formatCurrency,
  formatDurationMinutes,
  formatShortDate,
  formatTime,
  getServiceCharge,
  describeOfferForWhatsApp,
  getOfferPrice,
  buildResultsHref,
  parseDurationToMinutes,
} from "@/lib/flight-utils";
import type { BookingSessionState, FlightOffer } from "@/types/flight";
import { buttonClass } from "@/components/ui";

function OverviewPaymentContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const reservedIdParam = searchParams.get("reservedId") || "";

  const [bookingState, setBookingState] = useState<BookingSessionState | null>(
    null,
  );
  const [loaded, setLoaded] = useState(false);
  const [mobileSummaryOpen, setMobileSummaryOpen] = useState(false);
  const keyboardOpen = useKeyboardOpen();
  const [processing, setProcessing] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [statusType, setStatusType] = useState<"info" | "error" | "success">(
    "info",
  );
  const [priceChange, setPriceChange] = useState<{
    from: number;
    to: number;
  } | null>(null);

  useEffect(() => {
    queueMicrotask(() => {
      try {
        const raw = sessionStorage.getItem("manzo_booking_state");
        if (raw) {
          setBookingState(JSON.parse(raw) as BookingSessionState);
        }
      } catch {
        // Ignore storage errors
      } finally {
        setLoaded(true);
      }
    });
  }, []);

  const offer = bookingState?.selectedOffer;
  const passengers = bookingState?.passengers || [];
  const selectedExtras = useMemo(
    () => bookingState?.selectedExtras || [],
    [bookingState],
  );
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
    () => selectedExtras.reduce((sum, e) => sum + (e.price || 0), 0),
    [selectedExtras],
  );
  const totalPayable = baseFare + surcharge + extrasTotal;

  const handlePayNow = async () => {
    if (!offer || processing || !serviceCharge) return;

    const primaryContact = passengers.find(
      (p) => p.email && p.email.includes("@"),
    );
    if (!primaryContact) {
      setStatusMessage(
        "Add at least one passenger email before starting payment.",
      );
      setStatusType("error");
      return;
    }

    setProcessing(true);
    setStatusMessage("Verifying live fare with airline GDS...");
    setStatusType("info");

    try {
      const priceRes = await fetch(MANZO_API.flightPriceLookup, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ flight: offer }),
      });

      if (!priceRes.ok) {
        throw new Error(
          "We couldn't verify the latest fare. Please try again.",
        );
      }

      const priceJson = await priceRes.json();
      const verifiedOffer: FlightOffer | null =
        priceJson?.data?.flightOffers?.[0] ?? null;

      if (!verifiedOffer) {
        throw new Error(
          "We couldn't verify the latest fare. Please try again.",
        );
      }

      const verifiedBase = getOfferPrice(verifiedOffer);
      if (!Number.isFinite(verifiedBase)) {
        throw new Error(
          "The verified fare amount is invalid. Please contact support.",
        );
      }

      if (Math.abs(verifiedBase - baseFare) > 0.01) {
        // Fare re-priced: show the difference and ask for an explicit accept before charging.
        setPriceChange({
          from: baseFare + surcharge + extrasTotal,
          to: verifiedBase + surcharge + extrasTotal,
        });
        setStatusMessage(null);
        setBookingState((prev) => {
          if (!prev) return prev;
          const next = { ...prev, selectedOffer: verifiedOffer };
          try {
            sessionStorage.setItem("manzo_booking_state", JSON.stringify(next));
          } catch {
            // Storage may be restricted; the in-memory state still carries the new fare.
          }
          return next;
        });
        setProcessing(false);
        requestAnimationFrame(() => {
          const visible = Array.from(
            document.querySelectorAll<HTMLElement>("[data-price-change]"),
          ).find((el) => el.offsetParent !== null);
          visible?.scrollIntoView({ behavior: "smooth", block: "center" });
          visible?.focus({ preventScroll: true });
        });
        return;
      }

      setPriceChange(null);
      const verifiedTotal = verifiedBase + surcharge + extrasTotal;
      const amountInMinorUnits = Math.round(verifiedTotal * 100);

      setStatusMessage("Price confirmed. Launching Paystack checkout...");
      setStatusType("info");

      const { default: PaystackPop } = await import("@paystack/inline-js");
      const paystack = new PaystackPop();

      const travelersPayload = passengers.map((p, idx) => {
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

      paystack.newTransaction({
        key:
          process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY ||
          "pk_live_e698a945e6e3919ab050b1498f5499167b0c4810",
        email: primaryContact.email,
        amount: amountInMinorUnits,
        currency,
        metadata: {
          passengers: travelersPayload,
          passengerSummary: passengers,
          extras: selectedExtras,
          offerId: verifiedOffer.id,
          amount: verifiedTotal,
          currency,
        },
        onSuccess: async (transaction: { reference?: string }) => {
          try {
            setStatusMessage("Payment confirmed. Issuing your tickets now...");
            setStatusType("info");

            const reference =
              typeof transaction?.reference === "string"
                ? transaction.reference
                : "";

            const issuePayload = {
              flight: verifiedOffer,
              travelers: travelersPayload,
              reservedId: bookingState?.reservedId || reservedIdParam,
              transactionReference: reference,
              littelFlightInfo: [
                {
                  passengerSummary: passengers,
                  extras: selectedExtras,
                  searchPayload: bookingState?.searchPayload,
                  selectedExtraIds: bookingState?.selectedExtraIds || [],
                  transactionReference: reference,
                  amount: verifiedTotal,
                  currency,
                  dictionaries: bookingState?.dictionaries || {},
                },
              ],
            };

            const issueRes = await fetch("/api/flights/issue-ticket", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(issuePayload),
            });

            if (!issueRes.ok) {
              throw new Error(
                "Ticket issuance failed after payment confirmation.",
              );
            }

            const issueJson = await issueRes.json();
            setStatusMessage("Tickets issued successfully! Redirecting...");
            setStatusType("success");
            setProcessing(false);

            const issueId = issueJson?.issueId || "confirmed";
            // Keep what the confirmation page needs, then drop the in-progress booking so
            // going back can't re-run checkout for an already-paid trip.
            if (bookingState) {
              saveConfirmation(
                buildConfirmationSnapshot(bookingState, {
                  issueId,
                  reference: reference || undefined,
                  pnr: extractPnr(issueJson),
                  totalPaid: verifiedTotal,
                  currency,
                }),
              );
            }
            try {
              sessionStorage.removeItem("manzo_booking_state");
            } catch {
              // Ignore storage errors
            }
            const refQuery = reference
              ? `?reference=${encodeURIComponent(reference)}`
              : "";
            router.push(
              `/booking-confirmation/${encodeURIComponent(issueId)}${refQuery}`,
            );
          } catch {
            setStatusMessage(
              `Payment succeeded, but ticket issuance encountered an error. Please contact ${MANZO_CONTACT.phoneDisplay} with your payment reference.`,
            );
            setStatusType("error");
            setProcessing(false);
          }
        },
        onCancel: () => {
          setStatusMessage("Payment was cancelled before completion.");
          setStatusType("info");
          setProcessing(false);
        },
      });
    } catch (err) {
      setStatusMessage(
        err instanceof Error
          ? err.message
          : "Unable to initialize Paystack checkout.",
      );
      setStatusType("error");
      setProcessing(false);
    }
  };

  // Until session storage is read there is nothing honest to show: no fare, no pay button.
  if (!loaded) return <CheckoutSkeleton step={3} />;

  if (!offer) {
    return (
      <BookingSessionMissing
        title="Your booking session has ended"
        body="We couldn't find the flight you were booking in this tab. Nothing has been charged. Search again, or send us the route and our team will finish the booking with you."
      />
    );
  }

  if (passengers.length === 0) {
    return (
      <BookingSessionMissing
        title="Passenger details needed"
        body="Add who is travelling before reviewing and paying for this flight. Nothing has been charged."
        actionHref="/passenger-details"
        actionLabel="Add passenger details"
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


  const priceChangeNotice = priceChange && (
    <div
      data-price-change
      tabIndex={-1}
      role="alert"
      className="rounded-2xl border border-amber-300 bg-amber-50 p-4 text-left outline-none"
    >
      <p className="text-xs font-semibold uppercase tracking-wider text-amber-800">
        The airline updated this fare
      </p>
      <p className="mt-1.5 flex flex-wrap items-baseline gap-x-2 text-base font-bold tabular-nums">
        <span className="text-slate-500 line-through decoration-2">
          {formatCurrency(priceChange.from, currency)}
        </span>
        <span aria-hidden="true" className="text-slate-400">
          →
        </span>
        <span className="text-slate-950">
          {formatCurrency(priceChange.to, currency)}
        </span>
        <span
          className={`text-sm font-semibold ${
            priceChange.to > priceChange.from
              ? "text-red-700"
              : "text-emerald-700"
          }`}
        >
          {priceChange.to > priceChange.from ? "+" : "−"}
          {formatCurrency(
            Math.abs(priceChange.to - priceChange.from),
            currency,
          )}
        </span>
      </p>
      <p className="mt-1.5 text-xs text-slate-700">
        Fares can change until seats are paid for. You haven&apos;t been
        charged. Accept the new total to continue, or pick another flight.
      </p>
      <div className="mt-3 flex flex-col gap-2 sm:flex-row">
        <button
          type="button"
          onClick={handlePayNow}
          disabled={processing}
          className={buttonClass({ className: "flex-1" })}
        >
          {processing ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <CreditCard className="h-4 w-4" />
          )}
          Accept &amp; pay {formatCurrency(priceChange.to, currency)}
        </button>
        <Link
          href={
            bookingState?.searchPayload
              ? buildResultsHref(bookingState.searchPayload)
              : "/#flight-search"
          }
          className="pressable inline-flex min-h-[46px] items-center justify-center rounded-xl border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-800 hover:bg-slate-50"
        >
          Choose another flight
        </Link>
      </div>
    </div>
  );

  const statusBlock = statusMessage && (
    <div
      role="status"
      className={`flex items-start gap-2 rounded-xl border px-3.5 py-3 text-xs font-semibold ${
        statusType === "error"
          ? "border-red-200 bg-red-50 text-red-700"
          : statusType === "success"
            ? "border-emerald-200 bg-emerald-50 text-emerald-700"
            : "border-blue-200 bg-blue-50 text-blue-800"
      }`}
    >
      {statusType === "error" ? (
        <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
      ) : (
        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
      )}
      <span>
        {statusMessage}
        {statusType === "error" && (
          <a
            href={buildWhatsAppHref(
              MANZO_CONTACT.whatsappHref,
              "Hello Manzo, I had a problem paying for my flight booking online. Can you help?",
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-1 flex min-h-[44px] items-center gap-1.5 font-semibold text-red-800 underline underline-offset-2"
          >
            <MessageCircle className="h-4 w-4" aria-hidden="true" />
            Get help on WhatsApp
          </a>
        )}
      </span>
    </div>
  );

  const payLabel = priceChange ? "Accept & Pay" : "Pay with Paystack";

  const firstSeg = offer?.itineraries?.[0]?.segments?.[0];
  const lastIt = offer?.itineraries?.[offer.itineraries.length - 1];
  const lastSeg = lastIt?.segments?.[lastIt.segments.length - 1];

  return (
    <div className="min-h-dvh bg-surface-page pb-28 pt-6 sm:pt-8 lg:pb-16">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <BookingStepper currentStep={3} />

        {priceChangeNotice && (
          <div className="mb-5 lg:hidden">{priceChangeNotice}</div>
        )}
        {statusMessage && <div className="mb-5 lg:hidden">{statusBlock}</div>}

        {/* Mobile Collapsible Trip & Price Summary (<lg) */}
        {firstSeg && lastSeg && (
          <div className="mb-5 rounded-2xl border border-slate-200 bg-white shadow-card lg:hidden">
            <button
              type="button"
              onClick={() => setMobileSummaryOpen((o) => !o)}
              className="flex min-h-[56px] w-full items-center justify-between px-4 py-3 text-left"
              aria-expanded={mobileSummaryOpen}
              aria-controls="mobile-trip-summary"
            >
              <div>
                <p className="text-sm font-semibold text-slate-900">
                  {firstSeg.departure.iataCode} → {lastSeg.arrival.iataCode} ·{" "}
                  <span className="text-manzo-blue-ink tabular-nums">
                    {formatCurrency(totalPayable, currency)}
                  </span>
                </p>
                <p className="text-xs text-slate-500">
                  {formatShortDate(firstSeg.departure.at)} · {passengers.length}{" "}
                  {passengers.length === 1 ? "Passenger" : "Passengers"} ·{" "}
                  {travelClass}
                </p>
              </div>
              <ChevronDown
                className={`h-5 w-5 text-slate-400 transition ${
                  mobileSummaryOpen ? "rotate-180 text-manzo-blue-ink" : ""
                }`}
              />
            </button>
            {mobileSummaryOpen && (
              <div
                id="mobile-trip-summary"
                className="space-y-2 border-t border-slate-100 px-4 py-3 text-xs"
              >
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
                {selectedExtras.length > 0 && (
                  <div className="flex justify-between text-slate-600">
                    <span>Add-ons ({selectedExtras.length})</span>
                    <span className="font-bold text-slate-900 tabular-nums">
                      {formatCurrency(extrasTotal, currency)}
                    </span>
                  </div>
                )}
                <div className="flex justify-between border-t border-slate-100 pt-2 font-semibold text-slate-900">
                  <span>Total Payable</span>
                  <span className="tabular-nums">
                    {formatCurrency(totalPayable, currency)}
                  </span>
                </div>
              </div>
            )}
          </div>
        )}

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Left: Itinerary & Passenger Review */}
          <div className="space-y-6 lg:col-span-8">
            <section aria-labelledby="review-title" className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h1 id="review-title" className="text-title font-bold text-slate-900">
                  Your trip
                </h1>
                {(bookingState?.reservedId || reservedIdParam) && (
                  <span className="inline-flex items-center rounded-lg bg-white px-2.5 py-1 font-mono text-xs font-semibold text-slate-700 shadow-card">
                    Ref: {bookingState?.reservedId || reservedIdParam}
                  </span>
                )}
              </div>

              {/* Itinerary as a mini boarding pass (same look as the confirmation page) */}
              {offer?.itineraries.map((itinerary, idx) => {
                const first = itinerary.segments[0];
                const last = itinerary.segments[itinerary.segments.length - 1];
                const stops = itinerary.segments.length - 1;
                const carriers = itinerary.segments
                  .map((seg) => `${bookingState?.dictionaries?.carriers?.[seg.carrierCode] || seg.carrierCode} ${seg.carrierCode} ${seg.number}`)
                  .join(" · ");
                return (
                  <div key={idx} className="overflow-hidden rounded-2xl bg-white shadow-card">
                    <div className="hero-surface px-5 py-4 text-white sm:px-6">
                      <div className="flex items-center justify-between gap-2 text-xs font-semibold text-slate-300">
                        <span>
                          {offer.itineraries.length === 2
                            ? idx === 0
                              ? "Outbound"
                              : "Return"
                            : offer.itineraries.length > 2
                              ? `Flight ${idx + 1}`
                              : "Flight"}{" "}
                          · {formatShortDate(first.departure.at)}
                        </span>
                        <span className="tabular-nums">
                          {formatDurationMinutes(parseDurationToMinutes(itinerary.duration))}
                        </span>
                      </div>
                      <div className="mt-3 flex items-center justify-between gap-3">
                        <div>
                          <p className="font-mono text-2xl font-extrabold tracking-wider">{first.departure.iataCode}</p>
                          <p className="text-sm font-semibold tabular-nums text-slate-200">{formatTime(first.departure.at)}</p>
                        </div>
                        <div className="flex flex-1 flex-col items-center px-1" aria-hidden="true">
                          <div className="relative h-px w-full border-t border-dashed border-white/35">
                            <Plane className="absolute left-1/2 top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 text-manzo-gold" />
                          </div>
                          <span className="mt-2 text-xs font-semibold text-slate-300">
                            {stops === 0 ? "Non-stop" : `${stops} stop${stops > 1 ? "s" : ""}`}
                          </span>
                        </div>
                        <div className="text-right">
                          <p className="font-mono text-2xl font-extrabold tracking-wider">{last.arrival.iataCode}</p>
                          <p className="text-sm font-semibold tabular-nums text-slate-200">{formatTime(last.arrival.at)}</p>
                        </div>
                      </div>
                    </div>
                    <p className="border-t border-dashed border-slate-200 px-5 py-3 text-xs font-medium text-slate-600 sm:px-6">
                      {carriers}
                    </p>
                  </div>
                );
              })}
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
              <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
                <User className="h-4 w-4 text-manzo-blue-ink" />
                Travelers ({passengers.length})
              </h2>
              <div className="mt-4 divide-y divide-slate-100">
                {passengers.map((p) => (
                  <div
                    key={p.id}
                    className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm"
                  >
                    <div>
                      <p className="font-semibold text-slate-900">
                        {[p.title, p.firstName, p.middleName, p.lastName]
                          .map((x) => x?.trim())
                          .filter(Boolean)
                          .join(" ")}
                      </p>
                      {/* Only details the passenger actually entered; no empty labels. */}
                      {(p.passportNumber?.trim() || p.email?.trim()) && (
                        <p className="text-xs text-slate-500">
                          {[
                            p.passportNumber?.trim() && `Passport ${p.passportNumber.trim()}`,
                            p.email?.trim(),
                          ]
                            .filter(Boolean)
                            .join(" · ")}
                        </p>
                      )}
                    </div>
                    {p.label?.trim() && (
                      <span className="rounded-full bg-manzo-tint-blue px-2.5 py-0.5 text-xs font-semibold text-manzo-blue-ink">
                        {p.label}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Right: Payment Box */}
          <aside className="lg:col-span-4">
            <div className="sticky top-28 rounded-2xl border border-slate-200 bg-white p-6 shadow-card">
              <h2 className="text-base font-bold text-slate-900">
                Payment Summary
              </h2>

              <div className="mt-4 space-y-2.5 text-sm">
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
                {selectedExtras.length > 0 && (
                  <div className="flex justify-between text-slate-600">
                    <span>Add-ons ({selectedExtras.length})</span>
                    <span className="font-semibold text-slate-900 tabular-nums">
                      {formatCurrency(extrasTotal, currency)}
                    </span>
                  </div>
                )}
              </div>

              <div className="mt-4 border-t border-slate-200 pt-4">
                <div className="flex items-baseline justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Total Payable
                  </span>
                  <span className="text-2xl font-extrabold text-slate-950 tabular-nums">
                    {formatCurrency(totalPayable, currency)}
                  </span>
                </div>
              </div>

              {priceChangeNotice && (
                <div className="mt-4 hidden lg:block">{priceChangeNotice}</div>
              )}

              {statusMessage && (
                <div className="mt-4 hidden lg:block">{statusBlock}</div>
              )}

              <button
                type="button"
                onClick={handlePayNow}
                disabled={processing}
                className={buttonClass({ size: "lg", fullWidth: true, className: "mt-5 shadow-raised max-lg:hidden" })}
              >
                {processing ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <CreditCard className="h-4 w-4" />
                    {payLabel}
                  </>
                )}
              </button>

              <div className="mt-4 flex items-center justify-center gap-2 text-xs text-slate-500">
                <Lock className="h-3.5 w-3.5 text-emerald-600" />
                <span>Secured by Paystack · Instant ticket issuance</span>
              </div>

              <div className="mt-4 rounded-xl bg-slate-50 p-3 text-xs text-slate-600">
                <p className="flex items-center gap-1.5 font-semibold text-slate-800">
                  <ShieldCheck className="h-4 w-4 text-manzo-blue-ink" />
                  Need bank transfer or fare support?
                </p>
                <p className="mt-1">
                  Call or WhatsApp{" "}
                  <a
                    href={MANZO_CONTACT.phoneHref}
                    className="font-semibold text-manzo-blue-ink"
                  >
                    {MANZO_CONTACT.phoneDisplay}
                  </a>
                  .
                </p>
              </div>
            </div>
          </aside>
        </div>
      </div>

      {/* Sticky Mobile Pay Bar (<lg) */}
      <div
        aria-hidden={keyboardOpen}
        className={`fixed inset-x-0 bottom-0 z-40 border-t border-slate-200 bg-white/95 px-4 py-3 shadow-overlay backdrop-blur-md pb-safe transition duration-150 lg:hidden ${
          keyboardOpen ? "pointer-events-none translate-y-full opacity-0" : ""
        }`}
      >
        <div className="mx-auto flex max-w-xl items-center justify-between gap-3">
          <div>
            <p className="text-caption font-semibold text-slate-500">Total payable</p>
            <p className="text-base font-bold text-slate-950 tabular-nums">
              {formatCurrency(totalPayable, currency)}
            </p>
            <p className="flex items-center gap-1 text-caption text-slate-500">
              <Lock className="h-3 w-3 text-emerald-600" aria-hidden="true" />
              Secured by Paystack
            </p>
          </div>
          <button
            type="button"
            onClick={handlePayNow}
            disabled={processing}
            className={buttonClass()}
          >
            {processing ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Processing...
              </>
            ) : (
              <>
                <CreditCard className="h-4 w-4" />
                {payLabel}
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function OverviewAndPaymentPage() {
  return (
    <Suspense
      fallback={<CheckoutSkeleton step={3} />}
    >
      <OverviewPaymentContent />
    </Suspense>
  );
}
