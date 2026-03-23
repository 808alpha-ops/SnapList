import { Router } from 'express';

import { identifyItemWithClaude } from '../services/claude';
import type { CaptureResult } from '../types';

const router = Router();

router.post('/', async (request, response, next) => {
  try {
    const payload = request.body as CaptureResult;
    const identifiedItem = await identifyItemWithClaude(payload);

    response.json(identifiedItem);
  } catch (error) {
    next(error);
  }
});

export default router;
