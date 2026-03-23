import { Router } from 'express';

import {
  exchangeAuthorizationCode,
  getEbayAuthStatus,
  getEbayAuthorizationUrl,
  getPostAuthRedirect,
} from '../services/ebay-auth';

const router = Router();

router.get('/ebay', (request, response) => {
  const returnTo = typeof request.query.returnTo === 'string' ? request.query.returnTo : null;
  response.redirect(getEbayAuthorizationUrl(returnTo));
});

router.get('/ebay/callback', async (request, response, next) => {
  try {
    const code = typeof request.query.code === 'string' ? request.query.code : null;
    const error = typeof request.query.error === 'string' ? request.query.error : null;
    const state = typeof request.query.state === 'string' ? request.query.state : undefined;

    if (error) {
      response.redirect(getPostAuthRedirect(state, false));
      return;
    }

    if (!code) {
      throw new Error('Missing eBay authorization code.');
    }

    await exchangeAuthorizationCode(code);
    response.redirect(getPostAuthRedirect(state, true));
  } catch (error) {
    next(error);
  }
});

router.get('/ebay/status', (_request, response) => {
  response.json(getEbayAuthStatus());
});

export default router;
