import type { IdentifiedItem } from '../../types';

type Confidence = IdentifiedItem['confidence'];

const palette: Record<Confidence, string> = {
  high: 'bg-emerald-500/15 text-emerald-200',
  medium: 'bg-amber-500/15 text-amber-100',
  low: 'bg-rose-500/15 text-rose-100',
};

export function ConfidenceBadge({ confidence = 'medium' }: { confidence?: Confidence }) {
  return (
    <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] ${palette[confidence]}`}>
      {confidence}
    </span>
  );
}
