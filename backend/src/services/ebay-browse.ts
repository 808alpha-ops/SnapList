import axios from 'axios';

import { config } from '../config';
import { AppError } from '../middleware/errorHandler';
import type { PricingData, SearchCandidate, SoldComp } from '../types';

type EbayAppTokenResponse = {
  access_token: string;
  expires_in: number;
};

type EbayBrowseSearchResponse = {
  itemSummaries?: EbayBrowseItemSummary[];
};

type EbayMarketplaceInsightsResponse = {
  itemSales?: Array<{
    condition?: string;
    itemWebUrl?: string;
    lastSoldDate?: string;
    price?: {
      value?: string;
    };
    title?: string;
  }>;
};

type EbayBrowseItemSummary = {
  title?: string;
  itemWebUrl?: string;
  image?: {
    imageUrl?: string;
  };
  condition?: string;
  price?: {
    value?: string;
    currency?: string;
  };
};

type BrowsePricingOptions = {
  brand?: string;
  categoryId?: string;
  condition?: string;
  limit?: number;
  model?: string;
  title?: string;
};

let cachedAppToken: { accessToken: string; expiresAt: number } | null = null;

function getApiBaseUrl(): string {
  return config.ebayEnvironment === 'SANDBOX'
    ? 'https://api.sandbox.ebay.com'
    : 'https://api.ebay.com';
}

function buildBasicAuthHeader(): string {
  return Buffer.from(`${config.ebayClientId}:${config.ebayClientSecret}`).toString('base64');
}

async function getEbayAppAccessToken(): Promise<string> {
  if (cachedAppToken && cachedAppToken.expiresAt - Date.now() > 60_000) {
    return cachedAppToken.accessToken;
  }

  try {
    const response = await axios.post<EbayAppTokenResponse>(
      `${getApiBaseUrl()}/identity/v1/oauth2/token`,
      new URLSearchParams({
        grant_type: 'client_credentials',
        scope: 'https://api.ebay.com/oauth/api_scope',
      }).toString(),
      {
        headers: {
          Authorization: `Basic ${buildBasicAuthHeader()}`,
          'Content-Type': 'application/x-www-form-urlencoded',
        },
      },
    );

    cachedAppToken = {
      accessToken: response.data.access_token,
      expiresAt: Date.now() + response.data.expires_in * 1000,
    };

    return cachedAppToken.accessToken;
  } catch (error) {
    const message = axios.isAxiosError(error)
      ? error.response?.data?.error_description ?? error.response?.data?.message ?? error.message
      : 'Unknown eBay Browse auth error';
    throw new AppError(`Failed to get eBay application token: ${message}`, 502);
  }
}

function toSoldComp(item: EbayBrowseItemSummary): SoldComp | null {
  const price = Number(item.price?.value ?? '');

  if (!item.title || !item.itemWebUrl || Number.isNaN(price)) {
    return null;
  }

  return {
    condition: item.condition ?? 'Unknown',
    price,
    soldDate: new Date().toISOString(),
    title: item.title,
    url: item.itemWebUrl,
  };
}

function calculatePricingData(comps: SoldComp[]): PricingData {
  if (comps.length === 0) {
    return {
      compCount: 0,
      comps: [],
      highSoldPrice: 0,
      lowSoldPrice: 0,
      medianSoldPrice: 0,
      suggestedPrice: 0,
    };
  }

  const sortedPrices = comps
    .map((comp) => comp.price)
    .sort((a, b) => a - b);

  const trimCount = sortedPrices.length >= 6 ? 1 : 0;
  const trimmedPrices = sortedPrices.slice(trimCount, sortedPrices.length - trimCount || sortedPrices.length);
  const pricesForStats = trimmedPrices.length > 0 ? trimmedPrices : sortedPrices;
  const medianIndex = Math.floor(pricesForStats.length / 2);
  const medianSoldPrice =
    pricesForStats.length % 2 === 0
      ? (pricesForStats[medianIndex - 1] + pricesForStats[medianIndex]) / 2
      : pricesForStats[medianIndex];

  return {
    compCount: comps.length,
    comps,
    highSoldPrice: Math.max(...pricesForStats),
    lowSoldPrice: Math.min(...pricesForStats),
    medianSoldPrice,
    suggestedPrice: medianSoldPrice,
  };
}

function buildPricingQueries(query: string, options: BrowsePricingOptions): string[] {
  const candidates = [
    query,
    [options.brand, options.model, options.title].filter(Boolean).join(' '),
    [options.brand, options.title].filter(Boolean).join(' '),
    options.title,
    [options.brand, query].filter(Boolean).join(' '),
  ];

  return Array.from(
    new Set(
      candidates
        .map((candidate) => candidate?.trim())
        .filter((candidate): candidate is string => Boolean(candidate)),
    ),
  );
}

