import { Router } from 'express';

import { db } from '../db';
import type { HistoryEntry } from '../types';

const router = Router();

const historyQuery = db.prepare<[], HistoryEntry>(`
  SELECT
    id,
    1 as success,
    ebay_listing_id as ebayListingId,
    ebay_listing_url as ebayListingUrl,
    title,
    price,
    listed_at as listedAt,
    NULL as thumbnailBase64
  FROM listings
  ORDER BY datetime(listed_at) DESC, id DESC
`);

router.get('/', (_request, response) => {
  response.json(historyQuery.all());
});

export default router;
