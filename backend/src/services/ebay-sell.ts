import { AppError } from '../middleware/errorHandler';

export async function createEbayListing() {
  throw new AppError('eBay listing creation is not implemented in step 1.', 501);
}