async function searchBrowseItems(
  accessToken: string,
  query: string,
  options: BrowsePricingOptions,
): Promise<EbayBrowseItemSummary[]> {
  const filters = [
    'buyingOptions:{FIXED_PRICE}',
    options.condition ? `conditions:{${options.condition}}` : null,
    options.categoryId ? `categoryIds:{${options.categoryId}}` : null,
  ]
    .filter(Boolean)
    .join(',');

  const response = await axios.get<EbayBrowseSearchResponse>(
    `${getApiBaseUrl()}/buy/browse/v1/item_summary/search`,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'X-EBAY-C-MARKETPLACE-ID': process.env.EBAY_MARKETPLACE_ID?.trim() || 'EBAY_US',
      },
      params: {
        filter: filters,
        limit: options.limit ?? 25,
        q: query,
        sort: 'price',
      },
    },
  );

  return response.data.itemSummaries ?? [];
}

async function searchMarketplaceInsights(
  accessToken: string,
  query: string,
  options: BrowsePricingOptions,
): Promise<SoldComp[]> {
  const filters = [
    options.condition ? `conditions:{${options.condition}}` : null,
    options.categoryId ? `categoryIds:{${options.categoryId}}` : null,
  ]
    .filter(Boolean)
    .join(',');

  const response = await axios.get<EbayMarketplaceInsightsResponse>(
    `${getApiBaseUrl()}/buy/marketplace_insights/v1_beta/item_sales/search`,
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'X-EBAY-C-MARKETPLACE-ID': process.env.EBAY_MARKETPLACE_ID?.trim() || 'EBAY_US',
      },
      params: {
        filter: filters || undefined,
        limit: options.limit ?? 25,
        q: query,
      },
    },
  );

  return (response.data.itemSales ?? [])
    .map((item) => {
      const price = Number(item.price?.value ?? '');

      if (!item.title || !item.itemWebUrl || Number.isNaN(price)) {
        return null;
      }

      return {
        condition: item.condition ?? 'Unknown',
        price,
        soldDate: item.lastSoldDate ?? new Date().toISOString(),
        title: item.title,
        url: item.itemWebUrl,
      } satisfies SoldComp;
    })
    .filter((item): item is SoldComp => item !== null);
}

export async function fetchPricingComps(
  query: string,
  options: BrowsePricingOptions = {},
): Promise<PricingData> {
  const normalizedQuery = query.trim();

  if (!normalizedQuery) {
    throw new AppError('A search query is required for eBay pricing comps.', 400);
  }

  const accessToken = await getEbayAppAccessToken();
  const pricingQueries = buildPricingQueries(normalizedQuery, options);

  try {
    let comps: SoldComp[] = [];

    try {
      const insightResults = await Promise.all(
        pricingQueries.map((pricingQuery) => searchMarketplaceInsights(accessToken, pricingQuery, options)),
      );

      comps = Array.from(
        new Map(insightResults.flat().map((item) => [item.url, item])).values(),
      );
    } catch {
      const allResults = await Promise.all(
        pricingQueries.map((pricingQuery) => searchBrowseItems(accessToken, pricingQuery, options)),
      );

      const uniqueItems = Array.from(
        new Map(
          allResults
            .flat()
            .filter((item) => item.itemWebUrl)
            .map((item) => [item.itemWebUrl as string, item]),
        ).values(),
      );

      comps = uniqueItems
        .map((item) => toSoldComp(item))
        .filter((item): item is SoldComp => item !== null);
    }

    return calculatePricingData(comps);
  } catch (error) {
    const message = axios.isAxiosError(error)
      ? error.response?.data?.message ?? error.message
      : 'Unknown eBay Browse search error';
    throw new AppError(`Failed to fetch eBay pricing comps: ${message}`, 502);
  }
}

export async function fetchSearchCandidates(query: string, limit = 6): Promise<SearchCandidate[]> {
  const normalizedQuery = query.trim();

  if (!normalizedQuery) {
    throw new AppError('A search query is required for item search.', 400);
  }

  const accessToken = await getEbayAppAccessToken();

  try {
    const response = await axios.get<EbayBrowseSearchResponse>(
      `${getApiBaseUrl()}/buy/browse/v1/item_summary/search`,
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
          'X-EBAY-C-MARKETPLACE-ID': process.env.EBAY_MARKETPLACE_ID?.trim() || 'EBAY_US',
        },
        params: {
          limit,
          q: normalizedQuery,
        },
      },
    );

    return (response.data.itemSummaries ?? [])
      .filter((item): item is EbayBrowseItemSummary & { itemWebUrl: string; title: string } => Boolean(item.itemWebUrl && item.title))
      .map((item) => ({
        condition: item.condition ?? 'Unknown',
        imageUrl: item.image?.imageUrl,
        itemWebUrl: item.itemWebUrl,
        price: item.price?.value ? Number(item.price.value) : null,
        title: item.title,
      }));
  } catch (error) {
    const message = axios.isAxiosError(error)
      ? error.response?.data?.message ?? error.message
      : 'Unknown eBay Browse search error';
    throw new AppError(`Failed to search eBay items: ${message}`, 502);
  }
}
