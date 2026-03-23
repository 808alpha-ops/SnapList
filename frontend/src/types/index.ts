import type { IdentifiedItem } from '@snaplist/shared';

export type {
  CaptureResult,
  HistoryEntry,
  IdentifiedItem,
  ListingRequest,
  ListingResult,
  PricingData,
  SearchCandidate,
  SoldComp,
} from '@snaplist/shared';

export interface EbayAuthStatus {
  connected: boolean;
  expiresAt: string | null;
  updatedAt: string | null;
}

export interface ListingDraft {
  item: IdentifiedItem;
  priceQuery: string;
  approvedPrice: number | null;
  isPriceApproved: boolean;
}

export interface AiStatus {
  provider: 'anthropic' | 'openrouter';
}
