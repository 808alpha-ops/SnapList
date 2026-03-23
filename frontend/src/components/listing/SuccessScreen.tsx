import type { ListingDraft, ListingResult } from '../../types';
import { ErrorMessage } from '../shared/ErrorMessage';
import { LoadingOverlay } from '../shared/LoadingOverlay';

function formatCurrency(value: number | null): string {
  if (value === null) {
    return 'Not set';
  }

  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(value);
}

type SuccessScreenProps = {
  canPublish: boolean;
  draft: ListingDraft;
  isPublishing: boolean;
  listingError: string | null;
  listingResult: ListingResult | null;
  onPublish: () => void;
  onResetResult: () => void;
};

export function SuccessScreen({
  canPublish,
  draft,
  isPublishing,
  listingError,
  listingResult,
  onPublish,
  onResetResult,
}: SuccessScreenProps) {
  return (
    <section className="rounded-3xl border border-white/10 bg-white/5 p-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h3 className="font-display text-2xl text-sand">Confirm and Publish</h3>
          <p className="mt-2 text-sm text-sand/70">
            Publish the current reviewed item once the price is approved and eBay auth is connected.
          </p>
        </div>
        <button
          className="rounded-2xl bg-moss px-5 py-3 text-sm font-semibold text-ink transition hover:bg-moss/90 disabled:cursor-not-allowed disabled:opacity-60"
          disabled={!canPublish || isPublishing}
          onClick={onPublish}
          type="button"
        >
          {isPublishing ? 'Publishing...' : 'Publish to eBay'}
        </button>
      </div>

      <div className="mt-5 grid gap-4 lg:grid-cols-3">
        <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
          <div className="text-xs uppercase tracking-[0.2em] text-sand/45">Draft title</div>
          <div className="mt-2 text-base font-semibold text-sand">{draft.item.title}</div>
        </div>
        <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
          <div className="text-xs uppercase tracking-[0.2em] text-sand/45">Approved price</div>
          <div className="mt-2 text-base font-semibold text-sand">{formatCurrency(draft.approvedPrice)}</div>
        </div>
        <div className="rounded-2xl border border-white/10 bg-black/20 p-4">
          <div className="text-xs uppercase tracking-[0.2em] text-sand/45">Approval</div>
          <div className="mt-2 text-base font-semibold text-sand">{draft.isPriceApproved ? 'Approved' : 'Waiting for approval'}</div>
        </div>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-3">
        <div className="rounded-2xl border border-white/10 bg-black/10 p-4 text-sm text-sand/75">
          <div className="text-xs uppercase tracking-[0.2em] text-sand/45">Category ID</div>
          <div className="mt-2 font-semibold text-sand">{draft.item.categoryId || 'Missing'}</div>
        </div>
        <div className="rounded-2xl border border-white/10 bg-black/10 p-4 text-sm text-sand/75">
          <div className="text-xs uppercase tracking-[0.2em] text-sand/45">Condition</div>
          <div className="mt-2 font-semibold text-sand">{draft.item.condition}</div>
        </div>
        <div className="rounded-2xl border border-white/10 bg-black/10 p-4 text-sm text-sand/75">
          <div className="text-xs uppercase tracking-[0.2em] text-sand/45">Description</div>
          <div className="mt-2 line-clamp-2 text-sand">{draft.item.description || 'Missing'}</div>
        </div>
      </div>

      {!canPublish && !listingResult ? (
        <div className="mt-4 rounded-2xl border border-white/10 bg-black/10 p-4 text-sm text-sand/70">
          To publish, connect eBay, set a price, and explicitly approve that price from the pricing step.
        </div>
      ) : null}

      {isPublishing ? (
        <div className="mt-4">
          <LoadingOverlay message="Submitting inventory item, offer, and publish request to eBay..." />
        </div>
      ) : null}

      {listingError ? (
        <div className="mt-4">
          <ErrorMessage message={listingError} />
        </div>
      ) : null}

      {listingResult ? (
        <div className="mt-4 rounded-2xl border border-moss/30 bg-moss/10 p-5 text-sm text-sand/85">
          <div className="flex items-start justify-between gap-4">
            <div>
              <div className="text-xs uppercase tracking-[0.2em] text-moss">Published</div>
              <div className="mt-2 text-lg font-semibold text-sand">{listingResult.title}</div>
              <div className="mt-2">Listing ID: {listingResult.ebayListingId}</div>
              <div className="mt-1">Published price: {formatCurrency(listingResult.price)}</div>
              <div className="mt-1">Notification: {listingResult.notificationSent ? 'Email sent' : 'No email confirmation yet'}</div>
              {listingResult.notificationError ? <div className="mt-1 text-amber-200">{listingResult.notificationError}</div> : null}
              <a
                className="mt-3 inline-flex text-sm font-semibold text-sand underline underline-offset-4"
                href={listingResult.ebayListingUrl || '#'}
                rel="noreferrer"
                target="_blank"
              >
                Open live listing
              </a>
            </div>
            <button
              className="rounded-full border border-white/10 px-3 py-2 text-xs uppercase tracking-[0.2em] text-sand/70"
              onClick={onResetResult}
              type="button"
            >
              Clear
            </button>
          </div>
        </div>
      ) : null}
    </section>
  );
}
