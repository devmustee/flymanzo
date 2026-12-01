"use client";

import React, { useEffect, useRef, useState } from "react";

/**
 * Horizontal snap rail for phones that becomes a grid from `sm` up (pass the grid classes in `gridClassName`).
 * Cards peek at 85% width so the next one is visible, and a "2 / 6" counter shows position. No auto-scroll.
 */
export function ScrollRail({
  children,
  label,
  gridClassName = "sm:grid sm:grid-cols-2 sm:gap-5 lg:grid-cols-3",
  className = "",
}: {
  children: React.ReactNode;
  label: string;
  gridClassName?: string;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [index, setIndex] = useState(0);
  const count = React.Children.count(children);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const first = el.firstElementChild as HTMLElement | null;
        if (!first) return;
        const step = first.offsetWidth + parseFloat(getComputedStyle(el).columnGap || "0");
        setIndex(Math.min(count - 1, Math.max(0, Math.round(el.scrollLeft / step))));
      });
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      el.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, [count]);

  return (
    <div className={className}>
      <div
        ref={ref}
        role="list"
        aria-label={label}
        className={`no-scrollbar -mx-4 flex snap-x snap-mandatory scroll-px-4 gap-3 overflow-x-auto px-4 pb-1 sm:mx-0 sm:overflow-visible sm:px-0 sm:pb-0 ${gridClassName}`}
      >
        {React.Children.map(children, (child) => (
          <div role="listitem" className="flex w-[85%] shrink-0 snap-start sm:w-auto">
            {child}
          </div>
        ))}
      </div>
      {count > 1 && (
        <p className="mt-3 text-center text-xs font-semibold text-slate-500 tabular-nums sm:hidden" aria-hidden="true">
          {index + 1} / {count}
        </p>
      )}
    </div>
  );
}
