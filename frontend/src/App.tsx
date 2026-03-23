import { useMemo, useState } from 'react';

import { useQuery, useQueryClient } from '@tanstack/react-query';
import axios from 'axios';

import { BarcodeScanner } from './components/capture/BarcodeScanner';
import { CaptureTab } from './components/capture/CaptureTab';
import { PhotoCapture } from './components/capture/PhotoCapture';
import { TextSearch } from './components/capture/TextSearch';
import { HistoryTable } from './components/history/HistoryTable';
import { SuccessScreen } from './components/listing/SuccessScreen';
import { PricingScreen } from './components/pricing/PricingScreen';
import { IdentificationReview } from './components/review/IdentificationReview';
import { ErrorMessage } from './components/shared/ErrorMessage';
import { StepIndicator } from './components/shared/StepIndicator';
import { useIdentification } from './hooks/useIdentification';
import { useListing } from './hooks/useListing';
import type { AiStatus, CaptureResult, EbayAuthStatus, HistoryEntry, IdentifiedItem, ListingDraft } from './types';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:3001',
});

function getApiErrorMessage(error: unknown, fallback: string): string {
  if (!axios.isAxiosError(error)) {
    return fallback;
  }

  const payload = error.response?.data as { error?: { message?: string; userMessage?: string } } | undefined;
  return payload?.error?.userMessage || payload?.error?.message || error.message || fallback;
}

const sampleDraftItem: IdentifiedItem = {
  brand: 'Sample Brand',
  category: 'Collectibles',
  categoryId: '15724',
  condition: 'GOOD',
  confidence: 'medium',
  description:
    'Sample draft item used to exercise the review, pricing, and publish flow while the live identification pipeline is still being wired.',
  features: ['Sample workflow item', 'Editable structured draft', 'Pricing lookup ready'],
  model: 'Demo Item 01',
  name: 'Sample Listing Item',
  title: 'Sample Listing Item Display',
};

