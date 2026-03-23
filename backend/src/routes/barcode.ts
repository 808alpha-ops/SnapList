import { Router } from 'express';

const router = Router();

router.get('/:upc', (_request, response) => {
  response.status(501).json({ message: 'Barcode lookup route is scaffolded but not implemented yet.' });
});

export default router;
