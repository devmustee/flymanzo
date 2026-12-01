"use client";

import { useEffect, useState, type RefObject } from "react";

/** Height the visual viewport must lose before we treat the on-screen keyboard as open. */
const KEYBOARD_MIN_HEIGHT = 120;

const NON_TEXT_INPUT_TYPES = new Set([
  "button",
  "checkbox",
  "color",
  "file",
  "hidden",
  "image",
  "radio",
  "range",
  "reset",
  "submit",
]);

/** True for elements that raise the on-screen keyboard (or a native picker sheet) on phones. */
export function isEditableElement(el: Element | null): el is HTMLElement {
  if (!el || !(el instanceof HTMLElement)) return false;
  if (el.isContentEditable) return true;
  if (el instanceof HTMLTextAreaElement || el instanceof HTMLSelectElement) return true;
  if (el instanceof HTMLInputElement) return !NON_TEXT_INPUT_TYPES.has(el.type);
  return false;
}

/**
 * Reports whether the on-screen keyboard is (very likely) open.
 *
 * - Only ever true on touch devices (`pointer: coarse`), so desktop layouts never change.
 * - Turns true as soon as an editable field is focused, so bars hide before the keyboard animates in.
 * - Uses `visualViewport` to notice when the keyboard is dismissed while focus stays in the field
 *   (e.g. the Android back button), so hidden UI comes back.
 */
export function useKeyboardOpen(): boolean {
  const [fieldFocused, setFieldFocused] = useState(false);
  const [keyboardDismissed, setKeyboardDismissed] = useState(false);
  const [coarsePointer, setCoarsePointer] = useState(false);

  useEffect(() => {
    const mql = window.matchMedia("(pointer: coarse)");
    const syncPointer = () => setCoarsePointer(mql.matches);
    mql.addEventListener("change", syncPointer);

    const vv = window.visualViewport;
    let baseline = vv ? vv.height : window.innerHeight;
    let focused = isEditableElement(document.activeElement);
    // Initial sync, deferred so it doesn't run synchronously inside the effect.
    queueMicrotask(() => {
      syncPointer();
      setFieldFocused(focused);
    });

    const onFocusIn = (e: FocusEvent) => {
      if (!isEditableElement(e.target as Element)) return;
      focused = true;
      setFieldFocused(true);
      setKeyboardDismissed(false);
    };

    const onFocusOut = () => {
      // Focus may be moving straight to another field; check once the move has settled.
      window.setTimeout(() => {
        focused = isEditableElement(document.activeElement);
        setFieldFocused(focused);
        if (!focused) setKeyboardDismissed(false);
      }, 0);
    };

    const onViewportResize = () => {
      if (!vv) return;
      if (!focused) {
        // No field focused: this is the full-height viewport (also covers rotation).
        baseline = vv.height;
        return;
      }
      setKeyboardDismissed(baseline - vv.height < KEYBOARD_MIN_HEIGHT);
    };

    document.addEventListener("focusin", onFocusIn);
    document.addEventListener("focusout", onFocusOut);
    vv?.addEventListener("resize", onViewportResize);

    return () => {
      mql.removeEventListener("change", syncPointer);
      document.removeEventListener("focusin", onFocusIn);
      document.removeEventListener("focusout", onFocusOut);
      vv?.removeEventListener("resize", onViewportResize);
    };
  }, []);

  return coarsePointer && fieldFocused && !keyboardDismissed;
}

/**
 * When a field inside `containerRef` gains focus on a touch device, scroll so the field (and its
 * label) sits in the upper part of the area left visible above the keyboard and below the sticky
 * header. Leaves the page alone when the field is already comfortably visible.
 */
export function useKeepFocusedFieldVisible(containerRef: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const container = containerRef.current;
    if (!container || !window.matchMedia("(pointer: coarse)").matches) return;

    let timer: number | undefined;

    const reveal = (field: HTMLElement) => {
      const vv = window.visualViewport;
      const target = (field.closest("[data-field]") as HTMLElement | null) ?? field;
      const rect = target.getBoundingClientRect();
      const headerH =
        parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--header-h")) || 0;
      const visibleTop = (vv?.offsetTop ?? 0) + headerH + 12;
      const visibleBottom = (vv ? vv.offsetTop + vv.height : window.innerHeight) - 12;
      if (rect.top >= visibleTop && rect.bottom <= visibleBottom) return;
      const desiredTop = visibleTop + (visibleBottom - visibleTop) * 0.2;
      window.scrollBy({ top: rect.top - desiredTop, behavior: "smooth" });
    };

    const onFocusIn = (e: FocusEvent) => {
      const field = e.target as Element;
      if (!isEditableElement(field) || field instanceof HTMLSelectElement) return;
      window.clearTimeout(timer);
      // Wait for the keyboard to finish animating so the visual viewport has its final size.
      timer = window.setTimeout(() => reveal(field), 320);
    };

    container.addEventListener("focusin", onFocusIn);
    return () => {
      window.clearTimeout(timer);
      container.removeEventListener("focusin", onFocusIn);
    };
  }, [containerRef]);
}
