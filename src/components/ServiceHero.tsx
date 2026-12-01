import React from "react";
import Image from "next/image";
import { AlertCircle, Check } from "lucide-react";

type IconType = React.ComponentType<{ className?: string }>;

/**
 * Opening shot for a service page. All variants share the navy surface and type, but lead with different
 * content so the pages stop looking identical:
 *  - "panel":  what we arrange, on a tinted card with the service icon (or a photo, once a correct one exists);
 *  - "facts":  the rules to know, on a white card (Visa);
 *  - "action": contact buttons in the hero itself, with a photo beside them (Rides).
 * Copy comes from the page; nothing here adds claims or numbers.
 */
export function ServiceHero({
  icon: Icon,
  eyebrow,
  title,
  lead,
  variant,
  listHeading,
  items = [],
  image,
  actions,
}: {
  icon: IconType;
  eyebrow: string;
  title: React.ReactNode;
  lead: React.ReactNode;
  variant: "panel" | "facts" | "action";
  listHeading?: string;
  items?: string[];
  /** Only a photo that actually shows this service. */
  image?: { src: string; alt: string };
  actions?: React.ReactNode;
}) {
  return (
    <section className="hero-surface py-10 text-white sm:py-16">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-6 px-4 sm:gap-8 sm:px-6 lg:grid-cols-12 lg:items-center lg:px-8">
        <div className="lg:col-span-7">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-manzo-gold">
            <Icon className="h-3.5 w-3.5" />
            {eyebrow}
          </span>
          <h1 className="mt-4 text-h1 font-extrabold tracking-tight">{title}</h1>
          <p className="mt-3 max-w-2xl text-body text-slate-300">{lead}</p>
          {actions && <div className="mt-6 grid gap-2.5 sm:flex sm:flex-wrap sm:gap-3">{actions}</div>}
        </div>

        <div className="lg:col-span-5">
          {variant === "panel" &&
            (image ? (
              <div className="relative h-44 overflow-hidden rounded-2xl ring-1 ring-white/10 sm:h-56">
                <Image src={image.src} alt={image.alt} fill loading="eager" fetchPriority="high" sizes="(max-width: 1024px) 100vw, 40vw" className="object-cover" />
              </div>
            ) : (
              <div className="rounded-2xl border border-white/10 bg-white/5 p-5 sm:p-6">
                <div className="flex items-center gap-3">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-manzo-blue text-white">
                    <Icon className="h-6 w-6" />
                  </span>
                  {listHeading && <p className="text-title font-bold">{listHeading}</p>}
                </div>
                <ul className="mt-4 space-y-2.5">
                  {items.map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-sm text-slate-200">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-manzo-gold" />
                      {item}
                    </li>
                  ))}
                </ul>
              </div>
            ))}

          {variant === "facts" && (
            <div className="rounded-2xl bg-white p-5 text-slate-900 shadow-raised sm:p-6">
              {listHeading && <p className="text-title font-bold">{listHeading}</p>}
              <ol className="mt-3 space-y-3">
                {items.map((item, i) => (
                  <li key={item} className="flex items-start gap-3 text-sm text-slate-700">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-manzo-tint-blue text-xs font-semibold text-manzo-blue-ink tabular-nums">
                      {i + 1}
                    </span>
                    {item}
                  </li>
                ))}
              </ol>
            </div>
          )}

          {variant === "action" && image && (
            <div className="relative h-44 overflow-hidden rounded-2xl ring-1 ring-white/10 sm:h-64">
              <Image src={image.src} alt={image.alt} fill loading="eager" fetchPriority="high" sizes="(max-width: 1024px) 100vw, 40vw" className="object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-manzo-navy/70 to-transparent" />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}

/** Calm inline notice for a service that's booked through the team for now (replaces the amber alert box). */
export function ServiceNotice({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-3 rounded-2xl border border-border-subtle bg-white p-4 shadow-card sm:p-5">
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-manzo-tint-amber text-amber-700">
        <AlertCircle className="h-5 w-5" />
      </span>
      <div>
        <h2 className="text-sm font-semibold text-slate-900">{title}</h2>
        <p className="mt-1 text-sm text-slate-600">{children}</p>
      </div>
    </div>
  );
}
