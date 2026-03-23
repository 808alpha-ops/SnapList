import { Router } from 'express';

import { fetchSearchCandidates } from '../services/ebay-browse';

const router = Router();

router.get('/', async (request, response, next) => {
  try {
    const query = typeof request.query.q === 'string' ? request.query.q : '';
    const candidates = await fetchSearchCandidates(query);

    response.json(candidates);
  } catch (error) {
    next(error);
  }
});

export default router;
