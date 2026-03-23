import type { NextFunction, Request, Response } from 'express';

export class AppError extends Error {
  statusCode: number;

  constructor(message: string, statusCode = 500) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
  }
}

export function notFoundHandler(_request: Request, _response: Response, next: NextFunction) {
  next(new AppError('Route not found', 404));
}

export function errorHandler(error: Error | AppError, _request: Request, response: Response, _next: NextFunction) {
  const statusCode = error instanceof AppError ? error.statusCode : 500;

  response.status(statusCode).json({
    error: {
      message: error.message || 'Unexpected server error',
      statusCode,
    },
  });
}
