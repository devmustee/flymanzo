import React from "react";
import Link from "next/link";

/**
 * Design system v2 primitives. Styling only: no state, no dependencies.
 *
 * Use the class helpers (`buttonClass`, `chipClass`) when the element must stay a specific tag
 * (Next <Link>, <a target=_blank>, <label>), and the components when a plain one will do.
 */

const cx = (...parts: (string | false | null | undefined)[]) => parts.filter(Boolean).join(" ");

/* ---------------------------------- Buttons ---------------------------------- */

export type ButtonVariant =
  | "primary" // brand blue, the one main action per area
  | "secondary" // white with a line, the alternative action
  | "ghost" // text-only, tertiary actions and "View all" links
  | "whatsapp" // talk to the team on WhatsApp
  | "inverse" // white on navy surfaces
  | "inverse-outline"; // outline on navy surfaces

export type ButtonSize = "md" | "lg";

const VARIANT: Record<ButtonVariant, string> = {
  primary: "bg-manzo-blue text-white shadow-card hover:bg-manzo-blue-dark disabled:bg-slate-400",
  secondary: "border border-border-subtle bg-white text-slate-800 hover:border-slate-300 hover:bg-slate-50",
  ghost: "text-manzo-blue-ink hover:bg-manzo-tint-blue",
  whatsapp: "bg-emerald-700 text-white shadow-card hover:bg-emerald-800",
  inverse: "bg-white text-manzo-navy hover:bg-slate-100",
  "inverse-outline": "border border-white/25 bg-white/5 text-white hover:bg-white/10",
};

const SIZE: Record<ButtonSize, string> = {
  md: "min-h-[44px] px-5 text-sm",
  lg: "min-h-[48px] px-6 text-[0.9375rem]",
};

export function buttonClass({
  variant = "primary",
  size = "md",
  fullWidth = false,
  className,
}: { variant?: ButtonVariant; size?: ButtonSize; fullWidth?: boolean; className?: string } = {}) {
  return cx(
    "pressable inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition",
    "focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-manzo-blue/25",
    "disabled:cursor-not-allowed",
    VARIANT[variant],
    SIZE[size],
    fullWidth && "w-full",
    className
  );
}

type ButtonStyleProps = { variant?: ButtonVariant; size?: ButtonSize; fullWidth?: boolean };

export function Button({
  variant,
  size,
  fullWidth,
  className,
  type = "button",
  ...rest
}: ButtonStyleProps & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button type={type} className={buttonClass({ variant, size, fullWidth, className })} {...rest} />;
}

export function ButtonLink({
  variant,
  size,
  fullWidth,
  className,
  ...rest
}: ButtonStyleProps & React.ComponentProps<typeof Link>) {
  return <Link className={buttonClass({ variant, size, fullWidth, className })} {...rest} />;
}

/** External links (WhatsApp, tel:, mailto:). Opens a new tab only for http(s). */
export function ButtonAnchor({
  variant,
  size,
  fullWidth,
  className,
  href,
  ...rest
}: ButtonStyleProps & React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) {
  const external = /^https?:/.test(href);
  return (
    <a
      href={href}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className={buttonClass({ variant, size, fullWidth, className })}
      {...rest}
    />
  );
}

/* ---------------------------------- Chips & badges ---------------------------------- */

export function chipClass({ active = false, className }: { active?: boolean; className?: string } = {}) {
  return cx(
    "pressable inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-label font-semibold transition",
    active
      ? "border-manzo-blue bg-manzo-tint-blue text-manzo-blue-ink"
      : "border-border-subtle bg-white text-slate-700 hover:border-slate-300",
    className
  );
}

export type BadgeTone = "blue" | "amber" | "green" | "slate" | "on-dark";

const BADGE: Record<BadgeTone, string> = {
  blue: "bg-manzo-tint-blue text-manzo-blue-ink",
  amber: "bg-manzo-tint-amber text-amber-800",
  green: "bg-emerald-50 text-emerald-800",
  slate: "bg-slate-100 text-slate-700",
  "on-dark": "border border-white/15 bg-white/10 text-manzo-gold backdrop-blur-sm",
};

export function Badge({
  tone = "blue",
  className,
  children,
}: {
  tone?: BadgeTone;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <span
      className={cx(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-caption font-semibold",
        BADGE[tone],
        className
      )}
    >
      {children}
    </span>
  );
}

/* ---------------------------------- Section header ---------------------------------- */

/**
 * Eyebrow + title + lead. Left-aligned on phones; `align="center"` centres from `sm` up only,
 * so phone sections always share one left edge.
 */
export function SectionHeader({
  eyebrow,
  title,
  lead,
  align = "left",
  tone = "light",
  as: Heading = "h2",
  className,
  leadClassName,
  children,
}: {
  eyebrow?: React.ReactNode;
  title: React.ReactNode;
  lead?: React.ReactNode;
  align?: "left" | "center";
  tone?: "light" | "dark";
  as?: "h1" | "h2";
  className?: string;
  /** Extra classes for the lead paragraph (e.g. `hidden sm:block`). */
  leadClassName?: string;
  /** Actions under the lead (buttons, links). */
  children?: React.ReactNode;
}) {
  const centered = align === "center";
  const dark = tone === "dark";
  return (
    <div className={cx(centered && "sm:mx-auto sm:max-w-2xl sm:text-center", className)}>
      {eyebrow && (
        <p
          className={cx(
            "text-caption font-semibold uppercase tracking-[0.14em]",
            dark ? "text-manzo-amber" : "text-manzo-blue-ink"
          )}
        >
          {eyebrow}
        </p>
      )}
      <Heading
        className={cx(
          !!eyebrow && "mt-2",
          Heading === "h1" ? "text-h1" : "text-h2",
          "font-bold tracking-tight",
          dark ? "text-white" : "text-slate-900"
        )}
      >
        {title}
      </Heading>
      {lead && (
        <p className={cx("mt-3 text-body", dark ? "text-slate-300" : "text-slate-600", centered && "sm:mx-auto", leadClassName)}>
          {lead}
        </p>
      )}
      {children && (
        <div className={cx("mt-5 flex flex-col gap-2.5 sm:flex-row", centered && "sm:justify-center")}>{children}</div>
      )}
    </div>
  );
}

/* ---------------------------------- Card ---------------------------------- */

export function Card({
  variant = "flat",
  className,
  children,
  ...rest
}: { variant?: "flat" | "raised" } & React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cx(
        "rounded-2xl border border-border-subtle bg-white p-4 sm:p-6",
        variant === "raised" ? "shadow-raised" : "shadow-card",
        className
      )}
      {...rest}
    >
      {children}
    </div>
  );
}
