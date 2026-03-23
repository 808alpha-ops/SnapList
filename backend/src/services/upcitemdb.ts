import axios from 'axios';

import { config } from '../config';
import { AppError } from '../middleware/errorHandler';
import type { BarcodeEnrichment } from '../types';

type UpcItemDbResponse = {
  code?: string;
  items?: Array<{
    brand?: string;
    category?: string;
    description?: string;
    model?: string;
    title?: string;
    upc?: string;
  }>;
};

const fallbackCategoryMap: Record<string, string> = {
  camera: '31388',
  clothing: '11450',
  collectible: '1',
  computer: '175672',
  console: '139971',
  phone: '9355',
  toy: '220',
};

function inferCategoryId(category: string | undefined): string | undefined {
  if (!category) {
    return undefined;
  }

  const normalized = category.toLowerCase();
  const entry = Object.entries(fallbackCategoryMap).find(([keyword]) => normalized.includes(keyword));
  return entry?.[1];
}

function buildFallbackEnrichment(upc: string): BarcodeEnrichment {
  return {
    category: 'Collectibles',
    categoryId: '1',
    features: ['Barcode lookup result', 'Review before publish'],
    title: `UPC ${upc}`,
    upc,
  };
}

export async function lookupUpc(upc: string): Promise<BarcodeEnrichment | null> {
  const normalizedUpc = upc.trim();

  if (!normalizedUpc) {
    throw new AppError('A barcode value is required for lookup.', 400);
  }

  if (!config.upcItemDbApiKey) {
    return buildFallbackEnrichment(normalizedUpc);
  }

  try {
    const response = await axios.get<UpcItemDbResponse>('https://api.upcitemdb.com/prod/trial/lookup', {
      headers: {
        Authorization: `Bearer ${config.upcItemDbApiKey}`,
      },
      params: {
        upc: normalizedUpc,
      },
    });

    const item = response.data.items?.[0];

    if (!item) {
      return null;
    }

    return {
      brand: item.brand,
      category: item.category,
      categoryId: inferCategoryId(item.category),
      description: item.description,
      features: ['UPC enrichment', item.category ?? 'Catalog match'].filter(Boolean),
      model: item.model,
      title: item.title || `UPC ${normalizedUpc}`,
      upc: item.upc || normalizedUpc,
    };
  } catch (error) {
    const message = axios.isAxiosError(error)
      ? error.response?.data?.message ?? error.message
      : 'Unknown UPC lookup error';
    throw new AppError(`UPC lookup failed: ${message}`, 502, 'Barcode lookup is unavailable right now. You can still continue with AI identification.');
  }
}
