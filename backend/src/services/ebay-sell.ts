import crypto from 'node:crypto';

import axios from 'axios';

import { config } from '../config';
import { db } from '../db';
import { AppError } from '../middleware/errorHandler';
import type { ListingRequest, ListingResult } from '../types';
import { CONDITION_MAP, getEbayUserAccessToken } from './ebay-auth';

type InventoryItemResponse = {
  sku: string;
};

type OfferResponse = {
  offerId: string;
};

type PublishOfferResponse = {
  listingId?: string;
  listingUri?: string;
};

type CreateListingDependencies = {
  accessToken?: string;
};

const insertListingStatement = db.prepare(
  `
    INSERT INTO listings (
      ebay_listing_id,
      ebay_listing_url,
      title,
      price,
      category,
      condition,
      image_base64,
      listed_at,
      status
    ) VALUES (
      @ebay_listing_id,
      @ebay_listing_url,
      @title,
      @price,
      @category,
      @condition,
      @image_base64,
      @listed_at,
      @status
    )
  `,
);

function getSellApiBaseUrl(): string {
  return config.ebayEnvironment === 'SANDBOX'
    ? 'https://api.sandbox.ebay.com'
    : 'https://api.ebay.com';
}

function requireSetting(name: string): string {
  const value = process.env[name]?.trim();

  if (!value) {
    throw new AppError(`Missing required eBay listing setting: ${name}`, 500);
  }

  return value;
}

function buildSku(): string {
  return `snaplist-${Date.now()}-${crypto.randomUUID().slice(0, 8)}`;
}

function getConditionId(condition: ListingRequest['item']['condition']): number {
  const conditionId = CONDITION_MAP[condition];

  if (!conditionId) {
    throw new AppError(`Unsupported eBay condition mapping for ${condition}`, 400);
  }

  return conditionId;
}

function buildHeaders(accessToken: string) {
  return {
    Authorization: `Bearer ${accessToken}`,
    'Content-Type': 'application/json',
    'Content-Language': 'en-US',
  };
}

function validateListingPayload(payload: ListingRequest): void {
  if (!payload.item.title.trim()) {
    throw new AppError('Listing title is required.', 400, 'Add a listing title before publishing.');
  }

  if (!payload.item.categoryId.trim()) {
    throw new AppError('eBay category ID is required.', 400, 'Choose or confirm an eBay category before publishing.');
  }

  if (!payload.item.description.trim()) {
    throw new AppError('Listing description is required.', 400, 'Add a short description before publishing.');
  }

  if (!Number.isFinite(payload.price) || payload.price <= 0) {
    throw new AppError('Listing price must be greater than zero.', 400, 'Set a valid approved price before publishing.');
  }
}

function buildAspectMap(payload: ListingRequest): Record<string, string[] | undefined> {
  return {
    Brand: payload.item.brand ? [payload.item.brand] : undefined,
    MPN: payload.item.model ? [payload.item.model] : undefined,
    Model: payload.item.model ? [payload.item.model] : undefined,
    Type: payload.item.name ? [payload.item.name] : undefined,
    Features: payload.item.features.length ? payload.item.features : undefined,
  };
}

function normalizeAxiosError(error: unknown, fallback: string): never {
  if (axios.isAxiosError(error)) {
    const providerMessage =
      (typeof error.response?.data === 'object' && error.response?.data && 'message' in error.response.data
        ? String(error.response.data.message)
        : undefined) ?? error.message;

    throw new AppError(`${fallback}: ${providerMessage}`, error.response?.status ?? 502);
  }

  throw new AppError(fallback, 502);
}

export async function createEbayListing(
  payload: ListingRequest,
  dependencies: CreateListingDependencies = {},
): Promise<ListingResult> {
  validateListingPayload(payload);
  const accessToken = dependencies.accessToken ?? (await getEbayUserAccessToken());
  const sku = buildSku();
  const listedAt = new Date().toISOString();
  const marketplaceId = requireSetting('EBAY_MARKETPLACE_ID');
  const currency = requireSetting('EBAY_CURRENCY');
  const merchantLocationKey = requireSetting('EBAY_MERCHANT_LOCATION_KEY');
  const paymentPolicyId = requireSetting('EBAY_PAYMENT_POLICY_ID');
  const fulfillmentPolicyId = requireSetting('EBAY_FULFILLMENT_POLICY_ID');
  const returnPolicyId = requireSetting('EBAY_RETURN_POLICY_ID');
  const apiBaseUrl = getSellApiBaseUrl();

  try {
    await axios.put<InventoryItemResponse>(
      `${apiBaseUrl}/sell/inventory/v1/inventory_item/${sku}`,
      {
        availability: {
          shipToLocationAvailability: {
            quantity: 1,
          },
        },
        condition: getConditionId(payload.item.condition),
        product: {
          aspects: buildAspectMap(payload),
          description: payload.item.description,
          title: payload.item.title,
        },
      },
      {
        headers: buildHeaders(accessToken),
      },
    );

    const offerResponse = await axios.post<OfferResponse>(
      `${apiBaseUrl}/sell/inventory/v1/offer`,
      {
        availableQuantity: 1,
        categoryId: payload.item.categoryId,
        format: 'FIXED_PRICE',
        listingDescription: payload.item.description,
        listingDuration: 'GTC',
        listingPolicies: {
          fulfillmentPolicyId,
          paymentPolicyId,
          returnPolicyId,
        },
        marketplaceId,
        merchantLocationKey,
        pricingSummary: {
          price: {
            currency,
            value: payload.price.toFixed(2),
          },
        },
        quantityLimitPerBuyer: 1,
        sku,
      },
      {
        headers: buildHeaders(accessToken),
      },
    );

    const publishResponse = await axios.post<PublishOfferResponse>(
      `${apiBaseUrl}/sell/inventory/v1/offer/${offerResponse.data.offerId}/publish`,
      {},
      {
        headers: buildHeaders(accessToken),
      },
    );

    const result: ListingResult = {
      success: true,
      ebayListingId: publishResponse.data.listingId ?? offerResponse.data.offerId,
      ebayListingUrl: publishResponse.data.listingUri ?? '',
      listedAt,
      price: payload.price,
      title: payload.item.title,
    };

    insertListingStatement.run({
      ebay_listing_id: result.ebayListingId,
      ebay_listing_url: result.ebayListingUrl,
      title: result.title,
      price: result.price,
      category: payload.item.category,
      condition: payload.item.condition,
      image_base64: null,
      listed_at: result.listedAt,
      status: 'active',
    });

    return result;
  } catch (error) {
    normalizeAxiosError(error, 'Failed to publish eBay listing');
  }
}
