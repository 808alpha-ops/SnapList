import { useMemo, useState } from 'react';

import type { HistoryEntry } from '../../types';
import { LoadingOverlay } from '../shared/LoadingOverlay';

function formatCurrency(value: number): string {
  return new Intl.NumberFormat('en-US', {
    currency: 'USD',
    style: 'currency',
  }).format(value);
}

type HistoryTableProps = {
  entries: HistoryEntry[];
  isLoading: boolean;
};

export function HistoryTable({ entries, isLoading }: HistoryTableProps) {
  const [sortBy, setSortBy] = useState<'listedAt' | 'price'>('listedAt');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');
  const [statusFilter, setStatusFilter] = useState<'all' | 'live' | 'failed'>('all');
  const [searchFilter, setSearchFilter] = useState('');

  const totals = useMemo(() => {
    const liveEntries = entries.filter((entry) => entry.success);
    const gross = liveEntries.reduce((sum, entry) => sum + entry.price, 0);

    return {
      gross,
      liveCount: liveEntries.length,
      totalCount: entries.length,
    };
  }, [entries]);

  const filteredEntries = useMemo(() => {
    const normalizedSearch = searchFilter.trim().toLowerCase();

    return entries.filter((entry) => {
      const matchesStatus =
        statusFilter === 'all' ? true : statusFilter === 'live' ? entry.success : !entry.success;
      const matchesSearch = normalizedSearch.length === 0
        ? true
        : entry.title.toLowerCase().includes(normalizedSearch) || entry.ebayListingId.toLowerCase().includes(normalizedSearch);

      return matchesStatus && matchesSearch;
    });
  }, [entries, searchFilter, statusFilter]);

  const sortedEntries = useMemo(() => {
    return [...filteredEntries].sort((left, right) => {
      const leftValue = sortBy === 'price' ? left.price : new Date(left.listedAt).getTime();
      const rightValue = sortBy === 'price' ? right.price : new Date(right.listedAt).getTime();
      const result = leftValue - rightValue;

      return sortDirection === 'asc' ? result : -result;
    });
  }, [filteredEntries, sortBy, sortDirection]);

  return (
    <section className="rounded-3xl border border-white/10 bg-white/5 p-6">
      <div className="flex items-center justify-between gap-4">
        <h3 className="font-display text-2xl text-sand">Listing History</h3>
        <div className="flex gap-2">
          <input
            className="rounded-full border border-white/10 bg-black/20 px-3 py-2 text-xs text-sand outline-none placeholder:text-sand/35"
            onChange={(event) => setSearchFilter(event.target.value)}
            placeholder="Filter title or ID"
            type="text"
            value={searchFilter}
          />
          <button
            className={`rounded-full border px-3 py-2 text-xs uppercase tracking-[0.2em] ${statusFilter === 'all' ? 'border-rust bg-rust/10 text-sand' : 'border-white/10 text-sand/65'}`}
            onClick={() => setStatusFilter('all')}
            type="button"
          >
            All
          </button>
          <button
            className={`rounded-full border px-3 py-2 text-xs uppercase tracking-[0.2em] ${statusFilter === 'live' ? 'border-rust bg-rust/10 text-sand' : 'border-white/10 text-sand/65'}`}
            onClick={() => setStatusFilter('live')}
            type="button"
          >
            Live
          </button>
          <button
            className={`rounded-full border px-3 py-2 text-xs uppercase tracking-[0.2em] ${statusFilter === 'failed' ? 'border-rust bg-rust/10 text-sand' : 'border-white/10 text-sand/65'}`}
            onClick={() => setStatusFilter('failed')}
            type="button"
          >
            Failed
          </button>
          <button
            className={`rounded-full border px-3 py-2 text-xs uppercase tracking-[0.2em] ${sortBy === 'listedAt' ? 'border-rust bg-rust/10 text-sand' : 'border-white/10 text-sand/65'}`}
            onClick={() => setSortBy('listedAt')}
            type="button"
          >
            Sort by date
          </button>
          <button
            className={`rounded-full border px-3 py-2 text-xs uppercase tracking-[0.2em] ${sortBy === 'price' ? 'border-rust bg-rust/10 text-sand' : 'border-white/10 text-sand/65'}`}
            onClick={() => setSortBy('price')}
            type="button"
          >
            Sort by price
          </button>
          <button
            className="rounded-full border border-white/10 px-3 py-2 text-xs uppercase tracking-[0.2em] text-sand/65"
            onClick={() => setSortDirection((current) => (current === 'asc' ? 'desc' : 'asc'))}
            type="button"
          >
            {sortDirection === 'asc' ? 'Ascending' : 'Descending'}
          </button>
        </div>
      </div>

      {!isLoading && entries.length > 0 ? (
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
            <div className="text-xs uppercase tracking-[0.2em] text-sand/45">Total listings</div>
            <div className="mt-2 text-xl font-semibold text-sand">{totals.totalCount}</div>
          </div>
          <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
            <div className="text-xs uppercase tracking-[0.2em] text-sand/45">Live listings</div>
            <div className="mt-2 text-xl font-semibold text-sand">{totals.liveCount}</div>
          </div>
          <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
            <div className="text-xs uppercase tracking-[0.2em] text-sand/45">Gross listed value</div>
            <div className="mt-2 text-xl font-semibold text-sand">{formatCurrency(totals.gross)}</div>
          </div>
        </div>
      ) : null}

      {isLoading ? (
        <div className="mt-4">
          <LoadingOverlay message="Loading listing history from SQLite..." />
        </div>
      ) : null}

      {!isLoading && entries.length === 0 ? (
        <p className="mt-2 text-sm text-sand/70">
          Published listings will appear here once the current draft flow creates live records.
        </p>
      ) : null}

      {!isLoading && entries.length > 0 && sortedEntries.length === 0 ? (
        <p className="mt-4 text-sm text-sand/70">
          No history entries match the current filters.
        </p>
      ) : null}

      {!isLoading && sortedEntries.length > 0 ? (
        <div className="mt-4 overflow-hidden rounded-3xl border border-white/10">
          <div className="grid grid-cols-[1.8fr,0.8fr,1fr,0.8fr] gap-4 border-b border-white/10 bg-black/20 px-4 py-3 text-xs uppercase tracking-[0.2em] text-sand/45">
            <span>Title</span>
            <span>Price</span>
            <span>Listed</span>
            <span>Status</span>
          </div>
          {sortedEntries.slice(0, 8).map((entry) => (
            <div
              key={entry.id}
              className="grid grid-cols-[1.8fr,0.8fr,1fr,0.8fr] gap-4 border-b border-white/5 px-4 py-4 text-sm text-sand/80 last:border-b-0"
            >
              <div>
                <div className="font-semibold text-sand">{entry.title}</div>
                {entry.ebayListingUrl ? (
                  <a
                    className="mt-1 inline-flex text-xs text-rust underline underline-offset-4"
                    href={entry.ebayListingUrl}
                    rel="noreferrer"
                    target="_blank"
                  >
                    Open listing
                  </a>
                ) : null}
              </div>
              <span>{formatCurrency(entry.price)}</span>
              <span>{new Date(entry.listedAt).toLocaleString()}</span>
              <span>{entry.success ? 'Live' : 'Failed'}</span>
            </div>
          ))}
        </div>
      ) : null}
    </section>
  );
}
