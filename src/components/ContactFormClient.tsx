"use client";

import React, { useState } from "react";
import { AlertCircle, CheckCircle2, ChevronDown, Loader2, Send } from "lucide-react";
import { CONTACT_FAQS, CONTACT_TOPICS, MANZO_API } from "@/lib/manzo-data";

export function ContactFormClient({
  initialTopic = "",
  initialRef = "",
}: {
  initialTopic?: string;
  initialRef?: string;
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [subject, setSubject] = useState(
    CONTACT_TOPICS.includes(initialTopic) ? initialTopic : ""
  );
  const [message, setMessage] = useState(
    initialRef ? `Booking Reference: ${initialRef}\n` : ""
  );
  const [website, setWebsite] = useState(""); // Honeypot preserved from original form

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [serverError, setServerError] = useState("");

  const validate = () => {
    const errs: Record<string, string> = {};
    if (!name.trim()) errs.name = "Please enter your name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errs.email = "Please enter a valid email address.";
    }
    if (!subject) errs.subject = "Please choose a topic.";
    if (message.trim().length < 10 || message.trim().length > 3000) {
      errs.message = "Please add a message between 10 and 3000 characters.";
    }
    return errs;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs = validate();
    setErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setStatus("submitting");
    setServerError("");

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 15000);

    try {
      const endpoint =
        process.env.NEXT_PUBLIC_CONTACT_ENDPOINT || MANZO_API.contact;
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: name.trim(),
          email: email.trim(),
          phone: phone.trim(),
          subject,
          message: message.trim(),
          website,
        }),
        signal: controller.signal,
      });

      const data = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(
          data?.error || "Something went wrong while sending your message. Please try again."
        );
      }

      setStatus("success");
      setName("");
      setEmail("");
      setPhone("");
      setSubject("");
      setMessage("");
      setErrors({});
    } catch (err) {
      setServerError(
        err instanceof DOMException && err.name === "AbortError"
          ? "The request timed out. Please check your connection and try again."
          : err instanceof Error
          ? err.message
          : "Something went wrong while sending your message. Please try again."
      );
      setStatus("error");
    } finally {
      clearTimeout(timer);
    }
  };

  return (
    <form id="contact-form" onSubmit={handleSubmit} className="space-y-4" noValidate>
      {/* Honeypot */}
      <input
        type="text"
        name="website"
        value={website}
        onChange={(e) => setWebsite(e.target.value)}
        tabIndex={-1}
        autoComplete="off"
        className="hidden"
        aria-hidden="true"
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="contact-name"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500"
          >
            Your Name *
          </label>
          <input
            id="contact-name"
            type="text"
            autoComplete="name"
            autoCapitalize="words"
            enterKeyHint="next"
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Full name"
            className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-base md:text-sm text-slate-900 outline-none transition focus:border-manzo-blue focus:bg-white focus:ring-4 focus:ring-manzo-blue/10"
          />
          {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name}</p>}
        </div>

        <div>
          <label
            htmlFor="contact-email"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500"
          >
            Email Address *
          </label>
          <input
            id="contact-email"
            type="email"
            inputMode="email"
            autoComplete="email"
            enterKeyHint="next"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-base md:text-sm text-slate-900 outline-none transition focus:border-manzo-blue focus:bg-white focus:ring-4 focus:ring-manzo-blue/10"
          />
          {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email}</p>}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="contact-phone"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500"
          >
            Phone Number (Optional)
          </label>
          <input
            id="contact-phone"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            enterKeyHint="next"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+234 808 328 5012"
            className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-base md:text-sm text-slate-900 outline-none transition focus:border-manzo-blue focus:bg-white focus:ring-4 focus:ring-manzo-blue/10"
          />
        </div>

        <div>
          <label
            htmlFor="contact-topic"
            className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-slate-500"
          >
            What can we help with? *
          </label>
          <select
            id="contact-topic"
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-base md:text-sm text-slate-900 outline-none transition focus:border-manzo-blue focus:bg-white focus:ring-4 focus:ring-manzo-blue/10"
          >
            <option value="">Select a topic</option>
            {CONTACT_TOPICS.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
          {errors.subject && (
            <p className="mt-1 text-xs text-red-600">{errors.subject}</p>
          )}
        </div>
      </div>

      <div>
        <div className="mb-1.5 flex items-center justify-between">
          <label
            htmlFor="contact-message"
            className="block text-xs font-semibold uppercase tracking-wider text-slate-500"
          >
            Your Message *
          </label>
          <span className="text-xs text-slate-500">{message.length}/3000</span>
        </div>
        <textarea
          id="contact-message"
          rows={5}
          maxLength={3000}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Tell us about your trip, booking reference, or question..."
          className="w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-base md:text-sm text-slate-900 outline-none transition focus:border-manzo-blue focus:bg-white focus:ring-4 focus:ring-manzo-blue/10"
        />
        {errors.message && (
          <p className="mt-1 text-xs text-red-600">{errors.message}</p>
        )}
      </div>

      {status === "success" && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>Thank you! Your message has been sent to our travel support team.</span>
        </div>
      )}

      {status === "error" && serverError && (
        <div className="flex items-center gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-semibold text-red-700">
          <AlertCircle className="h-4 w-4 shrink-0" />
          <span>{serverError}</span>
        </div>
      )}

      <button
        type="submit"
        disabled={status === "submitting"}
        className="pressable inline-flex items-center justify-center gap-2 rounded-xl bg-manzo-blue px-6 py-3.5 text-sm font-semibold text-white shadow-card transition hover:bg-manzo-blue-dark disabled:bg-slate-400"
      >
        {status === "submitting" ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Sending...
          </>
        ) : (
          <>
            <Send className="h-4 w-4" />
            Send message
          </>
        )}
      </button>
    </form>
  );
}

export function ContactFaqAccordion() {
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <div className="divide-y divide-slate-200 rounded-2xl border border-slate-200 bg-white">
      {CONTACT_FAQS.map((faq, idx) => {
        const isOpen = openIdx === idx;
        return (
          <div key={faq.question}>
            <button
              type="button"
              onClick={() => setOpenIdx(isOpen ? null : idx)}
              className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
              aria-expanded={isOpen}
            >
              <span className="text-sm font-semibold text-slate-900 sm:text-base">
                {faq.question}
              </span>
              <ChevronDown
                className={`h-4 w-4 shrink-0 text-slate-500 transition ${
                  isOpen ? "rotate-180 text-manzo-blue-ink" : ""
                }`}
              />
            </button>
            {isOpen && (
              <div className="px-5 pb-4 text-sm leading-relaxed text-slate-600">
                {faq.answer}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
