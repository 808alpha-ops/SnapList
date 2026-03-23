import { useState } from 'react';

import { useSearchCandidates } from '../../hooks/useSearchCandidates';
import type { SearchCandidate } from '../../types';
import { ErrorMessage } from '../shared/ErrorMessage';

type TextSearchProps = {
  isIdentifying: boolean;
  onSearch: (query: string) => void;
};

export function TextSearch({ isIdentifying, onSearch }: TextSearchProps) {
  const [query, setQuery] = useState('sample listing item collectible');
  const candidateSearch = useSearchCandidates();

  const candidates: SearchCandidate[] = candidateSearch.data ?? [];

  return (
    <section className="rounded-3xl border border-white/10 bg-white/5 p-6">
      <h3 className="font-display text-2xl text-sand">Text Search</h3>
      <p className="mt-2 text-sm text-sand/70">Search by text, then pick the best candidate before sending it into review.</p>

      <div className="mt-4 flex flex-col gap-3">
        <input
          className="rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-sand outline-none transition focus:border-rust/70"
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search for an item"
          type="text"
          value={query}
        />
        <button
          className="rounded-2xl bg-rust px-4 py-3 text-sm font-semibold text-ink transition hover:bg-rust/90 disabled:cursor-not-allowed disabled:opacity-60"
          disabled={isIdentifying || candidateSearch.isPending || query.trim().length === 0}
          onClick={() => candidateSearch.mutate(query)}
          type="button"
        >
          {candidateSearch.isPending ? 'Searching...' : 'Find candidates'}
        </button>
      </div>

      {candidateSearch.isError ? (
        <div className="mt-4">
          <ErrorMessage message="Search candidates could not be loaded from eBay. Check your app token setup and try again." />
        </div>
      ) : null}

      {candidates.length > 0 ? (
        <div className="mt-4 space-y-3">
          {candidates.map((candidate) => (
            <div
              key={candidate.itemWebUrl}
              className="flex items-center justify-between gap-4 rounded-2xl border border-white/10 bg-black/20 px-4 py-3"
            >
              <div className="min-w-0 flex-1">
                <div className="truncate text-sm font-semibold text-sand">{candidate.title}</div>
                <div className="mt-1 text-xs text-sand/60">
                  {candidate.condition}
                  {candidate.price !== null ? ` - $${candidate.price.toFixed(2)}` : ''}
                </div>
              </div>
              <button
                className="rounded-xl border border-white/10 px-3 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-sand transition hover:border-rust/70 hover:text-white"
                disabled={isIdentifying}
                onClick={() => onSearch(candidate.title)}
                type="button"
              >
                Select
              </button>
            </div>
          ))}
        </div>
      ) : null}
    </section>
  );
}
