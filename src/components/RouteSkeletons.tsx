import { BookingStepper } from "@/components/BookingStepper";

/**
 * Skeleton screens shown by `loading.tsx` (and Suspense fallbacks) while a route's code and data
 * load. They mirror each page's real layout so nothing jumps when content arrives.
 */

function Bar({ className }: { className: string }) {
  return <div aria-hidden="true" className={`skeleton rounded ${className}`} />;
}

function Shell({ step, children }: { step?: 1 | 2 | 3; children: React.ReactNode }) {
  return (
    <div className="min-h-dvh bg-surface-page pb-16 pt-6 sm:pt-8" role="status" aria-busy="true">
      <span className="sr-only">Loading…</span>
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {step && <BookingStepper currentStep={step} />}
        {children}
      </div>
    </div>
  );
}

export function ResultsSkeleton() {
  return (
    <Shell step={1}>
      <div className="mb-6 rounded-2xl border border-slate-200 bg-white p-5">
        <Bar className="h-6 w-44" />
        <Bar className="mt-2 h-4 w-64 max-w-full" />
        <div className="mt-4 flex gap-2.5 lg:hidden">
          <Bar className="h-11 w-24 rounded-xl" />
          <Bar className="h-11 w-32 rounded-xl" />
        </div>
      </div>
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="hidden rounded-2xl border border-slate-200 bg-white p-5 lg:col-span-3 lg:block">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="mb-5">
              <Bar className="h-3 w-20" />
              <Bar className="mt-3 h-4 w-full" />
              <Bar className="mt-2 h-4 w-3/4" />
            </div>
          ))}
        </div>
        <div className="space-y-3 sm:space-y-4 lg:col-span-9">
          <div className="flex gap-2 rounded-2xl border border-slate-200 bg-white p-2">
            {[0, 1, 2].map((i) => (
              <Bar key={i} className="h-11 w-24 rounded-xl" />
            ))}
          </div>
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="rounded-2xl border border-slate-200 bg-white p-3.5 sm:p-6">
              <div className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <Bar className="h-8 w-8 rounded-lg" />
                  <Bar className="h-4 w-24" />
                </div>
                <Bar className="h-5 w-28" />
              </div>
              <Bar className="mt-3 h-10 w-full rounded-lg" />
              <div className="mt-3 flex items-center justify-between">
                <Bar className="h-6 w-20 rounded-full" />
                <Bar className="h-11 w-24 rounded-xl" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </Shell>
  );
}

export function CheckoutSkeleton({ step }: { step: 2 | 3 }) {
  return (
    <Shell step={step}>
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="space-y-5 lg:col-span-8">
          <div className="rounded-2xl border border-slate-200 bg-white p-4 lg:hidden">
            <Bar className="h-5 w-48" />
            <Bar className="mt-2 h-3.5 w-36" />
          </div>
          {[0, 1].map((i) => (
            <div key={i} className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
              <div className="flex items-center gap-3">
                <Bar className="h-9 w-9 rounded-xl" />
                <div className="flex-1">
                  <Bar className="h-5 w-40" />
                  <Bar className="mt-2 h-3.5 w-56 max-w-full" />
                </div>
              </div>
              <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                {[0, 1, 2, 3].map((j) => (
                  <div key={j}>
                    <Bar className="h-3 w-20" />
                    <Bar className="mt-2 h-12 w-full rounded-xl" />
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
        <div className="hidden lg:col-span-4 lg:block">
          <div className="rounded-2xl border border-slate-200 bg-white p-6">
            <Bar className="h-5 w-36" />
            <Bar className="mt-5 h-20 w-full rounded-xl" />
            <Bar className="mt-5 h-4 w-full" />
            <Bar className="mt-2 h-4 w-full" />
            <Bar className="mt-5 h-8 w-40" />
            <Bar className="mt-5 h-12 w-full rounded-xl" />
          </div>
        </div>
      </div>
    </Shell>
  );
}

export function ConfirmationSkeleton() {
  return (
    <Shell>
      <div className="mx-auto max-w-2xl rounded-2xl border border-slate-200 bg-white p-5 text-center sm:p-8">
        <Bar className="mx-auto h-16 w-16 rounded-full" />
        <Bar className="mx-auto mt-5 h-7 w-64 max-w-full" />
        <Bar className="mx-auto mt-3 h-4 w-80 max-w-full" />
        <Bar className="mx-auto mt-8 h-24 w-full rounded-2xl" />
        <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
          <Bar className="h-12 w-full rounded-xl sm:w-40" />
          <Bar className="h-12 w-full rounded-xl sm:w-40" />
        </div>
      </div>
    </Shell>
  );
}
