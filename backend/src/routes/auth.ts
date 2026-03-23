import { Router } from 'express';

const router = Router();

router.get('/ebay', (_request, response) => {
  response.status(501).json({ message: 'eBay OAuth start route is scaffolded but not implemented yet.' });
});

router.get('/ebay/callback', (_request, response) => {
  response.status(501).json({ message: 'eBay OAuth callback route is scaffolded but not implemented yet.' });
});

export default router;