function App() {
  const queryClient = useQueryClient();
  const [draft, setDraft] = useState<ListingDraft>({
    approvedPrice: null,
    isPriceApproved: false,
    item: sampleDraftItem,
    priceQuery: 'sample listing item collectible',
  });
  const listingMutation = useListing();
  const identificationMutation = useIdentification();

  const authFeedback = useMemo(() => {
    const searchParams = new URLSearchParams(window.location.search);
    return searchParams.get('ebayAuth');
  }, []);

  const healthQuery = useQuery({
    queryKey: ['health'],
    queryFn: async () => {
      const response = await api.get<{ aiProvider: 'anthropic' | 'openrouter'; status: string }>('/health');
      return response.data;
    },
  });

  const aiStatusQuery = useQuery({
    queryKey: ['ai-status'],
    queryFn: async () => {
      const response = await api.get<AiStatus>('/api/ai/status');
      return response.data;
    },
  });

  const authStatusQuery = useQuery({
    queryKey: ['ebay-auth-status'],
    queryFn: async () => {
      const response = await api.get<EbayAuthStatus>('/auth/ebay/status');
      return response.data;
    },
  });

  const historyQuery = useQuery({
    queryKey: ['history'],
    queryFn: async () => {
      const response = await api.get<HistoryEntry[]>('/api/history');
      return response.data;
    },
  });

  const handleConnectEbay = () => {
    const returnTo = `${window.location.origin}${window.location.pathname}`;
    const authUrl = new URL('/auth/ebay', api.defaults.baseURL);
    authUrl.searchParams.set('returnTo', returnTo);
    window.location.assign(authUrl.toString());
  };

  const authStatusLabel = authStatusQuery.isLoading
    ? 'Checking connection...'
    : authStatusQuery.data?.connected
      ? `Connected${authStatusQuery.data.expiresAt ? ` until ${new Date(authStatusQuery.data.expiresAt).toLocaleString()}` : ''}`
      : 'Not connected';

  const updateDraftItem = (field: keyof IdentifiedItem, value: string) => {
    setDraft((currentDraft) => ({
      ...currentDraft,
      item: {
        ...currentDraft.item,
        [field]: value,
      },
    }));
  };

  const runIdentification = (payload: CaptureResult) => {
    identificationMutation.mutate(payload, {
      onSuccess: (item) => {
        setDraft((currentDraft) => ({
          ...currentDraft,
          approvedPrice: null,
          isPriceApproved: false,
          item,
          priceQuery: `${item.brand} ${item.name}`.trim(),
        }));
      },
    });
  };

  const canPublish = Boolean(authStatusQuery.data?.connected && draft.approvedPrice !== null && draft.isPriceApproved);

  const handlePublish = () => {
    if (draft.approvedPrice === null) {
      return;
    }

    listingMutation.mutate({
      item: draft.item,
      price: draft.approvedPrice,
    }, {
      onSuccess: async () => {
        await queryClient.invalidateQueries({ queryKey: ['history'] });
      },
    });
  };

  const listingErrorMessage = listingMutation.isError
    ? getApiErrorMessage(listingMutation.error, 'Listing publish failed.')
    : null;

  return (
    <main className="min-h-screen px-6 py-10 text-sand sm:px-10 lg:px-16">
      <div className="mx-auto flex max-w-7xl flex-col gap-8">
        <header className="rounded-[2rem] border border-white/10 bg-black/20 p-8 shadow-panel backdrop-blur">
          <p className="text-xs uppercase tracking-[0.35em] text-rust">Desktop Listing Workflow</p>
          <div className="mt-4 flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <h1 className="font-display text-5xl text-sand">SnapList</h1>
              <p className="mt-3 max-w-3xl text-base leading-7 text-sand/75">
                Step 1 scaffold is live. The frontend is running on Vite, the backend is running on
                Express, and this page checks the API health endpoint over CORS.
              </p>
            </div>
            <div className="grid gap-4 lg:grid-cols-2">
              <div className="rounded-3xl border border-white/10 bg-white/5 px-5 py-4 text-sm text-sand/80">
                <div className="text-xs uppercase tracking-[0.2em] text-sand/50">Backend Health</div>
                <div className="mt-2 text-lg font-semibold">
                  {healthQuery.isLoading && 'Checking...'}
                  {healthQuery.isSuccess && healthQuery.data.status}
                  {healthQuery.isError && 'Unavailable'}
                </div>
              </div>
              <div className="rounded-3xl border border-white/10 bg-white/5 px-5 py-4 text-sm text-sand/80">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="text-xs uppercase tracking-[0.2em] text-sand/50">eBay Seller Auth</div>
                    <div className="mt-2 text-lg font-semibold">{authStatusLabel}</div>
                    {authFeedback === 'success' ? (
                      <p className="mt-2 text-xs text-moss">eBay authorization completed successfully.</p>
                    ) : null}
                    {authFeedback === 'error' ? (
                      <p className="mt-2 text-xs text-rust">eBay authorization did not complete. Try again.</p>
                    ) : null}
                  </div>
                  <button
                    className="rounded-full border border-rust/60 bg-rust px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-ink transition hover:bg-rust/90"
                    onClick={handleConnectEbay}
                    type="button"
                  >
                    {authStatusQuery.data?.connected ? 'Reconnect' : 'Connect'}
                  </button>
                </div>
              </div>
              <div className="rounded-3xl border border-white/10 bg-white/5 px-5 py-4 text-sm text-sand/80 lg:col-span-2">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="text-xs uppercase tracking-[0.2em] text-sand/50">AI Provider</div>
                    <div className="mt-2 text-lg font-semibold">
                      {aiStatusQuery.isLoading && 'Checking...'}
                      {aiStatusQuery.isSuccess && aiStatusQuery.data.provider}
                      {aiStatusQuery.isError && 'Unavailable'}
                    </div>
                  </div>
                  {healthQuery.data?.aiProvider ? (
                    <div className="rounded-full border border-white/10 px-3 py-1 text-xs uppercase tracking-[0.2em] text-sand/55">
                      via {healthQuery.data.aiProvider}
                    </div>
                  ) : null}
                </div>
              </div>
            </div>
          </div>
        </header>

        <StepIndicator currentStep={1} />

        {healthQuery.isError ? (
          <ErrorMessage message="The frontend could not reach the backend health endpoint. Make sure the Express server is running on localhost:3001." />
        ) : null}

        {identificationMutation.isError ? (
          <ErrorMessage message={getApiErrorMessage(identificationMutation.error, 'Identification failed. Try another capture mode or verify the backend is running.')} />
        ) : null}

        <section className="grid gap-6 xl:grid-cols-2">
          <PhotoCapture
            isIdentifying={identificationMutation.isPending}
            onIdentifyPhoto={(imageBase64) => runIdentification({ imageBase64, mode: 'photo' })}
          />
          <BarcodeScanner
            isIdentifying={identificationMutation.isPending}
            onFallbackSearch={(query) => runIdentification({ mode: 'search', searchQuery: query })}
            onIdentifyBarcode={(barcode) => runIdentification({ barcodeValue: barcode, mode: 'barcode' })}
          />
          <TextSearch
            isIdentifying={identificationMutation.isPending}
            onSearch={(query) => runIdentification({ mode: 'search', searchQuery: query })}
          />
          <IdentificationReview item={draft.item} onFieldChange={updateDraftItem} />
          <PricingScreen
            draft={draft}
            onApprovedPriceChange={(value) => {
              setDraft((currentDraft) => ({
                ...currentDraft,
                approvedPrice: value,
              }));
            }}
            onApprovalChange={(value) => {
              setDraft((currentDraft) => ({
                ...currentDraft,
                isPriceApproved: value,
              }));
            }}
            onPriceQueryChange={(value) => {
              setDraft((currentDraft) => ({
                ...currentDraft,
                priceQuery: value,
              }));
            }}
          />
          <SuccessScreen
            canPublish={canPublish}
            draft={draft}
            isPublishing={listingMutation.isPending}
            listingError={listingErrorMessage}
            listingResult={listingMutation.data ?? null}
            onPublish={handlePublish}
            onResetResult={() => listingMutation.reset()}
          />
        </section>

        <CaptureTab />
        <HistoryTable entries={historyQuery.data ?? []} isLoading={historyQuery.isLoading} />
      </div>
    </main>
  );
}

export default App;
