import type { ChangeEvent } from 'react';

import type { IdentifiedItem } from '../../types';
import { ConfidenceBadge } from './ConfidenceBadge';

type IdentificationReviewProps = {
  item: IdentifiedItem;
  onFieldChange: (field: keyof IdentifiedItem, value: string) => void;
};

const textFields: Array<{ field: keyof IdentifiedItem; label: string }> = [
  { field: 'name', label: 'Name' },
  { field: 'brand', label: 'Brand' },
  { field: 'model', label: 'Model' },
  { field: 'category', label: 'Category' },
  { field: 'categoryId', label: 'Category ID' },
  { field: 'title', label: 'Listing title' },
];

const conditionDescriptions: Record<IdentifiedItem['condition'], string> = {
  ACCEPTABLE: 'Maps to eBay condition ID 3000',
  GOOD: 'Maps to eBay condition ID 2500',
  LIKE_NEW: 'Maps to eBay condition ID 1500',
  NEW: 'Maps to eBay condition ID 1000',
  VERY_GOOD: 'Maps to eBay condition ID 2000',
};

export function IdentificationReview({ item, onFieldChange }: IdentificationReviewProps) {
  const handleInputChange =
    (field: keyof IdentifiedItem) => (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
      onFieldChange(field, event.target.value);
    };

  return (
    <section className="rounded-3xl border border-white/10 bg-white/5 p-6">
      <div className="flex items-center justify-between gap-4">
        <h3 className="font-display text-2xl text-sand">Identification Review</h3>
        <ConfidenceBadge confidence={item.confidence} />
      </div>

      <p className="mt-2 text-sm text-sand/70">
        Review and edit the draft item details before using them for pricing and publish prep.
      </p>

      <div className="mt-5 grid gap-4 lg:grid-cols-2">
        {textFields.map(({ field, label }) => (
          <label key={field} className="block">
            <span className="text-xs uppercase tracking-[0.2em] text-sand/45">{label}</span>
            <input
              className="mt-2 w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-sand outline-none transition focus:border-rust/70"
              onChange={handleInputChange(field)}
              type="text"
              value={String(item[field] ?? '')}
            />
          </label>
        ))}
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[1fr,220px]">
        <label className="block">
          <span className="text-xs uppercase tracking-[0.2em] text-sand/45">Description</span>
          <textarea
            className="mt-2 min-h-36 w-full rounded-2xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-sand outline-none transition focus:border-rust/70"
            onChange={handleInputChange('description')}
            value={item.description}
          />
          <span className="mt-2 block text-xs text-sand/55">HTML description suggestions stay editable before publish.</span>
        </label>

        <div className="space-y-4 rounded-2xl border border-white/10 bg-black/10 p-4">
          <div>
            <div className="text-xs uppercase tracking-[0.2em] text-sand/45">Condition</div>
            <div className="mt-2 rounded-xl border border-white/10 bg-black/20 px-3 py-2 text-sm text-sand">
              {item.condition}
            </div>
            <div className="mt-2 text-xs text-sand/55">{conditionDescriptions[item.condition]}</div>
          </div>
          <div>
            <div className="text-xs uppercase tracking-[0.2em] text-sand/45">eBay category mapping</div>
            <div className="mt-2 rounded-xl border border-white/10 bg-black/20 px-3 py-2 text-sm text-sand">
              {item.categoryId}
            </div>
            <div className="mt-2 text-xs text-sand/55">Used by the publish step as the default eBay category.</div>
          </div>
          <div>
            <div className="text-xs uppercase tracking-[0.2em] text-sand/45">Key features</div>
            <div className="mt-2 flex flex-wrap gap-2">
              {item.features.map((feature) => (
                <span
                  key={feature}
                  className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-sand/80"
                >
                  {feature}
                </span>
              ))}
            </div>
            <div className="mt-2 text-xs text-sand/55">Barcode enrichment tags appear here when catalog data is merged.</div>
          </div>
        </div>
      </div>
    </section>
  );
}
