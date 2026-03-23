import { AppError } from '../middleware/errorHandler';

export async function identifyItemWithClaude() {
  throw new AppError('Claude identification is not implemented in step 1.', 501);
}

export async function generateListingCopy() {
  throw new AppError('Claude listing copy generation is not implemented in step 1.', 501);
}
