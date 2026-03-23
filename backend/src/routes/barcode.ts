import { Router } from 'express';

import { lookupUpc } from '../services/upcitemdb';

const router = Router();

router.get('/:upc', async (request, response, next) => {
  try {
    const enrichment = await lookupUpc(request.params.upc);

    response.json(enrichment);
  } catch (error) {
    next(error);
  }
});

export default router;
