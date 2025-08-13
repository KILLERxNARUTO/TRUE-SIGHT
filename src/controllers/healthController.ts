import { Request, Response } from 'express';
import { ok } from '../utils/apiResponse';

export function health(_req: Request, res: Response) {
  res.json(ok({ status: 'ok' }));
}