"use client";

import React, { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";

interface MobileSheetProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  /**
   * Optional sheet heights on phones, smallest first (e.g. `["50%", "92%"]`, as a share of the
   * viewport). The sheet opens at the first one; dragging moves between them. Without snap points
   * the sheet sizes to its content (up to 88% of the viewport).
   */
  snapPoints?: string[];
  /** Optional content pinned below the scroll area (e.g. an action button). */
  footer?: React.ReactNode;
}

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** Release speed (px/ms) that counts as a flick. */
const FLICK_VELOCITY = 0.5;
/** Share of the sheet's height a slow drag must cover to dismiss / change snap point. */
const DRAG_DISTANCE_RATIO = 0.3;
const CLOSE_MS = 200;

function isDesktop() {
  return window.matchMedia("(min-width: 768px)").matches;
}

function snapToPx(point: string) {
  const vh = window.visualViewport?.height ?? window.innerHeight;
  const n = parseFloat(point);
  return point.endsWith("px") ? n : (vh * n) / 100;
}

function prefersReducedMotion() {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/**
 * Bottom sheet on phones, centred dialog from `md` up.
 *
 * - Swipe the grabber or header down to dismiss (flick or 30% of the height); rubber-bands upward.
 * - Optional snap points let the sheet open half-height and be dragged taller.
 * - Focus is trapped inside, starts on the first control (or an `autoFocus`/`data-autofocus`
 *   element) and returns to the trigger on close; the rest of the page is `inert`.
 */
export function MobileSheet({ open, onClose, title, children, snapPoints, footer }: MobileSheetProps) {
  const [mounted, setMounted] = useState(false);
  const [snapIdx, setSnapIdx] = useState(0);
  const sheetRef = useRef<HTMLDivElement>(null);
  const backdropRef = useRef<HTMLDivElement>(null);
  const closingRef = useRef(false);
  const onCloseRef = useRef(onClose);
  const titleId = useId();

  useLayoutEffect(() => {
    onCloseRef.current = onClose;
  });

  useEffect(() => {
    queueMicrotask(() => setMounted(true));
  }, []);

  // Reset to the first snap point each time the sheet opens.
  useEffect(() => {
    if (open) {
      closingRef.current = false;
      queueMicrotask(() => setSnapIdx(0));
    }
  }, [open]);

  /** Slide out, then tell the parent. Used by drag-dismiss; buttons/Escape close instantly. */
  const animateClose = useCallback(() => {
    const sheet = sheetRef.current;
    if (!sheet || closingRef.current) return;
    closingRef.current = true;
    if (prefersReducedMotion()) {
      onCloseRef.current();
      return;
    }
    sheet.style.transition = `transform ${CLOSE_MS}ms cubic-bezier(0.32, 0.72, 0, 1)`;
    sheet.style.transform = "translateY(100%)";
    if (backdropRef.current) {
      backdropRef.current.style.transition = `opacity ${CLOSE_MS}ms ease`;
      backdropRef.current.style.opacity = "0";
    }
    window.setTimeout(() => onCloseRef.current(), CLOSE_MS);
  }, []);

  // Escape, focus trap, inert background, scroll lock, focus return.
  useEffect(() => {
    if (!open || !mounted) return;
    const sheet = sheetRef.current;
    const portalRoot = backdropRef.current;
    if (!sheet || !portalRoot) return;

    const trigger = document.activeElement as HTMLElement | null;

    const inerted: HTMLElement[] = [];
    for (const el of Array.from(document.body.children)) {
      if (el instanceof HTMLElement && el !== portalRoot && !el.contains(portalRoot) && !el.inert) {
        el.inert = true;
        inerted.push(el);
      }
    }

    const body = document.body;
    const prevOverflow = body.style.overflow;
    const prevOverscroll = body.style.overscrollBehavior;
    body.style.overflow = "hidden";
    body.style.overscrollBehavior = "contain";

    // Initial focus: an element that asked for it, else the first control in the content,
    // else the close button.
    const focusInitial = () => {
      if (sheet.contains(document.activeElement)) return;
      const preferred = sheet.querySelector<HTMLElement>("[data-autofocus], [autofocus]");
      const content = sheet.querySelector<HTMLElement>("[data-sheet-content]");
      const first = content?.querySelector<HTMLElement>(FOCUSABLE);
      const fallback = sheet.querySelector<HTMLElement>(FOCUSABLE);
      (preferred ?? first ?? fallback)?.focus({ preventScroll: true });
    };
    const raf = requestAnimationFrame(focusInitial);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onCloseRef.current();
        return;
      }
      if (e.key !== "Tab") return;
      const items = Array.from(sheet.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
        (el) => el.offsetParent !== null || el === document.activeElement
      );
      if (items.length === 0) {
        e.preventDefault();
        return;
      }
      const first = items[0];
      const last = items[items.length - 1];
      const active = document.activeElement;
      if (e.shiftKey && (active === first || !sheet.contains(active))) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && (active === last || !sheet.contains(active))) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKeyDown);

    return () => {
      cancelAnimationFrame(raf);
      document.removeEventListener("keydown", onKeyDown);
      inerted.forEach((el) => (el.inert = false));
      body.style.overflow = prevOverflow;
      body.style.overscrollBehavior = prevOverscroll;
      if (trigger && document.contains(trigger)) trigger.focus({ preventScroll: true });
    };
  }, [open, mounted]);

  // Drag handling on the grabber + header (phones only).
  const drag = useRef<{
    startY: number;
    lastY: number;
    lastT: number;
    velocity: number;
    startHeight: number;
    pointerId: number;
  } | null>(null);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const sheet = sheetRef.current;
    if (!sheet || isDesktop() || closingRef.current) return;
    if (e.pointerType === "mouse" && e.button !== 0) return;
    if ((e.target as HTMLElement).closest("button, a, input, select, textarea")) return;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Pointer already released (or synthetic); dragging still works while over the header.
    }
    drag.current = {
      startY: e.clientY,
      lastY: e.clientY,
      lastT: performance.now(),
      velocity: 0,
      startHeight: sheet.getBoundingClientRect().height,
      pointerId: e.pointerId,
    };
    sheet.style.transition = "none";
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    const sheet = sheetRef.current;
    if (!d || !sheet || e.pointerId !== d.pointerId) return;
    const now = performance.now();
    const dt = Math.max(1, now - d.lastT);
    d.velocity = (e.clientY - d.lastY) / dt;
    d.lastY = e.clientY;
    d.lastT = now;

    const dy = e.clientY - d.startY;
    const maxSnapPx = snapPoints?.length ? snapToPx(snapPoints[snapPoints.length - 1]) : d.startHeight;

    if (dy >= 0) {
      sheet.style.transform = `translateY(${dy}px)`;
      if (snapPoints?.length) sheet.style.height = `${d.startHeight}px`;
      if (backdropRef.current) {
        backdropRef.current.style.opacity = String(Math.max(0.2, 1 - dy / (d.startHeight * 1.5)));
      }
      return;
    }

    // Dragging up: grow toward the tallest snap point, then rubber-band.
    const up = -dy;
    const room = Math.max(0, maxSnapPx - d.startHeight);
    const grow = Math.min(up, room);
    const overshoot = up - grow;
    const rubber = overshoot > 0 ? Math.sqrt(overshoot) * 2.5 : 0;
    if (snapPoints?.length) sheet.style.height = `${d.startHeight + grow}px`;
    sheet.style.transform = `translateY(${-rubber}px)`;
  };

  const endDrag = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    const sheet = sheetRef.current;
    if (!d || !sheet || e.pointerId !== d.pointerId) return;
    drag.current = null;
    const dy = e.clientY - d.startY;
    const flickDown = d.velocity > FLICK_VELOCITY;
    const flickUp = d.velocity < -FLICK_VELOCITY;
    const far = Math.abs(dy) > d.startHeight * DRAG_DISTANCE_RATIO;

    const settle = () => {
      sheet.style.transition =
        "transform 240ms cubic-bezier(0.32, 0.72, 0, 1), height 240ms cubic-bezier(0.32, 0.72, 0, 1)";
      sheet.style.transform = "translateY(0)";
      if (backdropRef.current) {
        backdropRef.current.style.transition = "opacity 200ms ease";
        backdropRef.current.style.opacity = "1";
      }
    };

    if (Math.abs(dy) < 4) {
      // A tap, not a drag.
      settle();
      if (snapPoints?.length) sheet.style.height = "";
      return;
    }

    if (dy > 0 && (flickDown || far)) {
      if (snapPoints?.length && snapIdx > 0) {
        settle();
        sheet.style.height = `${snapToPx(snapPoints[snapIdx - 1])}px`;
        setSnapIdx(snapIdx - 1);
        return;
      }
      animateClose();
      return;
    }

    if (snapPoints?.length) {
      let next = snapIdx;
      if (dy < 0 && (flickUp || far || -dy > 40)) next = Math.min(snapPoints.length - 1, snapIdx + 1);
      settle();
      sheet.style.height = `${snapToPx(snapPoints[next])}px`;
      if (next !== snapIdx) setSnapIdx(next);
      return;
    }

    settle();
  };

  if (!open || !mounted) return null;

  const snapHeight = snapPoints?.length ? snapPoints[snapIdx] : undefined;

  return createPortal(
    <div
      ref={backdropRef}
      className="fixed inset-0 z-[70] flex items-end justify-center overscroll-contain bg-slate-950/55 backdrop-blur-[2px] md:items-center md:p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onCloseRef.current();
      }}
    >
      <div
        ref={sheetRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        style={
          snapHeight
            ? ({ "--sheet-h": snapHeight.endsWith("%") ? `${parseFloat(snapHeight)}dvh` : snapHeight } as React.CSSProperties)
            : undefined
        }
        className={`animate-sheet-up relative flex w-full flex-col overflow-hidden rounded-t-3xl bg-white shadow-[0_120px_0_0_#fff,0_25px_50px_-12px_rgb(0_0_0/0.25)] will-change-transform md:max-w-lg md:rounded-3xl md:shadow-overlay ${
          snapHeight ? "h-(--sheet-h) max-h-[92dvh] md:h-auto md:max-h-[88dvh]" : "max-h-[88dvh]"
        }`}
      >
        <div
          className="shrink-0 cursor-grab touch-none select-none active:cursor-grabbing md:cursor-auto md:touch-auto"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
        >
          {/* Mobile grabber bar */}
          <div className="flex justify-center pt-2.5 md:hidden" aria-hidden="true">
            <span className="h-1.5 w-11 rounded-full bg-slate-300" />
          </div>

          <div className="flex items-center justify-between border-b border-slate-100 py-2 pl-5 pr-3">
            <h2 id={titleId} className="text-base font-extrabold text-slate-900">
              {title}
            </h2>
            <button
              type="button"
              onClick={() => onCloseRef.current()}
              aria-label={`Close ${title}`}
              className="pressable inline-flex h-11 w-11 items-center justify-center rounded-full text-slate-500 hover:bg-slate-100 hover:text-slate-900"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div
          data-sheet-content
          className={`flex-1 overflow-y-auto overscroll-contain px-5 py-4 ${footer ? "" : "pb-safe"}`}
        >
          {children}
        </div>

        {footer && (
          <div className="shrink-0 border-t border-slate-100 bg-white px-5 pt-3 pb-safe">{footer}</div>
        )}
      </div>
    </div>,
    document.body
  );
}
