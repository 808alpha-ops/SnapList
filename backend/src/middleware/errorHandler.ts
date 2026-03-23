import type { NextFunction, Request, Response } from 'express';

export class AppError extends Error {
  statusCode: number;
  userMessage?: string;

  constructor(message: string, statusCode = 500, userMessage?: string) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.userMessage = userMessage;
  }
}

function getUserMessage(error: Error | AppError, statusCode: number): string {
  if (error instanceof AppError && error.userMessage) {
    return error.userMessage;
  }

  const message = error.message.toLowerCase();

  if (message.includes('authorization') || message.includes('oauth')) {
    return 'Authorization failed. Reconnect the provider account and try again.';
  }

  if (message.includes('token')) {
    return 'Authentication is missing or expired. Refresh your connection and try again.';
  }

  if (message.includes('ebay')) {
    return 'eBay request failed. Review your seller settings and try again.';
  }

  if (message.includes('anthropic') || message.includes('openrouter') || message.includes('ai')) {
    return 'AI identification is temporarily unavailable. Try again in a moment.';
  }

  if (statusCode >= 500) {
    return 'Something went wrong on the server. Try again in a moment.';
  }

  return error.message || 'Request failed';
}

export function notFoundHandler(_request: Request, _response: Response, next: NextFunction) {
  next(new AppError('Route not found', 404));
}

export function errorHandler(error: Error | AppError, _request: Request, response: Response, _next: NextFunction) {
  const statusCode = error instanceof AppError ? error.statusCode : 500;
  const userMessage = getUserMessage(error, statusCode);

  response.status(statusCode).json({
    error: {
      message: error.message || 'Unexpected server error',
      statusCode,
      userMessage,
    },
  });
}
