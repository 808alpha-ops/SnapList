import type { SoldComp } from '../../types';

function currencyFormatter(value: number): string {
  return new Intl.NumberFormat('en-US', {
    currency: 'USD',
    style: 'currency',
  }).format(value);
}

export function CompChart({ comps }: { comps: SoldComp[] }) {
  if (comps.length === 0) {
    return (
      <div className="rounded-3xl border border-dashed border-white/15 p-6 text-sm text-sand/70">
        Run a pricing lookup to see comparable listing prices.
      </div>
    );
  }

  const highestPrice = Math.max(...comps.map((comp) => comp.price));

  return (
    <div className="space-y-3 rounded-3xl border border-white/10 bg-black/20 p-5 text-sm text-sand/80">
      {comps.slice(0, 6).map((comp) => {
        const width = highestPrice > 0 ? `${Math.max((comp.price / highestPrice) * 100, 12)}%` : '12%';

        return (
          <div key={`${comp.url}-${comp.title}`} className="space-y-2">
            <div className="flex items-center justify-between gap-4 text-xs uppercase tracking-[0.18em] text-sand/50">
              <span className="truncate">{comp.condition}</span>
              <span>{currencyFormatter(comp.price)}</span>
            </div>
            <div className="h-3 overflow-hidden rounded-full bg-white/5">
              <div className="h-full rounded-full bg-gradient-to-r from-moss to-rust" style={{ width }} />
            </div>
            <div className="truncate text-sm text-sand/75">{comp.title}</div>
          </div>
        );
      })}
    </div>
  );
}
