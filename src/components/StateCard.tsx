import React from "react";

type IconType = React.ComponentType<{
  className?: string;
  "aria-hidden"?: boolean | "true";
}>;

const TONES = {
  neutral: "bg-manzo-tint-blue text-manzo-blue-ink",
  warning: "bg-manzo-tint-amber text-amber-700",
  danger: "bg-red-50 text-red-600",
} as const;

/**
 * One design for every empty, error and edge state: icon tile, title, one sentence, one primary action
 * (plus an optional quieter second one). Extra content such as nearby dates goes in `children`.
 */
export function StateCard({
  icon: Icon,
  tone = "neutral",
  title,
  body,
  primary,
  secondary,
  children,
  footer,
  role,
  headingLevel = "h2",
  className = "",
}: {
  icon: IconType;
  tone?: keyof typeof TONES;
  title: React.ReactNode;
  body: React.ReactNode;
  primary?: React.ReactNode;
  secondary?: React.ReactNode;
  children?: React.ReactNode;
  /** Quiet links under the actions (phone, WhatsApp). */
  footer?: React.ReactNode;
  role?: "alert" | "status";
  headingLevel?: "h1" | "h2" | "h3";
  className?: string;
}) {
  const Heading = headingLevel;
  return (
    <div
      role={role}
      className={`animate-fade-in rounded-2xl border border-border-subtle bg-white p-5 text-center shadow-card sm:p-8 ${className}`}
    >
      <span
        className={`mx-auto flex h-14 w-14 items-center justify-center rounded-2xl ${TONES[tone]}`}
      >
        <Icon className="h-7 w-7" aria-hidden="true" />
      </span>
      <Heading className="mt-4 text-title font-bold text-slate-900">
        {title}
      </Heading>
      <p className="mx-auto mt-1.5 max-w-md text-sm text-slate-600">{body}</p>
      {children}
      {(primary || secondary) && (
        <div className="mx-auto mt-6 grid max-w-sm gap-2.5 sm:flex sm:max-w-none sm:justify-center">
          {primary}
          {secondary}
        </div>
      )}
      {footer}
    </div>
  );
}
