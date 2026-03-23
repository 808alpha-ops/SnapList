import { Router } from 'express';

import { fetchPricingComps } from '../services/ebay-browse';

const router = Router();

router.get('/', async (request, response, next) => {
  try {
    const query = typeof request.query.q === 'string' ? request.query.q : '';
    const brand = typeof request.query.brand === 'string' ? request.query.brand : undefined;
    const categoryId = typeof request.query.categoryId === 'string' ? request.query.categoryId : undefined;
    const condition = typeof request.query.condition === 'string' ? request.query.condition : undefined;
    const model = typeof request.query.model === 'string' ? request.query.model : undefined;
    const title = typeof request.query.title === 'string' ? request.query.title : undefined;
    const pricingData = await fetchPricingComps(query, { brand, categoryId, condition, model, title });

    response.json(pricingData);
  } catch (error) {
    next(error);
  }
});

export default router;
