import { CompChart } from './CompChart';

export function PricingScreen() {
  return (
    <section className="rounded-3xl border border-white/10 bg-white/5 p-6">
      <h3 className="font-display text-2xl text-sand">Pricing</h3>
      <p className="mt-2 text-sm text-sand/70">Suggested pricing and sold comps will appear here.</p>
      <div className="mt-4">
        <CompChart />
      </div>
    </section>
  );
}
