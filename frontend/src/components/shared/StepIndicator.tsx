const steps = ['Capture', 'Review', 'Price', 'Confirm', 'Done'] as const;

export function StepIndicator({ currentStep = 1 }: { currentStep?: number }) {
  return (
    <div className="grid gap-3 sm:grid-cols-5">
      {steps.map((step, index) => {
        const isActive = index + 1 === currentStep;

        return (
          <div
            key={step}
            className={`rounded-2xl border px-4 py-3 text-sm ${
              isActive
                ? 'border-rust bg-rust/10 text-sand'
                : 'border-white/10 bg-white/5 text-sand/65'
            }`}
          >
            <span className="block text-xs uppercase tracking-[0.2em] text-sand/50">Step {index + 1}</span>
            <span className="mt-1 block font-medium">{step}</span>
          </div>
        );
      })}
    </div>
  );
}
