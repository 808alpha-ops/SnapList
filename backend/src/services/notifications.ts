import { AppError } from '../middleware/errorHandler';

export async function sendListingNotification() {
  throw new AppError('Email notifications are not implemented in step 1.', 501);
}
