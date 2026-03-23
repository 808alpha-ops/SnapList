import { Router } from 'express';

const router = Router();

router.post('/', (_request, response) => {
  response.status(501).json({ message: 'Identification route is scaffolded but not implemented yet.' });
});

export default router;
