import { NextFunction, Request, Response } from 'express';
import { ZodError } from 'zod';
import { fail } from '../utils/apiResponse';
import { logger } from '../config/logger';

export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
  if (err instanceof ZodError) {
    return res.status(400).json(fail('Validation error', 'VALIDATION_ERROR', err.flatten()));
  }

  const status = (err as any)?.status || 500;
  const message = (err as any)?.message || 'Internal Server Error';

  if (status >= 500) {
    logger.error({ err }, 'Unhandled error');
  }

  return res.status(status).json(fail(message, 'INTERNAL_ERROR'));
}