import { Check } from "lucide-react";

const STEPS = [
  { id: 1, label: "Flight Selection" },
  { id: 2, label: "Passenger & Extras" },
  { id: 3, label: "Overview & Payment" },
];

export function BookingStepper({ currentStep }: { currentStep: 1 | 2 | 3 }) {
  return (
    <nav aria-label="Booking progress" className="mb-6 sm:mb-8">
      <ol className="flex items-center justify-center gap-2 sm:gap-6">
        {STEPS.map((step, idx) => {
          const isCompleted = step.id < currentStep;
          const isActive = step.id === currentStep;
          return (
            <li
              key={step.id}
              aria-current={isActive ? "step" : undefined}
              className="flex min-w-0 items-center gap-2 sm:gap-2.5"
            >
              <span
                className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-semibold ${
                  isCompleted
                    ? "bg-emerald-700 text-white"
                    : isActive
                    ? "bg-manzo-blue text-white ring-4 ring-manzo-blue/15"
                    : "bg-slate-200 text-slate-600"
                }`}
              >
                {isCompleted ? <Check className="animate-check h-4 w-4" /> : step.id}
              </span>
              {/* On phones only the active step shows its label, keeping the stepper on one row */}
              <span
                className={`whitespace-nowrap text-xs font-semibold sm:text-sm ${
                  isActive ? "inline text-slate-900" : "sr-only sm:not-sr-only sm:inline"
                } ${isCompleted ? "text-emerald-700" : !isActive ? "text-slate-500" : ""}`}
              >
                {step.label}
              </span>
              {idx < STEPS.length - 1 && (
                <span
                  aria-hidden="true"
                  className={`inline-block h-px w-5 sm:w-8 ${
                    isCompleted ? "bg-emerald-400" : "bg-slate-300"
                  }`}
                />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
