import type { NextFunction, Request, Response } from 'express';

function redactQuery(query: Request['query']): Record<string, unknown> {
  return Object.fromEntries(
    Object.entries(query).map(([key, value]) => {
      const isSensitive = /token|secret|key|code/i.test(key);
      return [key, isSensitive ? '[REDACTED]' : value];
    }),
  );
}

export function requestLogger(request: Request, response: Response, next: NextFunction) {
  const startedAt = Date.now();
  const safeQuery = redactQuery(request.query);

  response.on('finish', () => {
    const durationMs = Date.now() - startedAt;

    console.info(
      JSON.stringify({
        durationMs,
        method: request.method,
        path: request.path,
        query: safeQuery,
        statusCode: response.statusCode,
      }),
    );
  });

  next();
}
