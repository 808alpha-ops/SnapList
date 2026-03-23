import { AppError } from '../middleware/errorHandler';

export async function fetchPricingComps() {
  throw new AppError('eBay Browse pricing is not implemented in step 1.', 501);
}
