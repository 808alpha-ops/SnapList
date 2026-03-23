import { ConfidenceBadge } from './ConfidenceBadge';

export function IdentificationReview() {
  return (
    <section className="rounded-3xl border border-white/10 bg-white/5 p-6">
      <div className="flex items-center justify-between gap-4">
        <h3 className="font-display text-2xl text-sand">Identification Review</h3>
        <ConfidenceBadge confidence="medium" />
      </div>
      <p className="mt-2 text-sm text-sand/70">
        Editable AI fields will appear here after the image-identification flow is built.
      </p>
    </section>
  );
}
