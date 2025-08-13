import { Request, Response } from 'express';
import { z } from 'zod';
import { reviewService } from '../services/reviewService';
import { created, ok } from '../utils/apiResponse';

export async function createReview(req: Request, res: Response) {
  const { sessionId, rating, comment } = z
    .object({ sessionId: z.string().min(1), rating: z.number().int().min(1).max(5), comment: z.string().optional() })
    .parse(req.body);
  const userId = (req as any).user.id as string;
  const review = await reviewService.createReview(sessionId, userId, rating, comment);
  return res.status(201).json(created(review));
}

export async function respondToReview(req: Request, res: Response) {
  const { id } = z.object({ id: z.string().min(1) }).parse(req.params);
  const { response } = z.object({ response: z.string().min(1) }).parse(req.body);
  const userId = (req as any).user.id as string;
  const updated = await reviewService.respond(id, userId, response);
  return res.json(ok(updated));
}