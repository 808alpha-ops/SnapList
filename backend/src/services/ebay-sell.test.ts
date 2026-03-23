import { describe, expect, it } from 'vitest';

import { AppError } from '../middleware/errorHandler';
import type { ListingRequest } from '../types';
import { createEbayListing } from './ebay-sell';

const validPayload: ListingRequest = {
  item: {
    brand: 'Nintendo',
    category: 'Video Games & Consoles',
    categoryId: '139971',
    condition: 'GOOD',
    confidence: 'high',
    description: 'Console bundle in good condition.',
    features: ['Bundle', 'Console'],
    model: 'Switch',
    name: 'Nintendo Switch',
    title: 'Nintendo Switch Console Bundle',
  },
  price: 199.99,
};

describe('createEbayListing', () => {
  it('rejects payloads without a title before hitting providers', async () => {
    await expect(
      createEbayListing({
        ...validPayload,
        item: {
          ...validPayload.item,
          title: '',
        },
      }),
    ).rejects.toMatchObject({
      message: 'Listing title is required.',
      statusCode: 400,
    });
  });

  it('rejects payloads with invalid price values', async () => {
    await expect(
      createEbayListing({
        ...validPayload,
        price: 0,
      }),
    ).rejects.toMatchObject({
      message: 'Listing price must be greater than zero.',
      statusCode: 400,
    });
  });
});
