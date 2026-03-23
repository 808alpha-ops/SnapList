import { useEffect, useMemo, useState } from 'react';
import type { FormEvent } from 'react';

import { usePricing } from '../../hooks/usePricing';
import type { ListingDraft } from '../../types';
import { ErrorMessage } from '../shared/ErrorMessage';
import { LoadingOverlay } from '../shared/LoadingOverlay';
import { CompChart } from './CompChart';

function formatCurrency(value: number): string {
  return new Intl.NumberFormat('en-US', {
    currency: 'USD',
    style: 'currency',
  }).format(value);
}

type PricingScreenProps = {
  draft: ListingDraft;
  onApprovedPriceChange: (value: number | null) => void;
  onApprovalChange: (value: boolean) => void;
  onPriceQueryChange: (value: string) => void;
};

export function PricingScreen({ draft, onApprovedPriceChange, onApprovalChange, onPriceQueryChange }: PricingScreenProps) {
  const derivedQuery = useMemo(
    () => [draft.item.brand, draft.item.model, draft.item.name].filter(Boolean).join(' ').trim(),
    [draft.item.brand, draft.item.model, draft.item.name],
  );
  const [query, setQuery] = useState(draft.priceQuery || derivedQuery);
  const pricing = usePricing();
  const itemContextKey = useMemo(
    () => [draft.item.brand, draft.item.model, draft.item.categoryId, draft.item.condition, draft.item.title].join('|'),
    [draft.item.brand, draft.item.categoryId, draft.item.condition, draft.item.model, draft.item.title],
  );

  useEffect(() => {
    const nextQuery = draft.priceQuery || derivedQuery;
    setQuery(nextQuery);
  }, [derivedQuery, draft.priceQuery]);

  useEffect(() => {
    const nextQuery = (draft.priceQuery || derivedQuery).trim();

    if (!nextQuery) {
      return;
    }

    pricing.mutate({ item: draft.item, query: nextQuery });
  }, [draft.item, draft.priceQuery, derivedQuery, itemContextKey]);

  useEffect(() => {
    if (draft.approvedPrice !== null || !pricing.data?.suggestedPrice) {
      return;
    }

    onApprovedPriceChange(pricing.data.suggestedPrice);
    onApprovalChange(false);
  }, [draft.approvedPrice, onApprovalChange, onApprovedPriceChange, pricing.data?.suggestedPrice]);

  const stats = useMemo(() => {
    if (!pricing.data) {
      return [];
    }

    return [
      { label: 'Suggested', value: formatCurrency(pricing.data.suggestedPrice) },
      { label: 'Median', value: formatCurrency(pricing.data.medianSoldPrice) },
      { label: 'Low', value: formatCurrency(pricing.data.lowSoldPrice) },
      { label: 'High', value: formatCurrency(pricing.data.highSoldPrice) },
      { label: 'Comps', value: String(pricing.data.compCount) },
    ];
  }, [pricing.data]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    pricing.mutate({ item: draft.item, query });
    onPriceQueryChange(query);
  };

  const approvedPrice = draft.approvedPrice ?? pricing.data?.suggestedPrice ?? null;

  return (
    <section className="rounded-3xl border border-white/10 bg-white/5 p-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h3 className="font-display text-2xl text-sand">Pricing</h3>
          <p className="mt-2 text-sm text-sand/70">
            Pricing stays tied to the item currently under review and refreshes as its core details change.
          </p>
        </div>
        <div className="rounded-full border border-white/10 px-3 py-1 text-xs uppercase tracking-[0.2em] text-sand/55">
          Sprint 4
        </div>
      </div>

      <form className="mt-5 flex flex-col gap-3 lg:flex-row" onSubmit={handleSubmit}>
        <input
          className="flex-1 rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-sand outline-none transition placeholder:text-sand/35 focus:border-rust/70"
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search sold comps"
          type="text"
          value={query}
        />
        <button
          className="rounded-2xl bg-rust px-5 py-3 text-sm font-semibold text-ink transition hover:bg-rust/90 disabled:cursor-not-allowed disabled:opacity-60"
          disabled={pricing.isPending || query.trim().length === 0}
          type="submit"
        >
          {pricing.isPending ? 'Looking up...' : 'Run pricing lookup'}
        </button>
      </form>

      <div className="mt-3 flex flex-wrap gap-2 text-xs text-sand/60">
        <span className="rounded-full border border-white/10 px-3 py-1">Brand: {draft.item.brand || 'Unknown'}</span>
        <span className="rounded-full border border-white/10 px-3 py-1">Model: {draft.item.model || 'Unknown'}</span>
        <span className="rounded-full border border-white/10 px-3 py-1">Condition: {draft.item.condition}</span>
        <span className="rounded-full border border-white/10 px-3 py-1">Category: {draft.item.categoryId}</span>
      </div>

      {pricing.isPending ? (
        <div className="mt-4">
          <LoadingOverlay message="Fetching eBay comps and calculating pricing guidance..." />
        </div>
      ) : null}

      {pricing.isError ? (
        <div className="mt-4">
          <ErrorMessage message="Pricing lookup failed. Check your eBay app credentials and try another query." />
        </div>
      ) : null}

      {stats.length > 0 ? (
        <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-5">
          {stats.map((stat) => (
            <div key={stat.label} className="rounded-2xl border border-white/10 bg-black/20 p-4">
              <div className="text-xs uppercase tracking-[0.2em] text-sand/45">{stat.label}</div>
              <div className="mt-2 text-xl font-semibold text-sand">{stat.value}</div>
            </div>
          ))}
        </div>
      ) : null}

      {pricing.data ? (
        <div className="mt-4 grid gap-4 lg:grid-cols-[1fr,280px]">
          <div className="rounded-2xl border border-white/10 bg-black/10 p-4 text-sm text-sand/70">
            Pricing is currently driven by the review draft for {draft.item.title}. Once you confirm the
            price here, that amount is carried directly into publish preparation.
          </div>
          <label className="block rounded-2xl border border-white/10 bg-black/20 p-4">
            <span className="text-xs uppercase tracking-[0.2em] text-sand/45">Approved price</span>
            <input
              className="mt-2 w-full rounded-xl border border-white/10 bg-black/30 px-4 py-3 text-lg font-semibold text-sand outline-none transition focus:border-rust/70"
              min="0"
              onChange={(event) => {
                const nextValue = Number(event.target.value);
                onApprovalChange(false);
                onApprovedPriceChange(Number.isNaN(nextValue) ? null : nextValue);
              }}
              step="0.01"
              type="number"
              value={approvedPrice ?? ''}
            />
            <button
              className={`mt-3 w-full rounded-xl px-4 py-3 text-sm font-semibold transition ${draft.isPriceApproved ? 'bg-moss text-ink' : 'border border-rust/60 bg-rust text-ink hover:bg-rust/90'}`}
              onClick={() => onApprovalChange(!draft.isPriceApproved)}
              type="button"
            >
              {draft.isPriceApproved ? 'Price approved for publish' : 'Approve current price'}
            </button>
          </label>
        </div>
      ) : null}

      <div className="mt-4">
        <CompChart comps={pricing.data?.comps ?? []} />
      </div>

      {pricing.data?.comps.length ? (
        <div className="mt-4 rounded-2xl border border-white/10 bg-black/10 p-4 text-sm text-sand/70">
          Showing the strongest comp matches for the current reviewed item using query: {query}.
        </div>
      ) : null}
    </section>
  );
}
