"use client";

import React, { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight } from "lucide-react";
import { createPortal } from "react-dom";
import { MobileSheet } from "@/components/MobileSheet";
import { formatTripDate } from "@/lib/flight-utils";

/* ------------------------------------------------------------------ */
/* Date helpers. Values are ISO `YYYY-MM-DD`; all maths runs in UTC so  */
/* the device time zone and locale never shift or reformat a date.     */
/* ------------------------------------------------------------------ */

const WEEKDAYS_LONG = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const WEEKDAY_INITIALS = ["M", "T", "W", "T", "F", "S", "S"];
const MONTHS_LONG = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];

const pad = (n: number) => String(n).padStart(2, "0");
const toISO = (y: number, m: number, d: number) => `${y}-${pad(m + 1)}-${pad(d)}`;

function parseISO(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return { y, m: m - 1, d };
}

function utc(iso: string) {
  const { y, m, d } = parseISO(iso);
  return new Date(Date.UTC(y, m, d));
}

function addDays(iso: string, n: number) {
  const date = utc(iso);
  date.setUTCDate(date.getUTCDate() + n);
  return toISO(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
}

/** Monday = 0 … Sunday = 6 */
const weekdayIndex = (iso: string) => (utc(iso).getUTCDay() + 6) % 7;
const daysInMonth = (y: number, m: number) => new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
const isValidISO = (iso?: string): iso is string => !!iso && /^\d{4}-\d{2}-\d{2}$/.test(iso);

/** "Thu, 10 Dec": delegates to the site-wide trip date format. */
export function formatShortDate(iso: string) {
  return formatTripDate(iso);
}

/** "Thursday, 10 December 2026" */
function formatLongDate(iso: string) {
  const { y, m, d } = parseISO(iso);
  return `${WEEKDAYS_LONG[weekdayIndex(iso)]}, ${d} ${MONTHS_LONG[m]} ${y}`;
}

function localTodayISO() {
  const now = new Date();
  return toISO(now.getFullYear(), now.getMonth(), now.getDate());
}

type MonthKey = { y: number; m: number };
const monthOf = (iso: string): MonthKey => {
  const { y, m } = parseISO(iso);
  return { y, m };
};
const addMonths = ({ y, m }: MonthKey, n: number): MonthKey => {
  const total = y * 12 + m + n;
  return { y: Math.floor(total / 12), m: total % 12 };
};
const monthIndex = ({ y, m }: MonthKey) => y * 12 + m;

/** How far ahead the calendar goes (airlines rarely sell beyond ~11 months). */
const MONTHS_AHEAD = 12;

/* ------------------------------------------------------------------ */
/* Calendar                                                            */
/* ------------------------------------------------------------------ */

type ActiveField = "start" | "end";

interface CalendarProps {
  mode: "single" | "range";
  start: string;
  end: string;
  min: string;
  max: string;
  activeField: ActiveField;
  onPick: (iso: string) => void;
  /** "list": every month stacked (phone sheet). "pager": 1–2 months with prev/next (desktop). */
  layout: "list" | "pager";
  onEscape?: () => void;
}

function Calendar({ mode, start, end, min, max, activeField, onPick, layout, onEscape }: CalendarProps) {
  const today = useMemo(() => localTodayISO(), []);
  const clamp = useCallback((iso: string) => (iso < min ? min : iso > max ? max : iso), [min, max]);

  const anchorDate = clamp(
    (activeField === "end" && isValidISO(end) ? end : isValidISO(start) ? start : min) || min
  );
  const [focusDate, setFocusDate] = useState(anchorDate);
  const [hoverDate, setHoverDate] = useState<string | null>(null);
  const pagerCount = mode === "range" ? 2 : 1;
  const [viewMonth, setViewMonth] = useState<MonthKey>(() => monthOf(anchorDate));
  const rootRef = useRef<HTMLDivElement>(null);
  const shouldFocusRef = useRef(false);

  const minMonth = monthOf(min);
  const maxMonth = monthOf(max);

  const months: MonthKey[] = useMemo(() => {
    if (layout === "list") {
      const count = monthIndex(maxMonth) - monthIndex(minMonth) + 1;
      return Array.from({ length: count }, (_, i) => addMonths(minMonth, i));
    }
    return Array.from({ length: pagerCount }, (_, i) => addMonths(viewMonth, i));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [layout, min, max, viewMonth, pagerCount]);

  // Phone list: start scrolled to the month that holds the anchor date.
  useLayoutEffect(() => {
    if (layout !== "list") return;
    const el = rootRef.current?.querySelector<HTMLElement>(`[data-month="${anchorDate.slice(0, 7)}"]`);
    el?.scrollIntoView({ block: "start" });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // After keyboard navigation, move DOM focus to the new roving date.
  useEffect(() => {
    if (!shouldFocusRef.current) return;
    shouldFocusRef.current = false;
    const btn = rootRef.current?.querySelector<HTMLButtonElement>(`[data-date="${focusDate}"]`);
    btn?.focus({ preventScroll: layout === "pager" });
    if (layout === "list") btn?.scrollIntoView({ block: "nearest" });
  }, [focusDate, viewMonth, layout]);

  const moveFocus = (iso: string) => {
    const next = clamp(iso);
    if (layout === "pager") {
      const mi = monthIndex(monthOf(next));
      const first = monthIndex(viewMonth);
      if (mi < first) setViewMonth(monthOf(next));
      else if (mi > first + pagerCount - 1) setViewMonth(addMonths(monthOf(next), -(pagerCount - 1)));
    }
    shouldFocusRef.current = true;
    setFocusDate(next);
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    const target = e.target as HTMLElement;
    const iso = target.dataset.date;
    if (e.key === "Escape") {
      onEscape?.();
      return;
    }
    if (!iso) return;
    const deltas: Record<string, number> = {
      ArrowLeft: -1,
      ArrowRight: 1,
      ArrowUp: -7,
      ArrowDown: 7,
    };
    if (e.key in deltas) {
      e.preventDefault();
      moveFocus(addDays(iso, deltas[e.key]));
    } else if (e.key === "Home") {
      e.preventDefault();
      moveFocus(addDays(iso, -weekdayIndex(iso)));
    } else if (e.key === "End") {
      e.preventDefault();
      moveFocus(addDays(iso, 6 - weekdayIndex(iso)));
    } else if (e.key === "PageUp" || e.key === "PageDown") {
      e.preventDefault();
      const { y, m, d } = parseISO(iso);
      const target2 = addMonths({ y, m }, e.key === "PageUp" ? -1 : 1);
      moveFocus(toISO(target2.y, target2.m, Math.min(d, daysInMonth(target2.y, target2.m))));
    }
  };

  // Range highlight: the chosen range, or a live preview while picking the return date.
  const rangeStart = mode === "range" && isValidISO(start) ? start : null;
  const previewEnd =
    mode === "range" && activeField === "end" && rangeStart && hoverDate && hoverDate >= rangeStart
      ? hoverDate
      : null;
  const rangeEnd = previewEnd ?? (mode === "range" && isValidISO(end) ? end : null);

  const canPrev = monthIndex(viewMonth) > monthIndex(minMonth);
  const canNext = monthIndex(viewMonth) + pagerCount - 1 < monthIndex(maxMonth);

  const renderMonth = ({ y, m }: MonthKey) => {
    const firstISO = toISO(y, m, 1);
    const lead = weekdayIndex(firstISO);
    const count = daysInMonth(y, m);
    const captionId = `cal-${y}-${m}`;
    return (
      <div key={`${y}-${m}`} data-month={firstISO.slice(0, 7)} className={layout === "list" ? "scroll-mt-36 pb-5" : ""}>
        <h3
          id={captionId}
          className={`text-sm font-bold text-slate-900 ${
            layout === "list" ? "mb-2 px-4" : "mb-3 text-center"
          }`}
        >
          {MONTHS_LONG[m]} {y}
        </h3>
        {layout === "pager" && (
          <div className="mb-1 grid grid-cols-7 text-center text-xs font-semibold text-slate-500" aria-hidden="true">
            {WEEKDAY_INITIALS.map((w, i) => (
              <span key={i} className="py-1">
                {w}
              </span>
            ))}
          </div>
        )}
        <div role="group" aria-labelledby={captionId} className="grid grid-cols-7 gap-y-1">
          {Array.from({ length: lead }, (_, i) => (
            <span key={`b${i}`} aria-hidden="true" />
          ))}
          {Array.from({ length: count }, (_, i) => {
            const iso = toISO(y, m, i + 1);
            const disabled = iso < min || iso > max;
            const isStart = iso === start;
            const isEnd = mode === "range" && iso === end;
            const isEdge = isStart || (mode === "range" && iso === rangeEnd);
            const inRange = !!rangeStart && !!rangeEnd && iso > rangeStart && iso < rangeEnd;
            const showBand = !!rangeStart && !!rangeEnd && rangeEnd > rangeStart;
            const isToday = iso === today;
            const isPreviewEnd = iso === previewEnd && !isEnd;
            const roleLabel = isStart
              ? mode === "range"
                ? ", departure"
                : ", selected"
              : isEnd
              ? ", return"
              : "";
            return (
              <div key={iso} className="relative flex justify-center">
                {showBand && (inRange || (isStart && iso === rangeStart) || iso === rangeEnd) && (
                  <span
                    aria-hidden="true"
                    className={`absolute inset-y-0 bg-manzo-blue/10 ${
                      iso === rangeStart ? "left-1/2 right-0" : iso === rangeEnd ? "left-0 right-1/2" : "inset-x-0"
                    }`}
                  />
                )}
                <button
                  type="button"
                  data-date={iso}
                  data-autofocus={iso === focusDate ? "" : undefined}
                  tabIndex={iso === focusDate ? 0 : -1}
                  disabled={disabled}
                  aria-pressed={isStart || isEnd}
                  aria-label={`${formatLongDate(iso)}${roleLabel}${isToday ? ", today" : ""}`}
                  onClick={() => {
                    setFocusDate(iso);
                    onPick(iso);
                  }}
                  onMouseEnter={() => setHoverDate(iso)}
                  onFocus={() => setFocusDate(iso)}
                  className={`relative z-[1] flex items-center justify-center rounded-full text-sm font-semibold tabular-nums ${
                    layout === "list" ? "h-11 w-11 text-base" : "h-10 w-10"
                  } ${
                    disabled
                      ? "cursor-not-allowed text-slate-300"
                      : isEdge
                      ? "bg-manzo-blue font-bold text-white"
                      : isPreviewEnd
                      ? "border-2 border-manzo-blue text-manzo-blue-ink"
                      : inRange
                      ? "text-manzo-blue-dark hover:bg-manzo-blue/15"
                      : "text-slate-800 hover:bg-slate-100"
                  }`}
                >
                  {i + 1}
                  {isToday && !isEdge && (
                    <span aria-hidden="true" className="absolute bottom-1 h-1 w-1 rounded-full bg-manzo-blue" />
                  )}
                </button>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  if (layout === "list") {
    return (
      <div ref={rootRef} onKeyDown={onKeyDown} onMouseLeave={() => setHoverDate(null)} className="-mx-4">
        {months.map(renderMonth)}
      </div>
    );
  }

  return (
    <div ref={rootRef} onKeyDown={onKeyDown} onMouseLeave={() => setHoverDate(null)}>
      <div className="relative">
        <button
          type="button"
          onClick={() => setViewMonth((v) => addMonths(v, -1))}
          disabled={!canPrev}
          aria-label="Previous month"
          className="pressable absolute left-0 top-[-10px] inline-flex h-11 w-11 items-center justify-center rounded-full text-slate-600 hover:bg-slate-100 disabled:opacity-30"
        >
          <ChevronLeft className="h-5 w-5" />
        </button>
        <button
          type="button"
          onClick={() => setViewMonth((v) => addMonths(v, 1))}
          disabled={!canNext}
          aria-label="Next month"
          className="pressable absolute right-0 top-[-10px] inline-flex h-11 w-11 items-center justify-center rounded-full text-slate-600 hover:bg-slate-100 disabled:opacity-30"
        >
          <ChevronRight className="h-5 w-5" />
        </button>
        <div className={`grid gap-6 ${pagerCount === 2 ? "grid-cols-2" : "grid-cols-1"}`}>
          {months.map(renderMonth)}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Trigger                                                             */
/* ------------------------------------------------------------------ */

interface DateTriggerProps {
  id: string;
  label: string;
  value: string;
  expanded: boolean;
  buttonRef: React.Ref<HTMLButtonElement>;
  onClick: () => void;
}

function DateTrigger({ id, label, value, expanded, buttonRef, onClick }: DateTriggerProps) {
  return (
    <div>
      <label htmlFor={id} className="sr-only md:not-sr-only md:mb-1 md:block md:text-xs md:font-semibold md:uppercase md:tracking-wider md:text-slate-500">
        {label}
      </label>
      <button
        id={id}
        ref={buttonRef}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={expanded}
        onClick={onClick}
        className={`pressable flex min-h-[56px] w-full items-center rounded-xl border px-3 py-2 text-left transition md:min-h-[48px] md:py-2.5 ${
          expanded
            ? "border-manzo-blue bg-white ring-4 ring-manzo-blue/10"
            : "border-slate-300 bg-white hover:border-slate-400 md:border-slate-200 md:bg-slate-50/80"
        }`}
      >
        <CalendarIcon className="mr-2.5 h-4 w-4 shrink-0 text-manzo-blue-ink md:mr-2" aria-hidden="true" />
        <span className="min-w-0">
          <span aria-hidden="true" className="block text-caption font-semibold uppercase tracking-wider text-slate-500 md:hidden">
            {label}
          </span>
          <span
            className={`block truncate text-base font-semibold tabular-nums md:text-sm ${
              isValidISO(value) ? "text-slate-900" : "text-slate-400"
            }`}
          >
            {isValidISO(value) ? formatShortDate(value) : "Add date"}
          </span>
        </span>
      </button>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* DateField                                                           */
/* ------------------------------------------------------------------ */

interface DateFieldProps {
  mode: "single" | "range";
  start: string;
  /** Return date (range mode only). */
  end?: string;
  /** Earliest selectable date, ISO. */
  min: string;
  onChange: (start: string, end: string) => void;
  startLabel: string;
  endLabel?: string;
  startId: string;
  endId?: string;
  /** Classes for the wrapper (e.g. grid columns). */
  className?: string;
  /** Extra control shown at the top of the phone sheet (e.g. "Flexible dates"). */
  sheetExtra?: React.ReactNode;
}

/**
 * Date picker that always shows "Thu, 10 Dec", whatever the device locale.
 * Phones: a month-list bottom sheet; a round trip picks departure then return in one sheet.
 * Desktop: a popover with one month (single) or two months (range).
 */
export function DateField({
  mode,
  start,
  end = "",
  min,
  onChange,
  startLabel,
  endLabel = "Return",
  startId,
  endId,
  className = "",
  sheetExtra,
}: DateFieldProps) {
  const [activeField, setActiveField] = useState<ActiveField>("start");
  const [surface, setSurface] = useState<"none" | "sheet" | "popover">("none");
  const rootRef = useRef<HTMLDivElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const startTriggerRef = useRef<HTMLButtonElement>(null);
  const endTriggerRef = useRef<HTMLButtonElement>(null);
  const closeTimer = useRef<number | undefined>(undefined);
  const openedFrom = useRef<ActiveField>("start");

  const max = useMemo(() => {
    const { y, m } = monthOf(min);
    const last = addMonths({ y, m }, MONTHS_AHEAD - 1);
    return toISO(last.y, last.m, daysInMonth(last.y, last.m));
  }, [min]);

  const open = (field: ActiveField) => {
    window.clearTimeout(closeTimer.current);
    setActiveField(field);
    openedFrom.current = field;
    setSurface(window.matchMedia("(max-width: 767px)").matches ? "sheet" : "popover");
  };

  const close = useCallback((returnFocus = true) => {
    window.clearTimeout(closeTimer.current);
    setSurface((s) => {
      if (s === "popover" && returnFocus) {
        requestAnimationFrame(() =>
          (openedFrom.current === "end" ? endTriggerRef : startTriggerRef).current?.focus({
            preventScroll: true,
          })
        );
      }
      return "none";
    });
  }, []);

  useEffect(() => () => window.clearTimeout(closeTimer.current), []);

  const pick = (iso: string) => {
    if (mode === "single") {
      onChange(iso, "");
      close();
      return;
    }
    if (activeField === "start") {
      onChange(iso, isValidISO(end) && end >= iso ? end : "");
      setActiveField("end");
      return;
    }
    if (!isValidISO(start) || iso < start) {
      // Picked a return before the departure: treat it as a new departure.
      onChange(iso, "");
      return;
    }
    onChange(start, iso);
    // Let the completed range register visually before closing.
    closeTimer.current = window.setTimeout(() => close(), 220);
  };

  // Desktop popover: rendered in a portal (hero sections clip overflow), fixed under the fields,
  // flipped above them when there is more room there, and kept inside the viewport.
  useLayoutEffect(() => {
    if (surface !== "popover") return;
    const pop = popoverRef.current;
    const anchor = rootRef.current;
    if (!pop || !anchor) return;

    const place = () => {
      const a = anchor.getBoundingClientRect();
      const w = pop.offsetWidth;
      const h = pop.offsetHeight;
      const left = Math.max(16, Math.min(a.left, window.innerWidth - w - 16));
      const below = window.innerHeight - a.bottom - 8;
      const above = a.top - 8;
      const top = below >= h + 8 || below >= above ? a.bottom + 8 : Math.max(8, a.top - h - 8);
      pop.style.left = `${left}px`;
      pop.style.top = `${top}px`;
    };
    place();
    pop.querySelector<HTMLElement>("[data-autofocus]")?.focus({ preventScroll: true });

    const onDown = (e: PointerEvent) => {
      const t = e.target as Node;
      if (!pop.contains(t) && !anchor.contains(t)) close(false);
    };
    window.addEventListener("resize", place);
    window.addEventListener("scroll", place, true);
    document.addEventListener("pointerdown", onDown);
    return () => {
      window.removeEventListener("resize", place);
      window.removeEventListener("scroll", place, true);
      document.removeEventListener("pointerdown", onDown);
    };
  }, [surface, close]);

  // Keep Tab inside the open popover (it lives at the end of <body>).
  const onPopoverKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Escape") {
      e.stopPropagation();
      close();
      return;
    }
    if (e.key !== "Tab") return;
    const items = Array.from(
      e.currentTarget.querySelectorAll<HTMLElement>('button:not([disabled]):not([tabindex="-1"])')
    );
    if (!items.length) return;
    const first = items[0];
    const last = items[items.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  };

  const onTrigger = (field: ActiveField) => {
    if (surface === "popover" && activeField === field) close();
    else open(field);
  };

  const rangeTabs = mode === "range" && (
    <div className="grid grid-cols-2 gap-2" role="group" aria-label="Choose which date to set">
      {(["start", "end"] as const).map((field) => {
        const value = field === "start" ? start : end;
        const active = activeField === field;
        return (
          <button
            key={field}
            type="button"
            aria-pressed={active}
            onClick={() => setActiveField(field)}
            className={`pressable min-h-[52px] rounded-xl border px-3 py-1.5 text-left ${
              active ? "border-manzo-blue bg-manzo-blue/5 ring-2 ring-manzo-blue/15" : "border-slate-200"
            }`}
          >
            <span className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
              {field === "start" ? startLabel : endLabel}
            </span>
            <span
              className={`block text-sm font-bold tabular-nums ${
                isValidISO(value) ? "text-slate-900" : "text-slate-400"
              }`}
            >
              {isValidISO(value) ? formatShortDate(value) : "Add date"}
            </span>
          </button>
        );
      })}
    </div>
  );

  const prompt =
    mode === "range"
      ? activeField === "start"
        ? `Choose your ${startLabel.toLowerCase()} date`
        : `Choose your ${endLabel.toLowerCase()} date`
      : null;

  return (
    <div ref={rootRef} className={`relative ${className}`}>
      <DateTrigger
        id={startId}
        label={startLabel}
        value={start}
        expanded={surface !== "none" && activeField === "start"}
        buttonRef={startTriggerRef}
        onClick={() => onTrigger("start")}
      />
      {mode === "range" && (
        <DateTrigger
          id={endId ?? `${startId}-end`}
          label={endLabel}
          value={end}
          expanded={surface !== "none" && activeField === "end"}
          buttonRef={endTriggerRef}
          onClick={() => onTrigger("end")}
        />
      )}

      {surface === "popover" &&
        createPortal(
          <div
            ref={popoverRef}
            role="dialog"
            aria-label={mode === "range" ? "Choose travel dates" : `Choose ${startLabel.toLowerCase()}`}
            onKeyDown={onPopoverKeyDown}
            className="fixed left-0 top-0 z-[60] rounded-2xl border border-slate-200 bg-white p-4 shadow-raised"
          >
            {mode === "range" && <div className="mb-4 w-[36rem]">{rangeTabs}</div>}
            <div className={mode === "range" ? "w-[36rem]" : "w-[17.5rem]"}>
              <Calendar
                mode={mode}
                start={start}
                end={end}
                min={min}
                max={max}
                activeField={activeField}
                onPick={pick}
                layout="pager"
                onEscape={() => close()}
              />
            </div>
          </div>,
          document.body
        )}

      <MobileSheet
        open={surface === "sheet"}
        onClose={() => close(false)}
        title={mode === "range" ? "Travel dates" : startLabel}
        snapPoints={["92%"]}
        footer={
          mode === "range" ? (
            <button
              type="button"
              onClick={() => close(false)}
              className="pressable min-h-[48px] w-full rounded-xl bg-manzo-blue py-3 text-base font-semibold text-white transition hover:bg-manzo-blue-dark"
            >
              Done
            </button>
          ) : undefined
        }
      >
        <div className="sticky -top-4 z-10 -mx-5 -mt-4 mb-3 border-b border-slate-100 bg-white px-5 pb-2 pt-3">
          {rangeTabs}
          {sheetExtra && <div className={rangeTabs ? "mt-2" : undefined}>{sheetExtra}</div>}
          {prompt && (
            <p className="mt-2 text-xs font-semibold text-slate-500" aria-live="polite">
              {prompt}
            </p>
          )}
          <div className="-mx-4 mt-2 grid grid-cols-7 text-center text-xs font-semibold text-slate-500" aria-hidden="true">
            {WEEKDAY_INITIALS.map((w, i) => (
              <span key={i}>{w}</span>
            ))}
          </div>
        </div>
        <Calendar
          mode={mode}
          start={start}
          end={end}
          min={min}
          max={max}
          activeField={activeField}
          onPick={pick}
          layout="list"
        />
      </MobileSheet>
    </div>
  );
}
