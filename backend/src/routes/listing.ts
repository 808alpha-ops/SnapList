import { Router } from 'express';

import { createEbayListing } from '../services/ebay-sell';
import { sendListingNotification } from '../services/notifications';
import type { ListingRequest } from '../types';

const router = Router();

router.post('/', async (request, response, next) => {
  try {
    const payload = request.body as ListingRequest;
    const result = await createEbayListing(payload);

    try {
      await sendListingNotification(result);
      result.notificationSent = true;
    } catch (notificationError) {
      result.notificationSent = false;
      result.notificationError = notificationError instanceof Error
        ? notificationError.message
        : 'Listing published but email notification failed.';
    }

    response.status(201).json(result);
  } catch (error) {
    next(error);
  }
});

export default router;
