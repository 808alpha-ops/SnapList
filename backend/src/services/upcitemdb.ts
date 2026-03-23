import { AppError } from '../middleware/errorHandler';

export async function lookupUpc() {
  throw new AppError('UPC lookup is not implemented in step 1.', 501);
}
