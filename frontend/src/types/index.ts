export interface CaptureResult {
  mode: 'photo' | 'barcode' | 'search';
  imageBase64?: string;
  barcodeValue?: string;
  searchQuery?: string;
}

export interface IdentifiedItem {
  name: string;
  brand: string;
  model: string;
  category: string;
  categoryId: string;
  condition: 'NEW' | 'LIKE_NEW' | 'VERY_GOOD' | 'GOOD' | 'ACCEPTABLE';
  features: string[];
  description: string;
  title: string;
  confidence: 'high' | 'medium' | 'low';
  imageBase64?: string;
}

export interface SoldComp {
  title: string;
  price: number;
  soldDate: string;
  condition: string;
  url: string;
}

export interface SearchCandidate {
  title: string;
  price: number | null;
  condition: string;
  imageUrl?: string;
  itemWebUrl: string;
}

export interface PricingData {
  suggestedPrice: number;
  medianSoldPrice: number;
  lowSoldPrice: number;
  highSoldPrice: number;
  compCount: number;
  comps: SoldComp[];
}

export interface ListingRequest {
  item: IdentifiedItem;
  price: number;
  imageBase64?: string;
}

export interface ListingResult {
  success: boolean;
  ebayListingId: string;
  ebayListingUrl: string;
  title: string;
  price: number;
  listedAt: string;
  notificationSent?: boolean;
  notificationError?: string;
}

export interface HistoryEntry extends ListingResult {
  id: number;
  thumbnailBase64?: string;
}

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
