import { AppError } from '../middleware/errorHandler';

export const CONDITION_MAP: Record<string, number> = {
  NEW: 1000,
  LIKE_NEW: 1500,
  VERY_GOOD: 2000,
  GOOD: 2500,
  ACCEPTABLE: 3000,
};

export async function getEbayUserAccessToken() {
  throw new AppError('eBay OAuth is not implemented in step 1.', 501);
}
