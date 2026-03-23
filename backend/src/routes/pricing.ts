import { Router } from 'express';

const router = Router();

router.get('/', (_request, response) => {
  response.status(501).json({ message: 'Pricing route is scaffolded but not implemented yet.' });
});

export default router;
